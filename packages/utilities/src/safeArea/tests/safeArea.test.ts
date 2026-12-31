/// <reference types="@vitest/browser-playwright" />

import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { cdp } from "vitest/browser";

import { getSafeArea, getSafeAreaBounds, type SafeArea, subscribeSafeArea } from "../safeArea";

const setInsets = (insets: Partial<SafeArea>) =>
	cdp().send("Emulation.setSafeAreaInsetsOverride", { insets });

const original = Object.getOwnPropertyDescriptor(window, "visualViewport")!;
let viewport: EventTarget & Record<"height" | "scale" | "offsetTop" | "pageTop", number>;
let unsubscribe: (() => void) | undefined;

const setKeyboard = (height: number) => {
	viewport.height = window.innerHeight - height;
	viewport.dispatchEvent(new Event("resize"));
};

/** Visible area is moved within the layout viewport, which moves the page as well in Safari */
const setOffset = (offsetTop: number, pageTop = offsetTop) => {
	Object.assign(viewport, { offsetTop, pageTop });
	viewport.dispatchEvent(new Event("scroll"));
};

describe("safeArea", () => {
	beforeEach(() => {
		viewport = Object.assign(new EventTarget(), {
			height: window.innerHeight,
			scale: 1,
			offsetTop: 0,
			pageTop: 0,
		});
		Object.defineProperty(window, "visualViewport", { configurable: true, value: viewport });
	});

	afterEach(async () => {
		unsubscribe?.();
		unsubscribe = undefined;
		Object.defineProperty(window, "visualViewport", original);
		await setInsets({});
	});

	test("returns the device insets and follows their changes", async () => {
		await setInsets({ top: 60, right: 10, bottom: 40, left: 20 });
		const listener = vi.fn();
		unsubscribe = subscribeSafeArea(listener);

		expect(getSafeArea()).toEqual({ top: 60, right: 10, bottom: 40, left: 20 });

		// Device is rotated
		await setInsets({ right: 60, bottom: 20, left: 60 });

		await expect.poll(getSafeArea).toEqual({ top: 0, right: 60, bottom: 20, left: 60 });
		expect(listener).toHaveBeenCalled();
	});

	test("returns the keyboard instead of the device inset it covers", async () => {
		await setInsets({ top: 60, bottom: 40 });
		unsubscribe = subscribeSafeArea(() => {});

		setKeyboard(300);
		expect(getSafeArea()).toEqual({ top: 60, right: 0, bottom: 300, left: 0 });

		setKeyboard(0);
		expect(getSafeArea()).toEqual({ top: 60, right: 0, bottom: 40, left: 0 });
	});

	test("follows the visible area moved to reveal the field", () => {
		unsubscribe = subscribeSafeArea(() => {});
		setKeyboard(300);

		setOffset(100);
		expect(getSafeArea()).toEqual({ top: 100, right: 0, bottom: 200, left: 0 });

		setOffset(300);
		expect(getSafeArea()).toEqual({ top: 300, right: 0, bottom: 0, left: 0 });
	});

	test("ignores the pinch zoom", () => {
		unsubscribe = subscribeSafeArea(() => {});
		setKeyboard(300);

		viewport.scale = 2;
		viewport.height /= 2;
		setOffset(100);

		expect(getSafeArea()).toEqual({ top: 0, right: 0, bottom: 300, left: 0 });
	});

	test("keeps the same object until a side changes", () => {
		unsubscribe = subscribeSafeArea(() => {});
		setKeyboard(300);
		const safeArea = getSafeArea();

		setOffset(0);
		expect(getSafeArea()).toBe(safeArea);

		setOffset(100);
		expect(getSafeArea()).not.toBe(safeArea);
	});

	test("returns the bounds in the client coordinates", async () => {
		await setInsets({ top: 60, right: 10, bottom: 40, left: 20 });
		unsubscribe = subscribeSafeArea(() => {});
		const width = window.innerWidth - 30;

		expect(getSafeAreaBounds()).toEqual({
			left: 20,
			top: 60,
			width,
			height: window.innerHeight - 100,
		});

		setKeyboard(300);
		setOffset(100);
		const height = window.innerHeight - 360;
		expect(getSafeAreaBounds()).toEqual({ left: 20, top: 160, width, height });

		// Safari returns the client coordinates relative to the visible area
		setOffset(100, 0);
		expect(getSafeAreaBounds()).toEqual({ left: 20, top: 60, width, height });
	});

	test("stops tracking without subscribers", () => {
		const count = document.body.childElementCount;
		const unsubscribes = [subscribeSafeArea(() => {}), subscribeSafeArea(() => {})];

		unsubscribes[0]();
		setKeyboard(300);
		expect(getSafeArea().bottom).toBe(300);

		unsubscribes[1]();
		setKeyboard(0);
		expect(getSafeArea().bottom).toBe(300);
		expect(document.body.childElementCount).toBe(count);
	});
});
