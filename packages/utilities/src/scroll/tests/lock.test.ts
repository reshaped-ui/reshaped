import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { lockScroll } from "../lock";

// Mock the platform module to avoid iOS path
vi.mock("@/platform", () => ({
	isIOS: () => false,
}));

describe("scroll/lockScroll", () => {
	beforeEach(() => {
		// Reset the document styles before each test
		document.documentElement.style.overflow = "";
		document.documentElement.style.paddingRight = "";
		document.documentElement.style.scrollbarGutter = "";
		document.documentElement.innerHTML = "";
	});

	afterEach(() => {
		// Clean up
		document.documentElement.style.overflow = "";
		document.documentElement.style.paddingRight = "";
		document.documentElement.style.scrollbarGutter = "";
		document.documentElement.innerHTML = "";
	});

	test("locks scroll on document", () => {
		const unlock = lockScroll({});

		expect(document.documentElement.style.overflow).toBe("hidden");

		unlock?.();

		expect(document.documentElement.style.overflow).toBe("");
	});

	test("locks scroll on custom container element", () => {
		const container = document.createElement("div");
		container.style.overflow = "auto";
		container.style.height = "200px";
		document.body.appendChild(container);

		const unlock = lockScroll({ containerEl: container });

		expect(container.style.overflow).toBe("hidden");
		expect(document.documentElement.style.overflow).not.toBe("hidden");

		unlock?.();

		expect(container.style.overflow).toBe("auto");
	});

	test("reserves space for the scrollbar on a vertically overflowing container", () => {
		const container = document.createElement("div");
		container.style.overflow = "auto";
		container.style.height = "100px";
		document.body.appendChild(container);

		const content = document.createElement("div");
		content.style.height = "500px";
		container.appendChild(content);

		// The container actually overflows vertically, so locking it removes the
		// vertical scrollbar and must compensate for the horizontal space it took.
		expect(container.scrollHeight).toBeGreaterThan(container.clientHeight);

		const unlock = lockScroll({ containerEl: container });

		// Chromium (the test browser) supports scrollbar-gutter, so the lock
		// reserves the gutter rather than falling back to paddingRight.
		expect(container.style.scrollbarGutter).toBe("stable");

		unlock?.();

		expect(container.style.scrollbarGutter).toBe("");

		document.body.removeChild(container);
	});

	test("does not reserve space when the container does not overflow vertically", () => {
		const container = document.createElement("div");
		container.style.overflow = "auto";
		container.style.height = "200px";
		document.body.appendChild(container);

		const content = document.createElement("div");
		content.style.height = "50px";
		container.appendChild(content);

		// No vertical overflow -> no scrollbar to compensate for.
		expect(container.scrollHeight).not.toBeGreaterThan(container.clientHeight);

		const unlock = lockScroll({ containerEl: container });

		expect(container.style.overflow).toBe("hidden");
		expect(container.style.scrollbarGutter).toBe("");
		expect(container.style.paddingRight).toBe("");

		unlock?.();

		document.body.removeChild(container);
	});

	test("restores the inline overflow of a single axis", () => {
		const container = document.createElement("div");
		container.style.overflowY = "auto";
		document.body.appendChild(container);

		const unlock = lockScroll({ containerEl: container });

		expect(container.style.overflow).toBe("hidden");

		unlock();

		expect(container.style.overflowY).toBe("auto");
		expect(container.style.overflowX).toBe("");
	});

	test("keeps the padding of the container without the scrollbar-gutter support", () => {
		const supports = vi.spyOn(CSS, "supports").mockReturnValue(false);
		const container = document.createElement("div");
		container.style.cssText = "overflow: auto; height: 100px; width: 200px; padding-right: 16px";
		container.innerHTML = '<div style="height: 500px"></div>';
		document.body.appendChild(container);
		const { clientWidth, offsetWidth } = container;

		const unlock = lockScroll({ containerEl: container });

		// Space of the hidden scrollbar is added to it
		expect(container.style.paddingRight).toBe(`${16 + offsetWidth - clientWidth}px`);

		unlock();
		supports.mockRestore();

		expect(container.style.paddingRight).toBe("16px");
	});

	test("finds scrollable container from origin element", () => {
		const scrollableContainer = document.createElement("div");
		scrollableContainer.style.overflow = "auto";
		scrollableContainer.style.height = "200px";
		document.body.appendChild(scrollableContainer);

		// Add content to make it scrollable
		const content = document.createElement("div");
		content.style.height = "500px";
		scrollableContainer.appendChild(content);

		const originEl = document.createElement("div");
		scrollableContainer.appendChild(originEl);

		const unlock = lockScroll({ originEl });

		expect(scrollableContainer.style.overflow).toBe("hidden");

		unlock?.();

		expect(scrollableContainer.style.overflow).toBe("auto");
	});

	test("keeps scroll locked until every stacked lock is released", () => {
		const unlock1 = lockScroll({});
		const unlock2 = lockScroll({});

		expect(document.documentElement.style.overflow).toBe("hidden");

		// The first release must not unlock while a second lock is still held
		unlock1?.();
		expect(document.documentElement.style.overflow).toBe("hidden");

		// Only the last release actually unlocks the container
		unlock2?.();
		expect(document.documentElement.style.overflow).toBe("");
	});

	test("ignores repeated calls to the same unlock", () => {
		const unlock1 = lockScroll({});
		const unlock2 = lockScroll({});

		// Calling the first unlock twice must not decrement the count for unlock2
		unlock1?.();
		unlock1?.();

		expect(document.documentElement.style.overflow).toBe("hidden");

		unlock2?.();
		expect(document.documentElement.style.overflow).toBe("");
	});

	test("unlocking one container does not affect another locked container", () => {
		const a = document.createElement("div");
		a.style.overflow = "auto";
		a.style.height = "100px";
		document.body.appendChild(a);

		const b = document.createElement("div");
		b.style.overflow = "scroll";
		b.style.height = "100px";
		document.body.appendChild(b);

		const unlockA = lockScroll({ containerEl: a });
		const unlockB = lockScroll({ containerEl: b });

		expect(a.style.overflow).toBe("hidden");
		expect(b.style.overflow).toBe("hidden");

		unlockA?.();

		// B shares the module-level StyleCache with A, but must stay locked
		expect(a.style.overflow).toBe("auto");
		expect(b.style.overflow).toBe("hidden");

		unlockB?.();

		expect(b.style.overflow).toBe("scroll");

		document.body.removeChild(a);
		document.body.removeChild(b);
	});

	test("calls lock callback immediately", () => {
		const lockCb = vi.fn();

		const unlock = lockScroll({ callback: lockCb });

		expect(lockCb).toHaveBeenCalledTimes(1);

		unlock?.();
	});

	test("calls unlock callback when unlocking", () => {
		const unlockCb = vi.fn();

		const unlock = lockScroll({});
		unlock?.({ callback: unlockCb });

		expect(unlockCb).toHaveBeenCalledTimes(1);
	});

	test("handles origin element when no scrollable container is found (falls back to document)", () => {
		const originEl = document.createElement("div");
		document.body.appendChild(originEl);

		const unlock = lockScroll({ originEl });

		expect(document.documentElement.style.overflow).toBe("hidden");

		unlock?.();

		expect(document.documentElement.style.overflow).toBe("");
	});
});
