"use client";

import React from "react";
import { isIOS } from "@reshaped/utilities/internal";

import type { OverlayInstance } from "@/components/Overlay";
import useHandlerRef from "@/hooks/useHandlerRef";
import { checkTransitions } from "@/utilities/animation";
import type * as T from "./Modal.types";

/**
 * Swipe gesture of the modals attached to the screen edges, built with native scrolling like the React Aria Sheet.
 *
 * The modal is rendered in a stage the size of its frame (the viewport, or the container for the contained modals),
 * placed inside a scroll container twice the size of the frame on the swipe axis.
 * Scrolling slides the stage in and out of the frame, so the browser drives the gesture natively,
 * and the snap points at both ends of the scroll container resolve where the modal rests after the release.
 *
 * - Opening and closing scroll the modal in and out with the browser smooth scrolling
 * - Modal swiped out of the frame is detected with an IntersectionObserver and closed
 * - Backdrop opacity follows the modal with a view timeline, or with a scroll listener in browsers without them
 */

/** Screen edge the modal is attached to and slides out to */
export type SheetSide = "bottom" | "left" | "right";
type Axis = "x" | "y";

/** Time in ms given to the close handler to update the active state before the modal returns to its open position */
const KEEP_OPEN_TIMEOUT = 100;
/** Time in ms the scroll has to stay still to be treated as finished in browsers without the scrollend event */
const SCROLL_END_DELAY = 150;
/** Longest time in ms to wait for a scroll animation, in case the browser doesn't report its end */
const SCROLL_TIMEOUT = 1500;

/**
 * iOS Safari renders the page further than the large viewport under its bottom toolbar,
 * so the closed modal is moved further down to be fully hidden. Same value as in React Aria
 */
const IOS_TOOLBAR_PADDING = "calc(100lvh - 100svh + 58px)";

export const getSheetSide = (position: T.Position, rtl: boolean): SheetSide => {
	if (position === "bottom") return "bottom";
	return (position === "start") !== rtl ? "left" : "right";
};

const getAxis = (side: SheetSide): Axis => (side === "bottom" ? "y" : "x");

/**
 * Bottom and right side modals rest at the end of the scroll container and are closed at its start,
 * so they slide out towards the end of the screen. Left side modals are the other way around
 */
const restsAtScrollEnd = (side: SheetSide) => side !== "left";

const getScroll = (el: HTMLElement, axis: Axis) => (axis === "y" ? el.scrollTop : el.scrollLeft);

const getMaxScroll = (el: HTMLElement, axis: Axis) => {
	return axis === "y" ? el.scrollHeight - el.clientHeight : el.scrollWidth - el.clientWidth;
};

const getOpenScroll = (el: HTMLElement, side: SheetSide) => {
	return restsAtScrollEnd(side) ? getMaxScroll(el, getAxis(side)) : 0;
};

const getClosedScroll = (el: HTMLElement, side: SheetSide) => {
	return restsAtScrollEnd(side) ? 0 : getMaxScroll(el, getAxis(side));
};

const setScroll = (el: HTMLElement, axis: Axis, value: number, smooth?: boolean) => {
	const behavior: ScrollBehavior = smooth ? "smooth" : "instant";
	el.scrollTo(axis === "y" ? { top: value, behavior } : { left: value, behavior });
};

/**
 * Part of the modal that slid in from the screen edge, from 0 when it's closed to 1 when it's open,
 * including the distance between the modal and the screen edge.
 * Resolved from the rendered position of the modal against its frame
 */
export const getSheetOpenFraction = (el: HTMLElement, position: T.Position) => {
	const frameEl = el.closest<HTMLElement>("[data-rs-modal-frame]");
	if (!el.isConnected || !frameEl) return 0;

	const style = window.getComputedStyle(el);
	const side = getSheetSide(position, style.direction === "rtl");
	const rect = el.getBoundingClientRect();
	const frameRect = frameEl.getBoundingClientRect();
	let visible: number;
	let size: number;

	if (side === "bottom") {
		visible = frameRect.bottom - rect.top;
		size = rect.height + (parseFloat(style.bottom) || 0);
	} else if (side === "right") {
		visible = frameRect.right - rect.left;
		size = rect.width + (parseFloat(style.right) || 0);
	} else {
		visible = rect.right - frameRect.left;
		size = rect.width + (parseFloat(style.left) || 0);
	}

	return Math.min(1, Math.max(0, visible / Math.max(1, size)));
};

/**
 * Moves the closed modal right next to the frame edge, so the open animation doesn't spend its time
 * scrolling the stage while the modal is still outside of the screen. Snapping is disabled for the jump,
 * so the browser doesn't pull it back to the snap point. Returns whether it moved
 */
