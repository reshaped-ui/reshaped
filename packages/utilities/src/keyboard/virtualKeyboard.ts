import { isTextField } from "@/a11y";

type Listener = () => void;

export type VirtualKeyboard = {
	/** Height of the area the keyboard covers at the bottom of the layout viewport */
	height: number;
	/**
	 * Where the keyboard starts in the layout viewport, the bottom of the layout viewport when it's closed.
	 * Visual viewport panned within the layout viewport moves the keyboard down by its `offsetTop`
	 */
	top: number;
};

/**
 * Longer than browsers take to report the closed keyboard, covers the keyboard that stays open after its field is blurred.
 * Safari with the address bar at the bottom reports it 500 to 700ms after the blur
 */
const CLOSE_TIMEOUT = 1000;

/** Time the field outside of the container has to keep the focus for its keyboard to be treated as staying open */
const FOCUS_TIMEOUT = 500;

/**
 * Time the keyboard takes to slide out, matching the UIKit keyboard animation.
 * Browsers report the closed keyboard at different points of its slide out: iOS web apps and Safari with the address bar
 * at the top as soon as it starts, Safari with the address bar at the bottom once it has gone, others possibly during the slide.
 * It's timed from the blur that started it, so a keyboard reported closed once it has gone isn't waited for again
 */
const SLIDE_OUT_DURATION = 250;

/** Height in px the keyboard takes at least, larger than what the browser toolbars take when they expand */
const MIN_RESIZE_HEIGHT = 120;

/** Time the viewport units take to follow the visual viewport, with a margin over the 50ms measured in iOS web apps */
const SETTLE_TIMEOUT = 250;

/** Dynamic and small viewport heights, measured with elements of these heights */
const PROBE_HEIGHTS = ["100dvh", "100svh"];

const listeners = new Set<Listener>();
let state: VirtualKeyboard | undefined;
let blurredAt = -Infinity;
let slideOutStartedAt = -Infinity;
/** Layout size before the keyboard was opened for the focused field */
let restLayout: { width: number; height: number } | undefined;
let open = false;
let settleTimer: ReturnType<typeof setTimeout> | undefined;
/** Where the keyboard the user has left open for another app starts, and the time they came back at */
let resumed: { width: number; top: number; at: number } | undefined;

const getClosedKeyboard = (): VirtualKeyboard => ({ height: 0, top: window.innerHeight });

/** Field that brings up the on-screen keyboard when it's focused */
export const isKeyboardField = (el: EventTarget | null | undefined): el is HTMLElement => {
	if (!isTextField(el)) return false;
	if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) {
		return !el.disabled && !el.readOnly;
	}

	return true;
};

/**
 * iOS, and Android by default, keep the layout as it is when the on-screen keyboard opens and only shrink the visual viewport,
 * so the keyboard covers the part of the dynamic viewport the visual viewport doesn't reach.
 * Viewport units are measured with an element since there is no other way to resolve them
 */
const measure = (): VirtualKeyboard => {
	const viewport = window.visualViewport;
	if (!viewport) return getClosedKeyboard();

	// Probes are added at once, so reading them takes a single layout
	const probeEl = document.createElement("div");
	probeEl.style.cssText =
		"position:fixed;top:0;left:0;width:0;height:0;visibility:hidden;pointer-events:none";
	probeEl.innerHTML = PROBE_HEIGHTS.map((height) => `<div style="height:${height}"></div>`).join(
		""
	);
	document.body.appendChild(probeEl);
	const [dynamicHeight, smallHeight] = Array.from(
		probeEl.children,
		(el) => el.getBoundingClientRect().height
	);
	probeEl.remove();

	// Viewport units include the classic scrollbar of the document, which the visual viewport leaves out
	const scrollbarHeight = Math.max(0, smallHeight - document.documentElement.clientHeight);
	const layoutHeight = dynamicHeight - scrollbarHeight;
	// Visual viewport gets smaller with the pinch zoom, so it's scaled back to the layout size
	const visibleHeight = viewport.height * viewport.scale;

	// Rounded down to keep the subpixel difference of a zoomed page from being treated as a keyboard
	const height = Math.max(0, Math.floor(layoutHeight - visibleHeight));

	return { height, top: layoutHeight - height };
};

const getLayoutSize = () => ({
	width: document.documentElement.clientWidth,
	height: document.documentElement.clientHeight,
});

const isRecentlyBlurred = () => performance.now() - blurredAt <= CLOSE_TIMEOUT;

