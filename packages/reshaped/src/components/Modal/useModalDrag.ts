"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { lockScroll } from "@reshaped/utilities";
import { canScrollWithDrag, enableScroll, disableScroll } from "@reshaped/utilities/internal";

import type { OverlayInstance } from "@/components/Overlay";
import useHandlerRef from "@/hooks/useHandlerRef";
import useIsomorphicLayoutEffect from "@/hooks/useIsomorphicLayoutEffect";
import useRTL from "@/hooks/useRTL";
import { resolveSpringTransition } from "@/utilities/animation";
import type * as T from "./Modal.types";

/** Screen edge zones in px reserved for the browser back and forward gestures */
const EDGE_BOUNDARY = 32;
/**
 * Distance in px the finger has to travel before the gesture resolves into a swipe or a scroll,
 * a swipe also stops the modal content from scrolling for the rest of the gesture
 */
const DIRECTION_THRESHOLD = 8;
/**
 * Time in ms used for projecting where the modal would stop after the release with the current velocity,
 * matches the normal deceleration rate of the iOS scroll views
 */
const PROJECTION_TIME = 0.998 / (1 - 0.998);
/** Time in ms given to the close handler to update the active state before the modal returns to its open position */
const KEEP_OPEN_TIMEOUT = 100;
/** Time window in ms used for measuring the release velocity */
const VELOCITY_WINDOW = 100;
const VELOCITY_SAMPLES = 10;

/**
 * Gesture state, all distances are measured on the drag axis
 * and are positive towards the direction the modal closes in
 */
type State = {
	/** Coordinate on the drag axis the gesture started from */
	origin: number;
	/** Coordinate on the perpendicular axis the gesture started from */
	oppositeOrigin: number;
	/** Coordinate on the drag axis from the previous move, used for resolving the per-move delta */
	previous: number;
	/**
	 * Distance the gesture started from, non-zero when it picked up an animation in flight.
	 * Negative when the modal was past its open position, stored as the undamped distance
	 */
	seed: number;
	/** Distance dragged since the gesture started */
	distance: number;
	/** Modal can be dragged past its open position, false when its content can scroll in that direction */
	overshoot: boolean;
	/** Content under the touch could scroll towards the closing direction when the gesture started */
	contentScrolls: boolean;
	/** Elements under the touch that can scroll on any axis, locked while the modal is swiped */
	scrollers: HTMLElement[];
	/** Offset the modal is currently rendered at, resolved from the seed and the distance */
	offset: number;
	/** Distance on the drag axis in px from the open to the closed position, used as the closing target */
	size: number;
	/** Recent coordinates on the drag axis, used for measuring the release velocity */
	samples: { time: number; coordinate: number }[];
	/**
	 * Resolved once the gesture travels past the direction threshold:
	 * scroll when it moves along the perpendicular axis or in a direction the content can scroll in, swipe otherwise.
	 * Modal doesn't move for the rest of a scroll gesture, so it can only be swiped with the next touch
	 */
	intent: "swipe" | "scroll" | null;
	/** Gesture is released and the modal is animating back to its open position */
	returning: boolean;
};

const getInitialState = (): State => ({
	origin: 0,
	oppositeOrigin: 0,
	previous: 0,
	seed: 0,
	distance: 0,
	overshoot: false,
	contentScrolls: false,
	scrollers: [],
	offset: 0,
	size: 1,
	samples: [],
	intent: null,
	returning: false,
});

/**
 * Dragging past the open position is damped with a square root curve,
 * so the modal resists the finger like a tight rubber band and moves only slightly past its open position.
 * Distances are negative past the open position
 */
const dampOvershoot = (distance: number) => -Math.sqrt(-distance);
const undampOvershoot = (offset: number) => -(offset ** 2);

/**
 * Distance in px the modal is currently rendered at from its open position, towards the closing direction,
 * negative when it's past the open position.
 * Resolved from the transform so a gesture can pick up an animation that is still in flight,
 * the dragging class disables transitions and would otherwise snap the modal to the animation target
 */
export const getRenderedOffset = (
	style: CSSStyleDeclaration,
	args: { axis: "x" | "y"; closingSign: number }
) => {
	const { transform } = style;
	if (!transform || transform === "none") return 0;

	const matrix = new DOMMatrixReadOnly(transform);
	return (args.axis === "y" ? matrix.m42 : matrix.m41) * args.closingSign;
};

/**
 * Axis the modal is dragged on and the direction it closes in on that axis.
 * Drawers attached to the left side close towards the negative coordinates
 */
