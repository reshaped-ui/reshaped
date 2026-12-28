/**
 * Browsers emulate mouse events after a touch, usually within 300ms after it ends.
 * The duration leaves space for slower devices while still letting a mouse on hybrid devices work soon after a touch
 */
const EMULATED_MOUSE_DURATION = 1000;

const events = ["touchstart", "touchend", "touchcancel"] as const;

let trackersCount = 0;
let lastTouchTime: number | null = null;

const handleTouch = () => {
	lastTouchTime = Date.now();
};

/**
 * Track touches anywhere on the page, including the ones that stop their propagation
 */
export const trackTouch = () => {
	if (trackersCount === 0) {
		events.forEach((event) => {
			window.addEventListener(event, handleTouch, { capture: true, passive: true });
		});
	}
	trackersCount += 1;

	return () => {
		trackersCount -= 1;
		if (trackersCount > 0) return;

		lastTouchTime = null;
		events.forEach((event) => {
			window.removeEventListener(event, handleTouch, { capture: true });
		});
	};
};

/**
 * Whether the page was touched recently enough for the current mouse event to be emulated by the browser
 */
export const checkRecentTouch = () => {
	return lastTouchTime !== null && Date.now() - lastTouchTime < EMULATED_MOUSE_DURATION;
};
