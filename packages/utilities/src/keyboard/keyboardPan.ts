import { isIOS } from "@/platform";
import { getViewportScroller } from "@/scroll/lockSafari";
import { getVirtualKeyboard, isKeyboardField, subscribeVirtualKeyboard } from "./virtualKeyboard";

/** Time the page has to hold still before it's handed over, longer than the pan Safari animates with the keyboard */
const SETTLE_DELAY = 200;

/** Page the user can't scroll, locked by Reshaped or by the app itself, e.g. a layout scrolling inside its own container */
const isPageScrollLocked = () =>
	/hidden|clip/.test(window.getComputedStyle(getViewportScroller()).overflowY);

/**
 * Closest container that scrolls its content vertically, including the one with content that fits,
 * which scrolls once there is room added at its end. The page itself is scrolled with the window
 */
const findScrollContainer = (el: HTMLElement | null): HTMLElement | null => {
	let node = el;

	while (node && node !== document.body && node !== document.documentElement) {
		if (/auto|scroll/.test(window.getComputedStyle(node).overflowY)) return node;
		node = node.parentElement;
	}

	return null;
};

/** Distance the container can still scroll down by */
const getRoom = (el: HTMLElement) => el.scrollHeight - el.clientHeight - el.scrollTop;

/**
 * Room the container with content that fits needs to scroll down by the pan,
 * covering the empty space below its content as well
 */
const getFitSlack = (el: HTMLElement, pan: number) => {
	const range = document.createRange();
	range.selectNodeContents(el);
	const contentBottom =
		range.getBoundingClientRect().bottom - el.getBoundingClientRect().top - el.clientTop;
	const padding = parseFloat(window.getComputedStyle(el).paddingBottom) || 0;

	return el.clientHeight - contentBottom - padding + pan;
};

/**
 * iOS Safari pans the whole page to reveal a focused field when its scrollable container can't scroll far enough,
 * for example when it's scrolled to its end, or to bring the field closer to the middle of the visible area when its content fits,
 * and does that even when the page can't be scrolled by the user:
 * while its scroll is locked for a modal, or when the app scrolls its layout inside its own container.
 * Fixed content, like modals, moves up with the page, and nothing can pan it back while the keyboard is open,
 * so the top of the page or the modal stays off screen.
 *
 * Once Safari is done panning, the pan is handed over to the scrollable container of the focused field:
 * the container is scrolled by the pan and the page is scrolled back to where it rested in the same frame,
 * so the field stays where Safari revealed it and the rest of the content comes back on screen.
 * Revealing the field is still left to Safari: focus isn't taken over and nothing moves while it's panning.
 * Pages the user can scroll are left alone, since the user can scroll the pan back.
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
		if (pan < 1 || !field.parentElement) return;

		// Field scrolling its own content can't take the page pan
		let container = findScrollContainer(field.parentElement);

		while (container) {
			const room = getRoom(container);
			if (room >= pan) break;

			const clientHeight = container.clientHeight;
			addSlack(
				container,
				container.scrollHeight > clientHeight ? pan - room : getFitSlack(container, pan)
			);
			if (container.clientHeight === clientHeight) break;

			// Container sized by its content grows with the padding instead of scrolling further
			resetSlack();
			container = findScrollContainer(container.parentElement);
		}

		if (!container) return;

		const scrollTop = container.scrollTop;
		container.scrollTop = scrollTop + pan;
		const scrolled = container.scrollTop - scrollTop;

		// Instant behavior ignores the smooth scrolling that could be enabled for the page
		window.scrollTo({ left: restX, top: restY + pan - scrolled, behavior: "instant" });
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
	};

	const handleKeyboardChange = () => {
		if (getVirtualKeyboard().height) scheduleHandOver();
		else resetSlack();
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
	};
};

/** Started by the Reshaped provider, only on iOS where the keyboard pans the page */
export const handOverIOSKeyboardPan = () => (isIOS() ? handOverKeyboardPan() : () => {});
