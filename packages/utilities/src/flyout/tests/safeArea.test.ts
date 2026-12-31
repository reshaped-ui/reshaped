/// <reference types="@vitest/browser-playwright" />

import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { cdp, page } from "vitest/browser";

import Flyout from "../Flyout";
import type { Options } from "../types";

type Insets = Partial<Record<"top" | "right" | "bottom" | "left", number>>;

const setSafeArea = (insets: Insets) =>
	cdp().send("Emulation.setSafeAreaInsetsOverride", { insets });

const original = Object.getOwnPropertyDescriptor(window, "visualViewport")!;
let viewport: EventTarget & Record<"height" | "scale" | "offsetTop" | "pageTop", number>;
let flyout: Flyout | undefined;
let content: HTMLElement;
let item: HTMLElement;
let trigger: HTMLElement;

const setKeyboard = (height: number) => {
	viewport.height = window.innerHeight - height;
	viewport.dispatchEvent(new Event("resize"));
};

const activate = (options?: Partial<Options>) => {
	flyout?.deactivate();
	flyout = new Flyout({
		content,
		trigger,
		position: "bottom-start",
		fallbackAdjustLayout: true,
		onDeactivate: vi.fn(),
		...options,
	});
	return flyout.activate();
};

const getBounds = () => {
	const { top, bottom, left, right } = content.getBoundingClientRect();
	return { top, bottom, left, right };
};

/** Viewport is 400x800, trigger takes 300 to 330px of its height and the content is 400px tall */
describe("flyout/safeArea", () => {
	beforeEach(async () => {
		await page.viewport(400, 800);
		viewport = Object.assign(new EventTarget(), {
			height: 800,
			scale: 1,
			offsetTop: 0,
			pageTop: 0,
		});
		Object.defineProperty(window, "visualViewport", { configurable: true, value: viewport });

		content = document.createElement("div");
		content.style.cssText = "position:absolute";
		// Inline size of the content itself is controlled by the flyout
		item = document.createElement("div");
		item.style.cssText = "width:100px;height:400px";
		content.append(item);
		trigger = document.createElement("button");
		trigger.style.cssText =
			"position:absolute;left:100px;top:300px;width:50px;height:30px;padding:0;border:0";
		document.body.append(content, trigger);
	});

	afterEach(async () => {
		flyout?.deactivate();
		flyout = undefined;
		document.body.replaceChildren();
		Object.defineProperty(window, "visualViewport", original);
		await setSafeArea({});
	});

	test("shrinks the content above the keyboard opened before it", () => {
		viewport.height = 500;

		expect(activate().position).toBe("bottom-start");
		expect(getBounds()).toMatchObject({ top: 330, bottom: 492 });
	});

	test("follows the keyboard opening and closing", () => {
		activate();
		expect(getBounds()).toMatchObject({ top: 330, bottom: 730 });

		setKeyboard(300);
		expect(getBounds()).toMatchObject({ top: 330, bottom: 492 });

		setKeyboard(0);
		expect(getBounds()).toMatchObject({ top: 330, bottom: 730 });
	});

	test("switches the position when the min height doesn't fit above the keyboard", () => {
		activate({ fallbackMinHeight: "200px" });
		setKeyboard(300);

		expect(getBounds()).toMatchObject({ top: 8, bottom: 300 });
	});

	test("switches the position of the content that can't shrink", () => {
		item.style.height = "250px";
		activate({ fallbackAdjustLayout: false });
		setKeyboard(300);

		expect(getBounds()).toMatchObject({ top: 50, bottom: 300 });
	});

	test("stays in the visible area moved to reveal the field", () => {
		activate();
		setKeyboard(300);

		viewport.offsetTop = viewport.pageTop = 200;
		viewport.dispatchEvent(new Event("scroll"));
		expect(getBounds()).toMatchObject({ top: 330, bottom: 692 });

		activate({ position: "top-start", fallbackPositions: [] });
		expect(getBounds()).toMatchObject({ top: 208, bottom: 300 });
	});

	test("ignores the pinch zoom", () => {
		viewport.scale = 2;
		viewport.height = 400;
		activate();

		expect(getBounds()).toMatchObject({ top: 330, bottom: 730 });
	});

	test("ends the container above the keyboard", () => {
		const container = document.createElement("div");
		container.style.cssText = "position:absolute;left:0;top:200px;width:400px;height:500px";
		document.body.append(container);

		activate({ container });
		expect(getBounds()).toMatchObject({ top: 330, bottom: 692 });

		setKeyboard(300);
		expect(getBounds()).toMatchObject({ top: 330, bottom: 492 });
	});

	test("keeps the content inside of the safe areas", async () => {
		await setSafeArea({ top: 60, bottom: 40 });
		item.style.height = "900px";

		activate();
		expect(getBounds()).toMatchObject({ top: 330, bottom: 752 });

		activate({ position: "top-start" });
		expect(getBounds()).toMatchObject({ top: 68, bottom: 300 });
	});

	test("doesn't add the safe area covered by the keyboard", async () => {
		await setSafeArea({ bottom: 40 });
		activate();
		setKeyboard(300);

		expect(getBounds()).toMatchObject({ top: 330, bottom: 492 });
	});

	test("keeps the full width content inside of the safe areas", async () => {
		await setSafeArea({ left: 50, right: 30 });
		activate({ width: "100%" });

		expect(getBounds()).toMatchObject({ left: 58, right: 362 });
	});

	test("stops following the keyboard after it's deactivated", () => {
		activate();
		flyout!.deactivate();
		setKeyboard(300);

		expect(getBounds()).toMatchObject({ top: 330, bottom: 730 });
	});
});
