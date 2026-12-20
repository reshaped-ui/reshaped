type Layer = {
	color: string;
	opacity: number;
};

type BodyStyles = Record<"backgroundColor" | "backgroundImage" | "transition", string>;

const THEME_ATTRIBUTES = ["class", "data-rs-theme", "data-rs-color-mode"];

/** Transition starts with the next frame, so it ends later than a timer of the same duration */
const RESET_DELAY = 50;

const layers = new Set<Layer>();
/** Inline styles the body had before it was dimmed */
let originalStyles: BodyStyles | null = null;
let resetTimer: ReturnType<typeof setTimeout> | undefined;
let themeObserver: MutationObserver | undefined;

/** Computed colors are serialized either as `rgba(r, g, b, a)` or as `color(space r g b / a)` */
const getOpacity = (color: string) => {
	const alpha =
		color.match(/^rgba\(.+,\s*([\d.]+)\)$/)?.[1] ?? color.match(/\/\s*([\d.]+)\)$/)?.[1];
	return alpha === undefined ? 1 : Number(alpha);
};

/** Color of the page, or null when it has a background image that can't be covered with a color */
const getPageColor = () => {
	const bodyStyle = window.getComputedStyle(document.body);
	if (bodyStyle.backgroundImage !== "none") return null;
	if (getOpacity(bodyStyle.backgroundColor)) return bodyStyle.backgroundColor;

	const htmlStyle = window.getComputedStyle(document.documentElement);
	if (htmlStyle.backgroundImage !== "none") return null;
	return getOpacity(htmlStyle.backgroundColor) ? htmlStyle.backgroundColor : "Canvas";
};

const apply = (transition: string) => {
	const { style } = document.body;
	const computedStyle = window.getComputedStyle(document.body);
	const currentColor = computedStyle.backgroundColor;

	// Page color is resolved from the original styles, without starting a transition to them
	Object.assign(style, { ...originalStyles, transition: "none" });
	const pageColor = getPageColor();
	if (!pageColor) {
		style.transition = originalStyles?.transition ?? "";
		return;
	}

	style.backgroundImage = `linear-gradient(${pageColor}, ${pageColor})`;
	style.backgroundColor = currentColor;
	// Reading the color applies it, so the transition starts from the color the body already had
	void computedStyle.backgroundColor;

	style.transition = transition;
	style.backgroundColor = Array.from(layers).reduce(
		(result, { color, opacity }) =>
			`color-mix(in srgb, rgb(from ${color} r g b / 1) ${opacity * 100}%, ${result})`,
		pageColor
	);
};

const reset = () => {
	clearTimeout(resetTimer);
	themeObserver?.disconnect();
	themeObserver = undefined;
	Object.assign(document.body.style, originalStyles);
	originalStyles = null;
};

/**
 * iOS 26+: Safari fills the status bar area above the page, and the gradient it renders there over a scrolled page,
 * with the background color of the body. It stays the same while an overlay is open,
 * so a light page keeps a white status bar above the dimmed page.
 * Body gets the color the page has under the backdrop, which is only visible to Safari:
 * the page itself is already dimmed by the backdrop, so its original color is painted over it as an image.
 * Returns a function restoring the page background with the same transition the backdrop has
 */
const dimPageBackground = (backdropEl: HTMLElement) => {
	const backdropStyle = window.getComputedStyle(backdropEl);
	const { backgroundColor: color, transitionDuration, transitionTimingFunction } = backdropStyle;
	const layer = { color, opacity: getOpacity(color) };
	const transition = `background-color ${transitionDuration} ${transitionTimingFunction}`;

	// Backdrop of the modals stacked in front of another modal is hidden
	if (backdropStyle.visibility === "hidden" || !layer.opacity) return () => {};

	clearTimeout(resetTimer);
	layers.add(layer);

	if (!originalStyles) {
		const { backgroundColor, backgroundImage, transition } = document.body.style;
		originalStyles = { backgroundColor, backgroundImage, transition };

		// Page color changes with the theme, for example when it's switched from a modal
		themeObserver = new MutationObserver(() => apply("none"));
		themeObserver.observe(document.documentElement, { attributeFilter: THEME_ATTRIBUTES });
	}
	apply(transition);

	return () => {
		layers.delete(layer);
		if (layers.size) {
			apply(transition);
			return;
		}

		// Original color is kept painted over the body until it has transitioned back
		document.body.style.backgroundColor = originalStyles?.backgroundColor ?? "";
		const duration = parseFloat(transitionDuration) * 1000;
		if (duration) {
			resetTimer = setTimeout(reset, duration + RESET_DELAY);
		} else {
			reset();
		}
	};
};

export default dimPageBackground;