export const getDragAxis = (position: T.Position, rtl: boolean) => {
	const leftSide = rtl ? position === "end" : position === "start";
	return {
		axis: position === "bottom" ? ("y" as const) : ("x" as const),
		closingSign: leftSide ? -1 : 1,
	};
};

/**
 * Distance in px the modal travels to its closed position, including its offset from the container edge
 * or the area behind the iOS Safari toolbar
 */
export const getClosingSize = (
	el: HTMLElement,
	style: CSSStyleDeclaration,
	args: { axis: "x" | "y"; closingSign: number }
) => {
	const size = args.axis === "y" ? el.offsetHeight : el.offsetWidth;
	const edgeOffset =
		args.axis === "y"
			? style.getPropertyValue("--rs-overlay-bleed")
			: args.closingSign === -1
				? style.left
				: style.right;

	return Math.max(1, size + (parseFloat(edgeOffset) || 0));
};

/** Velocity in px/ms measured over the most recent samples, signed on the drag axis */
const getVelocity = (state: State, time: number) => {
	const samples = state.samples.filter((sample) => time - sample.time <= VELOCITY_WINDOW);
	const first = samples[0];
	const last = samples[samples.length - 1];

	if (!first || !last || first === last) return 0;

	return (last.coordinate - first.coordinate) / (last.time - first.time);
};

/** Shared function, so the same element never gets the listener twice */
const keepTouchCancelable = () => {};

/**
 * Swipe gesture closing the modal, moving it with the finger and continuing
 * the release animation from the velocity the gesture ended with
 */
