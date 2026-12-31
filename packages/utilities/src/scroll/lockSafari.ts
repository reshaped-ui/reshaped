import { StyleCache } from "@/css";
import { getViewportScroller } from "@/dom";
import { preventKeyboardPan } from "@/keyboard/keyboardPan";

const styleCache = new StyleCache();

/**
 * iOS uses overlay scrollbars, so the document scroll is locked with overflow only.
 * Body is not moved to a fixed position since that collapses the document height,
 * which makes Safari lose its translucent toolbars and resets the scroll position on unlock.
 * Safari still moves the locked page for the on-screen keyboard, which is prevented with keyboard/keyboardPan.
 */
const lockSafariScroll = () => {
	const el = getViewportScroller();

	// Longhands keep the original value of each axis when unlocking, e.g. overflow-x: hidden on body
	styleCache.set(el, { overflowX: "hidden", overflowY: "hidden" });

	const releaseKeyboardPan = preventKeyboardPan();

	return () => {
		releaseKeyboardPan();
		styleCache.reset(el);
	};
};

export default lockSafariScroll;
