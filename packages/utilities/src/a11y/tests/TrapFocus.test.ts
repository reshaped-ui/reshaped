import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import TrapFocus from "../TrapFocus";

describe("a11y/TrapFocus", () => {
	let container: HTMLDivElement;
	let trigger: HTMLButtonElement;

	beforeEach(() => {
		container = document.createElement("div");
		document.body.appendChild(container);

		trigger = document.createElement("button");
		trigger.textContent = "Trigger";
		document.body.appendChild(trigger);
		trigger.focus();
	});

	afterEach(() => {
		document.body.removeChild(container);
		document.body.removeChild(trigger);
	});

	describe("basic functionality", () => {
		test("traps focus within root element", () => {
			container.innerHTML = `
				<button id="btn1">Button 1</button>
				<button id="btn2">Button 2</button>
			`;

			const trap = new TrapFocus();
			trap.trap(container);

			expect(trap.trapped).toBe(true);
			// Should focus first element
			expect(document.activeElement?.id).toBe("btn1");
		});

		test("releases trap and returns focus to trigger", () => {
			container.innerHTML = `
				<button id="btn1">Button 1</button>
				<button id="btn2">Button 2</button>
			`;

			const trap = new TrapFocus();
			trap.trap(container);
			trap.release();

			expect(trap.trapped).toBe(false);
			expect(document.activeElement).toBe(trigger);
		});

		test("does not trap when no focusable elements", () => {
			container.innerHTML = `<div>No focusable content</div>`;

			const trap = new TrapFocus();
			trap.trap(container);

			expect(trap.trapped).toBeUndefined();
		});

		test("traps focus once focusable content is added to an empty container", async () => {
			container.innerHTML = `<div>No focusable content yet</div>`;

			const trap = new TrapFocus();
			trap.trap(container);
			expect(trap.trapped).toBeUndefined();

			const btn = document.createElement("button");
			btn.id = "late";
			btn.textContent = "Late";
			container.appendChild(btn);

			// Wait for the MutationObserver callback to run
			await new Promise((resolve) => setTimeout(resolve, 0));

			expect(trap.trapped).toBe(true);
			expect(document.activeElement?.id).toBe("late");

			trap.release();
		});

		test("does not trap added content if another trap was triggered after", async () => {
			container.innerHTML = `<div>No focusable content yet</div>`;

			const deferredTrap = new TrapFocus();
			deferredTrap.trap(container);
			expect(deferredTrap.trapped).toBeUndefined();

			// A newer trap is triggered before the empty container gets content
			const other = document.createElement("div");
			other.innerHTML = `<button id="other-btn">Other</button>`;
			document.body.appendChild(other);
			const otherTrap = new TrapFocus();
			otherTrap.trap(other);

			// Now the originally-empty container receives focusable content
			const btn = document.createElement("button");
			btn.id = "late";
			btn.textContent = "Late";
			container.appendChild(btn);

			await new Promise((resolve) => setTimeout(resolve, 0));

			// The deferred trap must stay inactive and must not steal focus
			expect(deferredTrap.trapped).toBeUndefined();
			expect(document.activeElement?.id).not.toBe("late");

			otherTrap.release();
			document.body.removeChild(other);
		});

		test("releasing an empty container stops it from trapping later", async () => {
			container.innerHTML = `<div>No focusable content yet</div>`;

			const trap = new TrapFocus();
			trap.trap(container);
			trap.release();

			const btn = document.createElement("button");
			btn.id = "late";
			btn.textContent = "Late";
			container.appendChild(btn);

			await new Promise((resolve) => setTimeout(resolve, 0));

			expect(trap.trapped).toBeUndefined();
			expect(document.activeElement?.id).not.toBe("late");
		});

		test("moves focus back inside when the focused element is removed", async () => {
			container.innerHTML = `<button id="btn1">Button 1</button><button id="btn2">Button 2</button>`;

			const btn2 = container.querySelector("#btn2") as HTMLButtonElement;
			const trap = new TrapFocus();
			trap.trap(container, { initialFocusEl: btn2 });
			btn2.remove();

			await vi.waitFor(() => expect(document.activeElement?.id).toBe("btn1"));
			trap.release();
		});

		test("moves focus back inside once the removed content is loaded again", async () => {
			container.innerHTML = `<button id="btn1">Button 1</button>`;

			const trap = new TrapFocus();
			trap.trap(container);

			container.innerHTML = `<div>Loading</div>`;
			await new Promise((resolve) => setTimeout(resolve, 0));
			expect(document.activeElement).toBe(document.body);

			container.innerHTML = `<button id="btn2">Button 2</button>`;
			await vi.waitFor(() => expect(document.activeElement?.id).toBe("btn2"));
			trap.release();
		});

		test("keeps focus on the element wrapping the trapped content when the content changes", async () => {
			container.tabIndex = -1;
			container.innerHTML = `<div id="content"><input /><span></span></div>`;

			const content = container.querySelector("#content") as HTMLElement;
			const trap = new TrapFocus();
			trap.trap(content);
			container.focus();
			content.querySelector("span")!.remove();

			// Mutation observers are called before the next task
			await new Promise((resolve) => setTimeout(resolve, 0));

			expect(document.activeElement).toBe(container);
			trap.release();
		});

		test("focuses initialFocusEl when provided", () => {
			container.innerHTML = `
				<button id="btn1">Button 1</button>
				<button id="btn2">Button 2</button>
			`;

			const btn2 = container.querySelector("#btn2") as HTMLButtonElement;
			const trap = new TrapFocus();
			trap.trap(container, { initialFocusEl: btn2 });

			expect(document.activeElement).toBe(btn2);
		});

		test("calls onRelease callback when trap is released by Tab navigation", () => {
			container.innerHTML = `<button id="btn1">Button 1</button>`;

			const onRelease = vi.fn();
			const trap = new TrapFocus();
			trap.trap(container, { mode: "action-menu", onRelease });

			const btn1 = container.querySelector("#btn1") as HTMLButtonElement;
			btn1.focus();

			// Tab should release action-menu mode
			const event = new KeyboardEvent("keydown", { key: "Tab", bubbles: true });
			document.dispatchEvent(event);

			expect(onRelease).toHaveBeenCalled();
		});
	});

	describe("dialog mode", () => {
		test("navigates forward with Tab key", () => {
			container.innerHTML = `
				<button id="btn1">Button 1</button>
				<button id="btn2">Button 2</button>
				<button id="btn3">Button 3</button>
			`;

			const trap = new TrapFocus();
			trap.trap(container, { mode: "dialog" });

			const btn1 = container.querySelector("#btn1") as HTMLButtonElement;
			const btn2 = container.querySelector("#btn2") as HTMLButtonElement;
			btn1.focus();

			const event = new KeyboardEvent("keydown", { key: "Tab", bubbles: true, cancelable: true });
			document.dispatchEvent(event);

			expect(document.activeElement).toBe(btn2);
		});

		test("navigates backward with Shift+Tab", () => {
			container.innerHTML = `
				<button id="btn1">Button 1</button>
				<button id="btn2">Button 2</button>
				<button id="btn3">Button 3</button>
			`;

			const trap = new TrapFocus();
			trap.trap(container, { mode: "dialog" });

			const btn1 = container.querySelector("#btn1") as HTMLButtonElement;
			const btn2 = container.querySelector("#btn2") as HTMLButtonElement;
			btn2.focus();

			const event = new KeyboardEvent("keydown", {
				key: "Tab",
				shiftKey: true,
				bubbles: true,
				cancelable: true,
			});
			document.dispatchEvent(event);

			expect(document.activeElement).toBe(btn1);
		});

		test("wraps focus to first element when tabbing from last", () => {
			container.innerHTML = `
				<button id="btn1">Button 1</button>
				<button id="btn2">Button 2</button>
			`;

			const trap = new TrapFocus();
			trap.trap(container, { mode: "dialog" });

			const btn1 = container.querySelector("#btn1") as HTMLButtonElement;
			const btn2 = container.querySelector("#btn2") as HTMLButtonElement;
			btn2.focus();

			const event = new KeyboardEvent("keydown", { key: "Tab", bubbles: true, cancelable: true });
			document.dispatchEvent(event);

			expect(document.activeElement).toBe(btn1);
		});
	});

	describe("action-menu mode", () => {
		test("navigates with ArrowDown key", () => {
			container.innerHTML = `
				<button id="btn1">Button 1</button>
				<button id="btn2">Button 2</button>
			`;

			const trap = new TrapFocus();
			trap.trap(container, { mode: "action-menu" });

			const btn1 = container.querySelector("#btn1") as HTMLButtonElement;
			const btn2 = container.querySelector("#btn2") as HTMLButtonElement;
			btn1.focus();

			const event = new KeyboardEvent("keydown", {
				key: "ArrowDown",
				bubbles: true,
				cancelable: true,
			});
			document.dispatchEvent(event);

			expect(document.activeElement).toBe(btn2);
		});

		test("navigates with ArrowUp key", () => {
			container.innerHTML = `
				<button id="btn1">Button 1</button>
				<button id="btn2">Button 2</button>
			`;

			const trap = new TrapFocus();
			trap.trap(container, { mode: "action-menu" });

			const btn1 = container.querySelector("#btn1") as HTMLButtonElement;
			const btn2 = container.querySelector("#btn2") as HTMLButtonElement;
			btn2.focus();

			const event = new KeyboardEvent("keydown", {
				key: "ArrowUp",
				bubbles: true,
				cancelable: true,
			});
			document.dispatchEvent(event);

			expect(document.activeElement).toBe(btn1);
		});

		test("releases trap when Tab is pressed", () => {
			container.innerHTML = `<button id="btn1">Button 1</button>`;

			const trap = new TrapFocus();
			trap.trap(container, { mode: "action-menu" });

			const btn1 = container.querySelector("#btn1") as HTMLButtonElement;
			btn1.focus();

			const event = new KeyboardEvent("keydown", { key: "Tab", bubbles: true, cancelable: true });
			document.dispatchEvent(event);

			expect(trap.trapped).toBe(false);
		});
	});

	describe("action-bar mode", () => {
		test("navigates with ArrowRight key", () => {
			container.innerHTML = `
				<button id="btn1">Button 1</button>
				<button id="btn2">Button 2</button>
			`;

			const trap = new TrapFocus();
			trap.trap(container, { mode: "action-bar" });

			const btn1 = container.querySelector("#btn1") as HTMLButtonElement;
			const btn2 = container.querySelector("#btn2") as HTMLButtonElement;
			btn1.focus();

			const event = new KeyboardEvent("keydown", {
				key: "ArrowRight",
				bubbles: true,
				cancelable: true,
			});
			document.dispatchEvent(event);

			expect(document.activeElement).toBe(btn2);
		});

		test("navigates with ArrowLeft key", () => {
			container.innerHTML = `
				<button id="btn1">Button 1</button>
				<button id="btn2">Button 2</button>
			`;

			const trap = new TrapFocus();
			trap.trap(container, { mode: "action-bar" });

			const btn1 = container.querySelector("#btn1") as HTMLButtonElement;
			const btn2 = container.querySelector("#btn2") as HTMLButtonElement;
			btn2.focus();

			const event = new KeyboardEvent("keydown", {
				key: "ArrowLeft",
				bubbles: true,
				cancelable: true,
			});
			document.dispatchEvent(event);

			expect(document.activeElement).toBe(btn1);
		});
	});

	describe("content-menu mode", () => {
		test("releases trap when tabbing past last element", () => {
			container.innerHTML = `
				<button id="btn1">Button 1</button>
				<button id="btn2">Button 2</button>
			`;

			const trap = new TrapFocus();
			trap.trap(container, { mode: "content-menu" });

			const btn2 = container.querySelector("#btn2") as HTMLButtonElement;
			btn2.focus();

			const event = new KeyboardEvent("keydown", { key: "Tab", bubbles: true, cancelable: true });
			document.dispatchEvent(event);

			expect(trap.trapped).toBe(false);
		});

		test("continues navigation when not at boundaries", () => {
			container.innerHTML = `
				<button id="btn1">Button 1</button>
				<button id="btn2">Button 2</button>
				<button id="btn3">Button 3</button>
			`;

			const trap = new TrapFocus();
			trap.trap(container, { mode: "content-menu" });

			const btn1 = container.querySelector("#btn1") as HTMLButtonElement;
			const btn2 = container.querySelector("#btn2") as HTMLButtonElement;
			btn1.focus();

			const event = new KeyboardEvent("keydown", { key: "Tab", bubbles: true, cancelable: true });
			document.dispatchEvent(event);

			expect(document.activeElement).toBe(btn2);
			expect(trap.trapped).toBe(true);
		});
	});

	describe("selection-menu mode", () => {
		test("uses pseudo focus with data-rs-focus attribute", () => {
			container.innerHTML = `
				<button id="btn1">Button 1</button>
				<button id="btn2">Button 2</button>
			`;

			const trap = new TrapFocus();
			trap.trap(container, { mode: "selection-menu" });

			const btn1 = container.querySelector("#btn1") as HTMLButtonElement;
			const btn2 = container.querySelector("#btn2") as HTMLButtonElement;

			// First element should have pseudo focus
			expect(btn1.getAttribute("data-rs-focus")).toBe("true");

			// Navigate with arrow down
			const event = new KeyboardEvent("keydown", {
				key: "ArrowDown",
				bubbles: true,
				cancelable: true,
			});
			document.dispatchEvent(event);

			// Pseudo focus should move
			expect(btn1.hasAttribute("data-rs-focus")).toBe(false);
			expect(btn2.getAttribute("data-rs-focus")).toBe("true");
		});
	});

	describe("includeTrigger option", () => {
		test("includes trigger in focus navigation when enabled", () => {
			container.innerHTML = `<button id="btn1">Button 1</button>`;

			const trap = new TrapFocus();
			trap.trap(container, { mode: "dialog", includeTrigger: true });

			const btn1 = container.querySelector("#btn1") as HTMLButtonElement;

			// Trigger should be first in navigation order
			expect(document.activeElement).toBe(trigger);

			// Tab should move to btn1
			const event = new KeyboardEvent("keydown", { key: "Tab", bubbles: true, cancelable: true });
			document.dispatchEvent(event);

			expect(document.activeElement).toBe(btn1);
		});
	});

	describe("chain management", () => {
		test("manages multiple traps in a chain", () => {
			const container1 = document.createElement("div");
			container1.innerHTML = `<button id="btn1">Container 1</button>`;
			document.body.appendChild(container1);

			const container2 = document.createElement("div");
			container2.innerHTML = `<button id="btn2">Container 2</button>`;
			document.body.appendChild(container2);

			const trap1 = new TrapFocus();
			const trap2 = new TrapFocus();

			trap1.trap(container1);
			const btn1 = container1.querySelector("#btn1") as HTMLButtonElement;
			btn1.focus();

			trap2.trap(container2);

			// Only the last trap should respond to events
			const btn2 = container2.querySelector("#btn2") as HTMLButtonElement;
			expect(document.activeElement).toBe(btn2);

			// Release second trap
			trap2.release();

			// First trap should be restored
			expect(document.activeElement).toBe(btn1);

			trap1.release();

			document.body.removeChild(container1);
			document.body.removeChild(container2);
		});

		describe("previous trap after the last one is released", () => {
			const setup = () => {
				container.innerHTML = `
					<div id="first">
						<button id="a">A</button>
						<button id="b">B</button>
						<button id="c">C</button>
					</div>
					<div id="second"><button id="d">D</button></div>
				`;
				const get = (id: string) => container.querySelector<HTMLElement>(`#${id}`)!;
				const first = new TrapFocus();
				const second = new TrapFocus();

				first.trap(get("first"));
				get("c").focus();
				second.trap(get("second"));
				expect(document.activeElement?.id).toBe("d");

				return { get, first, second };
			};

			const pressTab = () => {
				document.dispatchEvent(
					new KeyboardEvent("keydown", { key: "Tab", bubbles: true, cancelable: true })
				);
			};

			test("keeps Tab navigation inside", () => {
				const { first, second } = setup();

				second.release();
				expect(document.activeElement?.id).toBe("c");

				pressTab();
				expect(document.activeElement?.id).toBe("a");
				pressTab();
				expect(document.activeElement?.id).toBe("b");

				first.release();
				expect(document.activeElement).toBe(trigger);
			});

			test("moves focus back inside when the focused element is removed", async () => {
				const { get, first, second } = setup();

				second.release();
				get("c").remove();

				await vi.waitFor(() => expect(document.activeElement?.id).toBe("a"));
				first.release();
			});

			test("keeps Tab navigation inside when the trigger of the last trap was removed", () => {
				const { get, first, second } = setup();

				get("c").remove();
				second.release();
				(document.activeElement as HTMLElement).blur();
				pressTab();

				expect(document.activeElement?.id).toBe("a");
				first.release();
			});
		});
	});

	describe("release options", () => {
		test("does not return focus to trigger with withoutFocusReturn option", () => {
			container.innerHTML = `<button id="btn1">Button 1</button>`;

			const btn1 = container.querySelector("#btn1") as HTMLButtonElement;
			const trap = new TrapFocus();
			trap.trap(container);

			btn1.focus();
			trap.release({ withoutFocusReturn: true });

			expect(document.activeElement).not.toBe(trigger);
		});
	});
});
