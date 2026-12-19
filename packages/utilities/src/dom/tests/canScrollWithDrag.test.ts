import { afterEach, describe, expect, test } from "vitest";

import canScrollWithDrag from "../canScrollWithDrag";

const render = (style: string) => {
	const el = document.createElement("div");
	el.style.cssText = `width: 100px; height: 100px; ${style}`;
	el.innerHTML = '<div style="width: 300px; height: 300px"></div>';
	document.body.appendChild(el);

	return el;
};

describe("dom/canScrollWithDrag", () => {
	afterEach(() => {
		document.body.innerHTML = "";
		document.documentElement.dir = "";
	});

	test("resolves the horizontal scroll in RTL", () => {
		document.documentElement.dir = "rtl";
		const el = render("overflow: auto");

		// RTL content starts scrolled to the right edge
		expect(canScrollWithDrag(el, { axis: "x", direction: -1 })).toBe(false);
		expect(canScrollWithDrag(el, { axis: "x", direction: 1 })).toBe(true);
	});
});