const skipOffscreenTravel = (args: {
	scrollerEl: HTMLElement;
	el: HTMLElement;
	frameEl: HTMLElement;
	side: SheetSide;
	padding: number;
}) => {
	const { scrollerEl, el, frameEl, side, padding } = args;
	const rect = el.getBoundingClientRect();
	const frameRect = frameEl.getBoundingClientRect();
	let delta = 0;

	if (side === "bottom") delta = Math.max(0, rect.top - frameRect.bottom - padding);
	if (side === "right") delta = Math.max(0, rect.left - frameRect.right);
	if (side === "left") delta = Math.min(0, rect.right - frameRect.left);
	if (!delta) return false;

	scrollerEl.style.scrollSnapType = "none";
	if (getAxis(side) === "y") scrollerEl.scrollTop += delta;
	else scrollerEl.scrollLeft += delta;

	return true;
};

/** Calls back once the scroll animation of the element has ended, returns a cancel function */
const waitForScrollEnd = (el: HTMLElement, callback: () => void) => {
	let delayTimer: ReturnType<typeof setTimeout> | undefined;
	const supportsScrollEnd = "onscrollend" in window;

	const cancel = () => {
		clearTimeout(delayTimer);
		clearTimeout(timeoutTimer);
		el.removeEventListener("scrollend", finish);
		el.removeEventListener("scroll", handleScroll);
	};
	const finish = () => {
		cancel();
		callback();
	};
	const handleScroll = () => {
		clearTimeout(delayTimer);
		delayTimer = setTimeout(finish, SCROLL_END_DELAY);
	};

	const timeoutTimer = setTimeout(finish, SCROLL_TIMEOUT);

	if (supportsScrollEnd) {
		el.addEventListener("scrollend", finish);
	} else {
		el.addEventListener("scroll", handleScroll, { passive: true });
		handleScroll();
	}

	return cancel;
};

/**
 * View timelines let the backdrop follow the modal on every frame of the gesture without a scroll listener.
 * Backdrop isn't a descendant of the modal, so the timeline names are hoisted to the root element with timeline-scope
 */
export const supportsSheetTimeline = () => {
	return (
		typeof CSS !== "undefined" &&
		typeof CSS.supports === "function" &&
		CSS.supports("animation-timeline: view()") &&
		CSS.supports("timeline-scope: --rs-modal")
	);
};

const timelines = new Set<string>();
let originalTimelineScope = "";

const applyTimelineScope = () => {
	const style = document.documentElement.style;
	const names = [originalTimelineScope, ...timelines].filter(Boolean);

	if (names.length) style.setProperty("timeline-scope", names.join(", "));
	else style.removeProperty("timeline-scope");
};

const registerTimeline = (name: string) => {
	if (!timelines.size) {
		originalTimelineScope = document.documentElement.style.getPropertyValue("timeline-scope");
	}

	timelines.add(name);
	applyTimelineScope();

	return () => {
		timelines.delete(name);
		applyTimelineScope();
	};
};

