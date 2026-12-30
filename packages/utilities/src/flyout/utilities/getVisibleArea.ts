import { getVirtualKeyboard } from "@/keyboard";
import type { SafeArea } from "../types";

/** Safe area insets of the device, measured with an element since there is no other way to resolve them */
export const getSafeArea = (): SafeArea => {
	const probeEl = document.createElement("div");
	probeEl.style.cssText =
		"position:fixed;visibility:hidden;pointer-events:none;" +
		["top", "right", "bottom", "left"]
			.map((side) => `padding-${side}:env(safe-area-inset-${side},0px)`)
			.join(";");
	document.body.appendChild(probeEl);

	const style = window.getComputedStyle(probeEl);
	const safeArea = {
		top: parseFloat(style.paddingTop) || 0,
		right: parseFloat(style.paddingRight) || 0,
		bottom: parseFloat(style.paddingBottom) || 0,
		left: parseFloat(style.paddingLeft) || 0,
	};
	probeEl.remove();

	return safeArea;
};

/**
 * Distance the browser has moved the visible area down the page to show the focused field above the keyboard,
 * in the coordinates of `getBoundingClientRect()`. Zoomed page is moved by the user instead
 */
const getKeyboardPan = () => {
	const viewport = window.visualViewport;
	if (viewport?.scale !== 1) return 0;

	// Offset from the layout viewport isn't used since iOS also includes the page scroll in it
	return Math.max(0, viewport.pageTop + document.documentElement.getBoundingClientRect().top);
};

/**
 * Area the flyout has to fit into, in the coordinates of `getBoundingClientRect()`:
 * the container, or the viewport without the safe areas, ending above the on-screen keyboard.
 * Browsers cover the page with the keyboard without resizing the window, so it can't be based only on the window size
 */
const getVisibleArea = (args: { container?: HTMLElement | null; safeArea: SafeArea }) => {
	const { container, safeArea } = args;
	const keyboard = getVirtualKeyboard();
	const pan = keyboard.height ? getKeyboardPan() : 0;
	const keyboardTop = keyboard.height ? keyboard.top + pan : Infinity;

	const { left, top, right, bottom } = container?.getBoundingClientRect() ?? {
		left: safeArea.left,
		top: safeArea.top + pan,
		right: window.innerWidth - safeArea.right,
		bottom: window.innerHeight - safeArea.bottom + pan,
	};

	return { left, top, width: right - left, height: Math.min(bottom, keyboardTop) - top };
};

export default getVisibleArea;
