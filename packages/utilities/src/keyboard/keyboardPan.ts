import { findClosestScrollableContainer } from "@/dom";
import { isIOS } from "@/platform";
import { getViewportScroller } from "@/scroll/lockSafari";
import { getVirtualKeyboard, isKeyboardField, subscribeVirtualKeyboard } from "./virtualKeyboard";

/** Time the page has to hold still before it's handed over, longer than the pan Safari animates with the keyboard */
const SETTLE_DELAY = 200;

/** Page the user can't scroll, locked by Reshaped or by the app itself, e.g. a layout scrolling inside its own container */
const isPageScrollLocked = () =>
	/hidden|clip/.test(window.getComputedStyle(getViewportScroller()).overflowY);

/** Distance in px a touch moves before its direction is known, small enough to cancel the drag before the page follows it */
const DRAG_THRESHOLD = 6;

/**
 * Whether a container between the element and the page can still scroll with a vertical drag,
 * distance is positive for a finger moving down, which scrolls towards the top
 */
const canScrollVertically = (el: Element | null, distance: number) => {
	let node = el;

	while (node && node !== document.body && node !== document.documentElement) {
		const max = node.scrollHeight - node.clientHeight;

		if (max > 0 && /auto|scroll/.test(window.getComputedStyle(node).overflowY)) {
			if (distance > 0 ? node.scrollTop > 0 : node.scrollTop < max - 1) return true;
		}

		node = node.parentElement;
	}

	return false;
};

/**
 * iOS Safari pans the whole page to reveal a focused field when its scrollable container can't scroll far enough,
 * for example when it's scrolled to its end, and does that even when the page can't be scrolled by the user:
 * while its scroll is locked for a modal, or when the app scrolls its layout inside its own container.
 * Fixed content, like modals, moves up with the page, and nothing can pan it back while the keyboard is open,
 * so the top of the page or the modal stays off screen.
 *
 * Safari also pans for a field that is already visible, to bring it closer to the middle of the visible area,
 * which moves a modal that fits above the keyboard away from its place.
 *
 * Once Safari is done panning, the page is scrolled back to where it rested.
 * When the field ends up behind the keyboard there, that part of the pan is handed over to its scrollable container:
 * the container is scrolled by it in the same frame, so the field stays above the keyboard
 * and the rest of the content comes back on screen.
 * Revealing the field is still left to Safari: focus isn't taken over and nothing moves while it's panning.
 * Pages the user can scroll are left alone, since the user can scroll the pan back.
 *
 * The user can pan the page the same way by dragging it while the keyboard is open,
 * so the drags that have nothing to scroll are canceled.
 */
