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

	test("scrolls towards the side that has content left", () => {
		const el = render("overflow: auto");

		expect(canScrollWithDrag(el, { axis: "y", direction: 1 })).toBe(false);
		expect(canScrollWithDrag(el, { axis: "y", direction: -1 })).toBe(true);

		el.scrollTop = el.scrollHeight;

		expect(canScrollWithDrag(el, { axis: "y", direction: 1 })).toBe(true);
		expect(canScrollWithDrag(el, { axis: "y", direction: -1 })).toBe(false);
	});

	test("doesn't scroll content with overflow hidden or without overflowing content", () => {
		expect(canScrollWithDrag(render("overflow: hidden"), { axis: "y", direction: -1 })).toBe(false);
		expect(
			canScrollWithDrag(render("overflow: auto; height: auto"), { axis: "y", direction: -1 })
		).toBe(false);
	});

	test("resolves the horizontal scroll in RTL", () => {
		document.documentElement.dir = "rtl";
		const el = render("overflow: auto");

		// RTL content starts scrolled to the right edge
		expect(canScrollWithDrag(el, { axis: "x", direction: -1 })).toBe(false);
		expect(canScrollWithDrag(el, { axis: "x", direction: 1 })).toBe(true);
	});
});
