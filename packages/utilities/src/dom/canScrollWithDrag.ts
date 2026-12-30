/**
 * Whether the element can still scroll its content with a finger dragging on the axis.
 * Direction is positive for a finger moving down or right, which reveals the content on the top or left side, and vice versa.
 * Without a direction, it's enough that the content can scroll in any of them
 */
const canScrollWithDrag = (el: Element, args: { axis: "x" | "y"; direction?: number }) => {
	const vertical = args.axis === "y";
	const maxScroll = vertical ? el.scrollHeight - el.clientHeight : el.scrollWidth - el.clientWidth;
	if (maxScroll <= 0) return false;

	// Content with overflow hidden can't be scrolled with the finger
	const style = window.getComputedStyle(el);
	const overflow = vertical ? style.overflowY : style.overflowX;
	if (overflow !== "auto" && overflow !== "scroll") return false;
	if (args.direction === undefined) return true;

	// Distance left to scroll towards the top or left side, scrollLeft goes from 0 to negative values in RTL
	const rtl = !vertical && style.direction === "rtl";
	const scroll = vertical ? el.scrollTop : el.scrollLeft;
	const startDistance = rtl ? maxScroll + scroll : scroll;

	return (args.direction > 0 ? startDistance : maxScroll - startDistance) >= 1;
};

export default canScrollWithDrag;
