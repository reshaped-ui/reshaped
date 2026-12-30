import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";

import { activateKeyboardMode, deactivateKeyboardMode } from "@/a11y";
import { lockScroll } from "@/scroll";
import { preventKeyboardPan } from "../keyboardPan";

const original = Object.getOwnPropertyDescriptor(window, "visualViewport")!;
const initial = { width: window.innerWidth, height: window.innerHeight };
const KEYBOARD_HEIGHT = 150;

let viewport: EventTarget & { height: number; offsetTop: number; scale: number };
let release: (() => void) | undefined;
let unlock: (() => void) | undefined;

const resize = (height: number) => {
	viewport.height = height;
	viewport.dispatchEvent(new Event("resize"));
};
const openKeyboard = () => resize(window.innerHeight - KEYBOARD_HEIGHT);
const closeKeyboard = () => resize(window.innerHeight);

/** Pages with interactive-widget=resizes-content get their layout resized together with the visual viewport */
const resizeLayout = async (height: number) => {
	await page.viewport(initial.width, height);
	resize(window.innerHeight);
};

const press = (target: Element, point: { x: number; y: number }) => {
	const init = { bubbles: true, clientX: point.x, clientY: point.y };
	target.dispatchEvent(new PointerEvent("pointerdown", init));
};

/** Drags a finger over the element, returns whether the drag was canceled */
const drag = (target: Element, distance: { x?: number; y?: number }) => {
	press(target, { x: 100, y: 100 });
	const point = { clientX: 100 + (distance.x ?? 0), clientY: 100 + (distance.y ?? 0) };
	const event = new TouchEvent("touchmove", {
		bubbles: true,
		cancelable: true,
		touches: [new Touch({ identifier: 1, target, ...point })],
	});
	target.dispatchEvent(event);
	return event.defaultPrevented;
};

/** Waits for the layout to be observed, for checks that nothing has changed */
const settle = async () => {
	for (let i = 0; i < 3; i++) await new Promise((resolve) => requestAnimationFrame(resolve));
};

const getBottom = (el: Element) => Math.round(el.getBoundingClientRect().bottom);
const getCenter = (el: Element) => {
	const { top, bottom } = el.getBoundingClientRect();
	return (top + bottom) / 2;
};

/** toBeCloseTo precision allowing the difference of 1px, since the scroll position is rounded */
const PIXEL = -0.5;

/** Page locked by a modal, with a 200px container and its fields at the bottom of the viewport or above it */
const render = (args?: {
	fields?: string;
	bottom?: number;
	containerStyle?: string;
	locked?: boolean;
	pageOverflow?: string;
}) => {
	if (args?.locked !== false) unlock = lockScroll();
	document.body.style.overflow = args?.pageOverflow ?? "";
	document.body.style.margin = "0";
	document.body.innerHTML = `
		<div style="height: ${initial.height - 200 - (args?.bottom ?? 0)}px"></div>
		<div data-scroll style="height: 200px; overflow: auto; box-sizing: border-box; ${args?.containerStyle ?? ""}">
			<div data-content style="height: 600px"></div>
			${args?.fields ?? '<input style="display: block" />'}
		</div>
		<div data-static style="height: 2000px"></div>
	`;

	const scrollEl = document.querySelector<HTMLElement>("[data-scroll]")!;
	scrollEl.scrollTop = scrollEl.scrollHeight;

	return {
		scrollEl,
		endScrollTop: scrollEl.scrollTop,
		contentEl: document.querySelector("[data-content]")!,
		staticEl: document.querySelector("[data-static]")!,
		fieldEl: document.querySelector<HTMLElement>("input, textarea, [contenteditable]")!,
		nextEl: document.querySelector<HTMLInputElement>("[data-next]")!,
	};
};

