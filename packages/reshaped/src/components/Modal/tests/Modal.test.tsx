/// <reference types="@vitest/browser-playwright" />
import React from "react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { cdp, page, userEvent } from "vitest/browser";
import { isVirtualKeyboardOnScreen } from "@reshaped/utilities/internal";

import Button from "@/components/Button";
import Dismissible from "@/components/Dismissible";
import Modal from "@/components/Modal";
import useToggle from "@/hooks/useToggle";
import { render } from "@/tests/render";
import { getSheetOpenFraction } from "../useModalSheet";

type SwipePosition = "bottom" | "start" | "end";

/** Swipe gesture is used only on touch devices, touch emulation makes the primary pointer coarse */
const emulateTouch = () => {
	beforeEach(async () => {
		await cdp().send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
	});

	afterEach(async () => {
		await cdp().send("Emulation.setTouchEmulationEnabled", { enabled: false });
	});
};

/** Scroll container moving the modal in and out of the screen */
const getScroller = (el: Element) => el.closest<HTMLElement>("[data-rs-gesture-scroll]")!;

/** Part of the modal on the screen, 1 when it rests at its open position */
const getOpenFraction = (el: Element, position: SwipePosition = "bottom") => {
	return getSheetOpenFraction(el as HTMLElement, position);
};

/** Waits for the modal to scroll in and settle at its open position */
const waitForOpen = async (el: Element, position: SwipePosition = "bottom") => {
	await expect.poll(() => getOpenFraction(el, position)).toBe(1);
	await waitForScrollEnd(getScroller(el));
};

const waitForScrollEnd = async (el: HTMLElement) => {
	let previous = -1;
	await expect
		.poll(
			() => {
				const current = el.scrollTop + el.scrollLeft;
				const settled = current === previous;
				previous = current;
				return settled;
			},
			{ interval: 50 }
		)
		.toBe(true);
};

/**
 * Swipe gesture driven with real wheel input, which scrolls the modal natively like a touch swipe.
 * Distance is positive towards the screen edge the modal is attached to
 */
const swipe = async (el: Element, args: { by: number; position?: SwipePosition }) => {
	const { by, position = "bottom" } = args;
	const delta = position === "bottom" ? { y: -by } : { x: position === "start" ? by : -by };

	await userEvent.wheel(el, { delta });
};

/** Moves the modal to the distance from its open position without snapping, like a finger holding it there */
const holdAt = (el: Element, distance: number) => {
	const scroller = getScroller(el);
	scroller.style.scrollSnapType = "none";
	scroller.scrollTop = scroller.scrollHeight - scroller.clientHeight - distance;
};

const getStackProperty = (el: Element, name: "depth" | "progress") => {
	return (el as HTMLElement).style.getPropertyValue(`--rs-modal-stack-${name}`);
};

const getBackdrop = (el: Element) => {
	return el.closest('[role="presentation"]')!.previousElementSibling!;
};

