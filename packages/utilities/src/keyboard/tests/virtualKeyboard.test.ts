/// <reference types="@vitest/browser-playwright" />

import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { cdp, page } from "vitest/browser";

import {
	getVirtualKeyboard,
	isVirtualKeyboardOnScreen,
	subscribeVirtualKeyboard,
	waitForVirtualKeyboardClose,
} from "../virtualKeyboard";

const setSafeAreaBottom = (bottom: number) =>
	cdp().send("Emulation.setSafeAreaInsetsOverride", { insets: { bottom } });

const original = Object.getOwnPropertyDescriptor(window, "visualViewport")!;
let viewport: EventTarget & { height: number; scale: number };
let unsubscribe: (() => void) | undefined;

const resize = (args: { height: number; scale?: number }) => {
	viewport.height = args.height;
	viewport.scale = args.scale ?? 1;
	viewport.dispatchEvent(new Event("resize"));
};

describe("keyboard/virtualKeyboard", () => {
	beforeEach(() => {
		viewport = Object.assign(new EventTarget(), { height: window.innerHeight, scale: 1 });
		Object.defineProperty(window, "visualViewport", { configurable: true, value: viewport });
	});

	afterEach(async () => {
		// Lets the keyboard closed in the test slide out, so it isn't treated as closing in the next one
		unsubscribe ??= subscribeVirtualKeyboard(() => {});
		resize({ height: window.innerHeight });
		await vi.waitFor(() => expect(isVirtualKeyboardOnScreen()).toBe(false));
		unsubscribe();
		unsubscribe = undefined;
		await setSafeAreaBottom(0);
		document.body.replaceChildren();
		// @ts-expect-error Removes the stubbed value from the element itself
		delete document.documentElement.clientHeight;
		Object.defineProperty(window, "visualViewport", original);
	});

	test("returns the area covered by the keyboard", () => {
		const listener = vi.fn();
		unsubscribe = subscribeVirtualKeyboard(listener);

		expect(getVirtualKeyboard()).toEqual({ height: 0, top: window.innerHeight });

		resize({ height: window.innerHeight - 300 });

		expect(getVirtualKeyboard()).toEqual({ height: 300, top: window.innerHeight - 300 });
		expect(listener).toHaveBeenCalledTimes(1);

		resize({ height: window.innerHeight });

		expect(getVirtualKeyboard()).toEqual({ height: 0, top: window.innerHeight });
		expect(listener).toHaveBeenCalledTimes(2);
	});

	test("measures the keyboard opened before subscribing", () => {
		viewport.height = window.innerHeight - 300;
		unsubscribe = subscribeVirtualKeyboard(() => {});

		expect(getVirtualKeyboard().height).toBe(300);
	});

	test("ignores the pinch zoom", () => {
		const listener = vi.fn();
		unsubscribe = subscribeVirtualKeyboard(listener);

		resize({ height: window.innerHeight / 2, scale: 2 });

		expect(getVirtualKeyboard().height).toBe(0);
		expect(listener).not.toHaveBeenCalled();
	});

	test("ignores the document scrollbar", () => {
		// Headless browsers don't render scrollbars, so the height it takes from the document is stubbed
		Object.defineProperty(document.documentElement, "clientHeight", {
			configurable: true,
			value: window.innerHeight - 15,
		});
		viewport.height = window.innerHeight - 15;
		unsubscribe = subscribeVirtualKeyboard(() => {});

		expect(getVirtualKeyboard().height).toBe(0);
	});

	test("stops updating without subscribers", () => {
		const listener = vi.fn();
		subscribeVirtualKeyboard(listener)();

		resize({ height: window.innerHeight - 300 });

		expect(getVirtualKeyboard().height).toBe(0);
		expect(listener).not.toHaveBeenCalled();
	});

	test("doesn't treat the keyboard closed without subscribers as sliding out", () => {
		const unsubscribeFirst = subscribeVirtualKeyboard(() => {});
		resize({ height: window.innerHeight - 300 });
		unsubscribeFirst();

		viewport.height = window.innerHeight;
		unsubscribe = subscribeVirtualKeyboard(() => {});

		expect(getVirtualKeyboard().height).toBe(0);
		expect(isVirtualKeyboardOnScreen()).toBe(false);
	});

	// Web apps added to the iOS Home Screen keep reporting the area while the keyboard covers it
	test("includes the bottom safe area in the area covered by the keyboard", async () => {
		await setSafeAreaBottom(34);
		unsubscribe = subscribeVirtualKeyboard(() => {});

		expect(getVirtualKeyboard()).toEqual({ height: 0, top: window.innerHeight });

		resize({ height: window.innerHeight - 396 });

		expect(getVirtualKeyboard()).toEqual({ height: 396, top: window.innerHeight - 396 });
	});

	// iOS resizes the visual viewport before the viewport units, without an event once they match again
	test("drops the area reported while the viewport is settling", async () => {
		viewport.height = window.innerHeight - 62;
		unsubscribe = subscribeVirtualKeyboard(() => {});
		expect(getVirtualKeyboard().height).toBe(62);

		viewport.height = window.innerHeight;
		await vi.waitFor(() => expect(getVirtualKeyboard().height).toBe(0));

		resize({ height: window.innerHeight - 62 });
		expect(getVirtualKeyboard().height).toBe(62);

		viewport.height = window.innerHeight;
		await vi.waitFor(() => expect(getVirtualKeyboard().height).toBe(0));
	});

	describe("returning from another app", () => {
		const listener = vi.fn();
		const setHidden = (hidden: boolean) => {
			Object.defineProperty(document, "hidden", { configurable: true, value: hidden });
			document.dispatchEvent(new Event("visibilitychange"));
		};

		beforeEach(() => {
			document.body.innerHTML = "<input />";
			document.querySelector("input")!.focus();
			unsubscribe = subscribeVirtualKeyboard(listener);
			resize({ height: window.innerHeight - 300 });
			listener.mockClear();
		});

		afterEach(() => {
			// @ts-expect-error Removes the stubbed value from the document itself
			delete document.hidden;
			document.querySelector("input")!.blur();
		});

		// Heights reported by Safari, the last one is missing the toolbar above the keyboard
		test("keeps the height of the keyboard while it opens again", () => {
			setHidden(true);
			resize({ height: window.innerHeight - 200 });
			setHidden(false);
			[0, 270, 300, 200].forEach((height) => resize({ height: window.innerHeight - height }));

			expect(getVirtualKeyboard()).toEqual({ height: 300, top: window.innerHeight - 300 });
			expect(listener).not.toHaveBeenCalled();
		});

		// Safari sometimes resizes the layout to end above the keyboard, and only covers it again after the next return
		test("keeps the keyboard that has resized the layout", async () => {
			const { innerWidth, innerHeight } = window;
			const top = innerHeight - 300;

			setHidden(true);
			setHidden(false);
			await page.viewport(innerWidth, top);
			resize({ height: top });
			expect(getVirtualKeyboard()).toEqual({ height: 0, top });

			setHidden(true);
			await page.viewport(innerWidth, innerHeight);
			setHidden(false);
			resize({ height: innerHeight });
			expect(getVirtualKeyboard()).toEqual({ height: 300, top });
		});

		test("follows the keyboard that covers more", () => {
			setHidden(true);
			setHidden(false);
			resize({ height: window.innerHeight - 340 });

			expect(getVirtualKeyboard()).toEqual({ height: 340, top: window.innerHeight - 340 });
		});

		test("doesn't keep the keyboard closed by the user", () => {
			setHidden(true);
			setHidden(false);
			document.querySelector("input")!.blur();
			resize({ height: window.innerHeight });
			expect(getVirtualKeyboard().height).toBe(0);

			// Keyboard opened after that has its own height
			resize({ height: window.innerHeight - 200 });
			expect(getVirtualKeyboard().height).toBe(200);
		});

		test("drops the keyboard that stays closed while its field is still focused", async () => {
			setHidden(true);
			setHidden(false);
			resize({ height: window.innerHeight });
			expect(getVirtualKeyboard().height).toBe(300);

			await vi.waitFor(() => expect(getVirtualKeyboard().height).toBe(0), { timeout: 2000 });
		});

		// iOS 26 can keep reporting a smaller visual viewport after the keyboard has closed
		test("drops the closed keyboard when a small covered area is left after it", async () => {
			setHidden(true);
			setHidden(false);
			resize({ height: window.innerHeight - 24 });
			expect(getVirtualKeyboard().height).toBe(300);

			await vi.waitFor(() => expect(getVirtualKeyboard().height).toBe(24), { timeout: 2000 });
		});
	});

	test("drops the keyboard closed while the page was in the background", () => {
		unsubscribe = subscribeVirtualKeyboard(() => {});
		resize({ height: window.innerHeight - 300 });
		expect(getVirtualKeyboard().height).toBe(300);

		// Changes without a resize event
		viewport.height = window.innerHeight;
		document.dispatchEvent(new Event("visibilitychange"));

		expect(getVirtualKeyboard().height).toBe(0);
	});

	describe("waitForVirtualKeyboardClose", () => {
		beforeEach(() => {
			unsubscribe = subscribeVirtualKeyboard(() => {});
		});

		/** Waits until the keyboard isn't treated as closing after the last blur */
		const waitForBlurToExpire = () =>
			vi.waitFor(
				() => {
					const waiting = vi.fn();
					waitForVirtualKeyboardClose(waiting)();
					expect(waiting).toHaveBeenCalled();
				},
				{ timeout: 2000 }
			);

		const renderField = (args?: { readOnly?: boolean }) => {
			const input = document.createElement("input");
			input.readOnly = args?.readOnly ?? false;
			document.body.appendChild(input);
			input.focus();
			return input;
		};

		test("calls back right away without the keyboard", () => {
			const callback = vi.fn();
			renderField().blur();

			waitForVirtualKeyboardClose(callback);

			expect(callback).toHaveBeenCalledTimes(1);
		});

		test("calls back right away while the keyboard is used by a field", () => {
			const callback = vi.fn();
			renderField();
			resize({ height: window.innerHeight - 300 });

			waitForVirtualKeyboardClose(callback);

			expect(callback).toHaveBeenCalledTimes(1);
		});

		test("waits for the keyboard to close after its field is blurred", async () => {
			const callback = vi.fn();
			const input = renderField();
			resize({ height: window.innerHeight - 300 });
			input.blur();

			waitForVirtualKeyboardClose(callback);
			expect(callback).not.toHaveBeenCalled();

			resize({ height: window.innerHeight - 100 });
			expect(callback).not.toHaveBeenCalled();

			resize({ height: window.innerHeight });
			await vi.waitFor(() => expect(callback).toHaveBeenCalledTimes(1));

			resize({ height: window.innerHeight - 300 });
			resize({ height: window.innerHeight });
			expect(callback).toHaveBeenCalledTimes(1);
		});

		test("calls back right away after a field that doesn't bring up the keyboard is blurred", async () => {
			const callback = vi.fn();
			resize({ height: window.innerHeight - 300 });
			// Lets the blur of the previous test expire
			await waitForBlurToExpire();
			renderField({ readOnly: true }).blur();

			waitForVirtualKeyboardClose(callback);

			expect(callback).toHaveBeenCalledTimes(1);
		});

		test("stops waiting when another field takes the focus", () => {
			const callback = vi.fn();
			const input = renderField();
			resize({ height: window.innerHeight - 300 });
			input.blur();

			waitForVirtualKeyboardClose(callback);
			renderField();

			expect(callback).toHaveBeenCalledTimes(1);
		});

		test("stops waiting for the keyboard that stays open", async () => {
			const callback = vi.fn();
			const input = renderField();
			resize({ height: window.innerHeight - 300 });
			input.blur();

			waitForVirtualKeyboardClose(callback);

			await vi.waitFor(() => expect(callback).toHaveBeenCalledTimes(1), { timeout: 2000 });
			expect(getVirtualKeyboard().height).toBe(300);
		});

		test("doesn't wait for a covered area reported long after the blur", async () => {
			const callback = vi.fn();
			const input = renderField();
			resize({ height: window.innerHeight - 300 });
			input.blur();
			await waitForBlurToExpire();

			waitForVirtualKeyboardClose(callback);

			expect(callback).toHaveBeenCalledTimes(1);
		});

		describe("keyboard reported closed", () => {
			test("waits for the keyboard reported closed as it starts sliding out", async () => {
				const callback = vi.fn();
				const input = renderField();
				resize({ height: window.innerHeight - 300 });
				input.blur();
				const blurredAt = performance.now();

				waitForVirtualKeyboardClose(callback);
				// iOS web apps report the final viewport size as the keyboard starts sliding out
				resize({ height: window.innerHeight });

				expect(callback).not.toHaveBeenCalled();
				expect(isVirtualKeyboardOnScreen()).toBe(true);

				await vi.waitFor(() => expect(callback).toHaveBeenCalledTimes(1));
				expect(performance.now() - blurredAt).toBeGreaterThanOrEqual(240);
				expect(isVirtualKeyboardOnScreen()).toBe(false);
			});

			test("calls back right away for the keyboard reported closed once it has slid out", async () => {
				const callback = vi.fn();
				const input = renderField();
				resize({ height: window.innerHeight - 300 });
				input.blur();

				waitForVirtualKeyboardClose(callback);
				// Safari with the address bar at the bottom reports the keyboard closed only once it has gone
				await new Promise((resolve) => setTimeout(resolve, 260));
				expect(callback).not.toHaveBeenCalled();
				resize({ height: window.innerHeight });

				expect(callback).toHaveBeenCalledTimes(1);
				expect(isVirtualKeyboardOnScreen()).toBe(false);
			});

			test("waits for the keyboard reported closed before it was called", async () => {
				const callback = vi.fn();
				const input = renderField();
				resize({ height: window.innerHeight - 300 });
				input.blur();
				resize({ height: window.innerHeight });

				waitForVirtualKeyboardClose(callback);

				expect(callback).not.toHaveBeenCalled();
				await vi.waitFor(() => expect(callback).toHaveBeenCalledTimes(1));
			});

			test("calls back right away when another field takes the focus", () => {
				const callback = vi.fn();
				const input = renderField();
				resize({ height: window.innerHeight - 300 });
				input.blur();
				resize({ height: window.innerHeight });

				waitForVirtualKeyboardClose(callback);
				renderField();

				expect(callback).toHaveBeenCalledTimes(1);
			});
		});

		describe("container", () => {
			const renderContainer = () => {
				const container = document.createElement("div");
				const button = document.createElement("button");
				container.appendChild(button);
				document.body.appendChild(container);
				return { container, button };
			};

			test("calls back right away while the keyboard is used by a field inside", () => {
				const callback = vi.fn();
				const { container } = renderContainer();
				const input = document.createElement("input");
				container.appendChild(input);
				input.focus();
				resize({ height: window.innerHeight - 300 });

				waitForVirtualKeyboardClose(callback, { container });

				expect(callback).toHaveBeenCalledTimes(1);
			});

			test("calls back right away for a field outside without the keyboard", () => {
				const callback = vi.fn();
				renderField();
				const { container } = renderContainer();

				waitForVirtualKeyboardClose(callback, { container });

				expect(callback).toHaveBeenCalledTimes(1);
			});

			test("waits for the field outside to lose the focus to the container", async () => {
				const callback = vi.fn();
				renderField();
				const { container, button } = renderContainer();
				resize({ height: window.innerHeight - 300 });

				waitForVirtualKeyboardClose(callback, { container });
				expect(callback).not.toHaveBeenCalled();

				// Focus moved after the call, like the trap of the content mounted later
				button.focus();
				expect(callback).not.toHaveBeenCalled();

				resize({ height: window.innerHeight });
				await vi.waitFor(() => expect(callback).toHaveBeenCalledTimes(1));
			});

			test("waits for the field outside to be blurred", async () => {
				const callback = vi.fn();
				const input = renderField();
				const { container } = renderContainer();
				resize({ height: window.innerHeight - 300 });

				waitForVirtualKeyboardClose(callback, { container });
				input.blur();
				expect(callback).not.toHaveBeenCalled();

				resize({ height: window.innerHeight });
				await vi.waitFor(() => expect(callback).toHaveBeenCalledTimes(1));
			});

			test("calls back right away when a field inside takes the focus", () => {
				const callback = vi.fn();
				renderField();
				const { container } = renderContainer();
				resize({ height: window.innerHeight - 300 });

				waitForVirtualKeyboardClose(callback, { container });
				const input = document.createElement("input");
				container.appendChild(input);
				input.focus();

				expect(callback).toHaveBeenCalledTimes(1);
			});

			test("calls back once the field outside keeps the focus", async () => {
				const callback = vi.fn();
				renderField();
				const { container } = renderContainer();
				resize({ height: window.innerHeight - 300 });
				const startedAt = performance.now();

				waitForVirtualKeyboardClose(callback, { container });

				await vi.waitFor(() => expect(callback).toHaveBeenCalledTimes(1));
				expect(performance.now() - startedAt).toBeGreaterThanOrEqual(490);
			});
		});

		describe("keyboard resizing the layout", () => {
			const initial = { width: window.innerWidth, height: window.innerHeight };

			/** Pages with interactive-widget=resizes-content get their layout resized together with the visual viewport */
			const resizeLayout = async (height: number, width = initial.width) => {
				await page.viewport(width, height);
				resize({ height: window.innerHeight });
			};

			afterEach(() => resizeLayout(initial.height));

			test("waits for the layout to grow back after the field is blurred", async () => {
				const callback = vi.fn();
				const input = renderField();
				await resizeLayout(initial.height - 300);

				// Keyboard doesn't cover anything, while it's still on the screen
				expect(getVirtualKeyboard().height).toBe(0);
				expect(isVirtualKeyboardOnScreen()).toBe(true);

				input.blur();
				waitForVirtualKeyboardClose(callback);
				expect(callback).not.toHaveBeenCalled();

				await resizeLayout(initial.height);
				await vi.waitFor(() => expect(callback).toHaveBeenCalledTimes(1));
				expect(window.innerHeight).toBe(initial.height);
				expect(isVirtualKeyboardOnScreen()).toBe(false);
			});

			test("waits for the keyboard kept open by moving the focus between the fields", async () => {
				const callback = vi.fn();
				renderField();
				await resizeLayout(initial.height - 300);
				renderField().blur();

				waitForVirtualKeyboardClose(callback);
				expect(callback).not.toHaveBeenCalled();

				await resizeLayout(initial.height);
				await vi.waitFor(() => expect(callback).toHaveBeenCalledTimes(1));
			});

			test("calls back right away while the keyboard is used by a field", async () => {
				const callback = vi.fn();
				renderField();
				await resizeLayout(initial.height - 300);

				waitForVirtualKeyboardClose(callback);

				expect(callback).toHaveBeenCalledTimes(1);
			});

			test("ignores the browser toolbars and the device rotation", async () => {
				const input = renderField();

				await resizeLayout(initial.height - 80);
				expect(isVirtualKeyboardOnScreen()).toBe(false);

				await resizeLayout(initial.height - 300, initial.width + 200);
				expect(isVirtualKeyboardOnScreen()).toBe(false);
				input.blur();
			});

			test("ignores the window resized before the field is focused", async () => {
				const callback = vi.fn();
				await resizeLayout(initial.height - 300);
				renderField().blur();

				waitForVirtualKeyboardClose(callback);

				expect(callback).toHaveBeenCalledTimes(1);
			});
		});

		test("doesn't call back once cancelled", () => {
			const callback = vi.fn();
			const input = renderField();
			resize({ height: window.innerHeight - 300 });
			input.blur();

			waitForVirtualKeyboardClose(callback)();
			resize({ height: window.innerHeight });

			expect(callback).not.toHaveBeenCalled();
		});
	});
});