describe("keyboard/preventKeyboardPan", () => {
	beforeEach(() => {
		viewport = Object.assign(new EventTarget(), {
			height: window.innerHeight,
			offsetTop: 0,
			scale: 1,
		});
		Object.defineProperty(window, "visualViewport", { configurable: true, value: viewport });
	});

	afterEach(() => {
		release?.();
		release = undefined;
		unlock?.();
		unlock = undefined;
		vi.restoreAllMocks();
		document.body.innerHTML = "";
		document.body.style.overflow = "";
		document.body.style.margin = "";
		window.scrollTo(0, 0);
		Object.defineProperty(window, "visualViewport", original);
	});

	describe("focus", () => {
		const fields = [
			["input", '<input value="Text" style="display: block" />'],
			["textarea", '<textarea style="display: block">Text</textarea>'],
			["contenteditable", '<div contenteditable="true"><p>Text</p></div>'],
		];
		/** Two fields that stay above the keyboard, with a label and a button for the second one */
		const nextField = {
			bottom: 400,
			fields: `
				<input value="First" style="display: block" />
				<label for="next">Label</label>
				<button type="button">Button</button>
				<input id="next" data-next value="Second field" style="display: block" />
			`,
		};

		test.each(fields)("asks to keep the page in place for the %s", async (_, html) => {
			const { fieldEl } = render({ fields: html });
			release = preventKeyboardPan();
			const focus = vi.spyOn(HTMLElement.prototype, "focus");

			fieldEl.focus();
			const callsDuringFocus = focus.mock.calls.length;
			await Promise.resolve();

			// Last call is the one newer Safari versions follow, and for the editors it has to come after the app's own one
			expect(focus.mock.calls.slice(callsDuringFocus)).toEqual([[{ preventScroll: true }]]);
			expect(focus.mock.contexts.at(-1)).toBe(fieldEl);

			focus.mockClear();
			fieldEl.dispatchEvent(new MouseEvent("click", { bubbles: true }));

			expect(focus.mock.calls).toEqual([[{ preventScroll: true }]]);
			expect(document.activeElement).toBe(fieldEl);
		});

		test.each(fields)("doesn't fire extra events for the %s or move its caret", async (_, html) => {
			const { fieldEl } = render({ fields: html, bottom: 400 });
			release = preventKeyboardPan();
			const handleEvent = vi.fn();
			["focusin", "focusout"].forEach((type) => fieldEl.addEventListener(type, handleEvent));

			await userEvent.click(fieldEl, { position: { x: 4, y: 8 } });
			const caret = document.getSelection()!.getRangeAt(0).cloneRange();
			await userEvent.click(fieldEl, { position: { x: 4, y: 8 } });

			expect(handleEvent).toHaveBeenCalledTimes(1);
			expect(document.getSelection()!.getRangeAt(0).startOffset).toBe(caret.startOffset);
		});

		/** Records the focus calls made by the time the event is fired, before any other listener handles it */
		const recordCalls = (type: "focusin" | "focusout") => {
			const focus = vi.spyOn(HTMLElement.prototype, "focus");
			const calls: unknown[] = [];
			const handleEvent = () => calls.push(focus.mock.lastCall);
			window.addEventListener(type, handleEvent, { capture: true, once: true });

			return calls;
		};

		test.each(["open", "closed"])(
			"focuses the next field before the browser with the keyboard %s",
			(state) => {
				const { fieldEl, nextEl } = render(nextField);
				release = preventKeyboardPan();
				fieldEl.focus();
				if (state === "open") openKeyboard();
				const events: string[] = [];
				[fieldEl, nextEl].forEach((el, index) =>
					["focusin", "focusout"].forEach((type) =>
						el.addEventListener(type, () => events.push(`${type} ${index}`))
					)
				);
				const calls = recordCalls("focusin");

				nextEl.focus();

				expect(calls).toEqual([[{ preventScroll: true }]]);
				expect(document.activeElement).toBe(nextEl);
				expect(events).toEqual(["focusout 0", "focusin 1"]);
			}
		);

		test("focuses the tapped next field and leaves its caret to the browser", async () => {
			const { fieldEl, nextEl } = render(nextField);
			release = preventKeyboardPan();
			fieldEl.focus();
			openKeyboard();
			const calls = recordCalls("focusout");
			let selection: string | undefined;
			window.addEventListener("mousedown", () => (selection = document.getSelection()?.type), {
				once: true,
			});

			await userEvent.click(nextEl, { position: { x: 4, y: 8 } });

			expect(calls).toEqual([[{ preventScroll: true }]]);
			// Safari only places the caret in the field that doesn't have the selection yet
			expect(selection).toBe("None");
			expect(document.activeElement).toBe(nextEl);
			expect(nextEl.selectionStart).toBe(0);
			expect(nextEl.selectionEnd).toBe(0);
		});

		test("focuses the tapped field in place when nothing has the focus", async () => {
			const { nextEl } = render(nextField);
			release = preventKeyboardPan();
			const calls = recordCalls("focusin");

			await userEvent.click(nextEl, { position: { x: 4, y: 8 } });

			expect(calls).toEqual([[{ preventScroll: true }]]);
			expect(document.activeElement).toBe(nextEl);
			expect(nextEl.selectionStart).toBe(0);
		});

		test("doesn't focus the next field when its tap is prevented", async () => {
			const { fieldEl, nextEl } = render(nextField);
			release = preventKeyboardPan();
			fieldEl.focus();
			openKeyboard();

			nextEl.addEventListener("mousedown", (e) => e.preventDefault());
			await userEvent.click(nextEl);

			expect(document.activeElement).toBe(fieldEl);
		});

		test.each([
			["label", "open"],
			["label", "closed"],
			["button", "open"],
			["button", "closed"],
		])(
			"focuses the next field in place after a tap on its %s with the keyboard %s",
			async (selector, state) => {
				const { fieldEl, nextEl } = render(nextField);
				release = preventKeyboardPan();
				document.querySelector("button")!.addEventListener("click", () => nextEl.focus());
				if (state === "open") {
					fieldEl.focus();
					openKeyboard();
				}
				const calls: unknown[] = [];
				const focus = vi.spyOn(HTMLElement.prototype, "focus");
				const handleFocus = (e: FocusEvent) => {
					if (e.target === nextEl) calls.push(focus.mock.lastCall);
				};
				window.addEventListener("focusin", handleFocus, { capture: true });

				await userEvent.click(document.querySelector(selector)!);
				window.removeEventListener("focusin", handleFocus, { capture: true });

				expect(calls).toEqual([[{ preventScroll: true }]]);
				expect(document.activeElement).toBe(nextEl);
			}
		);

		test("keeps the page focusable until it's released", () => {
			render();
			release = preventKeyboardPan();

			expect(document.body.tabIndex).toBe(-1);

			release();

			expect(document.body.hasAttribute("tabindex")).toBe(false);
		});

		test("keeps the tabindex set by the app", () => {
			render();
			document.body.tabIndex = 0;
			release = preventKeyboardPan();

			expect(document.body.tabIndex).toBe(0);

			release();

			expect(document.body.tabIndex).toBe(0);
			document.body.removeAttribute("tabindex");
		});

		test.each([
			["field on a page without a modal", { locked: false }, 1],
			["field on a page only its app has locked", { locked: false, pageOverflow: "hidden" }, 1],
			["field on a zoomed page", {}, 2],
			["field that doesn't open the keyboard", { fields: "<input readonly />" }, 1],
		])("leaves the %s alone", async (_, args, scale) => {
			const { fieldEl, scrollEl, endScrollTop } = render(args);
			release = preventKeyboardPan();
			viewport.scale = scale;
			const focus = vi.spyOn(HTMLElement.prototype, "focus");

			fieldEl.focus({ preventScroll: true });
			viewport.dispatchEvent(new Event("resize"));
			openKeyboard();
			await settle();

			expect(focus).toHaveBeenCalledTimes(1);
			expect(scrollEl.scrollTop).toBe(endScrollTop);
		});
	});

	describe("reveal", () => {
		test("scrolls the field above the keyboard in its container and restores the container after", async () => {
			const { fieldEl, scrollEl } = render();
			release = preventKeyboardPan();

			fieldEl.focus({ preventScroll: true });
			openKeyboard();

			// Nothing follows the field in the container, so it's scrolled to its end without a gap
			await expect.poll(() => getBottom(fieldEl)).toBe(viewport.height);
			expect(window.scrollY).toBe(0);
			expect(scrollEl.style.paddingBottom).toBe(`${KEYBOARD_HEIGHT}px`);
			// Browser scrolls the typed text to the scroll padding
			expect(scrollEl.style.scrollPaddingBottom).toBe(`${KEYBOARD_HEIGHT}px`);

			closeKeyboard();

			expect(scrollEl.style.paddingBottom).toBe("");
			expect(scrollEl.style.scrollPaddingBottom).toBe("");
		});

		test("leaves the field that is visible above the keyboard where it is", async () => {
			const { fieldEl, scrollEl, endScrollTop } = render({ bottom: 400 });
			release = preventKeyboardPan();

			fieldEl.focus({ preventScroll: true });
			openKeyboard();
			await settle();

			expect(scrollEl.scrollTop).toBe(endScrollTop);
			expect(scrollEl.style.paddingBottom).toBe("");
		});

		test("reveals the next field focused while the keyboard is open", async () => {
			const { fieldEl, nextEl, scrollEl } = render({
				fields: `
					<input style="display: block" />
					<div style="height: 400px"></div>
					<input data-next style="display: block" />
					<div style="height: 400px"></div>
				`,
			});
			release = preventKeyboardPan();
			scrollEl.scrollTop = 0;

			fieldEl.focus({ preventScroll: true });
			openKeyboard();
			const center = (scrollEl.getBoundingClientRect().top + viewport.height) / 2;
			await expect.poll(() => getCenter(fieldEl)).toBeCloseTo(center, PIXEL);

			nextEl.focus({ preventScroll: true });

			await expect.poll(() => getCenter(nextEl)).toBeCloseTo(center, PIXEL);
		});

		test("reveals the field focused above the visible area", async () => {
			const { fieldEl, nextEl, scrollEl } = render({
				fields: `
					<input style="display: block" />
					<div style="height: 400px"></div>
					<input data-next style="display: block" />
				`,
			});
			release = preventKeyboardPan();
			nextEl.focus({ preventScroll: true });
			openKeyboard();
			await expect.poll(() => getBottom(nextEl)).toBeLessThanOrEqual(viewport.height);

			fieldEl.focus();

			const center = (scrollEl.getBoundingClientRect().top + viewport.height) / 2;
			await expect.poll(() => getCenter(fieldEl)).toBeCloseTo(center, PIXEL);
		});

		test("reveals the field focused with the hardware keyboard", async () => {
			const { fieldEl, nextEl, scrollEl } = render({
				fields: `
					<input style="display: block" />
					<div style="height: 400px"></div>
					<input data-next style="display: block" />
				`,
			});
			release = preventKeyboardPan();
			scrollEl.scrollTop = 600;
			fieldEl.focus({ preventScroll: true });

			activateKeyboardMode();
			await userEvent.keyboard("{Tab}");
			await expect.poll(() => getBottom(nextEl)).toBeLessThanOrEqual(window.innerHeight);
			deactivateKeyboardMode();

			expect(document.activeElement).toBe(nextEl);
			expect(scrollEl.style.paddingBottom).toBe("");
		});

		test("reveals the field focused with a tap on its label", async () => {
			const { fieldEl, scrollEl, contentEl } = render({
				containerStyle: `position: fixed; inset: 0; height: auto`,
				fields: `<label for="field">Label</label><textarea id="field" style="display: block; height: 100px"></textarea><div style="height: 600px"></div>`,
			});
			release = preventKeyboardPan();
			// Label is above the keyboard and the field is behind it
			(contentEl as HTMLElement).style.height = `${initial.height - KEYBOARD_HEIGHT - 40}px`;
			scrollEl.scrollTop = 0;

			await userEvent.click(scrollEl.querySelector("label")!);
			openKeyboard();

			await expect.poll(() => getCenter(fieldEl)).toBeCloseTo(viewport.height / 2, PIXEL);
		});

		test("doesn't add the space the container already has", async () => {
			const { fieldEl, scrollEl } = render({
				containerStyle: `padding-bottom: ${KEYBOARD_HEIGHT}px; scroll-padding-bottom: ${KEYBOARD_HEIGHT}px`,
			});
			release = preventKeyboardPan();

			fieldEl.focus({ preventScroll: true });
			openKeyboard();

			await expect.poll(() => getBottom(fieldEl)).toBeLessThanOrEqual(viewport.height);
			expect(scrollEl.style.paddingBottom).toBe(`${KEYBOARD_HEIGHT}px`);
		});

		test("doesn't add space to the container with its border behind the keyboard", async () => {
			const { fieldEl, scrollEl } = render({
				containerStyle: `border-bottom: ${KEYBOARD_HEIGHT}px solid transparent`,
			});
			release = preventKeyboardPan();
			scrollEl.scrollTop -= 10;

			fieldEl.focus({ preventScroll: true });
			openKeyboard();

			await expect.poll(() => getBottom(fieldEl)).toBe(viewport.height);
			expect(scrollEl.style.paddingBottom).toBe("");
		});

		test("takes the added space back once the container has moved above the keyboard", async () => {
			const { fieldEl, scrollEl } = render();
			release = preventKeyboardPan();

			fieldEl.focus({ preventScroll: true });
			openKeyboard();
			await expect.poll(() => scrollEl.style.paddingBottom).toBe(`${KEYBOARD_HEIGHT}px`);

			scrollEl.style.transform = `translateY(-${KEYBOARD_HEIGHT - 10}px)`;
			resize(viewport.height + 1);

			await expect.poll(() => scrollEl.style.paddingBottom).toBe("9px");

			scrollEl.style.transform = `translateY(-${KEYBOARD_HEIGHT}px)`;
			resize(viewport.height + 1);

			await expect.poll(() => scrollEl.style.paddingBottom).toBe("");
			expect(scrollEl.style.scrollPaddingBottom).toBe("");
		});

		test("reveals the tapped line of the field that doesn't fit above the keyboard", async () => {
			const { fieldEl, scrollEl } = render({
				containerStyle: `position: fixed; inset: 0; height: auto`,
				fields: '<textarea style="display: block; height: 2000px"></textarea>',
			});
			release = preventKeyboardPan();
			scrollEl.scrollTop = 600;

			const tapped = { x: 20, y: initial.height - 40 };
			press(fieldEl, tapped);
			fieldEl.focus({ preventScroll: true });
			openKeyboard();

			// Line is in the middle of the area above the keyboard
			const distance = tapped.y - viewport.height / 2;
			await expect.poll(() => scrollEl.scrollTop).toBeCloseTo(600 + distance, PIXEL);
		});

		test.each([
			["taller than the area above the keyboard", 2000],
			["reaching behind the keyboard", 200],
		])(
			"keeps the scroll position when the tapped line of the field %s is visible",
			async (_, height) => {
				const { fieldEl, scrollEl } = render({
					containerStyle: `position: fixed; inset: 0; height: auto`,
					fields: `<div contenteditable style="height: ${height}px"></div><div style="height: 2000px"></div>`,
				});
				release = preventKeyboardPan();
				// Field starts 100px above the keyboard
				const keyboardTop = initial.height - KEYBOARD_HEIGHT;
				scrollEl.querySelector<HTMLElement>("[data-content]")!.style.height = `${keyboardTop}px`;
				scrollEl.scrollTop = 100;

				press(fieldEl, { x: 20, y: keyboardTop - 80 });
				fieldEl.focus({ preventScroll: true });
				openKeyboard();
				await settle();

				expect(scrollEl.scrollTop).toBe(100);
			}
		);

		test("keeps the scroll position when the start of the tall field focused without a tap is visible", async () => {
			const { fieldEl, scrollEl } = render({
				containerStyle: `position: fixed; inset: 0; height: auto`,
				fields: '<textarea style="display: block; height: 2000px"></textarea>',
			});
			release = preventKeyboardPan();
			scrollEl.scrollTop = 500;

			fieldEl.focus({ preventScroll: true });
			openKeyboard();
			await settle();

			expect(scrollEl.scrollTop).toBe(500);
		});

		test("reveals the line tapped in the field that kept the focus without the keyboard", async () => {
			const { fieldEl, scrollEl } = render({
				containerStyle: `position: fixed; inset: 0; height: auto`,
				fields: '<textarea style="display: block; height: 2000px"></textarea>',
			});
			release = preventKeyboardPan();
			scrollEl.scrollTop = 600;
			fieldEl.focus({ preventScroll: true });

			const y = initial.height - 40;
			press(fieldEl, { x: 20, y });
			openKeyboard();

			await expect.poll(() => scrollEl.scrollTop).toBeCloseTo(600 + y - viewport.height / 2, PIXEL);
		});

		test("reveals the line behind the content sticking to the end of the container", async () => {
			const barHeight = 60;
			const { fieldEl, scrollEl } = render({
				containerStyle: `position: fixed; inset: 0 0 ${KEYBOARD_HEIGHT}px; height: auto; scroll-padding-bottom: ${barHeight}px`,
				fields: '<textarea style="display: block; height: 2000px"></textarea>',
			});
			release = preventKeyboardPan();
			scrollEl.scrollTop = 600;

			const y = initial.height - KEYBOARD_HEIGHT - barHeight / 2;
			press(fieldEl, { x: 20, y });
			fieldEl.focus({ preventScroll: true });
			openKeyboard();

			const center = (viewport.height - barHeight) / 2;
			await expect.poll(() => scrollEl.scrollTop).toBeCloseTo(600 + y - center, PIXEL);
			expect(scrollEl.style.paddingBottom).toBe("");
		});

		test("keeps the page and the container in place when the tapped line of the tall field is visible", async () => {
			const { fieldEl, scrollEl } = render({
				bottom: 100,
				fields: '<textarea style="display: block; height: 2000px"></textarea>',
			});
			release = preventKeyboardPan();
			// Field starts in the middle of the container
			scrollEl.scrollTop = 550;

			const { top } = fieldEl.getBoundingClientRect();
			press(fieldEl, { x: 20, y: top + 10 });
			fieldEl.focus({ preventScroll: true });
			openKeyboard();
			await settle();

			expect(scrollEl.scrollTop).toBe(550);
			expect(window.scrollY).toBe(0);
		});

		test("doesn't move the page for the tall field its container has scrolled", async () => {
			const { fieldEl, scrollEl } = render({
				bottom: 100,
				fields: '<textarea style="display: block; height: 2000px"></textarea>',
			});
			release = preventKeyboardPan();
			scrollEl.scrollTop = 550;

			const { bottom } = scrollEl.getBoundingClientRect();
			press(fieldEl, { x: 20, y: bottom - 10 });
			fieldEl.focus({ preventScroll: true });
			openKeyboard();

			await expect.poll(() => scrollEl.scrollTop).toBeGreaterThan(550);
			await settle();
			expect(window.scrollY).toBe(0);
		});

		test("doesn't move the page for the start of the field that only fits above the keyboard without its container", async () => {
			const { fieldEl, scrollEl } = render({
				containerStyle: `position: fixed; inset: 100px 0 0; height: auto`,
				fields: `<textarea style="display: block; height: ${initial.height - 200}px"></textarea><div style="height: 600px"></div>`,
			});
			release = preventKeyboardPan();
			scrollEl.scrollTop = 600;

			fieldEl.focus({ preventScroll: true });
			openKeyboard();
			await settle();

			expect(scrollEl.scrollTop).toBe(600);
			expect(window.scrollY).toBe(0);
		});

		test("moves the page for the field without a container and restores it after", async () => {
			const { staticEl } = render();
			staticEl.innerHTML = '<input style="display: block; height: 20px; box-sizing: border-box" />';
			const fieldEl = staticEl.querySelector("input")!;
			release = preventKeyboardPan();

			fieldEl.focus({ preventScroll: true });
			openKeyboard();

			// At most by the keyboard height, since the end of the page is above the keyboard then
			await expect.poll(() => window.scrollY).toBe(KEYBOARD_HEIGHT);

			closeKeyboard();

			expect(window.scrollY).toBe(0);
		});

		test("restores the page moved for the previous field once the next one is visible without it", async () => {
			const { fieldEl, staticEl } = render({ bottom: 400 });
			staticEl.innerHTML = '<div style="height: 380px"></div><input style="display: block" />';
			release = preventKeyboardPan();

			staticEl.querySelector("input")!.focus({ preventScroll: true });
			openKeyboard();
			await expect.poll(() => window.scrollY).toBeGreaterThan(0);

			fieldEl.focus({ preventScroll: true });

			await expect.poll(() => window.scrollY).toBe(0);
		});

		test("moves the page instead of a container that grows with the added space", async () => {
			const { fieldEl, scrollEl } = render({ containerStyle: "box-sizing: content-box" });
			release = preventKeyboardPan();

			fieldEl.focus({ preventScroll: true });
			openKeyboard();

			await expect.poll(() => window.scrollY).toBe(KEYBOARD_HEIGHT);
			expect(scrollEl.style.paddingBottom).toBe("");
		});
	});

	describe("returning from another app", () => {
		const setHidden = (hidden: boolean) => {
			vi.spyOn(document, "hidden", "get").mockReturnValue(hidden);
			document.dispatchEvent(new Event("visibilitychange"));
		};

		/** Keyboard closes in the background and opens again for the same field, and the browser moves the page for it */
		const switchApps = (scrollY: number) => {
			setHidden(true);
			setHidden(false);
			closeKeyboard();
			openKeyboard();
			window.scrollTo(0, scrollY);
		};

		test("keeps the page in place when the keyboard opens again", async () => {
			const { fieldEl } = render({ bottom: 400 });
			release = preventKeyboardPan();
			window.scrollTo(0, 40);

			fieldEl.focus({ preventScroll: true });
			openKeyboard();
			switchApps(200);

			await expect.poll(() => window.scrollY).toBe(40);
		});

		test("keeps the page moved for the field its containers can't reveal", async () => {
			const { staticEl } = render();
			staticEl.innerHTML = '<input style="display: block" />';
			release = preventKeyboardPan();

			staticEl.querySelector("input")!.focus({ preventScroll: true });
			openKeyboard();
			await expect.poll(() => window.scrollY).toBe(KEYBOARD_HEIGHT);
			switchApps(400);
			await settle();

			await expect.poll(() => window.scrollY).toBe(KEYBOARD_HEIGHT);

			staticEl.querySelector("input")!.blur();
			closeKeyboard();

			expect(window.scrollY).toBe(0);
		});

		test("keeps the space of the containers while they're moved together with the page", async () => {
			const { scrollEl, fieldEl } = render();
			release = preventKeyboardPan();

			fieldEl.focus({ preventScroll: true });
			openKeyboard();
			await expect.poll(() => scrollEl.style.paddingBottom).toBe(`${KEYBOARD_HEIGHT}px`);

			// Safari returns the positions of the moved page for a while after it's scrolled back
			const { x, y, width, height } = scrollEl.getBoundingClientRect();
			const rect = vi.spyOn(scrollEl, "getBoundingClientRect");
			rect.mockReturnValue(new DOMRect(x, y + 40, width, height));
			switchApps(40);
			scrollEl.style.height = "210px";
			await settle();

			expect(scrollEl.style.paddingBottom).toBe(`${KEYBOARD_HEIGHT}px`);
		});

		test("reveals the field when the keyboard opens for it again later", async () => {
			const { scrollEl, fieldEl } = render();
			release = preventKeyboardPan();

			fieldEl.focus({ preventScroll: true });
			openKeyboard();
			await expect.poll(() => scrollEl.style.paddingBottom).toBe(`${KEYBOARD_HEIGHT}px`);

			setHidden(true);
			setHidden(false);
			closeKeyboard();
			await expect.poll(() => scrollEl.style.paddingBottom, { timeout: 2000 }).toBe("");

			openKeyboard();
			window.scrollTo(0, 200);
			await expect.poll(() => scrollEl.style.paddingBottom).toBe(`${KEYBOARD_HEIGHT}px`);
			await expect.poll(() => window.scrollY).toBe(0);
		});

		// Keyboard also opens without a tap once the user disconnects the hardware one
		test("keeps the page in place when the keyboard opens again without leaving the app", async () => {
			const { fieldEl } = render({ bottom: 400 });
			release = preventKeyboardPan();
			window.scrollTo(0, 40);

			fieldEl.focus({ preventScroll: true });
			openKeyboard();
			closeKeyboard();
			openKeyboard();
			window.scrollTo(0, 200);

			await expect.poll(() => window.scrollY).toBe(40);
		});

		test("leaves the page alone once the field has lost the focus", async () => {
			const { fieldEl } = render({ bottom: 400 });
			release = preventKeyboardPan();

			fieldEl.focus({ preventScroll: true });
			openKeyboard();
			switchApps(0);
			fieldEl.blur();
			closeKeyboard();
			window.scrollTo(0, 200);
			await settle();

			expect(window.scrollY).toBe(200);
		});
	});

	describe("keyboard resizing the layout", () => {
		/** Scrollable layer covering the page, with a field close to the bottom of the viewport */
		const renderLayer = (style = "") => {
			const { scrollEl, contentEl, fieldEl } = render({
				containerStyle: `position: fixed; inset: 0; height: auto; ${style}`,
				fields: '<input style="display: block; height: 20px" /><div style="height: 1000px"></div>',
			});
			(contentEl as HTMLElement).style.height = `${initial.height - 60}px`;
			scrollEl.scrollTop = 0;

			return { scrollEl, fieldEl };
		};

		afterEach(() => resizeLayout(initial.height));

		test("reveals the field once its container is resized, even later than the page", async () => {
			const { scrollEl, fieldEl } = renderLayer(`bottom: auto; height: ${initial.height}px`);
			release = preventKeyboardPan();

			fieldEl.focus({ preventScroll: true });
			await resizeLayout(initial.height - KEYBOARD_HEIGHT);
			await settle();
			scrollEl.style.height = `${window.innerHeight}px`;

			await expect.poll(() => getCenter(fieldEl)).toBeCloseTo(window.innerHeight / 2, PIXEL);
			expect(window.scrollY).toBe(0);
			expect(scrollEl.style.paddingBottom).toBe("");
		});

		test("doesn't scroll back the content the user has scrolled", async () => {
			const { scrollEl, fieldEl } = renderLayer();
			release = preventKeyboardPan();

			fieldEl.focus({ preventScroll: true });
			await resizeLayout(initial.height - KEYBOARD_HEIGHT);
			await expect.poll(() => getCenter(fieldEl)).toBeCloseTo(window.innerHeight / 2, PIXEL);

			scrollEl.scrollTop = 0;
			await settle();

			expect(scrollEl.scrollTop).toBe(0);
		});
	});

	describe("drags", () => {
		test("cancels a vertical drag that has nothing to scroll while the keyboard is open", () => {
			const { fieldEl, staticEl } = render();
			release = preventKeyboardPan();
			fieldEl.focus({ preventScroll: true });

			expect(drag(staticEl, { y: -40 })).toBe(false);

			openKeyboard();

			expect(drag(staticEl, { y: -40 })).toBe(true);
			expect(drag(staticEl, { y: 40 })).toBe(true);

			closeKeyboard();

			expect(drag(staticEl, { y: -40 })).toBe(false);
		});

		test("keeps the drag in the outermost container that can scroll while the keyboard is open", () => {
			const { fieldEl, scrollEl, contentEl } = render({ bottom: 400 });
			contentEl.innerHTML = `<div style="height: 50px; overflow: auto"><div style="height: 100px"></div></div>`;
			const nestedEl = contentEl.querySelector("div")!;
			release = preventKeyboardPan();
			fieldEl.focus({ preventScroll: true });

			expect(scrollEl.style.overscrollBehavior).toBe("");

			openKeyboard();

			// Container is scrolled to its end, so Safari would move the page with the first drag
			expect(drag(nestedEl, { y: -40 })).toBe(false);
			expect(drag(nestedEl, { y: 40 })).toBe(false);
			expect(scrollEl.style.overscrollBehavior).toBe("contain");
			expect(nestedEl.style.overscrollBehavior).toBe("");
			expect(document.body.style.touchAction).toBe("pan-x pinch-zoom");

			closeKeyboard();

			expect(scrollEl.style.overscrollBehavior).toBe("");
			expect(document.body.style.touchAction).toBe("");
		});

		test("restores the styles after the keyboard is closed with nested providers", () => {
			const { fieldEl, scrollEl } = render({ bottom: 400 });
			const releases = [preventKeyboardPan(), preventKeyboardPan()];
			release = () => releases.forEach((fn) => fn());

			fieldEl.focus({ preventScroll: true });
			openKeyboard();
			drag(scrollEl, { y: -40 });
			expect(document.body.style.touchAction).toBe("pan-x pinch-zoom");
			closeKeyboard();

			expect(scrollEl.style.overscrollBehavior).toBe("");
			expect(document.body.style.touchAction).toBe("");
		});

		test("doesn't start the drag in a container until it has something to scroll", async () => {
			const { fieldEl, scrollEl, contentEl } = render({ bottom: 400 });
			(contentEl as HTMLElement).style.height = "0";
			release = preventKeyboardPan();
			fieldEl.focus({ preventScroll: true });
			openKeyboard();

			await expect.poll(() => scrollEl.style.touchAction).toBe("pan-x pinch-zoom");

			(contentEl as HTMLElement).style.height = "600px";
			await userEvent.keyboard("a");

			expect(scrollEl.style.touchAction).toBe("");
			expect(scrollEl.style.overscrollBehavior).toBe("contain");
		});

		test("starts the first drag in a container that can only scroll with the space for the keyboard", async () => {
			const { fieldEl, scrollEl, contentEl } = render();
			(contentEl as HTMLElement).style.height = "100px";
			release = preventKeyboardPan();
			fieldEl.focus({ preventScroll: true });
			expect(scrollEl.scrollHeight).toBe(scrollEl.clientHeight);

			openKeyboard();

			await expect.poll(() => scrollEl.style.overscrollBehavior).toBe("contain");
			expect(scrollEl.style.touchAction).toBe("");
		});

		test("cancels a drag starting sideways before it can turn up", () => {
			const { fieldEl, staticEl } = render();
			release = preventKeyboardPan();
			fieldEl.focus({ preventScroll: true });
			openKeyboard();

			expect(drag(staticEl, { x: 40 })).toBe(true);
			expect(drag(staticEl, { x: -40, y: -10 })).toBe(true);
		});

		test("leaves a drag to the content scrolling sideways and to the inputs", () => {
			const { fieldEl, staticEl } = render();
			staticEl.innerHTML = `
				<div style="overflow-x: auto"><div style="width: 200vw; height: 20px"></div></div>
				<input type="range" />
			`;
			release = preventKeyboardPan();
			fieldEl.focus({ preventScroll: true });
			openKeyboard();

			expect(drag(staticEl.querySelector("div")!, { x: -40, y: -10 })).toBe(false);
			expect(drag(staticEl.querySelector("input")!, { x: 40, y: -10 })).toBe(false);
		});

		test("leaves short moves alone", () => {
			const { fieldEl, staticEl } = render();
			release = preventKeyboardPan();
			fieldEl.focus({ preventScroll: true });
			openKeyboard();

			expect(drag(staticEl, { x: 4 })).toBe(false);
			expect(drag(staticEl, { y: -4 })).toBe(false);
		});

		test("leaves the drags of a page only its app has locked alone", () => {
			const { fieldEl, staticEl } = render({ locked: false, pageOverflow: "hidden" });
			release = preventKeyboardPan();
			fieldEl.focus({ preventScroll: true });
			openKeyboard();

			expect(drag(staticEl, { y: -40 })).toBe(false);
			expect(document.body.style.touchAction).toBe("");
		});
	});
});
