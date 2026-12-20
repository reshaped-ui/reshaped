import { afterEach, beforeEach, describe, expect, test } from "vitest";

import { dimPageBackground } from "../Overlay.utilities";

describe("Utility components/Overlay/utilities", () => {
	const { body } = document;
	const pageStyle = "background-color: rgb(200, 200, 200);";
	const cleanups = new Set<() => void>();

	const dim = (styles?: Partial<CSSStyleDeclaration>) => {
		const el = document.createElement("div");
		Object.assign(el.style, styles);
		body.appendChild(el);
		const restore = dimPageBackground(el);
		// Page is restored even when the backdrop is already removed
		el.remove();

		const cleanup = () => {
			cleanups.delete(cleanup);
			restore?.();
		};
		cleanups.add(cleanup);
		return cleanup;
	};

	/** Drawn on a canvas since the mixed colors are serialized in a different format */
	const getLightness = () => {
		const ctx = document.createElement("canvas").getContext("2d")!;
		ctx.fillStyle = getComputedStyle(body).backgroundColor;
		ctx.fillRect(0, 0, 1, 1);
		return ctx.getImageData(0, 0, 1, 1).data[0];
	};

	beforeEach(() => {
		body.style.cssText = pageStyle;
	});

	afterEach(async () => {
		cleanups.forEach((cleanup) => cleanup());
		// Page is restored after a delay, so it doesn't leak into the next test
		await expect.poll(() => body.style.backgroundImage).not.toContain("rgb(");
		body.removeAttribute("style");
		document.documentElement.classList.remove("test-theme");
	});

	test("dims the page color and restores the inline styles after the transition", async () => {
		const restore = dim({ transition: "opacity 50ms linear" });
		await expect.poll(getLightness).toBe(60);
		// Original color is painted over the dimmed one
		expect(body.style.backgroundImage).toContain("rgb(200, 200, 200)");

		restore();
		expect(body.style.backgroundImage).toContain("rgb(200, 200, 200)");
		await expect.poll(() => body.getAttribute("style")).toBe(pageStyle);
		expect(getLightness()).toBe(200);
	});

	test("opened again before the page is restored", async () => {
		dim()();
		const restore = dim();
		// Longer than the delay of the first restore
		await new Promise((resolve) => setTimeout(resolve, 100));
		expect(getLightness()).toBe(60);

		restore();
		await expect.poll(() => body.getAttribute("style")).toBe(pageStyle);
	});

	test("combines multiple backdrops, closed in any order", async () => {
		const restoreFirst = dim();
		const restoreSecond = dim();
		expect(getLightness()).toBe(18);

		restoreFirst();
		expect(getLightness()).toBe(60);

		restoreSecond();
		expect(getLightness()).toBe(200);
	});

	test("ignores hidden backdrops", () => {
		dim({ visibility: "hidden" });
		expect(body.getAttribute("style")).toBe(pageStyle);
	});

	test("keeps the page with a background image as it is", () => {
		body.style.backgroundImage = "linear-gradient(red, blue)";
		const style = body.getAttribute("style");

		dim();
		expect(body.getAttribute("style")).toBe(style);
	});

	test("follows the page color when the theme changes", async () => {
		const styleEl = document.createElement("style");
		styleEl.textContent = `
			body { background-color: rgb(200, 200, 200); }
			.test-theme body { background-color: rgb(100, 100, 100); }
		`;
		document.head.appendChild(styleEl);
		body.removeAttribute("style");

		const restore = dim();
		expect(getLightness()).toBe(60);

		document.documentElement.classList.add("test-theme");
		await expect.poll(getLightness).toBe(30);

		restore();
		expect(getLightness()).toBe(100);
		styleEl.remove();
	});
});
