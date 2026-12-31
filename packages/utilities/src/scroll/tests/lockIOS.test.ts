import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { lockScroll } from "../lock";

vi.mock("@/platform", () => ({
	isIOS: () => true,
}));

describe("scroll/lockScroll on iOS", () => {
	let inputEl: HTMLInputElement;

	/** Whether Safari is asked to keep the page in place for the focused field */
	const isFocusedInPlace = async () => {
		const focus = vi.spyOn(HTMLElement.prototype, "focus");
		inputEl.focus();
		await Promise.resolve();
		const { calls } = focus.mock;
		focus.mockRestore();
		inputEl.blur();

		return calls.some(([options]) => options?.preventScroll);
	};

	beforeEach(() => {
		document.body.innerHTML = '<div style="overflow: auto; height: 200px"><input /></div>';
		inputEl = document.querySelector("input")!;
	});

	afterEach(() => {
		document.body.innerHTML = "";
		document.body.style.overflow = "";
	});

	test("keeps the page in place for the fields until the last lock is released", async () => {
		const unlockFirst = lockScroll();
		const unlockSecond = lockScroll();
		expect(await isFocusedInPlace()).toBe(true);

		unlockFirst();
		expect(await isFocusedInPlace()).toBe(true);

		unlockSecond();
		expect(await isFocusedInPlace()).toBe(false);
		expect(document.body.hasAttribute("tabindex")).toBe(false);
	});

	test("leaves the page that only hides its overflow to the browser", async () => {
		document.body.style.overflow = "hidden";

		expect(await isFocusedInPlace()).toBe(false);
	});

	test("leaves the page to the browser when another container is locked", async () => {
		const unlock = lockScroll({ containerEl: inputEl.parentElement });

		expect(await isFocusedInPlace()).toBe(false);

		unlock();
	});
});
