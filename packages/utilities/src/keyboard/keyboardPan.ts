import { checkKeyboardMode } from "@/a11y";
import { StyleCache } from "@/css";
import { canScrollWithDrag } from "@/dom";
import { getViewportScroller } from "@/scroll/lockSafari";
import {
	getVirtualKeyboard,
	isKeyboardField,
	isKeyboardOpen,
	subscribeVirtualKeyboard,
} from "./virtualKeyboard";

const REVEAL_GAP = 16;

/** Px a touch moves before it counts as a drag, so taps with a small move still click */
const DRAG_THRESHOLD = 6;

/** Zoomed page is left to the browser, since Safari moves it around the field */
const getField = (field: EventTarget | null = document.activeElement) =>
	isKeyboardField(field) && window.visualViewport?.scale === 1 ? field : null;

const getPath = (el: Element | null, pageEl = getViewportScroller()): HTMLElement[] =>
	el && el !== pageEl ? [el as HTMLElement, ...getPath(el.parentElement, pageEl)] : [];

const isContainer = (el: Element) => /auto|scroll/.test(window.getComputedStyle(el).overflowY);

const getContainers = (field: Element) => getPath(field.parentElement).filter(isContainer);

/**
 * iOS moves even the locked page for the focused field, together with the modals opened over it.
 * While the page is locked, this keeps it in place and scrolls the field above the keyboard in its containers instead.
 */
