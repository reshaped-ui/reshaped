import { isTextField } from "@/a11y";
import { debugKeyboard } from "./debug";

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

/** Longer than the keyboard takes to slide out, covers the keyboard that stays open after its field is blurred */
const CLOSE_TIMEOUT = 500;

/**
 * Time the keyboard takes to slide out, matching the UIKit keyboard animation.
 * Browsers report the closed keyboard at different points of its slide out: iOS web apps and Safari with the address bar
 * at the top as soon as it starts, Safari with the address bar at the bottom once it has gone, others possibly during the slide.
 * It's timed from the blur that started it, so a keyboard reported closed once it has gone isn't waited for again
 */
const SLIDE_OUT_DURATION = 250;

/** Dynamic and small viewport heights and the bottom safe area, measured with elements of these heights */
const PROBE_HEIGHTS = ["100dvh", "100svh", "env(safe-area-inset-bottom, 0px)"];

const listeners = new Set<Listener>();
let state: VirtualKeyboard | undefined;
let blurredAt = -Infinity;
let slideOutStartedAt = -Infinity;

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
 * Viewport units and the safe area are measured with an element since there is no other way to resolve them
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
	const [dynamicHeight, smallHeight, safeAreaHeight] = Array.from(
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
	const coveredHeight = Math.floor(layoutHeight - visibleHeight);
	// Keyboard covers the bottom safe area, while browsers that keep reporting the area
	// leave it out of the visual viewport on top of the keyboard, so it's counted once
	const height = Math.max(0, coveredHeight - safeAreaHeight);

	// DEBUG
	lastMeasure = {
		dvh: dynamicHeight,
		svh: smallHeight,
		safeArea: safeAreaHeight,
		clientHeight: document.documentElement.clientHeight,
		layout: layoutHeight,
		vvHeight: viewport.height,
		vvScale: viewport.scale,
		vvTop: viewport.offsetTop,
		inner: window.innerHeight,
		scrollY: window.scrollY,
		height,
	};

	return { height, top: layoutHeight - height };
};

// DEBUG
let lastMeasure: Record<string, unknown> = {};

const update = () => {
	const next = measure();
	const changed = !state || next.height !== state.height || next.top !== state.top;
	debugKeyboard("kb:resize", { ...lastMeasure, prevHeight: state?.height, changed });
	if (!changed) return;

	if (state?.height && !next.height) {
		const now = performance.now();
		// Keyboard closed without a recent blur started sliding out when it was reported closed
		slideOutStartedAt = now - blurredAt <= CLOSE_TIMEOUT ? blurredAt : now;
		debugKeyboard("kb:reported-closed", {
			sinceBlur: now - blurredAt,
			slideOutFromBlur: slideOutStartedAt === blurredAt,
			slideOutLeft: getSlideOutTimeout(),
		});
	} else if (!state?.height && next.height) {
		debugKeyboard("kb:reported-open", { height: next.height });
	}
	state = next;
	listeners.forEach((listener) => listener());
};

