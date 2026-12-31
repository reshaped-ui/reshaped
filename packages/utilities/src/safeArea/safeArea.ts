import { getVirtualKeyboard, subscribeVirtualKeyboard } from "@/keyboard";

type Listener = () => void;

/**
 * Distances from the edges of the layout viewport to the area that isn't covered by anything.
 * Physical sides, since the device cutouts stay on the same side in RTL
 */
export type SafeArea = Record<"top" | "right" | "bottom" | "left", number>;

const listeners = new Set<Listener>();
let safeArea: SafeArea = { top: 0, right: 0, bottom: 0, left: 0 };
let stopTracking: (() => void) | undefined;

/** Device insets can only be resolved with css, so they're the size of the elements in the opposite corners */
const createProbes = () =>
	[
		["left", "top"],
		["right", "bottom"],
	].map(([x, y]) => {
		const el = document.createElement("div");
		el.style.cssText = `position:fixed;top:0;left:0;visibility:hidden;pointer-events:none;width:env(safe-area-inset-${x},0px);height:env(safe-area-inset-${y},0px)`;
		return el;
	});

const measure = (probes: HTMLElement[]): SafeArea => {
	const [start, end] = probes.map((el) => el.getBoundingClientRect());
	const { height: keyboardHeight } = getVirtualKeyboard();
	const viewport = window.visualViewport;
	// Browsers move the visible area down to reveal the focused field, by the covered height at most.
	// Pinch zoom moves it too, but it doesn't cover anything
	const pan = viewport?.scale === 1 ? Math.min(Math.max(0, viewport.offsetTop), keyboardHeight) : 0;

	return {
		top: start.height + pan,
		right: end.width,
		// Keyboard covers the device inset, so only the larger one counts
		bottom: Math.max(end.height, keyboardHeight) - pan,
		left: start.width,
	};
};

const track = () => {
	const probes = createProbes();
	document.body.append(...probes);

	const update = () => {
		const next = measure(probes);
		const sides = Object.keys(next) as (keyof SafeArea)[];

		// Same object is kept for the same values, so only their changes render the components using them
		if (sides.some((side) => next[side] !== safeArea[side])) safeArea = next;
		listeners.forEach((listener) => listener());
	};

	const unsubscribeKeyboard = subscribeVirtualKeyboard(update);
	const observer = new ResizeObserver(update);
	probes.forEach((el) => observer.observe(el));
	window.visualViewport?.addEventListener("scroll", update);
	update();

	return () => {
		unsubscribeKeyboard();
		observer.disconnect();
		window.visualViewport?.removeEventListener("scroll", update);
		probes.forEach((el) => el.remove());
	};
};

/** Updated while there is at least one subscriber */
export const getSafeArea = () => safeArea;

/** Safe area in the coordinates of `getBoundingClientRect()` */
export const getSafeAreaBounds = () => {
	const { top, right, bottom, left } = safeArea;
	const viewport = window.visualViewport;
	const keyboard = getVirtualKeyboard();
	// Safari returns the coordinates relative to the visible area, even after moving it within the layout viewport.
	// Fixed elements can't be used to find that out, since it returns wrong positions for them then
	const layoutTop = viewport
		? Math.round(viewport.pageTop - viewport.offsetTop - window.scrollY)
		: 0;

	return {
		left,
		top: layoutTop + top,
		width: window.innerWidth - left - right,
		height: keyboard.top + keyboard.height - top - bottom,
	};
};

export const subscribeSafeArea = (listener: Listener) => {
	stopTracking ??= track();
	listeners.add(listener);

	return () => {
		listeners.delete(listener);
		if (listeners.size) return;

		stopTracking?.();
		stopTracking = undefined;
	};
};
