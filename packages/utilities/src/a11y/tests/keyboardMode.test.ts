import { afterEach, beforeEach, describe, expect, test } from "vitest";

import {
	activateKeyboardMode,
	checkKeyboardMode,
	deactivateKeyboardMode,
	keyboardModeAttribute,
	shouldActivateKeyboardMode,
} from "../keyboardMode";

const dispatchKeyDown = (target: EventTarget, init: KeyboardEventInit | Event) => {
	const event =
		init instanceof Event ? init : new KeyboardEvent("keydown", { bubbles: true, ...init });
	let result: boolean | undefined;
	const handleKeyDown = (e: Event) => {
		result = shouldActivateKeyboardMode(e as KeyboardEvent);
	};

	window.addEventListener("keydown", handleKeyDown);
	target.dispatchEvent(event);
	window.removeEventListener("keydown", handleKeyDown);

	return result;
};

describe("a11y/keyboardMode", () => {
	beforeEach(() => {
		document.documentElement.removeAttribute(keyboardModeAttribute);
	});

	afterEach(() => {
		document.documentElement.removeAttribute(keyboardModeAttribute);
	});

	test("activates keyboard mode by setting attribute", () => {
		expect(document.documentElement.hasAttribute(keyboardModeAttribute)).toBe(false);

		activateKeyboardMode();

		expect(document.documentElement.getAttribute(keyboardModeAttribute)).toBe("true");
	});

	test("deactivates keyboard mode by removing attribute", () => {
		document.documentElement.setAttribute(keyboardModeAttribute, "true");

		deactivateKeyboardMode();

		expect(document.documentElement.hasAttribute(keyboardModeAttribute)).toBe(false);
	});

	test("checks keyboard mode correctly", () => {
		expect(checkKeyboardMode()).toBe(false);

		activateKeyboardMode();
		expect(checkKeyboardMode()).toBe(true);

		deactivateKeyboardMode();
		expect(checkKeyboardMode()).toBe(false);
	});

	describe("shouldActivateKeyboardMode", () => {
		test.each(["Tab", "Enter", "ArrowDown", " ", "a"])(
			"%s outside of a text field activates",
			(key) => {
				expect(dispatchKeyDown(document.body, { key })).toBe(true);
			}
		);

		test.each(["Enter", "Shift", "Backspace", "ArrowDown", "a"])(
			"%s in a text field doesn't activate",
			(key) => {
				const input = document.createElement("input");
				document.body.appendChild(input);

				expect(dispatchKeyDown(input, { key })).toBe(false);

				input.remove();
			}
		);

		test("Tab and Shift+Tab in a text field activate", () => {
			const input = document.createElement("input");
			document.body.appendChild(input);

			expect(dispatchKeyDown(input, { key: "Tab" })).toBe(true);
			expect(dispatchKeyDown(input, { key: "Tab", shiftKey: true })).toBe(true);

			input.remove();
		});

		test("arrow keys on a radio activate", () => {
			const radio = document.createElement("input");
			radio.type = "radio";
			document.body.appendChild(radio);

			expect(dispatchKeyDown(radio, { key: "ArrowDown" })).toBe(true);

			radio.remove();
		});

		test("Escape and modifier shortcuts don't activate", () => {
			expect(dispatchKeyDown(document.body, { key: "Escape" })).toBe(false);
			expect(dispatchKeyDown(document.body, { key: "k", metaKey: true })).toBe(false);
			expect(dispatchKeyDown(document.body, { key: "k", ctrlKey: true })).toBe(false);
			expect(dispatchKeyDown(document.body, { key: "k", altKey: true })).toBe(false);
		});

		test("Shift pressed on its own doesn't activate", () => {
			expect(dispatchKeyDown(document.body, { key: "Shift", shiftKey: true })).toBe(false);
		});

		test("Meta, Control and Alt pressed on their own don't activate", () => {
			expect(dispatchKeyDown(document.body, { key: "Meta", metaKey: true })).toBe(false);
			expect(dispatchKeyDown(document.body, { key: "Control", ctrlKey: true })).toBe(false);
			expect(dispatchKeyDown(document.body, { key: "Alt", altKey: true })).toBe(false);
		});

		test("Shift+Tab outside of a text field activates", () => {
			expect(dispatchKeyDown(document.body, { key: "Tab", shiftKey: true })).toBe(true);
		});

		test("keydown without key doesn't activate", () => {
			// Autofill dispatches plain keydown events without e.key
			const event = new Event("keydown", { bubbles: true });
			expect(dispatchKeyDown(document.body, event)).toBe(false);
		});
	});
});
