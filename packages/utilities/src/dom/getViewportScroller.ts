/** Viewport overflow comes from <html> when it has its own overflow value, and from <body> otherwise */
const getViewportScroller = () => {
	const html = document.documentElement;
	const { overflowX, overflowY } = window.getComputedStyle(html);
	const htmlHasOverflow = overflowX !== "visible" || overflowY !== "visible";

	return htmlHasOverflow ? html : document.body;
};

export default getViewportScroller;
