import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";

import Portal from "@/components/_private/Portal";
import Button from "@/components/Button";
import * as timeouts from "@/components/Flyout/Flyout.constants";
import Tooltip from "@/components/Tooltip";
import View from "@/components/View";
import { render } from "@/tests/render";

/**
 * Move the pointer away from the trigger and the content safe area
 */
const moveMouseAway = () => {
	document.dispatchEvent(
		new MouseEvent("mousemove", {
			bubbles: true,
			clientX: window.innerWidth + 1000,
			clientY: window.innerHeight + 1000,
		})
	);
};

/**
 * There is no state to wait for when the hover is ignored, so waiting until its open timer would have fired
 */
const waitForHoverTimeout = () =>
	new Promise((resolve) => setTimeout(resolve, timeouts.mouseEnter + 100));

const touch = (el: Element) => {
	el.dispatchEvent(new TouchEvent("touchstart", { bubbles: true, composed: true }));
	el.dispatchEvent(new TouchEvent("touchend", { bubbles: true, composed: true }));
};

describe("Components/Tooltip", () => {
	beforeEach(async () => {
		// Browser hovers elements rendered under the pointer, so it can't stay where the previous test left it
		await userEvent.hover(document.body, {
			position: { x: window.innerWidth - 10, y: window.innerHeight - 10 },
			force: true,
		});
	});

	afterEach(() => {
		vi.restoreAllMocks();
	});

	test("uncontrolled", async () => {
		const handleOpen = vi.fn();
		const handleClose = vi.fn();
		await render(
			<Tooltip text="Content" onOpen={handleOpen} onClose={handleClose}>
				{(attributes) => <Button attributes={attributes}>Trigger</Button>}
			</Tooltip>
		);
		const trigger = page.getByRole("button", { name: "Trigger" });

		await userEvent.hover(trigger);

		await vi.waitFor(() => {
			expect(handleOpen).toHaveBeenCalledTimes(1);
			expect(handleOpen).toHaveBeenCalledWith();
		});
		await expect.element(page.getByText("Content")).toBeInTheDocument();

		await userEvent.unhover(trigger);
		moveMouseAway();

		await vi.waitFor(() => {
			expect(handleClose).toHaveBeenCalledTimes(1);
			expect(handleClose).toHaveBeenCalledWith({});
		});
		await expect.element(page.getByText("Content")).not.toBeInTheDocument();
	});

	test("disableContentHover", async () => {
		const handleClose = vi.fn();
		await render(
			<View direction="row" gap={2}>
				<Tooltip
					position="bottom"
					text="Very long tooltip text that overlaps the neighbouring triggers"
					disableContentHover
					onClose={handleClose}
				>
					{(attributes) => <Button attributes={attributes}>Trigger 1</Button>}
				</Tooltip>
				<Tooltip
					position="bottom"
					text="Very long tooltip text that overlaps the neighbouring triggers"
					disableContentHover
				>
					{(attributes) => <Button attributes={attributes}>Trigger 2</Button>}
				</Tooltip>
			</View>
		);
		const trigger = page.getByRole("button", { name: "Trigger 1" });

		await userEvent.hover(trigger);

		const content = page.getByRole("tooltip");
		await expect.element(content).toBeInTheDocument();
		await expect.element(content).toHaveStyle({ pointerEvents: "none" });

		// Closes right away without waiting for the pointer to leave the safe area
		await userEvent.unhover(trigger);

		await vi.waitFor(() => expect(handleClose).toHaveBeenCalledTimes(1), { timeout: 500 });
	});

	test("touch on the trigger", async () => {
		const handleOpen = vi.fn();
		await render(
			<>
				{/* React calls onMouseEnter twice for a pointer coming from the body once something is portaled there */}
				<Portal>Portal</Portal>
				<Tooltip text="Content" onOpen={handleOpen}>
					{(attributes) => <Button attributes={attributes}>Trigger</Button>}
				</Tooltip>
			</>
		);
		const trigger = page.getByRole("button", { name: "Trigger" });

		touch(trigger.element());
		await userEvent.hover(trigger);
		await waitForHoverTimeout();

		expect(handleOpen).not.toHaveBeenCalled();
	});

	test("touch outside of the trigger", async () => {
		const handleOpen = vi.fn();
		await render(
			<>
				<div data-testid="outside" onTouchStart={(e) => e.stopPropagation()}>
					Outside
				</div>
				<Tooltip text="Content" onOpen={handleOpen}>
					{(attributes) => <Button attributes={attributes}>Trigger</Button>}
				</Tooltip>
			</>
		);

		touch(page.getByTestId("outside").element());
		await userEvent.hover(page.getByRole("button", { name: "Trigger" }));
		await waitForHoverTimeout();

		expect(handleOpen).not.toHaveBeenCalled();
	});

	test("touch before the tooltip is mounted", async () => {
		const handleOpen = vi.fn();
		const { rerender } = await render(<div data-testid="outside">Outside</div>);

		touch(page.getByTestId("outside").element());
		await rerender(
			<Tooltip text="Content" onOpen={handleOpen}>
				{(attributes) => <Button attributes={attributes}>Trigger</Button>}
			</Tooltip>
		);
		await userEvent.hover(page.getByRole("button", { name: "Trigger" }));
		await waitForHoverTimeout();

		expect(handleOpen).not.toHaveBeenCalled();
	});

	test("mouse hover some time after a touch", async () => {
		await render(
			<Tooltip text="Content">
				{(attributes) => <Button attributes={attributes}>Trigger</Button>}
			</Tooltip>
		);
		const trigger = page.getByRole("button", { name: "Trigger" });

		touch(trigger.element());

		const now = Date.now;
		vi.spyOn(Date, "now").mockImplementation(() => now() + 2000);
		await userEvent.hover(trigger);

		await expect.element(page.getByText("Content")).toBeInTheDocument();
	});
});