export const preventKeyboardPan = () => {
	const spaceStyles = new StyleCache();
	const dragStyles = new StyleCache();
	/** Line is the distance from the top of the field to the press */
	let press: { x: number; y: number; field?: HTMLElement; line: number } | undefined;
	/** Page scroll to restore after moving it for a field its containers can't reveal */
	let restY: number | null = null;
	/** Page scroll to keep while the field stays focused without the keyboard, with keyboardTop after leaving for another app */
	let kept: { y: number; keyboardTop?: number } | null = null;

	/** Safari versions follow either the first or the last focus call for the field, so it's called both before and after Safari's own */
	const focusInPlace = (field: HTMLElement | null) => field?.focus({ preventScroll: true });

	/** Focusing the active field again only updates the options, without events or moving the caret */
	const hold = () => focusInPlace(getField());

	/** Safari drops its own focus call when the focus moves during focusout */
	const handleFocusOut = (e: FocusEvent) => focusInPlace(getField(e.relatedTarget));

	/** Safari only places the caret in the tapped field when it's focused before focusout and has no selection */
	const handleMouseDown = (e: MouseEvent) => {
		const field = getField(press?.field);
		if (e.defaultPrevented || !field || field === document.activeElement) return;

		focusInPlace(field);
		document.getSelection()?.removeAllRanges();
	};

	const scrollPage = (top: number) => {
		if (kept) kept.y = top;
		window.scrollTo({ top, behavior: "instant" });
	};

	const restorePage = () => {
		if (restY === null) return;
		scrollPage(restY);
		restY = null;
	};

	/** Safari moves the page without any event when it reopens the keyboard after switching apps, so it's scrolled back after */
	const handleVisibilityChange = () => {
		if (!document.hidden) return;
		kept = getField() ? { y: window.scrollY, keyboardTop: getVirtualKeyboard().top } : null;
	};

	const handleScroll = () => {
		if (kept && window.scrollY !== kept.y && getField()) scrollPage(kept.y);
	};

	/** Lets the container scroll its end above the keyboard, unless its own scroll padding already covers it */
	const addSpace = (el: HTMLElement, covered: number) => {
		const { scrollTop } = el;
		spaceStyles.reset(el);

		const { paddingBottom, scrollPaddingBottom } = window.getComputedStyle(el);
		const space = covered - (parseFloat(scrollPaddingBottom) || 0);
		const { clientHeight } = el;
		if (space <= 0) return;

		spaceStyles.set(el, {
			paddingBottom: `${parseFloat(paddingBottom) + space}px`,
			scrollPaddingBottom: `${covered}px`,
		});

		// Container sized by its content grows with the padding instead of scrolling further
		if (el.clientHeight !== clientHeight) spaceStyles.reset(el);
		// Measuring without the space moves the content back
		el.scrollTop = scrollTop;
	};

	/** Scrolls the pressed line, or the field, to the middle of the visible area when it's covered */
	const reveal = () => {
		const field = getField();
		if (!field) return;

		const keyboard = getVirtualKeyboard();
		// Safari returns wrong positions for a while after the keyboard is reopened
		if (kept?.keyboardTop === keyboard.top) return;

		restorePage();

		// Resized page already ends above the keyboard
		const keyboardTop = keyboard.height ? keyboard.top : Infinity;

		/** Whole field, or only the pressed line or its start when the field is multiline or too tall */
		const getLine = (visibleHeight: number) => {
			const rect = field.getBoundingClientRect();
			const multiline = !(field instanceof HTMLInputElement);
			const pressedLine = multiline && press?.field === field ? press.line : null;
			if (pressedLine === null && rect.height + REVEAL_GAP <= visibleHeight) return rect;

			const center = rect.top + (pressedLine ?? 0);
			return {
				top: Math.max(rect.top, center - REVEAL_GAP),
				bottom: Math.min(rect.bottom, center + REVEAL_GAP),
			};
		};

		let revealed = false;
		getContainers(field).forEach((el) => {
			const rect = el.getBoundingClientRect();
			const style = window.getComputedStyle(el);
			const end = rect.bottom - parseFloat(style.borderBottomWidth);
			addSpace(el, end - keyboardTop);

			const top = Math.max(0, rect.top);
			// Scroll padding is covered by the content sticking to the end of the container
			const bottom = Math.min(end - (parseFloat(style.scrollPaddingBottom) || 0), keyboardTop);
			const line = getLine(bottom - top);
			const above = field.getBoundingClientRect().bottom < top + REVEAL_GAP;
			if (above || line.bottom > bottom) {
				el.scrollTop += (line.top + line.bottom - top - bottom) / 2;
			}
			if (getLine(bottom - top).bottom <= bottom) revealed = true;
		});

		// Going further than the keyboard height makes Safari resize the viewport
		const { bottom } = getLine(keyboardTop);
		if (revealed || bottom <= keyboardTop) return;

		restY = window.scrollY;
		scrollPage(restY + Math.min(bottom + REVEAL_GAP - keyboardTop, keyboard.height));
	};

	const observer = new ResizeObserver(() => {
		reveal();
		// Containers can only scroll once they have the space for the keyboard
		containDrags(getField());
	});

	/** Safari resizes fixed containers up to 400ms after the page, so the field is revealed on every resize */
	const trackField = () => {
		const field = getField();
		observer.disconnect();
		if (!field || !(isKeyboardOpen() || checkKeyboardMode())) return;

		[document.documentElement, ...getContainers(field)].forEach((el) => {
			observer.observe(el, { box: "border-box" });
		});
	};

	const handleFocusIn = () => {
		kept = null;
		// Safari ignores the calls made while the app focuses a contenteditable
		queueMicrotask(hold);
		// Keyboard that is already open doesn't report the next field
		trackField();
	};

	/** Keeps drags in the outermost scrollable container, since Safari passes them on to the page */
	const containDrags = (target: Element | null) => {
		if (!getField() || !isKeyboardOpen()) return;

		const containers = [...getPath(target).filter(isContainer), document.body];
		const scrollable = containers.filter((el) => canScrollWithDrag(el, { axis: "y" }));
		const outermost = containers.indexOf(scrollable[scrollable.length - 1]);

		containers.forEach((el, index) => {
			dragStyles.reset(el);
			if (index === outermost) dragStyles.set(el, { overscrollBehavior: "contain" });
			if (index > outermost) dragStyles.set(el, { touchAction: "pan-x pinch-zoom" });
		});
	};

	const handleInput = () => containDrags(getField());

	/** Safari can move the mouse event to the field next to the finger, and long presses only have the pointer one */
	const handlePress = (e: MouseEvent) => {
		const { target } = e;
		if (!(target instanceof Element)) return;

		// Everything inside a contenteditable is editable, but only its root can be focused
		const field = getPath(target).find(
			(el) => isKeyboardField(el) && !isKeyboardField(el.parentElement)
		);
		const line = field ? e.clientY - field.getBoundingClientRect().top : 0;

		press = { x: e.clientX, y: e.clientY, field, line };
		containDrags(target);
	};

	/** Safari reads touch-action before the touch starts, so the first drag has to be canceled in its first few pixels */
	const handleTouchMove = (e: TouchEvent) => {
		const target = e.target as Element;
		if (!press || e.touches.length !== 1 || !e.cancelable) return;

		const x = Math.abs(e.touches[0].clientX - press.x);
		const y = Math.abs(e.touches[0].clientY - press.y);
		if (Math.max(x, y) < DRAG_THRESHOLD || !getField()) return;

		const canScroll = (axis: "x" | "y") =>
			getPath(target).some((el) => canScrollWithDrag(el, { axis }));
		// Inputs handle sideways drags on their own
		if (x > y && (target instanceof HTMLInputElement || canScroll("x"))) return;

		if (!canScroll("y")) e.preventDefault();
	};

	const reset = () => {
		observer.disconnect();
		document.removeEventListener("touchmove", handleTouchMove);
		spaceStyles.resetAll();
		dragStyles.resetAll();
		restorePage();
	};

	// Non-passive listener delays scrolling, so it's only added while the keyboard is open
	const trackDrags = () =>
		document.addEventListener("touchmove", handleTouchMove, { passive: false });

	const unsubscribeKeyboard = subscribeVirtualKeyboard(() => {
		if (!isKeyboardOpen()) {
			reset();
			kept = getField() ? { y: window.scrollY } : null;
			return;
		}

		trackField();
		trackDrags();
	});

	// Makes taps outside of the fields focus the page, so there is a focusout before every field
	const focusablePage = document.body.hasAttribute("tabindex");
	if (!focusablePage) document.body.tabIndex = -1;

	const listeners = new AbortController();
	const { signal } = listeners;
	// On window to run after the handlers of the app
	window.addEventListener("focusout", handleFocusOut, { signal });
	window.addEventListener("mousedown", handleMouseDown, { signal });
	window.addEventListener("scroll", handleScroll, { signal });
	document.addEventListener("visibilitychange", handleVisibilityChange, { signal });
	document.addEventListener("input", handleInput, { signal });
	document.addEventListener("focusin", handleFocusIn, { signal, capture: true });
	document.addEventListener("click", hold, { signal, capture: true });
	document.addEventListener("pointerdown", handlePress, { signal, capture: true });
	document.addEventListener("mousedown", handlePress, { signal, capture: true });

	// Page can get locked after a field was focused or the keyboard was opened
	if (isKeyboardOpen()) trackDrags();
	hold();

	return () => {
		reset();
		unsubscribeKeyboard();
		listeners.abort();
		if (!focusablePage) document.body.removeAttribute("tabindex");
	};
};
