import { StyleCache } from "@/css";
import { preventKeyboardPan } from "@/keyboard/keyboardPan";

const styleCache = new StyleCache();

/** Viewport overflow comes from <html> when it has its own overflow value, and from <body> otherwise */
export const getViewportScroller = () => {
	const html = document.documentElement;
	const { overflowX, overflowY } = window.getComputedStyle(html);
	const htmlHasOverflow = overflowX !== "visible" || overflowY !== "visible";

	return htmlHasOverflow ? html : document.body;
};

/**
 * Body doesn't get a fixed position, since that makes Safari lose its translucent toolbars and the scroll position.
 * Overflow alone doesn't stop Safari from moving the page for the on-screen keyboard, so that's prevented separately.
 */
const lockSafariScroll = () => {
	const el = getViewportScroller();

	// Longhands restore the original value of each axis
	styleCache.set(el, { overflowX: "hidden", overflowY: "hidden" });

	const releaseKeyboardPan = preventKeyboardPan();

	return () => {
		releaseKeyboardPan();
		styleCache.reset(el);
	};
};

export default lockSafariScroll;
