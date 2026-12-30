import { checkKeyboardMode } from "@/a11y";
import { StyleCache } from "@/css";
import { canScrollWithDrag } from "@/dom";
import { isIOS } from "@/platform";
import { isPageScrollLocked } from "@/scroll/lock";
import { getViewportScroller } from "@/scroll/lockSafari";
import {
	getVirtualKeyboard,
	isKeyboardField,
	isKeyboardOpen,
	subscribeVirtualKeyboard,
} from "./virtualKeyboard";

/** Space in px kept between the field and the edge it's revealed at */
const REVEAL_GAP = 16;

/** Distance in px a touch moves before it's a drag, so taps with a small move still click */
const DRAG_THRESHOLD = 6;

// Shared by the nested providers, so the styles set by one of them aren't restored as the original ones by another
const spaceStyles = new StyleCache();
const dragStyles = new StyleCache();

/** Field the page has to stay in place for, while a modal locks it. Zoomed page is left to the browser, since it's moved around the field */
const getField = (field: EventTarget | null = document.activeElement) => {
	if (!isKeyboardField(field) || window.visualViewport?.scale !== 1) return null;

	return isPageScrollLocked() ? field : null;
};

/** Element and its parents up to the page, starting from the closest one */
const getPath = (el: Element | null, pageEl = getViewportScroller()): HTMLElement[] =>
	el && el !== pageEl ? [el as HTMLElement, ...getPath(el.parentElement, pageEl)] : [];

const isContainer = (el: Element) => /auto|scroll/.test(window.getComputedStyle(el).overflowY);

/** Containers that can scroll the field, starting from the closest one. Field scrolling its own content isn't one of them */
const getContainers = (field: Element) => getPath(field.parentElement).filter(isContainer);

/**
 * iOS keeps the layout as it is when the keyboard opens and lets the page move behind it.
 * Safari moves the page to the middle of the visible area for every focused field, even when the field is already visible
 * or its container could be scrolled instead, and the user can move it further with a drag.
 * When the page is locked by a modal, the modal leaves the screen together with it,
 * and nothing can bring it back while the keyboard is open.
 *
 * Such page is kept in place, so there is nothing to scroll back later:
 * - Safari doesn't move it for the focused field, see hold and handleFocusOut
 * - Drags stay in the containers instead of moving it, see containDrags
 * - Containers of the field scroll it above the keyboard instead, see reveal
 *
 * Focus, taps and caret stay native, so it works the same way for inputs, textareas and editors.
 * Pages without a modal are left to the browser, including the ones scrolling inside their own container.
 */
