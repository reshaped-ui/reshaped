import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import applyPosition from "../applyPosition";

describe("flyout/applyPosition", () => {
	let content: HTMLElement;
	let trigger: HTMLElement;

	beforeEach(() => {
		// Create mock elements
		content = document.createElement("div");
		content.style.width = "100px";
		content.style.height = "50px";
		document.body.appendChild(content);

		trigger = document.createElement("button");
		trigger.style.position = "absolute";
		trigger.style.left = "100px";
		trigger.style.top = "200px";
		trigger.style.width = "50px";
		trigger.style.height = "30px";
		document.body.appendChild(trigger);
	});

	afterEach(() => {
		// Clean up
		if (content.parentNode) content.parentNode.removeChild(content);
		if (trigger.parentNode) trigger.parentNode.removeChild(trigger);
	});

	test("applies position when flyout is fully visible", () => {
		const result = applyPosition({
			content,
			trigger,
			triggerCoordinates: null,
			position: "top",
			lastUsedPosition: null,
			onDeactivate: vi.fn(),
		});

		expect(result.position).toBe("top");
	});

	test("uses fallback position when first position is not visible", () => {
		// Position trigger at top edge so "top" won't fit
		trigger.style.top = "0px";

		const result = applyPosition({
			content,
			trigger,
			triggerCoordinates: null,
			position: "top",
			lastUsedPosition: null,
			onDeactivate: vi.fn(),
		});

		expect(result.position).toBe("bottom");
	});

	test("uses triggerCoordinates when provided", () => {
		const triggerCoordinates = {
			x: 150,
			y: 250,
		};

		const result = applyPosition({
			content,
			triggerCoordinates,
			position: "top",
			lastUsedPosition: null,
			onDeactivate: vi.fn(),
		});

		expect(result.position).toBe("top");
		expect(content.style.transform).toBe(`translate(150px, ${250 - window.innerHeight}px)`);
	});

	test("returns early with position when triggerBounds are missing", () => {
		const result = applyPosition({
			content,
			triggerCoordinates: null,
			position: "top",
			lastUsedPosition: null,
			onDeactivate: vi.fn(),
		});
		expect(result).toEqual({ position: "top" });
	});

	test("applies custom width when provided", () => {
		applyPosition({
			content,
			trigger,
			triggerCoordinates: null,
			position: "top",
			width: "200px",
			lastUsedPosition: null,
			onDeactivate: vi.fn(),
		});

		expect(content.style.width).toBe("200px");
	});

	test("applies width 'trigger' option", () => {
		const result = applyPosition({
			content,
			trigger,
			triggerCoordinates: null,
			position: "top",
			width: "trigger",
			lastUsedPosition: null,
			onDeactivate: vi.fn(),
		});

		expect(result.position).toBeTruthy();
	});

	test("applies width '100%' option in fallback", () => {
		// Make content very large
		content.style.width = "2000px";
		content.style.height = "2000px";

		const result = applyPosition({
			content,
			trigger,
			triggerCoordinates: null,
			position: "top",
			lastUsedPosition: null,
			onDeactivate: vi.fn(),
		});

		// Should try full-width positions
		expect(result.position).toBeTruthy();
	});

	test("applies fallbackPositions when provided", () => {
		// Position trigger at top edge
		trigger.style.top = "0px";

		const result = applyPosition({
			content,
			trigger,
			triggerCoordinates: null,
			position: "top",
			fallbackPositions: ["start"],
			lastUsedPosition: null,
			onDeactivate: vi.fn(),
		});

		expect(result.position).toBe("start");
	});

	test("keeps content within the viewport when fallbackMinHeight doesn't fit on any side", () => {
		// Child element keeps its size when content is cloned for the position tests
		const child = document.createElement("div");
		child.style.height = "2000px";
		content.appendChild(child);

		applyPosition({
			content,
			trigger,
			triggerCoordinates: null,
			position: "bottom",
			fallbackPositions: ["bottom", "top"],
			fallbackAdjustLayout: true,
			fallbackMinHeight: `${window.innerHeight * 2}px`,
			lastUsedPosition: null,
			onDeactivate: vi.fn(),
		});

		const height = parseFloat(content.style.height);

		expect(height).toBeGreaterThan(0);
		expect(height).toBeLessThanOrEqual(window.innerHeight - 16);
	});

	test("removes content clone from DOM after calculation", () => {
		const initialChildCount = document.body.children.length;

		applyPosition({
			content,
			trigger,
			triggerCoordinates: null,
			position: "top",
			lastUsedPosition: null,
			onDeactivate: vi.fn(),
		});

		// Clone should be removed
		expect(document.body.children.length).toBe(initialChildCount);
	});

	test("reuses the passed content measurements instead of measuring the content again", () => {
		const cloneNode = vi.spyOn(content, "cloneNode");
		const measurements = new Map();
		const args = {
			content,
			trigger,
			triggerCoordinates: null,
			position: "top" as const,
			lastUsedPosition: null,
			onDeactivate: vi.fn(),
			measurements,
		};

		applyPosition(args);

		expect(cloneNode).toHaveBeenCalledTimes(1);
		expect(measurements.size).toBe(1);

		const transform = content.style.transform;

		trigger.style.top = "300px";
		applyPosition(args);

		// Content still follows the trigger
		expect(cloneNode).toHaveBeenCalledTimes(1);
		expect(content.style.transform).not.toBe(transform);

		// Sizes are stored per width, so the content is measured for a new one
		trigger.style.width = "80px";
		applyPosition({ ...args, width: "trigger" });

		expect(cloneNode).toHaveBeenCalledTimes(2);
		expect(measurements.size).toBe(2);
		expect(content.style.width).toBe("80px");
	});

	test("measures the content with its inline styles", () => {
		const container = document.createElement("div");
		container.style.position = "absolute";
		container.style.left = "0px";
		container.style.top = "0px";
		container.style.width = "390px";
		container.style.height = "600px";
		document.body.appendChild(container);

		// Content max width is passed with a css variable, like in FlyoutContent
		content.style.cssText = "position: absolute";
		content.style.setProperty("--test-max-w", "200px");
		const inner = document.createElement("div");
		inner.style.maxWidth = "var(--test-max-w, 100%)";
		inner.textContent = "Tooltip text ".repeat(10);
		content.appendChild(inner);

		trigger.style.left = "300px";
		trigger.style.top = "100px";

		const measurements = new Map();
		const result = applyPosition({
			content,
			trigger,
			container,
			triggerCoordinates: null,
			position: "bottom-end",
			lastUsedPosition: null,
			onDeactivate: vi.fn(),
			measurements,
		});

		// Capped content fits next to the trigger instead of using the full width fallback
		expect(result.position).toBe("bottom-end");
		expect(content.style.width).toBe("");

		const contentBounds = content.getBoundingClientRect();
		const triggerBounds = trigger.getBoundingClientRect();

		expect(contentBounds.width).toBe(200);
		expect(contentBounds.right).toBe(triggerBounds.right);
		expect(content.style.getPropertyValue("--test-max-w")).toBe("200px");
		expect(measurements.size).toBe(1);

		// Size depends on the inline styles, so it's measured again when they change
		content.style.setProperty("--test-max-w", "100px");
		applyPosition({
			content,
			trigger,
			container,
			triggerCoordinates: null,
			position: "bottom-end",
			lastUsedPosition: null,
			onDeactivate: vi.fn(),
			measurements,
		});

		expect(measurements.size).toBe(2);
		expect(content.getBoundingClientRect().width).toBe(100);
		expect(content.getBoundingClientRect().right).toBe(triggerBounds.right);

		container.remove();
	});
});
