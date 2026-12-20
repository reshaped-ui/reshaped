/** Opacity of the black backdrop color in Overlay.module.css */
const BACKDROP_OPACITY = 0.7;
/** Transition starts with the next frame, so it ends later than a timer of the same duration */
const RESET_DELAY = 50;

type BodyStyles = Pick<CSSStyleDeclaration, "backgroundColor" | "backgroundImage" | "transition">;

let visibleBackdrops = 0;
let pageColor: string | null = null;
let originalStyles: BodyStyles | null = null;
let resetTimer: ReturnType<typeof setTimeout> | undefined;
let themeObserver: MutationObserver | undefined;

/** Color of the page, or null when it has a background image that can't be covered with a color */
const getPageColor = () => {
	for (const el of [document.body, document.documentElement]) {
		const { backgroundColor, backgroundImage } = window.getComputedStyle(el);

		if (backgroundImage !== "none") return null;
		if (backgroundColor !== "rgba(0, 0, 0, 0)") return backgroundColor;
	}

	return "Canvas";
};

const updateBody = (transition: string) => {
	if (!pageColor) return;

	const dimmed = 1 - (1 - BACKDROP_OPACITY) ** visibleBackdrops;
	Object.assign(document.body.style, {
		transition,
		backgroundColor: `color-mix(in srgb, black ${dimmed * 100}%, ${pageColor})`,
		backgroundImage: `linear-gradient(${pageColor}, ${pageColor})`,
	});
};

const resetBody = () => {
	themeObserver?.disconnect();
	Object.assign(document.body.style, originalStyles);
	originalStyles = null;
};

/**
 * iOS 26+: Safari fills the status bar area above the page, and the gradient it renders there over a scrolled page,
 * with the background color of the body, so a light page keeps a white status bar above the dimmed page.
 * Body gets the color the page has under the backdrop, which is only visible to Safari:
 * the page itself is already dimmed by the backdrop, so its original color is painted over it as an image.
 * Returns a function restoring the page background with the same transition the backdrop has
 */
export const dimPageBackground = (backdropEl: HTMLElement) => {
	const style = window.getComputedStyle(backdropEl);
	const transition = `background-color ${style.transitionDuration} ${style.transitionTimingFunction}`;
	const duration = parseFloat(style.transitionDuration) * 1000;

	// Backdrop of the modals stacked in front of another modal is hidden
	if (style.visibility === "hidden") return;

	clearTimeout(resetTimer);

	if (!originalStyles) {
		pageColor = getPageColor();
		if (!pageColor) return;

		const { backgroundColor, backgroundImage, transition } = document.body.style;
		originalStyles = { backgroundColor, backgroundImage, transition };

		// Page color changes with the theme, for example when it's switched from a modal
		themeObserver = new MutationObserver(() => {
			Object.assign(document.body.style, originalStyles);
			pageColor = getPageColor();
			updateBody("none");
		});
		themeObserver.observe(document.documentElement, {
			attributeFilter: ["class", "data-rs-theme", "data-rs-color-mode"],
		});
	}

	visibleBackdrops += 1;
	updateBody(transition);

	return () => {
		visibleBackdrops -= 1;
		updateBody(transition);

		// Original color is kept painted over the body until it has transitioned back
		if (!visibleBackdrops) resetTimer = setTimeout(resetBody, duration + RESET_DELAY);
	};
};
