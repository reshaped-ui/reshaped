import { afterEach, describe, expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";

import { render } from "@/tests/render";
import useKeyboardMode from "../useKeyboardMode";

const Component = () => {
	const { activate, deactivate, disable, enable } = useKeyboardMode();

	return (
		<div style={{ display: "flex", gap: 8 }}>
			<button onClick={activate}>Activate</button>
			<button onClick={deactivate}>Deactivate</button>
			<button onClick={disable}>Disable</button>
			<button onClick={enable}>Enable</button>
		</div>
	);
};

describe("Hooks/useKeyboardMode", () => {
	afterEach(() => {
		document.documentElement.removeAttribute("data-rs-keyboard");
	});

	test("base", async () => {
		await render(<Component />);
		const attribute = "data-rs-keyboard";
		const root = document.documentElement;

		await expect.element(root).not.toHaveAttribute(attribute);

		await userEvent.click(page.getByRole("button", { name: "Activate", exact: true }));
		await expect.element(root).toHaveAttribute(attribute);

		await userEvent.click(page.getByRole("button", { name: "Deactivate", exact: true }));
		await expect.element(root).not.toHaveAttribute(attribute);

		await userEvent.click(page.getByRole("button", { name: "Disable", exact: true }));
		await userEvent.click(page.getByRole("button", { name: "Activate", exact: true }));
		await expect.element(root).not.toHaveAttribute(attribute);

		await userEvent.click(page.getByRole("button", { name: "Enable", exact: true }));
		await userEvent.click(page.getByRole("button", { name: "Activate", exact: true }));
		await expect.element(root).toHaveAttribute(attribute);
	});

	test.each(["Enter", "Shift", "Backspace", "ArrowDown", "a"])(
		"%s in a text field doesn't activate keyboard mode",
		async (key) => {
			await render(<input aria-label="Search" />);
			const root = document.documentElement;
			const input = page.getByRole("textbox");

			await userEvent.click(input);
			await userEvent.keyboard(`{${key}}`);

			await expect.element(input).toHaveFocus();
			await expect.element(root).not.toHaveAttribute("data-rs-keyboard");
		}
	);

	test("typing in a textarea or contenteditable doesn't activate keyboard mode", async () => {
		await render(
			<>
				<textarea aria-label="Message" />
				<div contentEditable data-testid="editor" />
			</>
		);
		const root = document.documentElement;

		await userEvent.click(page.getByRole("textbox", { name: "Message" }));
		await userEvent.keyboard("{Shift>}A{/Shift}{Enter}{Backspace}");
		await expect.element(root).not.toHaveAttribute("data-rs-keyboard");

		await userEvent.click(page.getByTestId("editor"));
		await userEvent.keyboard("{Shift>}A{/Shift}{Enter}{Backspace}");
		await expect.element(root).not.toHaveAttribute("data-rs-keyboard");
	});

	test("Tab from a text field activates keyboard mode", async () => {
		await render(
			<>
				<input aria-label="Search" />
				<button type="button">Next</button>
			</>
		);
		const root = document.documentElement;

		await userEvent.click(page.getByRole("textbox"));
		await userEvent.keyboard("{Tab}");

		await expect.element(page.getByRole("button")).toHaveFocus();
		await expect.element(root).toHaveAttribute("data-rs-keyboard");
	});

	test("Shift+Tab from a text field activates keyboard mode", async () => {
		await render(
			<>
				<button type="button">Previous</button>
				<input aria-label="Search" />
			</>
		);
		const root = document.documentElement;

		await userEvent.click(page.getByRole("textbox"));
		await userEvent.keyboard("{Shift>}{Tab}{/Shift}");

		await expect.element(page.getByRole("button")).toHaveFocus();
		await expect.element(root).toHaveAttribute("data-rs-keyboard");
	});

	test("arrow keys in a radio group activate keyboard mode", async () => {
		await render(
			<>
				<input type="radio" name="option" aria-label="First" />
				<input type="radio" name="option" aria-label="Second" />
			</>
		);
		const root = document.documentElement;

		page.getByRole("radio", { name: "First" }).element().focus();
		await userEvent.keyboard("{ArrowDown}");

		await expect.element(page.getByRole("radio", { name: "Second" })).toHaveFocus();
		await expect.element(root).toHaveAttribute("data-rs-keyboard");
	});

	test("Enter outside of a text field activates keyboard mode", async () => {
		await render(<button type="button">Trigger</button>);
		const root = document.documentElement;

		page.getByRole("button").element().focus();
		await userEvent.keyboard("{Enter}");

		await expect.element(root).toHaveAttribute("data-rs-keyboard");
	});

	test("keydown without key doesn't throw or activate keyboard mode", async () => {
		const handleError = vi.fn();
		window.addEventListener("error", handleError);

		await render(<input aria-label="Email" />);
		const root = document.documentElement;
		const input = page.getByRole("textbox").element();

		// Autofill dispatches plain keydown events without e.key
		input.dispatchEvent(new Event("keydown", { bubbles: true }));
		document.body.dispatchEvent(new Event("keydown", { bubbles: true }));

		window.removeEventListener("error", handleError);
		expect(handleError).not.toHaveBeenCalled();
		await expect.element(root).not.toHaveAttribute("data-rs-keyboard");
	});
});