export const handOverKeyboardPan = () => {
	const viewport = window.visualViewport;
	if (!viewport) return () => {};

	// Where the page rests, before Safari pans it for the keyboard
	let restX = window.scrollX;
	let restY = window.scrollY;
	let timeout: ReturnType<typeof setTimeout> | undefined;
	let touching = false;
	let slack: { el: HTMLElement; paddingBottom: string } | null = null;
	// Touch that could turn into a drag, contained once its direction is known
	let drag: { x: number; y: number; contained?: boolean } | null = null;

	const resetSlack = () => {
		if (!slack) return;
		slack.el.style.paddingBottom = slack.paddingBottom;
		slack = null;
	};

	/** Room at the end of the container for the part of the pan it can't scroll by, kept while the keyboard is open */
	const addSlack = (el: HTMLElement, value: number) => {
		if (slack?.el !== el) {
			resetSlack();
			slack = { el, paddingBottom: el.style.paddingBottom };
		}

		const padding = parseFloat(window.getComputedStyle(el).paddingBottom) || 0;
		el.style.paddingBottom = `${padding + Math.ceil(value)}px`;
	};

	/** Scrolls the container of the field by the part of the pan the field needs, returns the distance it has scrolled by */
	const scrollContainer = (field: HTMLElement, value: number) => {
		// Field scrolling its own content can't take the page pan
		const container =
			field.parentElement && findClosestScrollableContainer({ el: field.parentElement });
		if (!container) return 0;

		const room = container.scrollHeight - container.clientHeight - container.scrollTop;
		if (room < value) {
			const clientHeight = container.clientHeight;
			addSlack(container, value - room);
			// Container sized by its content grows with the padding instead of scrolling further
			if (container.clientHeight !== clientHeight) resetSlack();
		}

		const scrollTop = container.scrollTop;
		container.scrollTop = scrollTop + value;

		return container.scrollTop - scrollTop;
	};

	/** Instant behavior ignores the smooth scrolling that could be enabled for the page */
	const scrollPage = (top: number) => window.scrollTo({ left: restX, top, behavior: "instant" });

	/**
	 * Safari pans the page only for a focused field, and only the page the user can't scroll stays panned.
	 * Doesn't wait for the keyboard, since Safari can start panning before the viewport resize for it
	 */
	const isPanning = () => isKeyboardField(document.activeElement) && isPageScrollLocked();

	const handOver = () => {
		timeout = undefined;

		// Zoomed page and a finger on the screen pan the page themselves
		if (touching || viewport.scale !== 1 || !getVirtualKeyboard().height || !isPanning()) return;

		const pan = window.scrollY - restY;
		const field = document.activeElement as HTMLElement;
		if (pan < 1) return;

		// Page goes back to where it rested first: positions are then measured against the visible area,
		// whichever of the viewports the browser reports them against while the page is panned
		scrollPage(restY);

		// Safari also pans for a field that is already visible, to bring it closer to the middle of the visible area.
		// Only the part of the pan the field needs to stay above the keyboard is handed over to its container
		const hidden = Math.min(pan, field.getBoundingClientRect().bottom - getVirtualKeyboard().top);
		if (hidden < 1) return;

		// Part of it the container can't take stays with the page
		const left = hidden - scrollContainer(field, hidden);
		if (left >= 1) scrollPage(restY + left);
	};

	const scheduleHandOver = () => {
		clearTimeout(timeout);
		timeout = setTimeout(handOver, SETTLE_DELAY);
	};

	const handleScroll = () => {
		if (isPanning()) {
			scheduleHandOver();
			return;
		}

		restX = window.scrollX;
		restY = window.scrollY;
	};

	const handleTouch = (e: TouchEvent) => {
		touching = e.touches.length > 0;
		if (!touching) scheduleHandOver();

		const touch = e.touches.length === 1 && e.type === "touchstart" ? e.touches[0] : null;
		drag = touch && { x: touch.clientX, y: touch.clientY };
	};

	/**
	 * While the keyboard is open, the visible area is smaller than the layout and a vertical drag pans it over the page,
	 * even when the page scroll is locked, which moves fixed content like modals off screen.
	 * Drags that have nothing to scroll in their direction are canceled, the rest stay native.
	 * Focused field keeps its own gestures for moving the caret and selecting text
	 */
	const handleTouchMove = (e: TouchEvent) => {
		const touch = e.touches[0];
		if (!drag || e.touches.length !== 1) return;

		if (drag.contained === undefined) {
			const x = touch.clientX - drag.x;
			const y = touch.clientY - drag.y;
			if (Math.max(Math.abs(x), Math.abs(y)) < DRAG_THRESHOLD) return;

			const target = e.target instanceof Element ? e.target : null;
			drag.contained =
				Math.abs(y) > Math.abs(x) &&
				isPageScrollLocked() &&
				!document.activeElement?.contains(target) &&
				!canScrollVertically(target, y);
		}

		if (drag.contained && e.cancelable) e.preventDefault();
	};

	// Non-passive listener makes the scrolling wait for it, so it's only added while the keyboard is open
	const handleKeyboardChange = () => {
		if (getVirtualKeyboard().height) {
			scheduleHandOver();
			document.addEventListener("touchmove", handleTouchMove, { passive: false });
			return;
		}

		resetSlack();
		document.removeEventListener("touchmove", handleTouchMove);
	};

	const unsubscribeKeyboard = subscribeVirtualKeyboard(handleKeyboardChange);
	window.addEventListener("scroll", handleScroll, { passive: true });
	viewport.addEventListener("scroll", scheduleHandOver);
	document.addEventListener("focusin", scheduleHandOver);
	document.addEventListener("touchstart", handleTouch, { passive: true, capture: true });
	document.addEventListener("touchend", handleTouch, { passive: true, capture: true });
	document.addEventListener("touchcancel", handleTouch, { passive: true, capture: true });

	return () => {
		clearTimeout(timeout);
		resetSlack();
		unsubscribeKeyboard();
		window.removeEventListener("scroll", handleScroll);
		viewport.removeEventListener("scroll", scheduleHandOver);
		document.removeEventListener("focusin", scheduleHandOver);
		document.removeEventListener("touchstart", handleTouch, { capture: true });
		document.removeEventListener("touchend", handleTouch, { capture: true });
		document.removeEventListener("touchcancel", handleTouch, { capture: true });
		document.removeEventListener("touchmove", handleTouchMove);
	};
};

/** Started by the Reshaped provider, only on iOS where the keyboard pans the page */
export const handOverIOSKeyboardPan = () => (isIOS() ? handOverKeyboardPan() : () => {});
