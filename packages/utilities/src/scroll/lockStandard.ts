import { StyleCache } from "@/css";
import { getScrollbarWidth } from "./helpers";

const styleCache = new StyleCache();

const lockStandardScroll = (args: { container: HTMLElement }) => {
	const { container } = args;
	const isOverflowing = container.scrollHeight > container.clientHeight;
	// Longhands keep the original value of each axis when unlocking, e.g. overflow-y: auto on the container
	const styles: Record<string, string> = { overflowX: "hidden", overflowY: "hidden" };

	if (isOverflowing) {
		if (CSS.supports("scrollbar-gutter", "stable")) {
			styles.scrollbarGutter = "stable";
		} else {
			const { paddingRight } = window.getComputedStyle(container);
			styles.paddingRight = `${parseFloat(paddingRight) + getScrollbarWidth()}px`;
		}
	}

	styleCache.set(container, styles);

	return () => styleCache.reset(container);
};

export default lockStandardScroll;
