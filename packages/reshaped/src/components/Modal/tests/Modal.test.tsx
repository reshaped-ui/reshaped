import type React from "react";
import { describe, expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { isVirtualKeyboardOnScreen } from "@reshaped/utilities/internal";

import Button from "@/components/Button";
import Dismissible from "@/components/Dismissible";
import Modal from "@/components/Modal";
import TextField from "@/components/TextField";
import useToggle from "@/hooks/useToggle";
import { render } from "@/tests/render";

type TouchType = "touchstart" | "touchmove" | "touchend" | "touchcancel";

const fireTouchEvent = (target: EventTarget, type: TouchType, point: { x: number; y: number }) => {
	const touch = new Touch({
		identifier: 1,
		target: target instanceof Element ? target : document.body,
		clientX: point.x,
		clientY: point.y,
	});
	const touches = type === "touchstart" || type === "touchmove" ? [touch] : [];

	target.dispatchEvent(
		new TouchEvent(type, {
			bubbles: true,
			touches,
			targetTouches: touches,
			changedTouches: [touch],
		})
	);
};

/**
 * Swipe gesture driven with touch events, moving the finger in steps along the path.
 * Finger rests before the release by default, so the release velocity doesn't affect the result
 */
const swipe = async (
	el: Element,
	args: { from: { x: number; y: number }; by: { x?: number; y?: number }; release?: TouchType }
) => {
	const { from, by, release = "touchend" } = args;
	const steps = 10;
	let point = from;

	fireTouchEvent(el, "touchstart", from);
	// Move listeners are added once the gesture has started
	await new Promise(requestAnimationFrame);

	for (let i = 1; i <= steps; i++) {
		point = { x: from.x + ((by.x ?? 0) * i) / steps, y: from.y + ((by.y ?? 0) * i) / steps };
		fireTouchEvent(document, "touchmove", point);
	}

	if (release === "touchmove") return;

	// Velocity is measured over the most recent moves
	await new Promise((resolve) => setTimeout(resolve, 150));
	fireTouchEvent(document, release, point);
};

const getDragOffset = (el: Element) => {
	return parseFloat((el as HTMLElement).style.getPropertyValue("--rs-modal-drag"));
};

const getStackProperty = (el: Element, name: "depth" | "progress") => {
	return (el as HTMLElement).style.getPropertyValue(`--rs-modal-stack-${name}`);
};

/** Point near the top of the modal where the swipe gesture starts */
const getSwipeOrigin = (el: Element) => {
	const rect = el.getBoundingClientRect();
	return { x: rect.left + 100, y: rect.top + 20 };
};

const getBackdrop = (el: Element) => {
	return el.closest('[role="presentation"]')!.previousElementSibling!;
};

const SwipeDemo = (props: {
	position?: "bottom" | "end";
	onClose: (args: { reason: string }) => void;
	keepOpen?: boolean;
	disableSwipeGesture?: boolean;
	children?: React.ReactNode;
}) => {
	const { active, activate, deactivate } = useToggle();

	return (
		<>
			<Button onClick={activate}>Open dialog</Button>
			<Modal
				active={active}
				position={props.position ?? "bottom"}
				size={props.position === "bottom" || !props.position ? "300px" : undefined}
				disableSwipeGesture={props.disableSwipeGesture}
				onClose={(args) => {
					props.onClose(args);
					if (!props.keepOpen) deactivate();
				}}
			>
				<Modal.Title>Modal title</Modal.Title>
				{props.children}
			</Modal>
		</>
	);
};

const waitForAnimations = (el: Element) => {
	return Promise.all(el.getAnimations().map((animation) => animation.finished));
};

/** Opens the modal and waits for its open animation, so the gesture starts from its open position */
const openSwipeDemo = async (props: React.ComponentProps<typeof SwipeDemo>) => {
	await render(<SwipeDemo {...props} />);
	await userEvent.click(page.getByRole("button", { name: "Open dialog" }));

	const dialog = page.getByRole("dialog");
	await expect.element(dialog).toBeInTheDocument();
	await waitForAnimations(dialog.element());

	const el = dialog.element();

	return { dialog, el, from: getSwipeOrigin(el) };
};

const StackDemo = (props: {
	position?: "bottom" | "center" | "start" | "end";
	nestedPosition?: "bottom" | "center" | "start" | "end" | "full-screen";
	onClose?: (args: { reason: string }) => void;
	onNestedClose?: (args: { reason: string }) => void;
	sizes?: [string, string];
}) => {
	const { position = "bottom", nestedPosition = position, sizes } = props;
	const parentToggle = useToggle();
	const nestedToggle = useToggle();

	return (
		<>
			<Button onClick={parentToggle.activate}>Open dialog</Button>
			<Modal
				active={parentToggle.active}
				position={position}
				size={sizes?.[0]}
				ariaLabel="Parent"
				onClose={(args) => {
					props.onClose?.(args);
					parentToggle.deactivate();
				}}
			>
				<Button onClick={nestedToggle.activate}>Open nested dialog</Button>
				<Modal
					active={nestedToggle.active}
					position={nestedPosition}
					size={sizes?.[1]}
					ariaLabel="Nested"
					onClose={(args) => {
						props.onNestedClose?.(args);
						nestedToggle.deactivate();
					}}
				>
					Nested content
				</Modal>
			</Modal>
		</>
	);
};

/** Opens the parent and the nested modal and waits for their open animations */
const openStackDemo = async (props: React.ComponentProps<typeof StackDemo> = {}) => {
	await render(<StackDemo {...props} />);
	await userEvent.click(page.getByRole("button", { name: "Open dialog" }));
	await userEvent.click(page.getByRole("button", { name: "Open nested dialog" }));

	const parent = page.getByRole("dialog", { name: "Parent" });
	const nested = page.getByRole("dialog", { name: "Nested" });
	await expect.element(nested).toBeInTheDocument();
	await waitForAnimations(nested.element());
	// Modal behind follows the nested modal until the frame after its animation ends
	await expect
		.poll(() => parent.element().hasAttribute("data-rs-modal-stack-tracking"))
		.toBe(false);

	return { parent, nested };
};

describe("Components/Modal", () => {
	test("children, render props", async () => {
		await render(
			<Modal active>
				<Modal.Title>Title</Modal.Title>
				Content
			</Modal>
		);

		await expect.element(page.getByText("Content")).toBeInTheDocument();
		await expect.element(page.getByRole("dialog")).toHaveAccessibleName("Title");
	});

	test("onClose, onAfterOpen, onAfterClose", async () => {
		const handleClose = vi.fn();
		const handleAfterOpen = vi.fn();
		const handleAfterClose = vi.fn();
		const Component = () => {
			const overlayToggle = useToggle();

			return (
				<>
					<Button onClick={() => overlayToggle.toggle()}>Open overlay</Button>
					<Modal
						active={overlayToggle.active}
						onClose={(closeArgs) => {
							overlayToggle.deactivate();
							handleClose(closeArgs);
						}}
						onAfterOpen={handleAfterOpen}
						onAfterClose={handleAfterClose}
					>
						<Modal.Title>Title</Modal.Title>
						Content
					</Modal>
				</>
			);
		};
		await render(<Component />);
		const trigger = page.getByRole("button", { name: "Open overlay" });

		await userEvent.click(trigger);

		// Wait for transition
		await vi.waitFor(() => {
			expect(handleAfterOpen).toHaveBeenCalledTimes(1);
			expect(handleAfterOpen).toHaveBeenCalledWith();
		});

		// Close by changing the state, the overlay covers the trigger so it's clicked programmatically
		(trigger.element() as HTMLElement).click();

		// Wait for transition
		await vi.waitFor(() => {
			expect(handleAfterClose).toHaveBeenCalledTimes(1);
			expect(handleAfterClose).toHaveBeenCalledWith();
		});
		// Changing state doesn't trigger onClose
		expect(handleClose).not.toHaveBeenCalled();

		// Open and wait for the transition
		await userEvent.click(trigger);
		await vi.waitFor(() => expect(handleAfterOpen).toHaveBeenCalledTimes(2));

		// Close by clicking on the overlay outside of the dialog
		const overlay = Array.from(document.querySelectorAll<HTMLElement>("[role=presentation]")).at(
			-1
		)!;
		await userEvent.click(page.elementLocator(overlay), { position: { x: 5, y: 5 } });

		await vi.waitFor(() => {
			expect(handleClose).toHaveBeenCalledTimes(1);
			expect(handleClose).toHaveBeenCalledWith({ reason: "overlay-click" });

			expect(handleAfterClose).toHaveBeenCalledTimes(2);
			expect(handleAfterClose).toHaveBeenLastCalledWith();
		});

		// Open and wait for the transition
		await userEvent.click(trigger);
		await vi.waitFor(() => expect(handleAfterOpen).toHaveBeenCalledTimes(3));

		// Close by pressing Escape
		await userEvent.keyboard("{Escape}");

		await vi.waitFor(() => {
			expect(handleClose).toHaveBeenCalledTimes(2);
			expect(handleClose).toHaveBeenLastCalledWith({ reason: "escape-key" });

			expect(handleAfterClose).toHaveBeenCalledTimes(3);
			expect(handleAfterClose).toHaveBeenLastCalledWith();
		});
	});

	test("trapFocusMode false", async () => {
		const handleClose = vi.fn();
		const Component = () => {
			const overlayToggle = useToggle();

			return (
				<>
					<input aria-label="Page field" />
					<Button onClick={() => overlayToggle.activate()}>Open overlay</Button>
					<Modal
						active={overlayToggle.active}
						trapFocusMode={false}
						ariaLabel="Actions"
						onClose={(closeArgs) => {
							overlayToggle.deactivate();
							handleClose(closeArgs);
						}}
					>
						<Button onClick={() => {}}>Action</Button>
					</Modal>
				</>
			);
		};
		await render(<Component />);
		const field = page.getByRole("textbox", { name: "Page field" });

		(field.element() as HTMLElement).focus();
		// Clicked programmatically, so the focus stays in the field the way a tap on iOS keeps it
		(page.getByRole("button", { name: "Open overlay" }).element() as HTMLElement).click();

		const dialog = page.getByRole("dialog", { name: "Actions" });
		await expect.element(dialog).toBeVisible();
		await expect.element(dialog).not.toHaveAttribute("aria-modal");
		await expect.element(field).toHaveFocus();

		await userEvent.keyboard("{Escape}");

		await vi.waitFor(() => expect(handleClose).toHaveBeenCalledWith({ reason: "escape-key" }));
		await expect.element(dialog).not.toBeInTheDocument();
		await expect.element(field).toHaveFocus();
	});

	test("closing with an overlay click doesn't focus the fields inside", async () => {
		const handleFocus = vi.fn();
		const handleAfterOpen = vi.fn();
		const Component = () => {
			const toggle = useToggle();

			return (
				<>
					<Button onClick={() => toggle.activate()}>Open</Button>
					<Modal
						active={toggle.active}
						position="bottom"
						autoFocus={false}
						ariaLabel="Select"
						onClose={() => toggle.deactivate()}
						onAfterOpen={handleAfterOpen}
					>
						<TextField name="option" inputAttributes={{ onFocus: handleFocus }} />
					</Modal>
				</>
			);
		};
		await render(<Component />);
		const trigger = page.getByRole("button", { name: "Open" });
		const dialog = page.getByRole("dialog", { name: "Select" });

		await userEvent.click(trigger);
		await vi.waitFor(() => expect(handleAfterOpen).toHaveBeenCalledTimes(1));
		await expect.element(dialog).toHaveFocus();

		const overlay = dialog.element().closest("[role=presentation]")!;
		await userEvent.click(overlay, { position: { x: 5, y: 5 } });

		await expect.element(dialog).not.toBeInTheDocument();
		await expect.element(trigger).toHaveFocus();
		expect(handleFocus).not.toHaveBeenCalled();
	});

	test("className, attributes", async () => {
		await render(
			<Modal active className="test-classname" attributes={{ "data-testid": "test-id" }}>
				<Modal.Title>Title</Modal.Title>
				Content
			</Modal>
		);

		await expect.element(page.getByTestId("test-id")).toHaveClass("test-classname");
	});

	test.each(["center", "bottom", "start", "end"] as const)(
		"%s position keeps its content above the on-screen keyboard",
		async (position) => {
			const Component = () => {
				const { active, activate, deactivate } = useToggle();

				return (
					<>
						<Button onClick={activate}>Open dialog</Button>
						<Modal active={active} onClose={deactivate} position={position}>
							<Dismissible onClose={deactivate} closeAriaLabel="Close modal">
								<Modal.Title>Modal title</Modal.Title>
							</Dismissible>
						</Modal>
					</>
				);
			};
			await render(<Component />);
			const viewport = window.visualViewport!;
			const keyboardTop = window.innerHeight - 300;

			await userEvent.click(page.getByRole("button", { name: "Open dialog" }));
			const root = page.getByRole("dialog");
			await expect.element(root).toBeInTheDocument();
			// Bottom modal background reaches under the keyboard, while its content ends above it
			const getBottom = () => {
				const el = root.element();
				return el.getBoundingClientRect().bottom - parseFloat(getComputedStyle(el).paddingBottom);
			};
			await Promise.all(document.getAnimations().map((animation) => animation.finished));
			const bottom = getBottom();

			try {
				// On-screen keyboard shrinks the visual viewport without changing the layout
				Object.defineProperty(viewport, "height", { configurable: true, value: keyboardTop });
				viewport.dispatchEvent(new Event("resize"));

				await expect.poll(getBottom).toBeLessThanOrEqual(keyboardTop);
			} finally {
				// @ts-expect-error Removes the stubbed value from the viewport itself
				delete viewport.height;
				viewport.dispatchEvent(new Event("resize"));
			}

			await expect.poll(getBottom).toBe(bottom);
			// Keyboard closed without a blur is treated as sliding out, so the next test doesn't open its modal over it
			await expect.poll(isVirtualKeyboardOnScreen).toBe(false);
		}
	);

	describe("swipe gesture", () => {
		test("follows the finger and closes the modal released past half of its size", async () => {
			const handleClose = vi.fn();
			const { dialog, el, from } = await openSwipeDemo({ onClose: handleClose });

			await swipe(el, { from, by: { y: 60 }, release: "touchmove" });

			// Modal follows the finger without a dead zone
			expect(getDragOffset(el)).toBe(60);

			fireTouchEvent(document, "touchmove", { x: from.x, y: from.y + 200 });
			await new Promise((resolve) => setTimeout(resolve, 150));
			fireTouchEvent(document, "touchend", { x: from.x, y: from.y + 200 });

			expect(handleClose).toHaveBeenCalledTimes(1);
			expect(handleClose).toHaveBeenCalledWith({ reason: "drag" });
			await expect.element(dialog).not.toBeInTheDocument();
		});

		test("returns the modal released before half of its size", async () => {
			const handleClose = vi.fn();
			const { dialog, el, from } = await openSwipeDemo({ onClose: handleClose });

			await swipe(el, { from, by: { y: 100 } });

			expect(handleClose).not.toHaveBeenCalled();
			await expect.poll(() => getDragOffset(el)).toBe(0);
			await expect.element(dialog).toBeInTheDocument();
		});

		test("closes the modal flicked with a high velocity", async () => {
			const handleClose = vi.fn();
			const { el, from } = await openSwipeDemo({ onClose: handleClose });

			// Moves are dispatched right after each other, so the release velocity is high
			await swipe(el, { from, by: { y: 40 }, release: "touchmove" });
			fireTouchEvent(document, "touchend", { x: from.x, y: from.y + 40 });

			expect(handleClose).toHaveBeenCalledWith({ reason: "drag" });
		});

		test("resists dragging past the open position", async () => {
			const { el, from } = await openSwipeDemo({ onClose: vi.fn() });

			await swipe(el, { from, by: { y: -150 }, release: "touchmove" });

			const offset = getDragOffset(el);
			expect(offset).toBeLessThan(0);
			// Square root damping keeps the modal close to its open position
			expect(offset).toBeGreaterThan(-Math.sqrt(150) - 1);

			fireTouchEvent(document, "touchend", { x: from.x, y: from.y - 150 });
			await expect.poll(() => getDragOffset(el)).toBe(0);
		});

		test("doesn't catch the modal released towards its closed position", async () => {
			const { el, from } = await openSwipeDemo({ onClose: vi.fn() });

			await swipe(el, { from, by: { y: 200 } });

			// Touching the closing modal doesn't stop its close animation
			fireTouchEvent(el, "touchstart", from);
			await new Promise(requestAnimationFrame);

			expect(getComputedStyle(el).transitionProperty).not.toBe("none");
		});

		test("lets the page receive input while the modal is closing", async () => {
			const { el, from } = await openSwipeDemo({ onClose: vi.fn() });

			await swipe(el, { from, by: { y: 200 } });

			expect(getComputedStyle(el).pointerEvents).toBe("none");
		});

		test("returns the modal kept open in onClose", async () => {
			const handleClose = vi.fn();
			const { dialog, el, from } = await openSwipeDemo({ onClose: handleClose, keepOpen: true });

			await swipe(el, { from, by: { y: 200 } });

			expect(handleClose).toHaveBeenCalledWith({ reason: "drag" });
			await expect.poll(() => getDragOffset(el)).toBe(0);
			await expect.element(dialog).toBeInTheDocument();
		});

		test("returns the modal when the touch is cancelled", async () => {
			const handleClose = vi.fn();
			const { el, from } = await openSwipeDemo({ onClose: handleClose });

			// Gesture taken over by the system instead of being released
			await swipe(el, { from, by: { y: 200 }, release: "touchcancel" });

			expect(handleClose).not.toHaveBeenCalled();
			await expect.poll(() => getDragOffset(el)).toBe(0);
		});

		test("scrolls the content first and moves the modal once it reaches its edge", async () => {
			const { el, from } = await openSwipeDemo({
				onClose: vi.fn(),
				children: <div style={{ height: 1000 }} />,
			});

			el.scrollTop = 50;
			await swipe(el, { from, by: { y: 30 }, release: "touchmove" });

			// Touch events don't scroll the content in tests, so it keeps the modal in place
			expect(getDragOffset(el)).toBe(0);

			// Content reaches its top while the finger keeps moving
			el.scrollTop = 0;
			fireTouchEvent(document, "touchmove", { x: from.x, y: from.y + 50 });
			fireTouchEvent(document, "touchmove", { x: from.x, y: from.y + 90 });

			// Modal follows the finger from the point where the content stopped scrolling
			expect(getDragOffset(el)).toBe(60);
		});

		// iOS Safari drops the swipe when the shadow of the scrolled modal changes under the finger
		test("keeps the modal shadow when the swipe starts", async () => {
			const { el, from } = await openSwipeDemo({ onClose: vi.fn() });
			const { boxShadow } = window.getComputedStyle(el);

			await swipe(el, { from, by: { y: -30 }, release: "touchmove" });

			expect(getDragOffset(el)).toBeLessThan(0);
			expect(window.getComputedStyle(el).boxShadow).toBe(boxShadow);
		});

		test("disableSwipeGesture", async () => {
			const { el, from } = await openSwipeDemo({ onClose: vi.fn(), disableSwipeGesture: true });

			await swipe(el, { from, by: { y: 60 }, release: "touchmove" });

			expect(getDragOffset(el)).toBe(0);
		});
	});
	describe("stacking", () => {
		test("swiping the nested modal closes only the nested modal", async () => {
			const handleClose = vi.fn();
			const handleNestedClose = vi.fn();
			const { parent, nested } = await openStackDemo({
				onClose: handleClose,
				onNestedClose: handleNestedClose,
			});
			const nestedEl = nested.element();
			const parentEl = parent.element();
			const rect = nestedEl.getBoundingClientRect();
			const from = getSwipeOrigin(nestedEl);

			await swipe(nestedEl, { from, by: { y: rect.height * 0.4 }, release: "touchmove" });

			// Only the modal on top is dragged and the modal behind it follows the gesture
			expect(getDragOffset(nestedEl)).toBeGreaterThan(0);
			expect(getDragOffset(parentEl)).toBe(0);
			await expect.poll(() => Number(getStackProperty(parentEl, "progress"))).toBeGreaterThan(0);

			const to = { x: from.x, y: from.y + rect.height };
			fireTouchEvent(document, "touchmove", to);
			await new Promise((resolve) => setTimeout(resolve, 150));
			fireTouchEvent(document, "touchend", to);

			expect(handleNestedClose).toHaveBeenCalledWith({ reason: "drag" });
			expect(handleClose).not.toHaveBeenCalled();
			await expect.element(nested).not.toBeInTheDocument();
			await expect.element(parent).toBeInTheDocument();
			await expect.poll(() => getStackProperty(parentEl, "progress")).toBe("");

			// Modal behind it can be swiped away next
			await waitForAnimations(parentEl);
			await swipe(parentEl, {
				from: getSwipeOrigin(parentEl),
				by: { y: parentEl.getBoundingClientRect().height },
			});

			expect(handleClose).toHaveBeenCalledWith({ reason: "drag" });
			await expect.element(parent).not.toBeInTheDocument();
		});

		test("returns the modal behind the nested modal released before half of its size", async () => {
			const { parent, nested } = await openStackDemo();
			const nestedEl = nested.element();
			const parentEl = parent.element();

			await swipe(nestedEl, {
				from: getSwipeOrigin(nestedEl),
				by: { y: nestedEl.getBoundingClientRect().height * 0.2 },
			});

			await expect.element(nested).toBeInTheDocument();
			await expect.poll(() => getStackProperty(parentEl, "progress")).toBe("");
		});

		test("modal behind a larger modal moves only together with its edge", async () => {
			const { parent, nested } = await openStackDemo({ sizes: ["200px", "400px"] });
			const nestedEl = nested.element();
			const parentEl = parent.element();
			const getGap = () => {
				return Math.round(
					nestedEl.getBoundingClientRect().top - parentEl.getBoundingClientRect().top
				);
			};
			const gap = getGap();
			const from = getSwipeOrigin(nestedEl);

			// Modal behind peeks out from behind the top side of the modal in front of it
			expect(gap).toBeGreaterThan(0);

			// Modal behind is pushed by the dragged modal, so it keeps peeking out from behind it
			await swipe(nestedEl, { from, by: { y: 50 }, release: "touchmove" });
			await expect.poll(getGap).toBe(gap);

			// Modal behind stops at its own position once the dragged modal moves past it
			fireTouchEvent(document, "touchmove", { x: from.x, y: from.y + 260 });
			await expect
				.poll(() => Math.round(parentEl.getBoundingClientRect().top))
				.toBe(window.innerHeight - 200);
			expect(getGap()).toBeGreaterThan(gap);
		});

		test("side modal behind a modal of the same size keeps its width", async () => {
			const { parent, nested } = await openStackDemo({
				position: "end",
				sizes: ["300px", "300px"],
			});
			const parentEl = parent.element() as HTMLElement;
			const nestedEl = nested.element();

			// Modal behind peeks out from behind the far side of the front modal without resizing its content
			expect(parentEl.offsetWidth).toBe(300);
			expect(parentEl.getBoundingClientRect().left).toBeLessThan(
				nestedEl.getBoundingClientRect().left
			);
		});

		test("side modal behind a larger modal gets its width", async () => {
			const { parent, nested } = await openStackDemo({
				position: "end",
				sizes: ["200px", "300px"],
			});
			const parentEl = parent.element() as HTMLElement;
			const nestedEl = nested.element();

			expect(parentEl.offsetWidth).toBe(300);
			expect(parentEl.getBoundingClientRect().left).toBeLessThan(
				nestedEl.getBoundingClientRect().left
			);
		});

		test("Escape closes the stacked modals one by one", async () => {
			const handleClose = vi.fn();
			const handleNestedClose = vi.fn();
			const { parent, nested } = await openStackDemo({
				onClose: handleClose,
				onNestedClose: handleNestedClose,
			});

			await userEvent.keyboard("{Escape}");

			expect(handleNestedClose).toHaveBeenCalledWith({ reason: "escape-key" });
			expect(handleClose).not.toHaveBeenCalled();
			await expect.element(nested).not.toBeInTheDocument();
			await expect.element(parent).toBeInTheDocument();

			await userEvent.keyboard("{Escape}");

			expect(handleClose).toHaveBeenCalledWith({ reason: "escape-key" });
			await expect.element(parent).not.toBeInTheDocument();
		});

		test("stacks the modal behind the nested modal until it closes", async () => {
			const { parent } = await openStackDemo();
			const getDepth = () => getStackProperty(parent.element(), "depth");

			expect(getDepth()).toBe("1");

			await userEvent.keyboard("{Escape}");
			await expect.poll(getDepth).toBe("");
		});

		test("stacks the deprecated full-screen position as an end drawer", async () => {
			const { parent } = await openStackDemo({ position: "end", nestedPosition: "full-screen" });

			expect(getStackProperty(parent.element(), "depth")).toBe("1");
		});

		test("doesn't stack center modals", async () => {
			const { parent } = await openStackDemo({ position: "center" });

			expect(getStackProperty(parent.element(), "depth")).toBe("");
		});

		test("nested modal with a different position opens over the modal behind it with its own overlay", async () => {
			const { parent, nested } = await openStackDemo({ nestedPosition: "center" });

			await expect.element(parent).toBeVisible();
			await expect.element(getBackdrop(nested.element()) as HTMLElement).toBeVisible();
			expect(getStackProperty(parent.element(), "depth")).toBe("");
		});

		test("overlay of a modal opened from the stack fades out when it closes", async () => {
			const Demo = () => {
				const nestedToggle = useToggle();
				const centerToggle = useToggle(true);

				return (
					<Modal active position="bottom" ariaLabel="Parent">
						<Button onClick={nestedToggle.activate}>Open nested dialog</Button>
						<Modal active={nestedToggle.active} position="bottom" ariaLabel="Nested">
							<Button onClick={centerToggle.activate}>Open center dialog</Button>
							<Modal
								active={nestedToggle.active && centerToggle.active}
								onClose={centerToggle.deactivate}
								ariaLabel="Center"
							>
								Center content
							</Modal>
						</Modal>
					</Modal>
				);
			};

			await render(<Demo />);
			await userEvent.click(page.getByRole("button", { name: "Open nested dialog" }));

			const center = page.getByRole("dialog", { name: "Center" });
			await expect.element(center).toBeInTheDocument();
			await waitForAnimations(center.element());

			const backdrop = getBackdrop(center.element());
			await userEvent.keyboard("{Escape}");

			// The nested bottom modal slides in without fading its overlay, which doesn't apply to the overlays opened from it
			await expect
				.poll(
					() => {
						const opacity = Number(getComputedStyle(backdrop).opacity);
						return opacity > 0 && opacity < 1;
					},
					{ interval: 10 }
				)
				.toBe(true);
			await expect.element(center).not.toBeInTheDocument();
		});

		test("swiping a nested modal with a different position doesn't drag the modal behind it", async () => {
			const { parent, nested } = await openStackDemo({ nestedPosition: "center" });
			const nestedEl = nested.element();
			const rect = nestedEl.getBoundingClientRect();

			await swipe(nestedEl, {
				from: { x: rect.left + 20, y: rect.top + 10 },
				by: { y: 60 },
				release: "touchmove",
			});

			expect(getDragOffset(parent.element())).toBe(0);
		});
	});
});
