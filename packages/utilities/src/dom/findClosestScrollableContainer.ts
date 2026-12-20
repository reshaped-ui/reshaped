type Args = {
	el: HTMLElement;
};

const findClosestScrollableContainer = (args: Args & { iteration: number }): HTMLElement | null => {
	const { el, iteration } = args;
	const style = el && window.getComputedStyle(el);
	const overflowY = style.overflowY;
	const isScrollable = overflowY.includes("scroll") || overflowY.includes("auto");
	/**
	 * Containers scrolled only to drive a gesture, like the swipeable modals, don't scroll their content.
	 * Scrolling them to reveal an element would move the whole modal instead
	 */
	const isGestureScroller = el.hasAttribute?.("data-rs-gesture-scroll");

	if (!el.parentElement) return null;
	if (isScrollable && !isGestureScroller && el.scrollHeight > el.clientHeight) return el;

	return findClosestScrollableContainer({ el: el.parentElement, iteration: iteration + 1 });
};

export default (args: Args) => findClosestScrollableContainer({ ...args, iteration: 0 });
