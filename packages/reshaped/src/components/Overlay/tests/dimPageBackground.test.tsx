import { afterEach, beforeEach, describe, expect, test } from "vitest";

import dimPageBackground from "../dimPageBackground";

describe("Utility components/Overlay/dimPageBackground", () => {
	const { body } = document;
	let releases: (() => void)[] = [];

	const dim = (styles?: Partial<CSSStyleDeclaration>) => {
		const el = document.createElement("div");
		Object.assign(el.style, { backgroundColor: "rgb(0 0 0 / 50%)", ...styles });
		body.appendChild(el);

		const release = dimPageBackground(el);
		// Page styles are restored even when the backdrop is already removed
		el.remove();
		releases.push(release);
		return release;
	};

	/** Drawn on a canvas since the mixed colors are serialized in a different format */
	const getLightness = () => {
		const ctx = document.createElement("canvas").getContext("2d")!;
		ctx.fillStyle = getComputedStyle(body).backgroundColor;
		ctx.fillRect(0, 0, 1, 1);
		return ctx.getImageData(0, 0, 1, 1).data[0];
	};

	beforeEach(() => {
		body.style.cssText = "background-color: rgb(200, 200, 200)";
	});

	afterEach(() => {
		releases.forEach((release) => release());
		releases = [];
		body.removeAttribute("style");
		document.documentElement.classList.remove("test-theme");
	});

	test("restores the inline styles of the page", () => {
		const release = dim();
		expect(getLightness()).toBe(100);
		// Original color is painted over the dimmed one
		expect(body.style.backgroundImage).toContain("rgb(200, 200, 200)");

		release();
		expect(body.getAttribute("style")).toBe("background-color: rgb(200, 200, 200);");
	});

	test("restores the page after the backdrop transition", async () => {
		const release = dim({ transition: "opacity 50ms linear" });
		await expect.poll(getLightness).toBe(100);

		release();
		expect(body.style.backgroundImage).not.toBe("");
		await expect.poll(() => body.style.backgroundImage).toBe("");
		expect(getLightness()).toBe(200);
	});

	test("opened again before the page is restored", async () => {
		dim({ transition: "opacity 50ms linear" })();
		const release = dim();
		await new Promise((resolve) => setTimeout(resolve, 150));
		expect(getLightness()).toBe(100);

		release();
		expect(body.getAttribute("style")).toBe("background-color: rgb(200, 200, 200);");
	});

	test("combines multiple backdrops, released in any order", () => {
		const releaseFirst = dim();
		const releaseSecond = dim();
		expect(getLightness()).toBe(50);

		releaseFirst();
		expect(getLightness()).toBe(100);

		releaseSecond();
		expect(getLightness()).toBe(200);
	});

	test("ignores hidden backdrops", () => {
		dim({ visibility: "hidden" });
		expect(getLightness()).toBe(200);
	});

	test("keeps the page with a background image as it is", () => {
		body.style.backgroundImage = "linear-gradient(red, blue)";
		const release = dim();

		expect(getLightness()).toBe(200);
		expect(body.style.backgroundImage).toBe("linear-gradient(red, blue)");

		release();
		expect(body.style.backgroundImage).toBe("linear-gradient(red, blue)");
	});

	test("follows the page color when the theme changes", async () => {
		const styleEl = document.createElement("style");
		styleEl.textContent = `
			body { background-color: rgb(200, 200, 200); }
			.test-theme body { background-color: rgb(100, 100, 100); }
		`;
		document.head.appendChild(styleEl);
		body.removeAttribute("style");

		const release = dim();
		expect(getLightness()).toBe(100);

		document.documentElement.classList.add("test-theme");
		await expect.poll(getLightness).toBe(50);

		release();
		expect(getLightness()).toBe(100);
		styleEl.remove();
	});
});