export const preventKeyboardPan = () => {
	/** Last press, with the field under it and the distance from the top of the field to the pressed line in px */
	let press: { x: number; y: number; field?: HTMLElement; line: number } | undefined;
	/** Page scroll before it was moved for a field its containers can't reveal */
	let restY: number | null = null;
	/**
	 * Page scroll the field without the keyboard was left with, until something else gets the focus.
	 * Has the position of the keyboard when it was closed by leaving for another app
	 */
	let kept: { y: number; keyboardTop?: number } | null = null;

	/**
	 * Safari moves the page for the focused field, unless its focus call asks to prevent the scroll.
	 * It follows the first call for the field when the keyboard is open and always does in Safari 26,
	 * newer versions follow the last one while the keyboard is closed.
	 * So the field is focused right before Safari does it, and once again after
	 */
	const focusInPlace = (field: HTMLElement | null) => field?.focus({ preventScroll: true });

	/**
	 * Focusing the field that already has the focus only updates the options, without firing events or moving the caret.
	 * Tapped field is focused again to place its caret, and click is the last event before the page moves
	 */
	const hold = () => focusInPlace(getField());

	/**
	 * Safari gives up its own focus call when the focus moves during focusout, no matter if it comes from a tap,
	 * a label, the keyboard arrows or the app
	 */
	const handleFocusOut = (e: FocusEvent) => focusInPlace(getField(e.relatedTarget));

	/**
	 * Safari also gives up placing the caret then, so the tapped field is focused before its focusout.
	 * Caret isn't placed in the field that already has the selection either, so the selection is cleared for it
	 */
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

	/**
	 * Safari closes the keyboard when the user leaves for another app and opens it again for the same field once they're back.
	 * It moves the page every time the keyboard opens for the field that has kept the focus, no matter how it was focused
	 * and without any event before it, so that's the only case where the page is scrolled back after
	 */
	const handleVisibilityChange = () => {
		if (!document.hidden) return;
		kept = getField() ? { y: window.scrollY, keyboardTop: getVirtualKeyboard().top } : null;
	};

	const handleScroll = () => {
		if (kept && window.scrollY !== kept.y && getField()) scrollPage(kept.y);
	};

	/**
	 * Lets the container scroll its end above the keyboard and tells Safari to scroll the typed text there.
	 * Containers that already have this space declare it with their own scroll padding
	 */
	const addSpace = (el: HTMLElement, covered: number) => {
		const { scrollTop } = el;
		// Container moves and resizes together with the keyboard, so the space added before might not be right anymore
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
		// Content scrolled into the space moves back while it's measured without it
		el.scrollTop = scrollTop;
	};

	/** Scrolls the line the user is going to type in to the middle of the visible area, only when it can't be seen */
	const reveal = () => {
		const field = getField();
		if (!field) return;

		const keyboard = getVirtualKeyboard();
		// Field is still where the user left it, and Safari returns wrong positions for a while after it moves the page
		if (kept?.keyboardTop === keyboard.top) return;

		// Positions are measured where the page rests
		restorePage();

		// Resized page ends above the keyboard, and so do its containers
		const keyboardTop = keyboard.height ? keyboard.top : Infinity;

		/**
		 * Pressed line. Without a press it's the whole field, or its start when the field is taller than the visible area.
		 * Inputs have a single line, so they're always revealed as a whole
		 */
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
			// Content is scrolled inside of the borders
			const end = rect.bottom - parseFloat(style.borderBottomWidth);
			addSpace(el, end - keyboardTop);

			const top = Math.max(0, rect.top);
			// Scroll padding is the space covered by the content sticking to the end of the container
			const bottom = Math.min(end - (parseFloat(style.scrollPaddingBottom) || 0), keyboardTop);
			const line = getLine(bottom - top);
			const above = field.getBoundingClientRect().bottom < top + REVEAL_GAP;
			if (above || line.bottom > bottom) {
				el.scrollTop += (line.top + line.bottom - top - bottom) / 2;
			}
			if (getLine(bottom - top).bottom <= bottom) revealed = true;
		});

		// Page only moves for the part its containers couldn't scroll by.
		// Its end is above the keyboard once it moves by the keyboard height, and Safari resizes the viewport when it goes past it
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

	/**
	 * Reveals the field in the current frame, once the content is laid out against the keyboard,
	 * and again when its containers change their size: Safari resizes the fixed ones up to 400ms after the page.
	 * Without the on-screen keyboard, fields are revealed for the users navigating with the hardware one
	 */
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
		// Editors focused by the app follow its call no matter what is called during it, so they're focused after it
		queueMicrotask(hold);
		// Keyboard that is already open doesn't report anything for the next field
		trackField();
	};

	/**
	 * Safari passes a drag on to the page when the content under it can't scroll any further or has nothing to scroll.
	 * Here it stays in the outermost container that can scroll, and the ones around it don't start it at all.
	 */
	const containDrags = (target: Element | null) => {
		if (!getField() || !isKeyboardOpen()) return;

		const containers = [...getPath(target).filter(isContainer), document.body];
		const scrollable = containers.filter((el) => canScrollWithDrag(el, { axis: "y" }));
		const outermost = containers.indexOf(scrollable[scrollable.length - 1]);

		containers.forEach((el, index) => {
			// Content could have changed since the last time
			dragStyles.reset(el);
			if (index === outermost) dragStyles.set(el, { overscrollBehavior: "contain" });
			if (index > outermost) dragStyles.set(el, { touchAction: "pan-x pinch-zoom" });
		});
	};

	const handleInput = () => containDrags(getField());

	/** Safari can move the mouse event of a tap to the field next to the finger, and long presses only have the pointer one */
	const handlePress = (e: MouseEvent) => {
		const { target } = e;
		if (!(target instanceof Element)) return;

		// Every element inside an editor is editable, but only the editor itself can be focused
		const field = getPath(target).find(
			(el) => isKeyboardField(el) && !isKeyboardField(el.parentElement)
		);
		const line = field ? e.clientY - field.getBoundingClientRect().top : 0;

		press = { x: e.clientX, y: e.clientY, field, line };
		containDrags(target);
	};

	/**
	 * Safari reads touch-action before the touch starts, so the first drag over other containers is canceled instead.
	 * It has to happen in the first few pixels, or before the drag starting sideways turns up
	 */
	const handleTouchMove = (e: TouchEvent) => {
		const target = e.target as Element;
		if (!press || e.touches.length !== 1 || !e.cancelable) return;

		const x = Math.abs(e.touches[0].clientX - press.x);
		const y = Math.abs(e.touches[0].clientY - press.y);
		if (Math.max(x, y) < DRAG_THRESHOLD || !getField()) return;

		const canScroll = (axis: "x" | "y") =>
			getPath(target).some((el) => canScrollWithDrag(el, { axis }));
		// Inputs scroll their text and move the slider thumb on their own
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

	const unsubscribeKeyboard = subscribeVirtualKeyboard(() => {
		if (!isKeyboardOpen()) {
			reset();
			kept = getField() ? { y: window.scrollY } : null;
			return;
		}

		trackField();
		// Scrolling waits for a non-passive listener, so it's only added while the keyboard is open
		document.addEventListener("touchmove", handleTouchMove, { passive: false });
	});

	// Taps outside of the fields focus the page instead of nothing, so there is a focusout before every field
	const focusablePage = document.body.hasAttribute("tabindex");
	if (!focusablePage) document.body.tabIndex = -1;

	const listeners = new AbortController();
	const { signal } = listeners;
	// Runs after the handlers of the app, so they get the events in the usual order
	window.addEventListener("focusout", handleFocusOut, { signal });
	window.addEventListener("mousedown", handleMouseDown, { signal });
	window.addEventListener("scroll", handleScroll, { signal });
	document.addEventListener("visibilitychange", handleVisibilityChange, { signal });
	document.addEventListener("input", handleInput, { signal });
	document.addEventListener("focusin", handleFocusIn, { signal, capture: true });
	document.addEventListener("click", hold, { signal, capture: true });
	document.addEventListener("pointerdown", handlePress, { signal, capture: true });
	document.addEventListener("mousedown", handlePress, { signal, capture: true });

	return () => {
		reset();
		unsubscribeKeyboard();
		listeners.abort();
		if (!focusablePage) document.body.removeAttribute("tabindex");
	};
};

/** Started by the Reshaped provider, only on iOS where the keyboard moves the page */
export const preventIOSKeyboardPan = () => (isIOS() ? preventKeyboardPan() : () => {});