const useModalDrag = (args: {
	position: T.Position;
	rootRef: React.RefObject<HTMLDivElement | null>;
	overlayRef: React.RefObject<OverlayInstance | null>;
	/** Strip filling the browser toolbar area, moved together with the modal */
	edgeRef: React.RefObject<HTMLDivElement | null>;
	active?: boolean;
	disabled?: boolean;
	transparentOverlay?: boolean;
	containerRef?: T.Props["containerRef"];
	onClose?: T.Props["onClose"];
	/** Called when the swipe gesture starts and when the modal is released */
	onDraggingChange?: (dragging: boolean) => void;
}) => {
	const {
		position,
		rootRef,
		overlayRef,
		edgeRef,
		active,
		disabled,
		transparentOverlay,
		containerRef,
	} = args;
	const onCloseRef = useHandlerRef(args.onClose);
	const onDraggingChangeRef = useHandlerRef(args.onDraggingChange);
	const [dragging, setDragging] = useState(false);
	const stateRef = useRef<State>(getInitialState());
	const activeRef = useRef(active);
	const keepOpenTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
	activeRef.current = active;
	const [rtl] = useRTL();
	const { axis, closingSign } = getDragAxis(position, rtl);

	const render = useCallback(() => {
		const rootEl = rootRef.current;
		const state = stateRef.current;
		if (!rootEl) return;

		const closingDistance = state.seed + state.distance;

		state.offset = closingDistance < 0 ? dampOvershoot(closingDistance) : closingDistance;
		rootEl.style.setProperty("--rs-modal-drag", `${state.offset * closingSign}px`);
		edgeRef.current?.style.setProperty("transform", `translateY(${Math.max(0, state.offset)}px)`);

		if (transparentOverlay) return;

		const progress = Math.min(1, Math.max(0, state.offset) / state.size);
		overlayRef.current?.setOpacity(1 - progress);
	}, [closingSign, transparentOverlay, rootRef, overlayRef, edgeRef]);

	const reset = useCallback(() => {
		stateRef.current = getInitialState();
		render();
	}, [render]);

	/**
	 * Continues the release animation from the current gesture velocity,
	 * velocity is passed in px/ms and is positive when moving towards the closing direction
	 */
	const setReleaseTransition = useCallback(
		(releaseArgs: { closing: boolean; velocity: number }) => {
			const rootEl = rootRef.current;
			const { offset, size } = stateRef.current;
			const displacement = offset - (releaseArgs.closing ? size : 0);

			// Without a displacement no transition will run and the override would stay applied
			if (!rootEl || !displacement) return;

			const { duration, easing } = resolveSpringTransition({
				displacement,
				velocity: releaseArgs.velocity,
			});

			rootEl.style.setProperty("transition-duration", `${Math.round(duration)}ms`);
			rootEl.style.setProperty("transition-timing-function", easing);
		},
		[rootRef]
	);

	const resetReleaseTransition = useCallback(() => {
		const style = rootRef.current?.style;

		style?.removeProperty("transition-duration");
		style?.removeProperty("transition-timing-function");
	}, [rootRef]);

	/** Listeners added on touchstart are too late for Safari to let the swipe cancel its page scroll */
	const touchRef = useCallback(
		(el: HTMLElement | null) => {
			if (disabled || position === "center") return;
			el?.addEventListener("touchmove", keepTouchCancelable, { passive: false });
		},
		[disabled, position]
	);

	const handleTouchStart = (e: React.TouchEvent) => {
		if (disabled || position === "center") return;
		// Touch events of the overlays opened from this modal bubble through their portals,
		// so only the overlay on top handles them
		if (!overlayRef.current?.isDismissible()) return;
		// Modal released towards its closed position is already closing, so it can't be caught again
		if (!active) return;
		// Prevent swipe to close from happening when user is working with text selection
		if (window.getSelection()?.toString()) return;

		const rootEl = rootRef.current;
		const touch = e.targetTouches[0];
		let currentEl = e.target as HTMLElement | null;
		let overshoot = true;
		let contentScrolls = false;
		const scrollers: HTMLElement[] = [];

		while (currentEl && (currentEl === rootEl || rootEl?.contains(currentEl))) {
			if (
				canScrollWithDrag(currentEl, { axis: "x" }) ||
				canScrollWithDrag(currentEl, { axis: "y" })
			) {
				scrollers.push(currentEl);
			}

			// Content that can scroll on the drag axis takes priority over the modal for the whole gesture,
			// scrolling on the perpendicular axis is resolved from the gesture direction instead
			if (canScrollWithDrag(currentEl, { axis, direction: closingSign })) contentScrolls = true;
			// Start dragging only when starting on static elements
			if (currentEl.matches("input,textarea")) return;
			// Content scrolling in the opposite direction takes priority over dragging past the open position
			if (canScrollWithDrag(currentEl, { axis, direction: -closingSign })) overshoot = false;

			currentEl = currentEl.parentElement;
		}

		// Prevent the drag handling when browser is trying to navigate to the previous or the next page
		if (axis === "x" && touch.clientX < EDGE_BOUNDARY) return;
		if (axis === "x" && touch.clientX > window.innerWidth - EDGE_BOUNDARY) return;

		// Measured before the state is replaced, a transition in flight resolves to its current position
		const rootStyle = rootEl && window.getComputedStyle(rootEl);
		const renderedOffset = rootStyle ? getRenderedOffset(rootStyle, { axis, closingSign }) : 0;
		const size = rootEl && rootStyle ? getClosingSize(rootEl, rootStyle, { axis, closingSign }) : 1;
		// Damped offset past the open position is converted back to the dragged distance
		const seed = renderedOffset < 0 ? undampOvershoot(renderedOffset) : renderedOffset;
		const origin = axis === "y" ? touch.clientY : touch.clientX;

		// The previous gesture can be left unresolved, e.g. when the modal stays open after a drag close
		stateRef.current = {
			...getInitialState(),
			origin,
			oppositeOrigin: axis === "y" ? touch.clientX : touch.clientY,
			previous: origin,
			seed,
			overshoot,
			contentScrolls,
			scrollers,
			size,
		};

		resetReleaseTransition();
		render();

		if (containerRef?.current) disableScroll();
		setDragging(true);
	};

	const handleTransitionEnd = (e: React.TransitionEvent) => {
		if (e.propertyName !== "transform") return;
		if (e.currentTarget !== e.target) return;

		resetReleaseTransition();
	};

	useEffect(() => () => clearTimeout(keepOpenTimerRef.current), []);

	// Modal always opens without the styles left from the swipe it was closed with
	useIsomorphicLayoutEffect(() => {
		if (!active) return;

		resetReleaseTransition();
		reset();
	}, [active, resetReleaseTransition, reset]);

	// Modal returns to its open position after the dragging class is removed,
	// so the transition is applied to the reset instead of snapping back
	useIsomorphicLayoutEffect(() => {
		if (dragging || !stateRef.current.returning) return;
		reset();
	}, [dragging, reset]);

	useEffect(() => {
		if (!dragging) return;

		let scrollLocks: ReturnType<typeof lockScroll>[] = [];

		const handleTouchMove = (e: TouchEvent) => {
			const state = stateRef.current;
			const touch = e.targetTouches[0];
			const coordinate = axis === "y" ? touch.clientY : touch.clientX;
			const oppositeCoordinate = axis === "y" ? touch.clientX : touch.clientY;
			const travel = Math.abs(coordinate - state.origin);
			const oppositeTravel = Math.abs(oppositeCoordinate - state.oppositeOrigin);

			// Resolve the gesture direction once, so scrolling the content on the perpendicular axis
			// doesn't move the modal and swiping the modal doesn't scroll the content.
			// The previous coordinate stays at the origin until then, so the swipe doesn't lose the travelled distance
			if (!state.intent) {
				if (Math.max(travel, oppositeTravel) < DIRECTION_THRESHOLD) return;

				const closing = (coordinate - state.origin) * closingSign > 0;
				// Modal caught while returning to its open position can be pushed back to it before its content scrolls
				const scrollsOpposite = !closing && !state.overshoot && state.seed <= 0;
				const scroll = travel <= oppositeTravel || state.contentScrolls || scrollsOpposite;

				state.intent = scroll ? "scroll" : "swipe";

				if (state.intent === "swipe") {
					// Browsers can scroll the content on the other axis or in the opposite direction in the middle of a swipe
					scrollLocks = state.scrollers.map((el) => lockScroll({ containerEl: el }));
					onDraggingChangeRef.current?.(true);
				}
			}

			if (state.intent === "scroll") return;

			// With the on-screen keyboard open, iOS Safari pans the page when the locked content has nothing to scroll,
			// so the swipe is not passed to the browser at all when it can still be canceled
			if (e.cancelable) e.preventDefault();

			// Positive when moving towards the closing direction
			const delta = (coordinate - state.previous) * closingSign;

			state.previous = coordinate;

			state.distance += delta;
			// Clamped at the open position when the content scrolls in that direction instead
			if (!state.overshoot) state.distance = Math.max(-state.seed, state.distance);
			state.samples.push({ time: e.timeStamp, coordinate });
			if (state.samples.length > VELOCITY_SAMPLES) state.samples.shift();

			// Touch events are dispatched once per frame, so the modal is moved right away without waiting for the next one
			render();
		};

		const handleTouchEnd = (e: TouchEvent) => {
			const state = stateRef.current;
			// Gesture taken over by the system, e.g. by an incoming call or a system swipe, is not released by the user,
			// so the modal returns to its open position instead of staying where the gesture has stopped
			const cancelled = e.type === "touchcancel";
			// Positive when moving towards the closing direction
			const velocity = cancelled ? 0 : getVelocity(state, e.timeStamp) * closingSign;
			// Modal closes when it would stop past the middle of its size after the release, like the iOS sheets.
			// Closed position can be further away than that size
			const projectedOffset = state.offset + velocity * PROJECTION_TIME;
			const rootSize = rootRef.current?.[axis === "y" ? "offsetHeight" : "offsetWidth"] ?? 0;

			const closing = !cancelled && state.intent === "swipe" && projectedOffset > rootSize / 2;

			state.returning = !closing;

			// Finger velocity doesn't match the damped movement past the open position, so it settles from rest
			setReleaseTransition({ closing, velocity: state.offset < 0 ? 0 : velocity });

			if (containerRef?.current) enableScroll();
			// Applied before the modal returns to its open position, so the stacked modals behind it animate too
			onDraggingChangeRef.current?.(false);
			setDragging(false);

			if (!closing) return;

			onCloseRef.current?.({ reason: "drag" });

			// Modal stays open when its active state is not updated in the close handler,
			// so it returns to its open position instead of staying where it was released
			keepOpenTimerRef.current = setTimeout(() => {
				if (!activeRef.current || stateRef.current !== state) return;

				setReleaseTransition({ closing: false, velocity: 0 });
				reset();
			}, KEEP_OPEN_TIMEOUT);
		};

		document.addEventListener("touchmove", handleTouchMove, { passive: false });
		document.addEventListener("touchend", handleTouchEnd, { passive: true });
		document.addEventListener("touchcancel", handleTouchEnd, { passive: true });

		return () => {
			scrollLocks.forEach((unlock) => unlock());
			document.removeEventListener("touchmove", handleTouchMove);
			document.removeEventListener("touchend", handleTouchEnd);
			document.removeEventListener("touchcancel", handleTouchEnd);
		};
	}, [
		dragging,
		axis,
		closingSign,
		containerRef,
		rootRef,
		onCloseRef,
		onDraggingChangeRef,
		render,
		reset,
		setReleaseTransition,
	]);

	return { dragging, touchRef, handleTouchStart, handleTransitionEnd };
};

export default useModalDrag;
