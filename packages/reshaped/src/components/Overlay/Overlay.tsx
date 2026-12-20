"use client";

import React from "react";
import { TrapFocus, classNames } from "@reshaped/utilities";
import {
	type FocusableElement,
	getSafeAreaVariables,
	getVirtualKeyboard,
	isVirtualKeyboardOnScreen,
	subscribeVirtualKeyboard,
	waitForVirtualKeyboardClose,
} from "@reshaped/utilities/internal";

import Portal from "@/components/_private/Portal";
import useHandlerRef from "@/hooks/useHandlerRef";
import useHotkeys from "@/hooks/useHotkeys";
import useIsDismissible from "@/hooks/useIsDismissible";
import useIsomorphicLayoutEffect from "@/hooks/useIsomorphicLayoutEffect";
import useScrollLock from "@/hooks/useScrollLock";
import useToggle from "@/hooks/useToggle";
import { checkTransitions } from "@/utilities/animation";
import type * as T from "./Overlay.types";
import s from "./Overlay.module.css";

const getKeyboardHeight = () => getVirtualKeyboard().height;
const getServerKeyboardHeight = () => 0;

const Overlay: React.FC<T.PrivateProps> = (props) => {
	const {
		active,
		children,
		transparent,
		blurred,
		overflow,
		onClose,
		onAfterClose,
		onAfterOpen,
		disableCloseOnClick,
		containerRef,
		contained,
		className,
		backdropClassName,
		instanceRef,
		attributes,
		onEnter,
		onExit,
		anchor,
		backdropStyle,
	} = props;

	// Selectors wrapped with refs to simplify working with useEffect dependency array
	const onCloseRef = useHandlerRef(onClose);
	const onAfterCloseRef = useHandlerRef(onAfterClose);
	const onAfterOpenRef = useHandlerRef(onAfterOpen);
	const onEnterRef = useHandlerRef(onEnter);
	const onExitRef = useHandlerRef(onExit);
	// Content animating itself in and out takes over the open and close transitions of the overlay
	const managed = Boolean(onEnter || onExit);
	// Overlay was shown and has to wait for the content to animate out before it's removed
	const shownRef = React.useRef(false);

	const [mounted, setMounted] = React.useState(false);
	const [animated, setAnimated] = React.useState(false);
	const [offset, setOffset] = React.useState([0, 0]);
	const rootRef = React.useRef<HTMLDivElement>(null);
	const backdropRef = React.useRef<HTMLDivElement>(null);
	const scopeRef = React.useRef<HTMLDivElement>(null);
	const contentRef = React.useRef<HTMLDivElement>(null);
	const { lockScroll, unlockScroll } = useScrollLock({ containerRef });
	// Only the height is used, so a viewport resize without the keyboard doesn't render the overlay again
	const keyboardHeight = React.useSyncExternalStore(
		subscribeVirtualKeyboard,
		getKeyboardHeight,
		getServerKeyboardHeight
	);

	// Store overflow value in case we override it when rendering inside containerRef
	const originalOverflowRef = React.useRef<string | null>(null);

	// Store mouseDown clicks that should close the overlay to then use it in mouseUp
	const isMouseDownValidRef = React.useRef(false);

	/**
	 * Separating rendered and visible states to make sure animation is triggered only once overlay was added to the dom.
	 * Overlay mounted as active always starts hidden, so it animates in the same way as when it's opened later
	 */
	const { active: rendered, activate: render, deactivate: remove } = useToggle(active || false);
	const { active: visible, activate: show, deactivate: hide } = useToggle(false);
	const isDismissible = useIsDismissible({ active, contentRef });
	const shouldBeContained = containerRef && contained !== false;
	const documentAnchored = anchor === "document" && !containerRef;

	const rootClassNames = classNames(
		s.root,
		visible && s["--visible"],
		transparent && s["--click-through"],
		blurred && s["--blurred"],
		animated && s["--animated"],
		shouldBeContained && s["--contained"],
		overflow === "auto" && s["--overflow-auto"],
		managed && s["--managed"],
		documentAnchored && s["--document"],
		className
	);

	const backdropClassNames = classNames(
		s.backdrop,
		visible && s["--visible"],
		transparent && s["--click-through"],
		animated && s["--animated"],
		shouldBeContained && s["--contained"],
		backdropClassName
	);

	const isInsideContent = (el: HTMLElement) => {
		// Clicked on another portal rendered above the overlay so it's considered as a part of the modal
		if (!scopeRef.current?.contains(el)) return true;
		// Content can render its own layers covering the overlay, e.g. the scroll container of the swipeable modals
		if (el.hasAttribute?.("data-rs-overlay-outside")) return false;

		if (el === contentRef.current && el.firstElementChild) return false;
		return Boolean(contentRef.current?.contains(el));
	};

	const close = React.useCallback(
		(args: { reason: T.CloseReason }) => {
			if (!visible || !isDismissible()) return;

			if (originalOverflowRef.current && containerRef?.current) {
				containerRef.current.style.overflow = originalOverflowRef.current;
				originalOverflowRef.current = null;
			}

			onCloseRef.current?.({ reason: args.reason });
		},
		[visible, isDismissible, onCloseRef, containerRef]
	);

	const handleMouseDown = (event: React.MouseEvent<HTMLElement>) => {
		isMouseDownValidRef.current = !isInsideContent(event.target as HTMLElement);
	};

	const handleMouseUp = (event: React.MouseEvent<HTMLElement>) => {
		const isMouseUpValid = !isInsideContent(event.target as HTMLElement);
		const shouldClose = isMouseDownValidRef.current && isMouseUpValid && !transparent;

		if (!shouldClose || disableCloseOnClick) return;

		close({ reason: "overlay-click" });
	};

	const handleAfterClose = React.useCallback(() => {
		setAnimated(false);

		if (visible) {
			onAfterOpenRef.current?.();
			return;
		}

		unlockScroll();
		remove();
		onAfterCloseRef.current?.();
	}, [visible, onAfterOpenRef, onAfterCloseRef, unlockScroll, remove]);

	const handleAfterCloseRef = useHandlerRef(handleAfterClose);

	const handleTransitionEnd = (e: React.TransitionEvent) => {
		if (managed || e.propertyName !== "opacity" || e.target !== e.currentTarget) return;
		handleAfterClose();
	};

	useHotkeys(
		{
			Escape: () => close({ reason: "escape-key" }),
		},
		[close]
	);

	/**
	 * Rendering and showing the overlay is handled in the layout effects, so their state updates are applied synchronously.
	 * Updates coming from the regular effects are deferred and could leave the overlay hidden for another frame
	 */
	useIsomorphicLayoutEffect(() => {
		if (checkTransitions()) setAnimated(true);
		if (active && !rendered) render();
		if (!active && rendered) hide();
	}, [active, render, hide, rendered]);

	/**
	 * Hidden overlay is removed once its close transition ends, or right away when there is no transition to wait for:
	 * when the transitions are disabled or when it's closed before its open transition has started
	 */
	useIsomorphicLayoutEffect(() => {
		const rootEl = rootRef.current;
		if (active || visible || !rendered || !rootEl) return;

		// Content animating itself out removes the overlay once it's done, see below
		if (managed) {
			if (!shownRef.current) handleAfterClose();
			return;
		}

		const transitioning = rootEl.getAnimations?.().some((animation) => {
			return animation instanceof CSSTransition && animation.transitionProperty === "opacity";
		});

		if (!transitioning) handleAfterClose();
	}, [active, visible, rendered, handleAfterClose, managed]);

	/**
	 * Content animating itself in and out resolves the open and close transitions of the overlay.
	 * Overlay opened again while it's closing waits for the content to animate out first, same as for its own transition
	 */
	React.useEffect(() => {
		if (!managed || !rendered) return;

		let cancelled = false;

		if (visible) {
			shownRef.current = true;
			Promise.resolve(onEnterRef.current?.()).then(() => {
				if (!cancelled) onAfterOpenRef.current?.();
			});
		} else if (shownRef.current) {
			shownRef.current = false;
			Promise.resolve(onExitRef.current?.()).then(() => {
				if (!cancelled) handleAfterCloseRef.current?.();
			});
		}

		return () => {
			cancelled = true;
		};
	}, [managed, rendered, visible, onEnterRef, onExitRef, onAfterOpenRef, handleAfterCloseRef]);

	// Applied before the overlay is shown, so it's rendered with the container offset from its first frame
	useIsomorphicLayoutEffect(() => {
		const containerEl = containerRef?.current;
		if (!rendered || !mounted || !containerEl) return;

		originalOverflowRef.current = containerEl.style.overflow;

		containerEl.style.setProperty("overflow", "hidden");
		setOffset([containerEl.scrollLeft, containerEl.scrollTop]);
	}, [rendered, mounted, containerRef]);

	const reveal = React.useCallback(() => {
		// Resolving the layout applies the hidden styles of the rendered overlay,
		// so its transition starts in the same frame instead of waiting for the next ones
		rootRef.current?.getBoundingClientRect();
		show();
	}, [show]);

	// Show overlay after it was rendered
	useIsomorphicLayoutEffect(() => {
		if (!rendered || !mounted) return;
		if (!transparent) lockScroll();

		// Overlay opened over the on-screen keyboard is shown once its focus is trapped, see below
		if (!isVirtualKeyboardOnScreen()) reveal();
	}, [rendered, mounted, reveal, lockScroll, transparent]);

	React.useEffect(() => {
		if (!rendered || !contentRef.current) return;

		const trapFocus = new TrapFocus();

		trapFocus.trap(contentRef.current, {
			initialFocusEl: contentRef.current.querySelector("[role=dialog][tabindex='-1']") as
				| FocusableElement
				| undefined,
		});

		return () => trapFocus.release();
	}, [rendered]);

	/**
	 * On-screen keyboard slides out when the overlay takes the focus from its field or when the field is blurred to open it,
	 * and its height is reported until it has gone. Overlay waits for it instead of opening over the closing keyboard,
	 * so the content positioned against the visible area doesn't move right after it's shown.
	 * Runs after the focus is trapped and shows the overlay right away when the keyboard stays or isn't open.
	 * Field outside of the overlay can keep the focus after it's trapped, when the overlay content mounts later
	 * or the field is blurred after the overlay is opened, so the keyboard is still waited for in that case
	 */
	React.useEffect(() => {
		if (!rendered || !mounted) return;
		return waitForVirtualKeyboardClose(reveal, { container: contentRef.current });
	}, [rendered, mounted, reveal]);

	/**
	 * iOS Safari tints its toolbars with the color of the fixed elements attached to the screen edges,
	 * so the backdrop is positioned absolutely there and is aligned with the viewport manually.
	 * It bleeds under the browser toolbars with its shadow, which doesn't change its position.
	 * Page scroll is locked with overflow only on iOS, so the scroll position stays the same while it's rendered
	 */
	useIsomorphicLayoutEffect(() => {
		// Backdrop is only in the dom once the overlay is rendered and mounted
		const backdropEl = backdropRef.current;
		if (!backdropEl || shouldBeContained) return;

		const style = window.getComputedStyle(backdropEl);
		if (style.position !== "absolute") return;

		backdropEl.style.setProperty("top", "0px");
		backdropEl.style.setProperty("left", "0px");

		const rect = backdropEl.getBoundingClientRect();
		backdropEl.style.setProperty("top", `${-rect.top}px`);
		backdropEl.style.setProperty("left", `${-rect.left}px`);
	}, [rendered, mounted, shouldBeContained]);

	// Unlock scroll on unmount
	React.useEffect(() => {
		return () => unlockScroll();
	}, [unlockScroll]);

	useIsomorphicLayoutEffect(() => {
		setMounted(true);
	}, []);

	React.useImperativeHandle(
		instanceRef,
		() => ({
			setOpacity: (value: number) => {
				if (transparent) return;
				// Applied directly to the backdrop element to keep the style recalculation scoped to it
				backdropRef.current?.style.setProperty("--rs-overlay-backdrop-opacity", `${value}`);
			},
			isDismissible,
		}),
		[transparent, isDismissible]
	);

	if (!rendered || !mounted) return null;

	const offsetStyle = {
		"--rs-overlay-offset-x": containerRef ? `${offset[0]}px` : undefined,
		"--rs-overlay-offset-y": containerRef ? `${offset[1]}px` : undefined,
	} as React.CSSProperties;

	/**
	 * Document anchored root covers the whole page, so the content under the browser toolbars is a part of it.
	 * Page size is resolved on every render, same as in React Aria
	 */
	let pageStyle: React.CSSProperties | undefined;
	if (documentAnchored) {
		const scrollingEl = document.scrollingElement || document.documentElement;
		pageStyle = {
			"--rs-overlay-page-width": `${scrollingEl.scrollWidth}px`,
			"--rs-overlay-page-height": `${scrollingEl.scrollHeight}px`,
		} as React.CSSProperties;
	}

	// Safe area of the viewport, covering the on-screen keyboard, for the content to keep clear of
	const rootStyle = {
		...offsetStyle,
		...pageStyle,
		...(shouldBeContained ? undefined : getSafeAreaVariables(keyboardHeight)),
	} as React.CSSProperties;

	return (
		<Portal targetRef={containerRef}>
			{/* Rendered outside the root to avoid being a part of its fixed container */}
			<div
				className={backdropClassNames}
				style={{ ...offsetStyle, ...backdropStyle }}
				ref={backdropRef}
				aria-hidden="true"
			/>
			<Portal.Scope scopeRef={scopeRef}>
				{(ref) => (
					<div
						{...attributes}
						ref={(node) => {
							rootRef.current = node;
							ref.current = node;
						}}
						style={rootStyle}
						// Clicking the backdrop is a pointer shortcut, keyboard users close it with Escape
						role="presentation"
						tabIndex={-1}
						className={rootClassNames}
						onMouseDown={handleMouseDown}
						onMouseUp={handleMouseUp}
						onTransitionEnd={handleTransitionEnd}
					>
						<div className={s.wrapper}>
							<div className={s.inner}>
								<div className={s.content} ref={contentRef}>
									{typeof children === "function" ? children({ active: visible }) : children}
								</div>
							</div>
						</div>
					</div>
				)}
			</Portal.Scope>
		</Portal>
	);
};

Overlay.displayName = "Overlay";

/** Overlay with the props used by the components built on top of it */
export const PrivateOverlay = Overlay;

export default Overlay as React.FC<T.Props>;
