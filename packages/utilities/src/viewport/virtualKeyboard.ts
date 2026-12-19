import { isTextField } from "@/a11y";

type Listener = () => void;

/** Longer than the keyboard takes to slide out, covers the keyboard that stays open after its field is blurred */
const CLOSE_TIMEOUT = 500;

const listeners = new Set<Listener>();
let height = 0;
let blurredAt = -Infinity;

/**
 * iOS, and Android by default, keep the layout as it is when the on-screen keyboard opens and only shrink the visual viewport,
 * so the keyboard height is the part of the dynamic viewport the visual viewport doesn't reach.
 * The dynamic viewport is measured with an element since there is no other way to resolve its units
 */
const measure = () => {
	const viewport = window.visualViewport;
	if (!viewport) return 0;

	const probeEl = document.createElement("div");
	probeEl.style.cssText =
		"position:fixed;top:0;left:0;width:0;height:100dvh;visibility:hidden;pointer-events:none";
	document.body.appendChild(probeEl);
	const dynamicHeight = probeEl.getBoundingClientRect().height;
	probeEl.style.height = "100svh";
	const smallHeight = probeEl.getBoundingClientRect().height;
	probeEl.style.height = "env(safe-area-inset-bottom, 0px)";
	const safeAreaHeight = probeEl.getBoundingClientRect().height;
	probeEl.remove();

	// Viewport units include the classic scrollbar of the document, which the visual viewport leaves out
	const scrollbarHeight = Math.max(0, smallHeight - document.documentElement.clientHeight);
	// Visual viewport gets smaller with the pinch zoom, so it's scaled back to the layout size
	const visibleHeight = viewport.height * viewport.scale;

	// Rounded down to keep the subpixel difference of a zoomed page from being treated as a keyboard
	const coveredHeight = Math.floor(dynamicHeight - scrollbarHeight - visibleHeight);

	// Keyboard covers the bottom safe area, while browsers that keep reporting the area
	// leave it out of the visual viewport on top of the keyboard, so it's counted once
	return Math.max(0, coveredHeight - safeAreaHeight);
};

const update = () => {
	const nextHeight = measure();
	if (nextHeight === height) return;

	height = nextHeight;
	listeners.forEach((listener) => listener());
};

const handleFocusOut = (e: FocusEvent) => {
	if (isTextField(e.target)) blurredAt = performance.now();
};

/**
 * Height of the area the on-screen keyboard covers at the bottom of the viewport, beyond the bottom safe area it covers too,
 * 0 when it's closed or when the browser resizes the layout to fit above the keyboard.
 * Updated while there is at least one subscriber
 */
export const getVirtualKeyboardHeight = () => height;

export const subscribeVirtualKeyboard = (listener: Listener) => {
	if (!listeners.size) {
		window.visualViewport?.addEventListener("resize", update);
		document.addEventListener("focusout", handleFocusOut, true);
		update();
	}

	listeners.add(listener);

	return () => {
		listeners.delete(listener);
		if (listeners.size) return;

		window.visualViewport?.removeEventListener("resize", update);
		document.removeEventListener("focusout", handleFocusOut, true);
	};
};

/**
 * Keyboard slides out once the focus has left its field, while its height is reported until it's gone.
 * Checked against a recent blur since iOS can keep reporting a covered area after the keyboard has closed
 */
const getClosingTimeout = () => {
	if (!height || isTextField(document.activeElement)) return 0;

	return Math.max(0, blurredAt + CLOSE_TIMEOUT - performance.now());
};

/**
 * Calls back once the on-screen keyboard that is sliding out has gone, or right away when it isn't closing.
 * Lets the content positioned against the viewport appear in its final place instead of moving after the keyboard.
 * Keyboard is tracked while there is at least one subscriber
 */
export const waitForVirtualKeyboardClose = (callback: () => void) => {
	const timeout = getClosingTimeout();

	if (!timeout) {
		callback();
		return () => {};
	}

	let unsubscribe = () => {};
	const cancel = () => {
		clearTimeout(timer);
		unsubscribe();
		document.removeEventListener("focusin", handleChange, true);
	};
	const finish = () => {
		cancel();
		callback();
	};
	const handleChange = () => {
		if (!getClosingTimeout()) finish();
	};

	const timer = setTimeout(finish, timeout);
	// Keyboard stays open when another field takes the focus
	document.addEventListener("focusin", handleChange, true);
	unsubscribe = subscribeVirtualKeyboard(handleChange);

	return cancel;
};
