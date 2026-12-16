import { StyleCache } from "@/css";

const styleCache = new StyleCache();

/**
 * Viewport overflow comes from <html> when it has its own overflow value,
 * and propagates from <body> otherwise, so an overflow style on the other element doesn't lock the page.
 */
export const getViewportScroller = () => {
	const html = document.documentElement;
	const { overflowX, overflowY } = window.getComputedStyle(html);
	const htmlHasOverflow = overflowX !== "visible" || overflowY !== "visible";

	return htmlHasOverflow ? html : document.body;
};

/**
 * iOS uses overlay scrollbars, so the document scroll is locked with overflow only.
 * Body is not moved to a fixed position since that collapses the document height,
 * which makes Safari lose its translucent toolbars and resets the scroll position on unlock.
 * Revealing the focused fields above the on-screen keyboard is left to Safari:
 * taking over its focus handling and panning makes the page jump between the positions both of them resolve
 */
const lockSafariScroll = () => {
	const el = getViewportScroller();

	// Longhands keep the original value of each axis when unlocking, e.g. overflow-x: hidden on body
	styleCache.set(el, { overflowX: "hidden", overflowY: "hidden" });

	return () => styleCache.reset(el);
};

export default lockSafariScroll;