/** Different width means the device was rotated, so the heights can't be compared */
const isLayoutShrunk = () => {
	if (!restLayout) return false;

	const { width, height } = getLayoutSize();
	return width === restLayout.width && restLayout.height - height >= MIN_RESIZE_HEIGHT;
};

/**
 * Whether the keyboard is reported open, either covering the layout or resizing it.
 * Pages with `interactive-widget=resizes-content` get their layout resized to fit above the keyboard, so it doesn't cover
 * anything and its height is 0. Nothing reports such keyboard, so it's detected by the height the layout has lost
 * since the last field was focused
 */
export const isKeyboardOpen = () => getVirtualKeyboard().height > 0 || isLayoutShrunk();

/** Time left for the keyboard to open again after the user came back from another app */
const getResumeTimeout = () => {
	if (!resumed || !isKeyboardField(document.activeElement)) return 0;

	return Math.max(0, resumed.at + CLOSE_TIMEOUT - performance.now());
};

/**
 * iOS opens the keyboard again for the focused field once the user is back from another app, and reports every step of it.
 * Safari can also end with a height that misses the toolbar above the keyboard.
 * So the keyboard starts where it was left until it's closed, unless it covers more than that.
 * Its height can't be used for that, since Safari sometimes comes back with the layout resized to end above the keyboard
 */
const resumeKeyboard = (keyboard: VirtualKeyboard): VirtualKeyboard => {
	// iOS can keep reporting a small covered area without the keyboard
	const closed = keyboard.height < MIN_RESIZE_HEIGHT && !getResumeTimeout();
	if (closed || resumed?.width !== window.innerWidth) resumed = undefined;

	const top = Math.min(keyboard.top, resumed?.top ?? Infinity);
	return { height: keyboard.top + keyboard.height - top, top };
};

const update = () => {
	// Nothing is rendered while the user is in another app
	if (document.hidden) return;

	const next = resumeKeyboard(measure());
	if (state && next.height === state.height && next.top === state.top) return;

	const wasOpen = open;
	state = next;
	open = isKeyboardOpen();

	// Keyboard closed without a recent blur started sliding out when it was reported closed
	if (wasOpen && !open) slideOutStartedAt = isRecentlyBlurred() ? blurredAt : performance.now();
	listeners.forEach((listener) => listener());
};

/**
 * iOS can resize the visual viewport before the viewport units, for example when a web app is launched,
 * and doesn't report when they catch up, so the difference would be kept as an open keyboard
 */
const updateOnceSettled = () => {
	clearTimeout(settleTimer);
	// Timers drop the fraction of the delay, so one could run right before the timeout has passed
	settleTimer = setTimeout(update, Math.max(SETTLE_TIMEOUT, Math.ceil(getResumeTimeout()) + 1));
};

const handleResize = () => {
	update();
	updateOnceSettled();
};

/** Keyboard can also stay closed once the user is back, and the page in the background might not get an event for it */
const handleVisibilityChange = () => {
	if (document.hidden) return;

	const { top } = getVirtualKeyboard();
	if (open) resumed = { width: window.innerWidth, top, at: performance.now() };
	handleResize();
};

const handleFocusIn = (e: FocusEvent) => {
	if (!isKeyboardField(e.target)) return;
	// Focus has moved from another field, so its keyboard is still there
	if (isRecentlyBlurred() && isLayoutShrunk()) return;

	restLayout = getLayoutSize();
};

const handleFocusOut = (e: FocusEvent) => {
	if (isKeyboardField(e.target)) blurredAt = performance.now();
};

/**
 * Area the on-screen keyboard covers at the bottom of the viewport.
 * Height is 0 when it's closed or when the browser resizes the layout to fit above the keyboard.
 * Updated while there is at least one subscriber
 */
export const getVirtualKeyboard = (): VirtualKeyboard => {
	state ??= getClosedKeyboard();

	return state;
};

/**
 * CSS variables for the content positioned against the viewport edges.
 * `--rs-safe-area-bottom` is the bottom safe area of the device, or the keyboard when it covers more,
 * resolved by the browser so the safe area isn't read back from css.
 * `--rs-keyboard-height` is only the part covered by the keyboard
 */
export const getSafeAreaVariables = (keyboardHeight: number) => ({
	"--rs-safe-area-bottom": `max(env(safe-area-inset-bottom, 0px), ${keyboardHeight}px)`,
	"--rs-keyboard-height": `${keyboardHeight}px`,
});

