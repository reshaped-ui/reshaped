import React from "react";
import ReactDOM from "react-dom";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";

import Button from "@/components/Button";
import DropdownMenu from "@/components/DropdownMenu";
import Overlay from "@/components/Overlay";
import View from "@/components/View";
import useToggle from "@/hooks/useToggle";
import { render } from "@/tests/render";

describe("Utility components/Overlay", () => {
	test("children, render props", async () => {
		await render(<Overlay active>{(args) => (args.active ? "Opened" : "Closed")}</Overlay>);

		await expect.element(page.getByText("Opened")).toBeInTheDocument();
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
					<Overlay
						active={overlayToggle.active}
						onClose={(closeArgs) => {
							overlayToggle.deactivate();
							handleClose(closeArgs);
						}}
						onAfterOpen={handleAfterOpen}
						onAfterClose={handleAfterClose}
						attributes={{ "data-testid": "overlay" }}
					>
						Content
					</Overlay>
				</>
			);
		};
		await render(<Component />);
		const trigger = page.getByRole("button", { name: "Open overlay" });
		const overlay = page.getByTestId("overlay");

		await userEvent.click(trigger);

		// Wait for transition
		await vi.waitFor(() => {
			expect(handleAfterOpen).toHaveBeenCalledTimes(1);
			expect(handleAfterOpen).toHaveBeenCalledWith();
		});

		// Close by changing the state, the overlay covers the trigger so it's clicked programmatically
		(trigger.element() as HTMLElement).click();

		// Changing state doesn't trigger onClose
		expect(handleClose).not.toHaveBeenCalled();

		// Wait for transition
		await vi.waitFor(() => {
			expect(handleAfterClose).toHaveBeenCalledTimes(1);
			expect(handleAfterClose).toHaveBeenCalledWith();
		});

		// Open and wait for the transition
		await userEvent.click(trigger);
		await vi.waitFor(() => expect(handleAfterOpen).toHaveBeenCalledTimes(2));

		// Close by clicking on the overlay outside of its content
		await userEvent.click(overlay, { position: { x: 5, y: 5 } });

		expect(handleClose).toHaveBeenCalledTimes(1);
		expect(handleClose).toHaveBeenCalledWith({ reason: "overlay-click" });

		await vi.waitFor(() => {
			expect(handleAfterClose).toHaveBeenCalledTimes(2);
			expect(handleAfterClose).toHaveBeenLastCalledWith();
		});

		// Open and wait for the transition
		await userEvent.click(trigger);
		await vi.waitFor(() => expect(handleAfterOpen).toHaveBeenCalledTimes(3));

		// Close by pressing Escape
		await userEvent.keyboard("{Escape}");

		expect(handleClose).toHaveBeenCalledTimes(2);
		expect(handleClose).toHaveBeenLastCalledWith({ reason: "escape-key" });

		await vi.waitFor(() => {
			expect(handleAfterClose).toHaveBeenCalledTimes(3);
			expect(handleAfterClose).toHaveBeenLastCalledWith();
		});
	});

	test("mounted as active together with the provider, animates in", async () => {
		const handleAfterOpen = vi.fn();
		const renderStates: boolean[] = [];

		await render(
			<Overlay active onAfterOpen={handleAfterOpen}>
				{(args) => {
					renderStates.push(args.active);
					return "Content";
				}}
			</Overlay>
		);

		// onAfterOpen is called only after the open transition ends
		await vi.waitFor(() => expect(handleAfterOpen).toHaveBeenCalledTimes(1));
		expect(renderStates[0]).toBe(false);
		expect(renderStates.at(-1)).toBe(true);
	});

	test("mounted as active, animates in", async () => {
		const handleAfterOpen = vi.fn();
		const renderStates: boolean[] = [];
		const Component = () => {
			const overlayToggle = useToggle();

			return (
				<>
					<Button onClick={overlayToggle.activate}>Mount overlay</Button>
					{overlayToggle.active && (
						<Overlay active onAfterOpen={handleAfterOpen}>
							{(args) => {
								renderStates.push(args.active);
								return "Content";
							}}
						</Overlay>
					)}
				</>
			);
		};

		await render(<Component />);
		await userEvent.click(page.getByRole("button", { name: "Mount overlay" }));

		// onAfterOpen is called only after the open transition ends
		await vi.waitFor(() => expect(handleAfterOpen).toHaveBeenCalledTimes(1));
		expect(renderStates[0]).toBe(false);
		expect(renderStates.at(-1)).toBe(true);
	});

	test("disableCloseOnClick", async () => {
		const handleClose = vi.fn();
		await render(
			<Overlay
				active
				disableCloseOnClick
				onClose={handleClose}
				attributes={{ "data-testid": "overlay" }}
			>
				Content
			</Overlay>
		);
		const overlay = page.getByTestId("overlay");

		await expect.element(page.getByText("Content")).toBeVisible();
		await userEvent.click(overlay, { position: { x: 5, y: 5 } });

		expect(handleClose).not.toHaveBeenCalled();

		await userEvent.keyboard("{Escape}");

		expect(handleClose).toHaveBeenCalledTimes(1);
		expect(handleClose).toHaveBeenCalledWith({ reason: "escape-key" });
	});

	test("className, attributes", async () => {
		await render(
			<Overlay active className="test-classname" attributes={{ "data-testid": "test-id" }}>
				Content
			</Overlay>
		);
		const root = page.getByTestId("test-id");

		await expect.element(root).toHaveClass("test-classname");
		// Backdrop click is a pointer shortcut, it shouldn't be announced as a button
		await expect.element(root).toHaveAttribute("role", "presentation");
	});

	test("test: click on a second portal doesn't close the overlay", async () => {
		const handleClose = vi.fn();
		const Component = () => {
			const overlayToggle = useToggle(false);

			return (
				<>
					<Button onClick={overlayToggle.activate}>Open overlay</Button>
					<Overlay
						active={overlayToggle.active}
						onClose={() => {
							handleClose();
							overlayToggle.deactivate();
						}}
					>
						Overlay content
						{ReactDOM.createPortal(
							<View
								position="absolute"
								insetTop={4}
								insetStart={4}
								width={30}
								height={30}
								backgroundColor="neutral"
								zIndex={9999}
								padding={4}
								attributes={{ "data-testid": "portal" }}
							>
								Portal
							</View>,
							document.body
						)}
					</Overlay>
				</>
			);
		};
		await render(<Component />);

		await userEvent.click(page.getByRole("button", { name: "Open overlay" }));

		const portal = page.getByTestId("portal");
		await expect.element(portal).toBeVisible();

		await userEvent.click(portal);

		expect(handleClose).not.toHaveBeenCalled();
		await expect.element(page.getByText("Overlay content")).toBeInTheDocument();
	});

	test("test: transition starts in the frame the overlay is opened in", async () => {
		const Component = () => {
			const overlayToggle = useToggle();

			return (
				<>
					<Button onClick={overlayToggle.activate}>Open overlay</Button>
					<Overlay active={overlayToggle.active} attributes={{ "data-testid": "overlay" }}>
						Content
					</Overlay>
				</>
			);
		};
		await render(<Component />);

		// Clicked programmatically to check the overlay in the frame following the click
		(page.getByRole("button", { name: "Open overlay" }).element() as HTMLElement).click();
		await new Promise(requestAnimationFrame);

		// Overlay is already fading in instead of staying hidden for a few more frames
		const overlay = page.getByTestId("overlay");
		const transitions = overlay
			.element()
			.getAnimations()
			.filter((animation) => animation instanceof CSSTransition);

		expect(transitions).toHaveLength(1);
		expect(transitions[0].transitionProperty).toBe("opacity");

		await expect.element(overlay).toHaveStyle({ opacity: "1" });
	});

	test("test: closed before the open transition has started", async () => {
		const handleAfterClose = vi.fn();
		const Component = () => {
			const overlayToggle = useToggle();

			return (
				<>
					<Button onClick={overlayToggle.activate}>Open overlay</Button>
					<Button onClick={overlayToggle.deactivate}>Close overlay</Button>
					<Overlay
						active={overlayToggle.active}
						onAfterClose={handleAfterClose}
						attributes={{ "data-testid": "overlay" }}
					>
						Content
					</Overlay>
				</>
			);
		};
		await render(<Component />);

		const openTrigger = page.getByRole("button", { name: "Open overlay" }).element() as HTMLElement;
		const closeTrigger = page
			.getByRole("button", { name: "Close overlay" })
			.element() as HTMLElement;
		const overlay = page.getByTestId("overlay");

		// Closed in the same frame it was opened in, before the browser could start its transition
		openTrigger.click();
		// React flushes the click updates in a microtask
		await Promise.resolve();
		expect(overlay.element()).toBeInTheDocument();
		closeTrigger.click();

		await expect.element(overlay).not.toBeInTheDocument();
		expect(handleAfterClose).toHaveBeenCalledTimes(1);

		// Overlay still animates the next time it opens
		openTrigger.click();
		await new Promise(requestAnimationFrame);

		expect(overlay.element().getAnimations()).toHaveLength(1);
	});

	describe("content outside of the screen", () => {
		/** Attempts scrolling the overlay and the page, including the scrolling done by the browser to reveal the element */
		const expectNotScrollable = (root: Element, el: Element) => {
			const pageEl = document.scrollingElement!;

			expect(root.scrollHeight).toBe(root.clientHeight);
			expect(pageEl.scrollHeight).toBe(pageEl.clientHeight);

			el.scrollIntoView({ block: "end" });
			root.scrollTop = 100;

			expect(root.scrollTop).toBe(0);
			expect(pageEl.scrollTop).toBe(0);
		};

		const Menu = () => (
			<DropdownMenu active position="bottom-start" fallbackPositions={[]}>
				<DropdownMenu.Trigger>
					{(attributes) => <Button attributes={attributes}>Open menu</Button>}
				</DropdownMenu.Trigger>
				<DropdownMenu.Content>
					{Array.from({ length: 50 }, (_, i) => (
						<DropdownMenu.Item key={i}>{`Item ${i + 1}`}</DropdownMenu.Item>
					))}
				</DropdownMenu.Content>
			</DropdownMenu>
		);

		test("flyout that doesn't fit the screen doesn't make the overlay or the page scrollable", async () => {
			await render(
				<Overlay active attributes={{ "data-testid": "overlay" }}>
					<Menu />
				</Overlay>
			);

			const item = page.getByRole("menuitem", { name: "Item 50" });
			await expect.element(item).toBeInTheDocument();
			const root = page.getByTestId("overlay").element();
			// Makes sure the flyout is rendered in the overlay and reaches outside of the screen
			expect(root).toContainElement(item.element() as HTMLElement);
			await expect
				.poll(() => page.getByRole("menu").element().getBoundingClientRect().bottom)
				.toBeGreaterThan(window.innerHeight);

			expectNotScrollable(root, page.getByRole("menu").element());
		});

		test("content moved outside of the screen doesn't make the overlay or the page scrollable", async () => {
			await render(
				<Overlay active attributes={{ "data-testid": "overlay" }}>
					<div data-testid="content" style={{ position: "absolute", top: "100%", height: 300 }}>
						Content
					</div>
				</Overlay>
			);

			const content = page.getByTestId("content");
			await expect.element(content).toBeInTheDocument();

			expectNotScrollable(page.getByTestId("overlay").element(), content.element());
		});

		test("overflow auto scrolls the content taller than the screen", async () => {
			await render(
				<Overlay active overflow="auto" attributes={{ "data-testid": "overlay" }}>
					<div style={{ height: 3000 }}>Content</div>
				</Overlay>
			);

			await expect.element(page.getByText("Content")).toBeInTheDocument();
			const root = page.getByTestId("overlay").element();
			root.scrollTop = root.scrollHeight;

			expect(root.scrollHeight).toBeGreaterThanOrEqual(3000);
			expect(root.scrollTop).toBe(root.scrollHeight - root.clientHeight);
		});
	});

	describe("on-screen keyboard", () => {
		const original = Object.getOwnPropertyDescriptor(window, "visualViewport")!;
		let viewport: EventTarget & { height: number; scale: number };

		const resize = (height: number) => {
			viewport.height = height;
			viewport.dispatchEvent(new Event("resize"));
		};

		const Component = (props: {
			children: React.ReactNode;
			mountOnOpen?: boolean;
			trapFocusMode?: false;
		}) => {
			const overlayToggle = useToggle();

			return (
				<>
					<input aria-label="Page field" />
					<Button onClick={() => overlayToggle.activate()}>Open overlay</Button>
					{(!props.mountOnOpen || overlayToggle.active) && (
						<Overlay active={overlayToggle.active} trapFocusMode={props.trapFocusMode}>
							{(args) => (
								<>
									{args.active ? "Opened" : "Closed"}
									{props.children}
								</>
							)}
						</Overlay>
					)}
				</>
			);
		};

		// Focus stays in the field when the trigger is clicked programmatically, same as after a tap on iOS
		const openOverKeyboard = () => {
			(page.getByRole("textbox", { name: "Page field" }).element() as HTMLElement).focus();
			resize(window.innerHeight - 300);
			(page.getByRole("button", { name: "Open overlay" }).element() as HTMLElement).click();
		};

		beforeEach(() => {
			viewport = Object.assign(new EventTarget(), {
				height: window.innerHeight,
				scale: 1,
				offsetTop: 0,
				pageTop: 0,
			});
			Object.defineProperty(window, "visualViewport", { configurable: true, value: viewport });
		});

		afterEach(() => {
			Object.defineProperty(window, "visualViewport", original);
		});

		test("waits for the keyboard closed by the overlay taking the focus", async () => {
			await render(
				<Component>
					<Button onClick={() => {}}>Action</Button>
				</Component>
			);

			openOverKeyboard();

			await expect.element(page.getByRole("button", { name: "Action" })).toHaveFocus();
			await new Promise(requestAnimationFrame);
			await expect.element(page.getByText("Closed")).toBeInTheDocument();

			resize(window.innerHeight);

			await expect.element(page.getByText("Opened")).toBeInTheDocument();
		});

		test("waits for the keyboard when the field is blurred after the overlay is opened", async () => {
			await render(<Component>Content</Component>);

			openOverKeyboard();

			// Nothing to focus in the overlay, so the field keeps the focus until it's blurred
			await new Promise(requestAnimationFrame);
			await expect.element(page.getByText("Closed")).toBeInTheDocument();

			(page.getByRole("textbox", { name: "Page field" }).element() as HTMLElement).blur();
			await new Promise(requestAnimationFrame);
			await expect.element(page.getByText("Closed")).toBeInTheDocument();

			resize(window.innerHeight);

			await expect.element(page.getByText("Opened")).toBeInTheDocument();
		});

		test("waits for the keyboard closed by the overlay content mounted later", async () => {
			const Delayed = () => {
				const [mounted, setMounted] = React.useState(false);

				React.useEffect(() => {
					const timer = setTimeout(() => setMounted(true), 50);
					return () => clearTimeout(timer);
				}, []);

				return mounted && <Button onClick={() => {}}>Action</Button>;
			};

			await render(
				<Component>
					<Delayed />
				</Component>
			);

			openOverKeyboard();

			await expect.element(page.getByRole("button", { name: "Action" })).toHaveFocus();
			await new Promise(requestAnimationFrame);
			await expect.element(page.getByText("Closed")).toBeInTheDocument();

			resize(window.innerHeight);

			await expect.element(page.getByText("Opened")).toBeInTheDocument();
		});

		test("waits for the keyboard to slide out after it's reported closed", async () => {
			await render(
				<Component>
					<Button onClick={() => {}}>Action</Button>
				</Component>
			);

			const field = page.getByRole("textbox", { name: "Page field" }).element() as HTMLElement;
			field.focus();
			resize(window.innerHeight - 300);
			// Trigger blurring the field before opening the overlay, like a toolbar above the keyboard
			field.blur();
			(page.getByRole("button", { name: "Open overlay" }).element() as HTMLElement).click();

			await expect.element(page.getByRole("button", { name: "Action" })).toHaveFocus();
			// iOS web apps report the final viewport size as the keyboard starts sliding out
			resize(window.innerHeight);
			await new Promise(requestAnimationFrame);
			await expect.element(page.getByText("Closed")).toBeInTheDocument();

			await expect.element(page.getByText("Opened")).toBeInTheDocument();
		});

		test("waits for the keyboard reported closed before it's mounted", async () => {
			await render(
				<Component mountOnOpen>
					<Button onClick={() => {}}>Action</Button>
				</Component>
			);

			const field = page.getByRole("textbox", { name: "Page field" }).element() as HTMLElement;
			field.focus();
			resize(window.innerHeight - 300);
			field.blur();
			// Keyboard is tracked by the provider before the overlay is rendered
			resize(window.innerHeight);
			(page.getByRole("button", { name: "Open overlay" }).element() as HTMLElement).click();

			await new Promise(requestAnimationFrame);
			await expect.element(page.getByText("Closed")).toBeInTheDocument();

			await expect.element(page.getByText("Opened")).toBeInTheDocument();
		});

		test("waits for the keyboard that resizes the layout instead of covering it", async () => {
			const initial = { width: window.innerWidth, height: window.innerHeight };
			// Pages with interactive-widget=resizes-content get their layout resized together with the visual viewport
			const resizeLayout = async (height: number) => {
				await page.viewport(initial.width, height);
				resize(window.innerHeight);
			};

			await render(
				<Component>
					<Button onClick={() => {}}>Action</Button>
				</Component>
			);
			const field = page.getByRole("textbox", { name: "Page field" }).element() as HTMLElement;

			field.focus();
			await resizeLayout(initial.height - 300);
			// Trigger blurring the field before opening the overlay, like a toolbar above the keyboard
			field.blur();
			(page.getByRole("button", { name: "Open overlay" }).element() as HTMLElement).click();

			await expect.element(page.getByRole("button", { name: "Action" })).toHaveFocus();
			await new Promise(requestAnimationFrame);
			await expect.element(page.getByText("Closed")).toBeInTheDocument();

			await resizeLayout(initial.height);

			await expect.element(page.getByText("Opened")).toBeInTheDocument();
		});

		test("trapFocusMode false opens over the keyboard of the field keeping the focus", async () => {
			await render(
				<Component trapFocusMode={false}>
					<Button onClick={() => {}}>Action</Button>
				</Component>
			);

			openOverKeyboard();

			await expect.element(page.getByText("Opened")).toBeInTheDocument();
			await expect.element(page.getByRole("textbox", { name: "Page field" })).toHaveFocus();
		});

		test("trapFocusMode false waits for the keyboard of the field blurred to open it", async () => {
			await render(
				<Component trapFocusMode={false}>
					<Button onClick={() => {}}>Action</Button>
				</Component>
			);

			const field = page.getByRole("textbox", { name: "Page field" }).element() as HTMLElement;
			field.focus();
			resize(window.innerHeight - 300);
			field.blur();
			(page.getByRole("button", { name: "Open overlay" }).element() as HTMLElement).click();

			await new Promise(requestAnimationFrame);
			await expect.element(page.getByText("Closed")).toBeInTheDocument();

			resize(window.innerHeight);

			await expect.element(page.getByText("Opened")).toBeInTheDocument();
		});

		test("opens over the keyboard used by its own field", async () => {
			await render(
				<Component>
					<input aria-label="Overlay field" />
				</Component>
			);

			openOverKeyboard();

			await expect.element(page.getByRole("textbox", { name: "Overlay field" })).toHaveFocus();
			await expect.element(page.getByText("Opened")).toBeInTheDocument();
		});
	});
});