const useModalSheet = (args: {
	id: string;
	/** Modal is attached to a screen edge and uses the swipe gesture structure */
	enabled: boolean;
	position: T.Position;
	rtl: boolean;
	active?: boolean;
	/** Swipe gesture is disabled, the modal still scrolls in and out programmatically */
	disabled?: boolean;
	/** Frame covers the viewport and the overlay is positioned against the document */
	documentAnchored: boolean;
	transparentOverlay?: boolean;
	scrollerRef: React.RefObject<HTMLDivElement | null>;
	rootRef: React.RefObject<HTMLElement | null>;
	overlayRef: React.RefObject<OverlayInstance | null>;
	onClose?: T.Props["onClose"];
	/** Called on every scroll of the modal, e.g. to move the modals stacked behind it */
	onScroll?: () => void;
}) => {
	const { id, enabled, position, rtl, active, documentAnchored, transparentOverlay } = args;
	const { scrollerRef, rootRef, overlayRef } = args;
	const side = getSheetSide(position, rtl);
	const onCloseRef = useHandlerRef(args.onClose);
	const onScrollRef = useHandlerRef(args.onScroll);
	const activeRef = React.useRef(active);
	activeRef.current = active;
	const frameRef = React.useRef<HTMLDivElement | null>(null);
	/** Modal is at least partially inside its frame */
	const visibleRef = React.useRef(false);
	/** Resolves the close animation once the modal has left its frame */
	const hiddenCallbackRef = React.useRef<(() => void) | null>(null);
	const keepOpenTimerRef = React.useRef<ReturnType<typeof setTimeout>>(undefined);
	/**
	 * Modal has started scrolling in. Earlier scrolls, like the focus moved into the modal before it has entered,
	 * are reset by the enter animation and aren't treated as the swipe gesture
	 */
	const enteringRef = React.useRef(false);
	const [timelineSupported] = React.useState(supportsSheetTimeline);
	const timeline = enabled && timelineSupported && !transparentOverlay;
	const timelineName = `--rs-modal-${id.replace(/[^\w-]/g, "")}`;
	const iosPadding = enabled && documentAnchored && side === "bottom" && isIOS();

	/** Distance in px the closed modal is moved past the frame edge, used for hiding it under the iOS toolbar */
	const getPadding = () => {
		const stageEl = scrollerRef.current?.querySelector<HTMLElement>("[data-rs-modal-stage]");
		const frameEl = frameRef.current;
		if (!stageEl || !frameEl || side !== "bottom") return 0;

		return Math.max(0, stageEl.offsetTop - frameEl.clientHeight);
	};

	const scrollToOpen = (smooth: boolean) => {
		const scrollerEl = scrollerRef.current;
		if (!scrollerEl) return;

		setScroll(scrollerEl, getAxis(side), getOpenScroll(scrollerEl, side), smooth);
	};

	/**
	 * Mount-time setup, applied from the frame ref so it runs once the overlay has rendered the modal.
	 * Children refs are attached before the frame ref, so the scroller and the modal are available here
	 */
	const setup = (frameEl: HTMLDivElement) => {
		const scrollerEl = scrollerRef.current;
		const el = rootRef.current;
		if (!scrollerEl || !el) return;

		const cleanups: (() => void)[] = [];
		const axis = getAxis(side);

		/**
		 * Frame covering the viewport is aligned with it manually, since the overlay is positioned against the document.
		 * Its width excludes the scrollbar gutter, same as the fixed overlay
		 */
		if (documentAnchored) {
			const align = () => {
				frameEl.style.setProperty("top", "0px");
				frameEl.style.setProperty("left", "0px");
				frameEl.style.setProperty("width", `${document.documentElement.clientWidth}px`);

				const rect = frameEl.getBoundingClientRect();
				frameEl.style.setProperty("top", `${-rect.top}px`);
				frameEl.style.setProperty("left", `${-rect.left}px`);
			};

			align();
			window.addEventListener("resize", align);
			cleanups.push(() => window.removeEventListener("resize", align));
		}

		// Modal closed towards the start of the scroll axis mounts in its open position, so it's moved out first
		setScroll(scrollerEl, axis, getClosedScroll(scrollerEl, side));

		if (timeline) cleanups.push(registerTimeline(timelineName));
		if (!timeline && !transparentOverlay) overlayRef.current?.setOpacity(0);

		const handleScroll = () => {
			onScrollRef.current?.();
			if (timeline || transparentOverlay) return;
			overlayRef.current?.setOpacity(getSheetOpenFraction(el, position));
		};

		scrollerEl.addEventListener("scroll", handleScroll, { passive: true });
		cleanups.push(() => scrollerEl.removeEventListener("scroll", handleScroll));

		/**
		 * Modal swiped out of its frame is closed right away, even while the finger is still down, same as in React Aria.
		 * The observer reports it only once it's fully hidden, including the area under the iOS toolbar
		 */
		let entered = false;
		const observer = new IntersectionObserver(
			(entries) => {
				const entry = entries[entries.length - 1];
				visibleRef.current = entry.intersectionRatio > 0;
				if (!enteringRef.current) return;

				if (visibleRef.current) {
					entered = true;
					return;
				}

				if (!entered) return;

				hiddenCallbackRef.current?.();
				hiddenCallbackRef.current = null;

				if (!activeRef.current) return;

				onCloseRef.current?.({ reason: "drag" });

				// Modal stays open when its active state is not updated in the close handler,
				// so it returns to its open position instead of staying outside of the screen
				clearTimeout(keepOpenTimerRef.current);
				keepOpenTimerRef.current = setTimeout(() => {
					if (activeRef.current && scrollerEl.isConnected) scrollToOpen(checkTransitions());
				}, KEEP_OPEN_TIMEOUT);
			},
			{ root: frameEl, threshold: [0, 1], rootMargin: `0px 0px ${getPadding()}px 0px` }
		);

		observer.observe(el);
		cleanups.push(() => observer.disconnect());

		return () => cleanups.forEach((cleanup) => cleanup());
	};

	const setupRef = useHandlerRef(setup);
	const cleanupRef = React.useRef<(() => void) | undefined>(undefined);

	const frameRefCallback = React.useCallback(
		(el: HTMLDivElement | null) => {
			cleanupRef.current?.();
			cleanupRef.current = undefined;
			frameRef.current = el;
			visibleRef.current = false;
			enteringRef.current = false;

			if (el && enabled) cleanupRef.current = setupRef.current?.(el);
		},
		// Setup is applied again when the gesture structure changes
		// oxlint-disable-next-line react-hooks/exhaustive-deps
		[enabled, side, documentAnchored, timeline, transparentOverlay, setupRef]
	);

	React.useEffect(() => () => clearTimeout(keepOpenTimerRef.current), []);

	/**
	 * Scrolls the modal in once the overlay is shown.
	 * Focus moved into the modal before it has entered can scroll it into view, so it starts from the closed position again
	 */
	const onEnter = () => {
		const scrollerEl = scrollerRef.current;
		const el = rootRef.current;
		const frameEl = frameRef.current;
		if (!enabled || !scrollerEl || !el || !frameEl) return;

		const axis = getAxis(side);
		const animate = checkTransitions();
		const closed = getClosedScroll(scrollerEl, side);
		const jumped = Math.abs(getScroll(scrollerEl, axis) - closed) > 1;

		setScroll(scrollerEl, axis, closed);

		const skipped =
			animate && skipOffscreenTravel({ scrollerEl, el, frameEl, side, padding: getPadding() });

		if (!animate) {
			enteringRef.current = true;
			scrollToOpen(false);
			return;
		}

		return new Promise<void>((resolve) => {
			const start = () => {
				enteringRef.current = true;
				scrollToOpen(true);
				waitForScrollEnd(scrollerEl, () => {
					if (skipped) scrollerEl.style.removeProperty("scroll-snap-type");

					/**
					 * Scrolling an element of the modal into view, e.g. with the focus or the screen reader cursor,
					 * interrupts the animation and can leave the modal between its snap points while snapping is disabled.
					 * Modal swiped out while it was opening stays closed
					 */
					const position = getScroll(scrollerEl, getAxis(side));
					const open = getOpenScroll(scrollerEl, side);
					const closed = getClosedScroll(scrollerEl, side);
					if (Math.abs(position - open) > 1 && Math.abs(position - closed) > 1) scrollToOpen(true);

					resolve();
				});
			};

			// Jumping and smooth scrolling in the same task can leave the browser at the jumped-to position
			if (jumped || skipped) requestAnimationFrame(start);
			else start();
		});
	};

	/** Scrolls the modal out once the overlay is hidden, unless it was already swiped out */
	const onExit = () => {
		const scrollerEl = scrollerRef.current;
		if (!enabled || !scrollerEl || !visibleRef.current) return;

		const animate = checkTransitions();
		setScroll(scrollerEl, getAxis(side), getClosedScroll(scrollerEl, side), animate);
		if (!animate) return;

		return new Promise<void>((resolve) => {
			let cancelScrollEnd = () => {};
			const finish = () => {
				hiddenCallbackRef.current = null;
				cancelScrollEnd();
				resolve();
			};

			hiddenCallbackRef.current = finish;
			cancelScrollEnd = waitForScrollEnd(scrollerEl, finish);
		});
	};

	const frameStyle = {
		"--rs-modal-sheet-padding": iosPadding ? IOS_TOOLBAR_PADDING : "0px",
	} as React.CSSProperties;

	const axis = getAxis(side);
	const exitsTowardsEnd = restsAtScrollEnd(side);

	/** Modal is the subject of the view timeline, the inset crops the scroll container to its visible frame */
	const rootStyle = timeline
		? ({
				"--rs-modal-timeline": timelineName,
				viewTimelineAxis: axis,
				viewTimelineInset: exitsTowardsEnd ? "0 50%" : "50% 0",
			} as React.CSSProperties)
		: undefined;

	/**
	 * Modals closing towards the end edge enter through the end of the visible frame,
	 * the left side modal leaves through its start, so its range is reversed
	 */
	const backdropStyle = timeline
		? ({
				"--rs-modal-timeline": timelineName,
				"--rs-modal-timeline-range": exitsTowardsEnd ? "entry 0% entry 100%" : "exit 0% exit 100%",
				"--rs-modal-timeline-direction": exitsTowardsEnd ? "normal" : "reverse",
			} as React.CSSProperties)
		: undefined;

	return {
		side,
		axis,
		timeline,
		frameRef: frameRefCallback,
		frameStyle,
		rootStyle,
		backdropStyle,
		onEnter,
		onExit,
	};
};

export default useModalSheet;