const handleFocusOut = (e: FocusEvent) => {
	const keyboardField = isKeyboardField(e.target);
	if (keyboardField) blurredAt = performance.now();
	debugKeyboard("kb:focusout", {
		target: e.target as Element,
		to: e.relatedTarget as Element | null,
		keyboardField,
	});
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
 * resolved by the browser so the safe area isn't read back from css
 */
export const getSafeAreaVariables = (keyboardHeight: number) => ({
	"--rs-safe-area-bottom": `max(env(safe-area-inset-bottom, 0px), ${keyboardHeight}px)`,
});

export const subscribeVirtualKeyboard = (listener: Listener) => {
	if (!listeners.size) {
		window.visualViewport?.addEventListener("resize", update);
		document.addEventListener("focusout", handleFocusOut, true);
		// Value kept from the last subscriber may be stale, so a change from it isn't treated as the keyboard closing
		state = measure();
		debugKeyboard("kb:first-subscriber", { ...lastMeasure });
	}

	listeners.add(listener);

	return () => {
		listeners.delete(listener);
		if (listeners.size) return;

		window.visualViewport?.removeEventListener("resize", update);
		document.removeEventListener("focusout", handleFocusOut, true);
	};
};

/** Time left until the keyboard reported closed has slid out of the screen */
const getSlideOutTimeout = () =>
	Math.max(0, slideOutStartedAt + SLIDE_OUT_DURATION - performance.now());

/**
 * Whether the on-screen keyboard covers a part of the screen,
 * including the keyboard that is still sliding out after it was reported closed
 */
export const isVirtualKeyboardOnScreen = () =>
	getVirtualKeyboard().height > 0 || getSlideOutTimeout() > 0;

/**
 * Keyboard slides out once the focus has left its field, while its height is reported until it's gone
 * or only until it starts sliding out, depending on the browser.
 * Checked against a recent blur since iOS can keep reporting a covered area after the keyboard has closed
 */
const getClosingTimeout = (args: { container?: Element | null; startedAt: number }) => {
	const { timeout, reason } = getClosingState(args);
	lastClosingReason = reason;
	return timeout;
};

// DEBUG
let lastClosingReason = "";

const getClosingState = (args: {
	container?: Element | null;
	startedAt: number;
}): { timeout: number; reason: string } => {
	const { container, startedAt } = args;
	const activeEl = document.activeElement;

	if (isKeyboardField(activeEl)) {
		if (!container) return { timeout: 0, reason: "field-focused-no-container" };
		if (container.contains(activeEl)) return { timeout: 0, reason: "field-inside-container" };
		if (!getVirtualKeyboard().height) return { timeout: 0, reason: "field-outside-no-keyboard" };

		// Field outside of the container is about to lose the focus to it, which closes the keyboard.
		// The focus can move there later, for example once the container content has mounted,
		// so the keyboard is only treated as staying open once the field has kept the focus for a while
		return {
			timeout: Math.max(0, startedAt + CLOSE_TIMEOUT - performance.now()),
			reason: "field-outside-waiting",
		};
	}

	if (!getVirtualKeyboard().height) {
		const timeout = getSlideOutTimeout();
		return { timeout, reason: timeout ? "reported-closed-sliding-out" : "no-keyboard" };
	}

	const timeout = Math.max(0, blurredAt + CLOSE_TIMEOUT - performance.now());
	return {
		timeout,
		reason: timeout ? "keyboard-after-recent-blur" : "keyboard-without-recent-blur",
	};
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
	debugKeyboard("wait:start", {
		timeout,
		reason: lastClosingReason,
		active: document.activeElement,
		container: options?.container,
		kb: getVirtualKeyboard().height,
		sinceBlur: performance.now() - blurredAt,
	});

	if (!timeout) {
		debugKeyboard("wait:done-now", { reason: lastClosingReason });
		callback();
		return () => {};
	}

	let done = false;
	const cancel = () => {
		if (!done) debugKeyboard("wait:cancel");
		done = true;
		clearTimeout(timer);
		unsubscribe();
		document.removeEventListener("focusin", handleChange, true);
		document.removeEventListener("focusout", handleChange, true);
	};
	const finish = () => {
		debugKeyboard("wait:done", { reason: lastClosingReason });
		done = true;
		cancel();
		callback();
	};
	const handleChange = (e?: Event) => {
		const nextTimeout = getClosingTimeout(timeoutArgs);
		debugKeyboard("wait:change", {
			event: e?.type ?? "keyboard",
			timeout: nextTimeout,
			reason: lastClosingReason,
			active: document.activeElement,
			kb: getVirtualKeyboard().height,
		});
		if (!nextTimeout) {
			finish();
			return;
		}

		// Keyboard reported closed waits for the rest of its slide out from now on
		clearTimeout(timer);
		timer = setTimeout(() => {
			debugKeyboard("wait:timer");
			finish();
		}, nextTimeout);
	};

	let timer = setTimeout(() => {
		debugKeyboard("wait:timer");
		finish();
	}, timeout);
	// Listener is only called on later changes, after it's assigned.
	// Subscribed before the focus listeners, so the blur is stored before they read it
	const unsubscribe = subscribeVirtualKeyboard(handleChange);
	// Keyboard stays open when another field takes the focus
	document.addEventListener("focusin", handleChange, true);
	// Keyboard starts sliding out once the field outside of the container is blurred
	document.addEventListener("focusout", handleChange, true);

	return cancel;
};
