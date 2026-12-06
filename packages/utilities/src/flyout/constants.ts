export const VIEWPORT_OFFSET = 8;

export const RESET_STYLES = {
	left: "0",
	top: "0",
	position: "absolute",
	visibility: "hidden",
	animation: "none",
	transition: "none",
} as const;

/** Inline styles applied to the content to position it */
export const POSITION_STYLES = [
	"left",
	"right",
	"top",
	"bottom",
	"width",
	"height",
	"transform",
] as const;
