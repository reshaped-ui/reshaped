import { describe, expect, test } from "vitest";

import { isTextField } from "../elements";

const createInput = (type?: string) => {
	const el = document.createElement("input");
	if (type) el.type = type;
	return el;
};

describe("a11y/elements", () => {
	describe("isTextField", () => {
		test.each(["text", "search", "email", "password", "url", "tel", "number", undefined])(
			"input type %s is a text field",
			(type) => {
				expect(isTextField(createInput(type))).toBe(true);
			}
		);

		test.each(["checkbox", "radio", "range", "button", "submit", "file", "color"])(
			"input type %s isn't a text field",
			(type) => {
				expect(isTextField(createInput(type))).toBe(false);
			}
		);

		test("textarea and contenteditable are text fields", () => {
			const editable = document.createElement("div");
			editable.contentEditable = "true";
			// isContentEditable is only resolved for connected elements
			document.body.appendChild(editable);

			expect(isTextField(document.createElement("textarea"))).toBe(true);
			expect(isTextField(editable)).toBe(true);

			editable.remove();
		});

		test("other elements and non-elements aren't text fields", () => {
			expect(isTextField(document.createElement("div"))).toBe(false);
			expect(isTextField(document.createElement("button"))).toBe(false);
			expect(isTextField(window)).toBe(false);
			expect(isTextField(null)).toBe(false);
		});
	});
});