export const subscribeVirtualKeyboard = (listener: Listener) => {
	if (!listeners.size) {
		window.visualViewport?.addEventListener("resize", handleResize);
		document.addEventListener("visibilitychange", handleVisibilityChange);
		document.addEventListener("focusin", handleFocusIn, true);
		document.addEventListener("focusout", handleFocusOut, true);
		restLayout = isKeyboardField(document.activeElement) ? getLayoutSize() : undefined;
		resumed = undefined;
		// Value kept from the last subscriber may be stale, so a change from it isn't treated as the keyboard closing
		state = measure();
		open = isKeyboardOpen();
		// Viewport may have been resized right before subscribing
		updateOnceSettled();
	}

	listeners.add(listener);

	return () => {
		listeners.delete(listener);
		if (listeners.size) return;

		clearTimeout(settleTimer);
		window.visualViewport?.removeEventListener("resize", handleResize);
		document.removeEventListener("visibilitychange", handleVisibilityChange);
		document.removeEventListener("focusin", handleFocusIn, true);
		document.removeEventListener("focusout", handleFocusOut, true);
	};
};

/** Time left until the keyboard reported closed has slid out of the screen */
const getSlideOutTimeout = () =>
	Math.max(0, slideOutStartedAt + SLIDE_OUT_DURATION - performance.now());

/**
 * Whether the on-screen keyboard is open, covering the layout or resizing it to fit above,
 * including the keyboard that is still sliding out after it was reported closed
 */
export const isVirtualKeyboardOnScreen = () => isKeyboardOpen() || getSlideOutTimeout() > 0;

/**
 * Keyboard slides out once the focus has left its field, while its height is reported until it's gone
 * or only until it starts sliding out, depending on the browser.
 * Checked against a recent blur since iOS can keep reporting a covered area after the keyboard has closed
 */
const getClosingTimeout = (args: { container?: Element | null; startedAt: number }) => {
	const { container, startedAt } = args;
	const activeEl = document.activeElement;

	if (isKeyboardField(activeEl)) {
		if (!container || container.contains(activeEl) || !isKeyboardOpen()) return 0;

		// Field outside of the container is about to lose the focus to it, which closes the keyboard.
		// The focus can move there later, for example once the container content has mounted,
		// so the keyboard is only treated as staying open once the field has kept the focus for a while
		return Math.max(0, startedAt + FOCUS_TIMEOUT - performance.now());
	}

	if (!isKeyboardOpen()) return getSlideOutTimeout();

	return Math.max(0, blurredAt + CLOSE_TIMEOUT - performance.now());
};

/**
 * Calls back once the on-screen keyboard that is sliding out has gone, or right away when it isn't closing.
 * Lets the content positioned against the viewport appear in its final place instead of moving after the keyboard.
 * With a `container`, a focused field outside of it is expected to lose the focus to the container content,
 * so its keyboard is waited for as well, while a field inside of it keeps the keyboard open.
 * Keyboard is tracked while there is at least one subscriber
 */
export const waitForVirtualKeyboardClose = (
	callback: () => void,
	options?: { container?: Element | null }
) => {
	const timeoutArgs = { container: options?.container, startedAt: performance.now() };
	const timeout = getClosingTimeout(timeoutArgs);

	if (!timeout) {
		callback();
		return () => {};
	}

	const cancel = () => {
		clearTimeout(timer);
		unsubscribe();
		document.removeEventListener("focusin", handleChange, true);
		document.removeEventListener("focusout", handleChange, true);
	};
	const finish = () => {
		cancel();
		callback();
	};
	const handleChange = () => {
		const nextTimeout = getClosingTimeout(timeoutArgs);
		if (!nextTimeout) {
			finish();
			return;
		}

		// Keyboard reported closed waits for the rest of its slide out from now on
		clearTimeout(timer);
		timer = setTimeout(finish, nextTimeout);
	};

	let timer = setTimeout(finish, timeout);
	// Listener is only called on later changes, after it's assigned.
	// Subscribed before the focus listeners, so the blur is stored before they read it
	const unsubscribe = subscribeVirtualKeyboard(handleChange);
	// Keyboard stays open when another field takes the focus
	document.addEventListener("focusin", handleChange, true);
	// Keyboard starts sliding out once the field outside of the container is blurred
	document.addEventListener("focusout", handleChange, true);

	return cancel;
};
