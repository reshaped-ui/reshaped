import React, { useEffect } from "react";
import { describe, expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { isVirtualKeyboardOnScreen } from "@reshaped/utilities/internal";

import Button from "@/components/Button";
import Dismissible from "@/components/Dismissible";
import Modal from "@/components/Modal";
import Popover from "@/components/Popover";
import useToggle from "@/hooks/useToggle";
import { render } from "@/tests/render";

type TouchType = "touchstart" | "touchmove" | "touchend" | "touchcancel";

/** Returns false when the event is canceled, same as dispatchEvent */
const fireTouchEvent = (target: EventTarget, type: TouchType, point: { x: number; y: number }) => {
	const touch = new Touch({
		identifier: 1,
		target: target instanceof Element ? target : document.body,
		clientX: point.x,
		clientY: point.y,
	});
	const touches = type === "touchstart" || type === "touchmove" ? [touch] : [];

	return target.dispatchEvent(
		new TouchEvent(type, {
			bubbles: true,
			cancelable: true,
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

const getStackProperty = (el: Element, name: "depth" | "progress" | "own-height") => {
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
							<div data-testid="footer" style={{ position: "absolute", bottom: 0 }}>
								Footer
							</div>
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
			// Attached to the bottom of the modal, the same way as the layouts filling its height
			const getBottom = () => page.getByTestId("footer").element().getBoundingClientRect().bottom;
			const getPadding = () => getComputedStyle(root.element()).padding;
			await Promise.all(document.getAnimations().map((animation) => animation.finished));
			const bottom = getBottom();
			const padding = getPadding();

			try {
				// On-screen keyboard shrinks the visual viewport without changing the layout
				Object.defineProperty(viewport, "height", { configurable: true, value: keyboardTop });
				viewport.dispatchEvent(new Event("resize"));

				await expect.poll(getBottom).toBeLessThanOrEqual(keyboardTop);
				expect(getPadding()).toBe(padding);
				// Only the bottom modal is attached to the screen edge, others end above the keyboard as a whole
				if (position !== "bottom") {
					expect(root.element().getBoundingClientRect().bottom).toBeLessThanOrEqual(keyboardTop);
				}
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

	describe("sliding behind the browser toolbar", () => {
		const isBehindToolbar = (name: string) =>
			Boolean(
				page
					.getByRole("dialog", { name })
					.element()
					.closest("[role=presentation]")
					?.hasAttribute("data-rs-overlay-behind-toolbar")
			);

		test("only applies to the modals attached to the screen edges on the page with a locked scroll", async () => {
			const Demo = () => {
				const containerRef = React.useRef<HTMLDivElement>(null);

				return (
					<div ref={containerRef}>
						<Modal active position="bottom" ariaLabel="Bottom" />
						<Modal active position="start" ariaLabel="Start" />
						<Modal active position="end" ariaLabel="End" />
						<Modal active position="center" ariaLabel="Center" />
						<Modal active position="bottom" ariaLabel="Transparent" transparentOverlay />
						<Modal
							active
							position="bottom"
							ariaLabel="Container"
							containerRef={containerRef}
							contained={false}
						/>
					</div>
				);
			};
			await render(<Demo />);
			await expect.element(page.getByRole("dialog", { name: "Container" })).toBeInTheDocument();

			expect(isBehindToolbar("Bottom")).toBe(true);
			expect(isBehindToolbar("Start")).toBe(true);
			expect(isBehindToolbar("End")).toBe(true);
			expect(isBehindToolbar("Center")).toBe(false);
			expect(isBehindToolbar("Transparent")).toBe(false);
			expect(isBehindToolbar("Container")).toBe(false);
		});

		test.each([
			{ position: "bottom", expected: true },
			{ position: "start", expected: true },
			{ position: "end", expected: true },
			{ position: "center", expected: false },
		] as const)(
			"modal opened from a $position modal follows its position on the page",
			async ({ position, expected }) => {
				await render(
					<Modal active position={position} ariaLabel="Parent">
						<Modal active position="bottom" ariaLabel="Nested" />
					</Modal>
				);
				await expect.element(page.getByRole("dialog", { name: "Nested" })).toBeInTheDocument();

				expect(isBehindToolbar("Nested")).toBe(expected);
			}
		);
	});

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

		test("closes the modal released past half of its size when it slides behind the browser toolbar", async () => {
			const handleClose = vi.fn();
			const { dialog, el, from } = await openSwipeDemo({ onClose: handleClose });
			const overlayEl = el.closest<HTMLElement>("[data-rs-overlay-behind-toolbar]")!;

			// Only applied in iOS Safari
			overlayEl.style.setProperty("--rs-overlay-bleed", "120px");
			await swipe(el, { from, by: { y: el.getBoundingClientRect().height / 2 + 10 } });

			expect(handleClose).toHaveBeenCalledWith({ reason: "drag" });
			await expect.element(dialog).not.toBeInTheDocument();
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

		test("doesn't start in the same touch that scrolled the content", async () => {
			const { el, from } = await openSwipeDemo({
				onClose: vi.fn(),
				children: <div style={{ height: 1000 }} />,
			});

			// Touch events don't scroll the content in tests, so it's scrolled manually
			el.scrollTop = 50;
			await swipe(el, { from, by: { y: 30 }, release: "touchmove" });

			// Content reaches its top while the finger keeps moving
			el.scrollTop = 0;
			fireTouchEvent(document, "touchmove", { x: from.x, y: from.y + 90 });
			expect(getDragOffset(el)).toBe(0);
			fireTouchEvent(document, "touchend", { x: from.x, y: from.y + 90 });

			// Next touch starts with the content at its top
			await swipe(el, { from, by: { y: 60 }, release: "touchmove" });
			expect(getDragOffset(el)).toBe(60);
		});

		test("doesn't start after scrolling the content away from its edge and back", async () => {
			const { el, from } = await openSwipeDemo({
				onClose: vi.fn(),
				children: (
					<div data-testid="scroller" style={{ height: 100, overflow: "auto" }}>
						<div style={{ height: 1000 }} />
					</div>
				),
			});
			const scrollerEl = page.getByTestId("scroller").element();

			await swipe(scrollerEl, { from, by: { y: -30 }, release: "touchmove" });
			fireTouchEvent(document, "touchmove", { x: from.x, y: from.y + 60 });

			expect(getDragOffset(el)).toBe(0);
		});

		test("locks the scroll areas inside until the modal is released", async () => {
			const { from } = await openSwipeDemo({
				onClose: vi.fn(),
				position: "end",
				children: (
					<div data-testid="scroller" style={{ height: 100, overflowY: "auto" }}>
						<div style={{ height: 1000 }} />
					</div>
				),
			});
			const scrollerEl = page.getByTestId("scroller").element();
			// Touch events don't scroll the content in tests, so it's checked by its overflow
			const getOverflow = () => window.getComputedStyle(scrollerEl).overflowY;

			await swipe(scrollerEl, { from, by: { x: 30 }, release: "touchmove" });
			expect(getOverflow()).toBe("hidden");

			fireTouchEvent(document, "touchcancel", { x: from.x + 30, y: from.y });
			await expect.poll(getOverflow).toBe("auto");
		});

		// iOS Safari pans the page with the same touch when the on-screen keyboard is open
		test("cancels the native handling of the touches swiping the modal", async () => {
			const { el, from } = await openSwipeDemo({ onClose: vi.fn(), position: "end" });

			await swipe(el, { from, by: { x: 30 }, release: "touchmove" });
			expect(fireTouchEvent(document, "touchmove", { x: from.x + 30, y: from.y - 60 })).toBe(false);
			fireTouchEvent(document, "touchcancel", from);

			// Moving along the other axis first stays native
			await swipe(el, { from, by: { y: -30 }, release: "touchmove" });
			expect(fireTouchEvent(document, "touchmove", { x: from.x + 60, y: from.y - 30 })).toBe(true);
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

		test("modal behind a larger modal slides with its edge and slows down to its own position", async () => {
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

			const getTop = () => parentEl.getBoundingClientRect().top;
			const dragTo = async (y: number) => {
				const previous = getTop();
				fireTouchEvent(document, "touchmove", { x: from.x, y: from.y + y });
				await expect.poll(getTop).toBeGreaterThan(previous);
				return getTop() - previous;
			};

			// Modal behind starts sliding together with the dragged modal and keeps peeking out from behind it
			const initialTop = getTop();
			await swipe(nestedEl, { from, by: { y: 20 }, release: "touchmove" });
			await expect.poll(getTop).toBeGreaterThan(initialTop);
			expect(getTop() - initialTop).toBeGreaterThan(18);
			expect(getGap()).toBeGreaterThanOrEqual(gap);

			// Every next part of the swipe moves it less, until it reaches its own position
			const distances: number[] = [];
			for (const y of [120, 220, 320]) distances.push(await dragTo(y));
			expect(distances).toEqual([...distances].sort((a, b) => b - a));
			expect(distances[2]).toBeLessThan(distances[0] / 2);

			fireTouchEvent(document, "touchmove", { x: from.x, y: from.y + 400 });
			await expect.poll(() => Math.round(getTop())).toBe(window.innerHeight - 200);
		});

		test("modal behind keeps its distance from the front modal when its height changes", async () => {
			const { parent, nested } = await openStackDemo();
			const parentEl = parent.element() as HTMLElement;
			const getGap = () => {
				return Math.round(
					nested.element().getBoundingClientRect().top - parentEl.getBoundingClientRect().top
				);
			};
			const gap = getGap();

			// Only the space around the content changes, the same way as when the on-screen keyboard opens
			parentEl.style.borderBottomWidth = "200px";

			await expect
				.poll(() => getStackProperty(parentEl, "own-height"))
				.toBe(`${parentEl.offsetHeight}px`);
			await waitForAnimations(parentEl);
			expect(getGap()).toBe(gap);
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

	describe("keepMounted", () => {
		const KeepMountedContent = (props: { onMount?: () => void }) => {
			const { onMount } = props;

			useEffect(() => {
				onMount?.();
			}, [onMount]);

			return <input aria-label="Modal field" />;
		};

		const KeepMountedDemo = (props: {
			position?: "bottom" | "center";
			onMount?: () => void;
			onAfterClose?: () => void;
		}) => {
			const { active, activate, deactivate } = useToggle();

			return (
				<>
					<Button onClick={activate}>Open dialog</Button>
					<Button onClick={() => {}}>Page action</Button>
					<Modal
						active={active}
						keepMounted
						position={props.position}
						size={props.position === "bottom" ? "300px" : undefined}
						ariaLabel="Kept"
						onClose={deactivate}
						onAfterClose={props.onAfterClose}
						attributes={{ "data-testid": "kept" }}
					>
						<KeepMountedContent onMount={props.onMount} />
						<Button onClick={deactivate}>Close dialog</Button>
					</Modal>
				</>
			);
		};

		const kept = page.getByTestId("kept");
		const dialog = page.getByRole("dialog", { name: "Kept" });
		const open = () => userEvent.click(page.getByRole("button", { name: "Open dialog" }));

		test("preserves the content between opens", async () => {
			const handleMount = vi.fn();
			const handleAfterClose = vi.fn();
			const { unmount } = await render(
				<KeepMountedDemo onMount={handleMount} onAfterClose={handleAfterClose} />
			);

			// Content is mounted before the first open
			await expect.element(kept).toBeInTheDocument();
			await expect.element(kept).not.toBeVisible();
			expect(handleAfterClose).not.toHaveBeenCalled();
			// Effects run twice on mount in the strict mode
			const mounts = handleMount.mock.calls.length;
			expect(mounts).toBeGreaterThan(0);
			const el = kept.element();

			await open();
			await userEvent.fill(page.getByRole("textbox", { name: "Modal field" }), "Value");
			await userEvent.keyboard("{Escape}");
			await vi.waitFor(() => expect(handleAfterClose).toHaveBeenCalledTimes(1));
			await expect.element(kept).not.toBeVisible();

			await open();
			await expect.element(dialog).toBeVisible();
			await expect.element(page.getByRole("textbox", { name: "Modal field" })).toHaveValue("Value");
			expect(kept.element()).toBe(el);
			expect(handleMount).toHaveBeenCalledTimes(mounts);

			await unmount();
			await expect.element(kept).not.toBeInTheDocument();
		});

		test("closed modal is ignored by the page", async () => {
			await render(<KeepMountedDemo />);

			const pageAction = page.getByRole("button", { name: "Page action" });
			const expectIgnored = async () => {
				await expect.element(kept).not.toBeVisible();
				// Not in the accessibility tree
				await expect.element(dialog).not.toBeInTheDocument();
				// Doesn't take any space or cover the page
				expect(kept.element().getClientRects()).toHaveLength(0);
				expect(getBackdrop(kept.element()).getClientRects()).toHaveLength(0);
				expect(getComputedStyle(document.documentElement).overflow).not.toBe("hidden");

				// Not in the tab order, in both directions
				for (const key of ["{Tab}", "{Shift>}{Tab}{/Shift}"]) {
					(pageAction.element() as HTMLElement).focus();
					for (let i = 0; i < 4; i++) {
						await userEvent.keyboard(key);
						expect(kept.element().contains(document.activeElement)).toBe(false);
					}
				}
			};

			await expect.element(kept).toBeInTheDocument();
			await expectIgnored();

			await open();
			await expect.element(page.getByRole("textbox", { name: "Modal field" })).toHaveFocus();
			await userEvent.keyboard("{Escape}");

			// Focus returns to the trigger and the rest of the page is available again
			await expect.element(page.getByRole("button", { name: "Open dialog" })).toHaveFocus();
			await expect.element(pageAction).toBeInTheDocument();
			await expectIgnored();
		});

		test("stays available to screen readers when opened from another modal", async () => {
			const Demo = () => {
				const first = useToggle();
				const second = useToggle();

				return (
					<>
						<Button onClick={first.activate}>Open first</Button>
						<Modal active={first.active} onClose={first.deactivate} ariaLabel="First">
							<Button onClick={second.activate}>Open second</Button>
						</Modal>
						<Modal
							active={second.active}
							onClose={second.deactivate}
							keepMounted
							ariaLabel="Second"
						>
							<Button onClick={second.deactivate}>Close second</Button>
						</Modal>
					</>
				);
			};
			await render(<Demo />);

			const second = page.getByRole("dialog", { name: "Second" });

			await userEvent.click(page.getByRole("button", { name: "Open first" }));

			// Roles are only resolved for the elements that are not hidden from the screen readers
			for (let i = 0; i < 2; i++) {
				await userEvent.click(page.getByRole("button", { name: "Open second" }));
				await expect.element(second).toBeVisible();
				await expect.element(page.getByRole("button", { name: "Close second" })).toHaveFocus();
				await userEvent.keyboard("{Escape}");
				await expect.element(second).not.toBeInTheDocument();
				await expect.element(page.getByRole("dialog", { name: "First" })).toBeVisible();
			}
		});

		test("closes the overlays opened from it", async () => {
			const Demo = () => {
				const parent = useToggle();
				const nested = useToggle();

				return (
					<>
						<Button onClick={parent.activate}>Open dialog</Button>
						<Modal
							active={parent.active}
							onClose={parent.deactivate}
							keepMounted
							position="bottom"
							ariaLabel="Parent"
						>
							<Button onClick={nested.activate}>Open nested</Button>
							<Modal
								active={nested.active}
								onClose={nested.deactivate}
								position="bottom"
								ariaLabel="Nested"
							>
								<Button onClick={parent.deactivate}>Close all</Button>
								<Popover defaultActive>
									<Popover.Trigger>
										{(attributes) => <Button attributes={attributes}>Popover</Button>}
									</Popover.Trigger>
									<Popover.Content>
										<Button onClick={() => {}}>Popover action</Button>
									</Popover.Content>
								</Popover>
							</Modal>
						</Modal>
					</>
				);
			};
			await render(<Demo />);

			const trigger = page.getByRole("button", { name: "Open dialog" });
			const parent = page.getByRole("dialog", { name: "Parent" });
			const nested = page.getByRole("dialog", { name: "Nested" });

			await userEvent.click(trigger);
			await userEvent.click(page.getByRole("button", { name: "Open nested" }));
			await expect.element(page.getByRole("button", { name: "Popover action" })).toHaveFocus();
			(page.getByText("Close all").element() as HTMLElement).click();

			await expect.element(parent).not.toBeInTheDocument();
			await expect.element(page.getByText("Close all")).not.toBeInTheDocument();
			// Page isn't locked by the nested modal that is still active
			await expect
				.poll(() => getComputedStyle(document.documentElement).overflow)
				.not.toBe("hidden");
			await expect.element(trigger).toHaveFocus();

			// Nested modal opens again in front of its parent and they're closed one by one
			await userEvent.click(trigger);
			await expect.element(page.getByRole("button", { name: "Popover action" })).toHaveFocus();
			await userEvent.keyboard("{Escape}");
			await expect.element(page.getByText("Popover action")).not.toBeInTheDocument();
			await expect.element(nested).toBeVisible();
			await userEvent.keyboard("{Escape}");
			await expect.element(nested).not.toBeInTheDocument();
			await expect.element(parent).toBeVisible();
			await userEvent.keyboard("{Escape}");
			await expect.element(parent).not.toBeInTheDocument();
		});

		test("opens at its regular position after it was swiped away", async () => {
			const handleAfterClose = vi.fn();
			await render(<KeepMountedDemo position="bottom" onAfterClose={handleAfterClose} />);

			for (let i = 1; i <= 2; i++) {
				await open();
				await expect.element(dialog).toBeVisible();
				const el = dialog.element() as HTMLElement;
				await waitForAnimations(el);

				expect(Math.round(el.getBoundingClientRect().bottom)).toBe(window.innerHeight);
				expect(getDragOffset(el)).toBe(0);
				expect(el.style.overflow).toBe("");
				expect(el.style.transitionDuration).toBe("");
				await expect.element(page.elementLocator(getBackdrop(el))).toHaveStyle({ opacity: "1" });

				await swipe(el, { from: getSwipeOrigin(el), by: { y: 250 } });
				await vi.waitFor(() => expect(handleAfterClose).toHaveBeenCalledTimes(i));
				await expect.element(kept).not.toBeVisible();
			}
		});
	});
});