const SwipeDemo = (props: {
	position?: SwipePosition;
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

/** Opens the modal and waits for it to scroll in, so the gesture starts from its open position */
const openSwipeDemo = async (props: React.ComponentProps<typeof SwipeDemo>) => {
	await render(<SwipeDemo {...props} />);
	await userEvent.click(page.getByRole("button", { name: "Open dialog" }));

	const dialog = page.getByRole("dialog");
	await expect.element(dialog).toBeInTheDocument();

	const el = dialog.element();
	await waitForOpen(el, props.position);

	return { dialog, el };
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
	const { position = "bottom", nestedPosition = position } = props;
	await render(<StackDemo {...props} />);
	await userEvent.click(page.getByRole("button", { name: "Open dialog" }));

	const parent = page.getByRole("dialog", { name: "Parent" });
	await expect.element(parent).toBeInTheDocument();
	if (position !== "center") await waitForOpen(parent.element(), position);

	await userEvent.click(page.getByRole("button", { name: "Open nested dialog" }));

	const nested = page.getByRole("dialog", { name: "Nested" });
	await expect.element(nested).toBeInTheDocument();
	if (nestedPosition === "center") await waitForAnimations(nested.element());
	else
		await waitForOpen(nested.element(), nestedPosition === "full-screen" ? "end" : nestedPosition);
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
			// Backdrop of the edge positions follows the modal with a scroll-driven animation that never finishes
			const transitions = document
				.getAnimations()
				.filter((animation) => animation.timeline instanceof DocumentTimeline);
			await Promise.all(transitions.map((animation) => animation.finished));
			if (position !== "center") await waitForOpen(root.element(), position);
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

	test("mouse wheel doesn't swipe the modal on devices without touch", async () => {
		const handleClose = vi.fn();
		const { el } = await openSwipeDemo({ onClose: handleClose });

		await swipe(el, { by: 400 });
		await waitForScrollEnd(getScroller(el));

		expect(getOpenFraction(el)).toBe(1);
		expect(handleClose).not.toHaveBeenCalled();
	});

	describe("swipe gesture", () => {
		emulateTouch();

		test("closes the modal swiped out of the screen", async () => {
			const handleClose = vi.fn();
			const { dialog } = await openSwipeDemo({ onClose: handleClose });

			await swipe(dialog.element(), { by: 400 });

			await vi.waitFor(() => expect(handleClose).toHaveBeenCalledWith({ reason: "drag" }));
			expect(handleClose).toHaveBeenCalledTimes(1);
			await expect.element(dialog).not.toBeInTheDocument();
		});

		test("returns the modal released before it leaves the screen", async () => {
			const handleClose = vi.fn();
			const { dialog, el } = await openSwipeDemo({ onClose: handleClose });

			await swipe(el, { by: 150 });

			// Modal follows the gesture and snaps back to its open position
			await expect.poll(() => getOpenFraction(el)).toBeLessThan(1);
			await expect.poll(() => getOpenFraction(el)).toBe(1);
			expect(handleClose).not.toHaveBeenCalled();
			await expect.element(dialog).toBeInTheDocument();
		});

		test("doesn't move past the open position towards the screen edge", async () => {
			const { el } = await openSwipeDemo({ onClose: vi.fn() });
			const scroller = getScroller(el);
			const scrollTop = scroller.scrollTop;

			await swipe(el, { by: -150 });
			await waitForScrollEnd(scroller);

			expect(scroller.scrollTop).toBe(scrollTop);
		});

		test("lets the page receive input while the modal is closing", async () => {
			const { el } = await openSwipeDemo({ onClose: vi.fn() });

			await userEvent.keyboard("{Escape}");

			expect(getComputedStyle(el).pointerEvents).toBe("none");
			expect(getComputedStyle(getScroller(el)).pointerEvents).toBe("none");
		});

		test("returns the modal kept open in onClose", async () => {
			const handleClose = vi.fn();
			const { dialog, el } = await openSwipeDemo({ onClose: handleClose, keepOpen: true });

			await swipe(el, { by: 400 });

			await vi.waitFor(() => expect(handleClose).toHaveBeenCalledWith({ reason: "drag" }));
			await expect.poll(() => getOpenFraction(el)).toBe(1);
			await expect.element(dialog).toBeInTheDocument();
		});

		test("scrolls the content first and moves the modal once it reaches its edge", async () => {
			const handleClose = vi.fn();
			const { dialog, el } = await openSwipeDemo({
				onClose: handleClose,
				children: <div style={{ height: 1000 }} />,
			});

			el.scrollTop = 200;
			await swipe(el, { by: 100 });

			await expect.poll(() => el.scrollTop).toBe(100);
			expect(getOpenFraction(el)).toBe(1);

			// Content at its top passes the gesture to the modal
			el.scrollTop = 0;
			await swipe(el, { by: 400 });

			await vi.waitFor(() => expect(handleClose).toHaveBeenCalledWith({ reason: "drag" }));
			await expect.element(dialog).not.toBeInTheDocument();
		});

		test.each(["start", "end"] as const)(
			"%s position is swiped out towards its screen edge",
			async (position) => {
				const handleClose = vi.fn();
				const { dialog, el } = await openSwipeDemo({ onClose: handleClose, position });

				// Swiping away from the screen edge doesn't move it
				await swipe(el, { by: -150, position });
				await waitForScrollEnd(getScroller(el));
				expect(getOpenFraction(el, position)).toBe(1);

				await swipe(el, { by: 600, position });

				await vi.waitFor(() => expect(handleClose).toHaveBeenCalledWith({ reason: "drag" }));
				await expect.element(dialog).not.toBeInTheDocument();
			}
		);

		test("onAfterOpen once scrolled in, onAfterClose once scrolled out", async () => {
			const handleAfterOpen = vi.fn();
			const handleAfterClose = vi.fn();
			const Component = () => {
				const { active, activate, deactivate } = useToggle();

				return (
					<>
						<Button onClick={activate}>Open dialog</Button>
						<Modal
							active={active}
							position="bottom"
							onClose={deactivate}
							onAfterOpen={handleAfterOpen}
							onAfterClose={handleAfterClose}
						>
							<Modal.Title>Title</Modal.Title>
						</Modal>
					</>
				);
			};

			await render(<Component />);
			await userEvent.click(page.getByRole("button", { name: "Open dialog" }));
			const dialog = page.getByRole("dialog");

			await vi.waitFor(() => expect(handleAfterOpen).toHaveBeenCalledTimes(1));
			expect(getOpenFraction(dialog.element())).toBe(1);

			await userEvent.keyboard("{Escape}");

			// Modal scrolls out before the overlay is removed
			await expect.poll(() => getOpenFraction(dialog.element())).toBeLessThan(1);
			expect(handleAfterClose).not.toHaveBeenCalled();
			await vi.waitFor(() => expect(handleAfterClose).toHaveBeenCalledTimes(1));
			await expect.element(dialog).not.toBeInTheDocument();
		});

		test("closes on click next to the modal", async () => {
			const handleClose = vi.fn();
			await openSwipeDemo({ onClose: handleClose });

			// Scroll container covers the screen around the modal
			const overlay = Array.from(document.querySelectorAll<HTMLElement>("[role=presentation]")).at(
				-1
			)!;
			await userEvent.click(page.elementLocator(overlay), { position: { x: 5, y: 5 } });

			expect(handleClose).toHaveBeenCalledWith({ reason: "overlay-click" });
		});

		test("transparentOverlay keeps the page interactive next to the modal", async () => {
			const handlePageClick = vi.fn();
			await render(
				<>
					<Button onClick={handlePageClick}>Page button</Button>
					<Modal active position="bottom" transparentOverlay ariaLabel="Modal">
						<Button>Modal button</Button>
					</Modal>
				</>
			);
			const dialog = page.getByRole("dialog");
			await expect.element(dialog).toBeInTheDocument();
			await waitForOpen(dialog.element());

			await userEvent.click(page.getByRole("button", { name: "Page button" }));

			expect(handlePageClick).toHaveBeenCalledTimes(1);
		});

		test("disableSwipeGesture", async () => {
			const handleClose = vi.fn();
			const { el } = await openSwipeDemo({ onClose: handleClose, disableSwipeGesture: true });

			await swipe(el, { by: 400 });
			await waitForScrollEnd(getScroller(el));

			expect(getOpenFraction(el)).toBe(1);
			expect(handleClose).not.toHaveBeenCalled();
		});

		test("contained modal is swiped out of its container", async () => {
			const handleClose = vi.fn();
			const Component = () => {
				const containerRef = React.useRef<HTMLDivElement>(null);
				const { active, activate, deactivate } = useToggle();

				return (
					<>
						<Button onClick={activate}>Open dialog</Button>
						<div ref={containerRef} style={{ position: "relative", height: 400 }} />
						<Modal
							active={active}
							position="bottom"
							size="200px"
							containerRef={containerRef}
							ariaLabel="Modal"
							onClose={(args) => {
								handleClose(args);
								deactivate();
							}}
						/>
					</>
				);
			};

			await render(<Component />);
			await userEvent.click(page.getByRole("button", { name: "Open dialog" }));
			const dialog = page.getByRole("dialog");
			await expect.element(dialog).toBeInTheDocument();
			const el = dialog.element();
			await waitForOpen(el);

			// Modal rests at the bottom of the container instead of the viewport
			const frameRect = el.closest("[data-rs-modal-frame]")!.getBoundingClientRect();
			expect(frameRect.height).toBe(400);
			expect(Math.round(el.getBoundingClientRect().bottom)).toBe(Math.round(frameRect.bottom));

			await swipe(el, { by: 300 });

			await vi.waitFor(() => expect(handleClose).toHaveBeenCalledWith({ reason: "drag" }));
			await expect.element(dialog).not.toBeInTheDocument();
		});
	});
	describe("stacking", () => {
		emulateTouch();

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
			const parentScroller = getScroller(parentEl);
			const parentScrollTop = parentScroller.scrollTop;

			// Only the modal on top is moved and the modal behind it follows it with its stack position
			holdAt(nestedEl, rect.height * 0.4);
			await expect.poll(() => Number(getStackProperty(parentEl, "progress"))).toBeGreaterThan(0);
			expect(parentScroller.scrollTop).toBe(parentScrollTop);

			getScroller(nestedEl).style.removeProperty("scroll-snap-type");
			await swipe(nestedEl, { by: rect.height + 100 });

			await vi.waitFor(() => expect(handleNestedClose).toHaveBeenCalledWith({ reason: "drag" }));
			expect(handleClose).not.toHaveBeenCalled();
			await expect.element(nested).not.toBeInTheDocument();
			await expect.element(parent).toBeInTheDocument();
			await expect.poll(() => getStackProperty(parentEl, "progress")).toBe("");

			// Modal behind it can be swiped away next
			await waitForAnimations(parentEl);
			await swipe(parentEl, { by: parentEl.getBoundingClientRect().height + 100 });

			await vi.waitFor(() => expect(handleClose).toHaveBeenCalledWith({ reason: "drag" }));
			await expect.element(parent).not.toBeInTheDocument();
		});

		test("returns the modal behind the nested modal released before it leaves the screen", async () => {
			const { parent, nested } = await openStackDemo();
			const nestedEl = nested.element();
			const parentEl = parent.element();

			await swipe(nestedEl, { by: nestedEl.getBoundingClientRect().height * 0.4 });

			await expect.poll(() => getOpenFraction(nestedEl)).toBe(1);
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

			// Modal behind peeks out from behind the top side of the modal in front of it
			expect(gap).toBeGreaterThan(0);

			// Modal behind is pushed by the moved modal, so it keeps peeking out from behind it
			holdAt(nestedEl, 50);
			await expect.poll(getGap).toBe(gap);

			// Modal behind stops at its own position once the moved modal goes past it
			holdAt(nestedEl, 260);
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

		test("swiping a nested modal with a different position doesn't move the modal behind it", async () => {
			const { parent, nested } = await openStackDemo({ nestedPosition: "center" });
			const parentScroller = getScroller(parent.element());
			const scrollTop = parentScroller.scrollTop;

			await swipe(nested.element(), { by: 150 });
			await waitForScrollEnd(parentScroller);

			expect(parentScroller.scrollTop).toBe(scrollTop);
			await expect.element(nested).toBeInTheDocument();
		});
	});
});
