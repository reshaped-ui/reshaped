import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { page } from "vitest/browser";

import { handOverKeyboardPan } from "../keyboardPan";

const original = Object.getOwnPropertyDescriptor(window, "visualViewport")!;
let viewport: EventTarget & { height: number; offsetTop: number; scale: number };
let release: (() => void) | undefined;

const resize = (height: number) => {
	viewport.height = height;
	viewport.dispatchEvent(new Event("resize"));
};

const touch = (type: "touchstart" | "touchend") => {
	const point = new Touch({ identifier: 1, target: document.body, clientX: 10, clientY: 10 });
	const touches = type === "touchstart" ? [point] : [];
	document.body.dispatchEvent(new TouchEvent(type, { bubbles: true, touches }));
};

/** Drags a finger over the element, returns whether the drag was canceled */
const drag = (target: Element, distance: { x?: number; y?: number }) => {
	const point = (x = 0, y = 0) =>
		new Touch({ identifier: 1, target, clientX: 100 + x, clientY: 100 + y });
	const move = new TouchEvent("touchmove", {
		bubbles: true,
		cancelable: true,
		touches: [point(distance.x, distance.y)],
	});

	target.dispatchEvent(new TouchEvent("touchstart", { bubbles: true, touches: [point()] }));
	target.dispatchEvent(move);
	target.dispatchEvent(new TouchEvent("touchend", { bubbles: true, touches: [] }));

	return move.defaultPrevented;
};

/** Taps the element, returns the event of the finger leaving the screen */
const tap = (
	target: Element,
	args?: { duration?: number; move?: number; cancelable?: boolean; y?: number }
) => {
	const rect = target.getBoundingClientRect();
	const point = (move = 0) =>
		new Touch({
			identifier: 1,
			target,
			clientX: rect.left + 20 + move,
			clientY: rect.top + (args?.y ?? 10),
		});
	const start = new TouchEvent("touchstart", { bubbles: true, touches: [point()] });
	const end = new TouchEvent("touchend", {
		bubbles: true,
		cancelable: args?.cancelable ?? true,
		touches: [],
		changedTouches: [point(args?.move)],
	});

	Object.defineProperty(end, "timeStamp", { value: start.timeStamp + (args?.duration ?? 50) });
	target.dispatchEvent(start);
	target.dispatchEvent(end);

	return end;
};

const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Container scrolled to its end with the focused field in it, on a page the user can't scroll and Safari can pan.
 * It ends at the bottom of the viewport by default, so the field is behind the keyboard,
 * or the passed distance above the bottom
 */
const render = (args?: {
	boxSizing?: "content-box";
	scrollable?: boolean;
	field?: string;
	bottom?: number;
	blurred?: boolean;
}) => {
	if (!args?.scrollable) document.body.style.overflow = "hidden";
	const root = document.createElement("div");
	const top = window.innerHeight - 200 - (args?.bottom ?? 0);
	root.innerHTML = `
		<div style="height: ${top}px"></div>
		<div data-scroll style="height: 200px; overflow: auto; box-sizing: ${args?.boxSizing ?? "border-box"}">
			<div style="height: 600px"></div>
			${args?.field ?? '<input style="display: block" />'}
		</div>
		<div data-static style="height: 2000px"></div>
	`;
	document.body.appendChild(root);

	const scrollEl = root.querySelector<HTMLElement>("[data-scroll]")!;
	scrollEl.scrollTop = scrollEl.scrollHeight;
	if (!args?.blurred) {
		root.querySelector<HTMLElement>("input, textarea")!.focus({ preventScroll: true });
	}

	return {
		scrollEl,
		endScrollTop: scrollEl.scrollTop,
		contentEl: scrollEl.firstElementChild!,
		fieldEl: root.querySelector<HTMLElement>("input, textarea")!,
		staticEl: root.querySelector<HTMLElement>("[data-static]")!,
	};
};

describe("keyboard/handOverKeyboardPan", () => {
	beforeEach(() => {
		document.body.innerHTML = "";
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
		document.body.innerHTML = "";
		document.body.style.overflow = "";
		window.scrollTo(0, 0);
		Object.defineProperty(window, "visualViewport", original);
	});

	test("hands the page pan over to the container of the focused field, with room for it at the end", async () => {
		const { scrollEl, endScrollTop } = render();
		release = handOverKeyboardPan();

		resize(window.innerHeight - 300);
		window.scrollTo(0, 120);

		await expect.poll(() => window.scrollY).toBe(0);
		expect(scrollEl.scrollTop).toBe(endScrollTop + 120);
		expect(scrollEl.style.paddingBottom).toBe("120px");

		resize(window.innerHeight);

		expect(scrollEl.style.paddingBottom).toBe("");
	});

	test("scrolls the page back without scrolling the container when the field fits above the keyboard", async () => {
		const { scrollEl, endScrollTop } = render({ bottom: 400 });
		release = handOverKeyboardPan();
		const scrolled = new Promise((resolve) =>
			window.addEventListener("scroll", resolve, { once: true })
		);

		resize(window.innerHeight - 300);
		window.scrollTo(0, 120);
		await scrolled;

		await expect.poll(() => window.scrollY).toBe(0);
		expect(scrollEl.scrollTop).toBe(endScrollTop);
		expect(scrollEl.style.paddingBottom).toBe("");
	});

	test("hands over only the part of the pan that keeps the field above the keyboard", async () => {
		const { scrollEl, endScrollTop } = render({ bottom: 250 });
		release = handOverKeyboardPan();

		resize(window.innerHeight - 300);
		window.scrollTo(0, 120);

		await expect.poll(() => window.scrollY).toBe(0);
		expect(scrollEl.scrollTop).toBe(endScrollTop + 50);
		expect(scrollEl.style.paddingBottom).toBe("50px");
	});

	test("measures the field where the page rests, not against the panned visible area", async () => {
		const { scrollEl, endScrollTop } = render({ bottom: 250 });
		release = handOverKeyboardPan();

		resize(window.innerHeight - 300);
		// Visible area moved within the layout by the pan, which browsers report in different ways
		viewport.offsetTop = 120;
		window.scrollTo(0, 120);

		await expect.poll(() => window.scrollY).toBe(0);
		expect(scrollEl.scrollTop).toBe(endScrollTop + 50);
	});

	test("scrolls the page back to where it rested before the field was focused", async () => {
		release = handOverKeyboardPan();
		const content = document.createElement("div");
		content.style.height = "3000px";
		document.body.appendChild(content);
		const scrolled = new Promise((resolve) =>
			window.addEventListener("scroll", resolve, { once: true })
		);
		window.scrollTo(0, 300);
		await scrolled;
		const { scrollEl, endScrollTop } = render();

		resize(window.innerHeight - 300);
		window.scrollTo(0, 420);

		await expect.poll(() => window.scrollY).toBe(300);
		expect(scrollEl.scrollTop).toBe(endScrollTop + 120);
	});

	test("leaves a page the user can scroll alone", async () => {
		const { scrollEl, endScrollTop } = render({ scrollable: true });
		release = handOverKeyboardPan();

		resize(window.innerHeight - 300);
		window.scrollTo(0, 120);
		await wait(400);

		expect(window.scrollY).toBe(120);
		expect(scrollEl.scrollTop).toBe(endScrollTop);
	});

	test("leaves the pan alone for a field that doesn't bring up the keyboard", async () => {
		const { scrollEl, endScrollTop } = render({
			field: '<input type="date" style="display: block" />',
		});
		release = handOverKeyboardPan();

		resize(window.innerHeight - 300);
		window.scrollTo(0, 120);
		await wait(400);

		expect(window.scrollY).toBe(120);
		expect(scrollEl.scrollTop).toBe(endScrollTop);
	});

	test("waits for the finger to leave the screen", async () => {
		const { scrollEl, endScrollTop } = render();
		release = handOverKeyboardPan();
		resize(window.innerHeight - 300);

		touch("touchstart");
		window.scrollTo(0, 120);
		await wait(400);

		expect(window.scrollY).toBe(120);

		touch("touchend");

		await expect.poll(() => window.scrollY).toBe(0);
		expect(scrollEl.scrollTop).toBe(endScrollTop + 120);
	});

	test("keeps the pan when the container grows with the room instead of scrolling", async () => {
		const { scrollEl, endScrollTop } = render({ boxSizing: "content-box" });
		release = handOverKeyboardPan();

		resize(window.innerHeight - 300);
		window.scrollTo(0, 120);
		await wait(400);

		expect(window.scrollY).toBe(120);
		expect(scrollEl.scrollTop).toBe(endScrollTop);
		expect(scrollEl.style.paddingBottom).toBe("");
	});

	test("leaves the page scroll alone without the keyboard", async () => {
		const { scrollEl, endScrollTop } = render();
		release = handOverKeyboardPan();

		window.scrollTo(0, 120);
		await wait(400);

		expect(window.scrollY).toBe(120);
		expect(scrollEl.scrollTop).toBe(endScrollTop);
	});
	describe("drags", () => {
		test("cancels a vertical drag that has nothing to scroll while the keyboard is open", () => {
			const { staticEl } = render();
			release = handOverKeyboardPan();

			expect(drag(staticEl, { y: -40 })).toBe(false);

			resize(window.innerHeight - 300);

			expect(drag(staticEl, { y: -40 })).toBe(true);
			expect(drag(staticEl, { y: 40 })).toBe(true);

			resize(window.innerHeight);

			expect(drag(staticEl, { y: -40 })).toBe(false);
		});

		test("leaves the drag to the container that can scroll in its direction", () => {
			const { contentEl } = render();
			release = handOverKeyboardPan();
			resize(window.innerHeight - 300);

			// Container is scrolled to its end, so it only scrolls with a finger moving down
			expect(drag(contentEl, { y: 40 })).toBe(false);
			expect(drag(contentEl, { y: -40 })).toBe(true);
		});

		test("leaves horizontal drags, short moves and the focused field alone", () => {
			const { staticEl, fieldEl } = render();
			release = handOverKeyboardPan();
			resize(window.innerHeight - 300);

			expect(drag(staticEl, { x: 40, y: 10 })).toBe(false);
			expect(drag(staticEl, { y: -4 })).toBe(false);
			expect(drag(fieldEl, { y: -40 })).toBe(false);
		});

		test("leaves the drags of a page the user can scroll alone", () => {
			const { staticEl } = render({ scrollable: true });
			release = handOverKeyboardPan();
			resize(window.innerHeight - 300);

			expect(drag(staticEl, { y: -40 })).toBe(false);
		});
	});

	describe("taps", () => {
		test("focuses the tapped field without scrolling to it and passes the click with its mouse events on", () => {
			const { scrollEl, fieldEl } = render({ blurred: true });
			const handleClick = vi.fn();
			release = handOverKeyboardPan();
			scrollEl.scrollTop = 0;
			["mousedown", "mouseup", "click"].forEach((type) =>
				fieldEl.addEventListener(type, (e) => handleClick(e.type))
			);

			const end = tap(fieldEl);

			expect(end.defaultPrevented).toBe(true);
			expect(document.activeElement).toBe(fieldEl);
			expect(scrollEl.scrollTop).toBe(0);
			expect(handleClick.mock.calls).toEqual([["mousedown"], ["mouseup"], ["click"]]);
		});

		test("places the caret where the field was tapped", () => {
			const { fieldEl } = render({
				blurred: true,
				field: '<input style="display: block" value="Reshaped keyboard handling" />',
			});
			release = handOverKeyboardPan();
			const rect = fieldEl.getBoundingClientRect();
			const position = document.caretPositionFromPoint(rect.left + 20, rect.top + 10)!;

			tap(fieldEl);

			expect(position.offset).toBeGreaterThan(0);
			expect((fieldEl as HTMLInputElement).selectionStart).toBe(position.offset);
			expect((fieldEl as HTMLInputElement).selectionEnd).toBe(position.offset);
		});

		test.each([
			["input", '<label>Label <input value="Text" /></label>', "label"],
			["textarea", '<label for="field">Label</label><textarea id="field">Text</textarea>', "label"],
			["editor", '<div contenteditable="true"><p>Text</p></div>', "p"],
		])("focuses the %s before the browser does", (_, field, target) => {
			render({ blurred: true, field });
			release = handOverKeyboardPan();
			const handleFocus = vi.fn();
			const handleClick = vi.fn();
			const fieldEl = document.querySelector<HTMLElement>("input, textarea, [contenteditable]")!;
			fieldEl.addEventListener("click", handleClick);
			fieldEl.focus = (options) => {
				handleFocus(options);
				HTMLElement.prototype.focus.call(fieldEl, options);
			};
			const handleLabelClick = vi.fn((e: Event) => e.defaultPrevented);
			document.querySelector("label")?.addEventListener("click", handleLabelClick);

			expect(tap(document.querySelector(target)!).defaultPrevented).toBe(true);
			expect(document.activeElement).toBe(fieldEl);
			expect(handleFocus.mock.calls).toEqual([[{ preventScroll: true }]]);
			expect(handleClick).toHaveBeenCalledTimes(1);
			// Default action of the label focuses the field again, which Safari pans the page for
			if (target === "label") expect(handleLabelClick.mock.results[0].value).toBe(true);
		});

		test("places the caret of an editor where it was tapped before it's focused", () => {
			render({
				blurred: true,
				field: '<div contenteditable="true"><p>First</p><p>Reshaped keyboard handling</p></div>',
			});
			release = handOverKeyboardPan();
			const editorEl = document.querySelector<HTMLElement>("[contenteditable]")!;
			const lineEl = editorEl.lastElementChild!;
			const rect = lineEl.getBoundingClientRect();
			const position = document.caretPositionFromPoint(rect.left + 20, rect.top + 10)!;
			const getCaret = () => {
				const { anchorNode, anchorOffset } = window.getSelection()!;
				return { node: anchorNode, offset: anchorOffset };
			};
			const caret = { node: lineEl.firstChild, offset: position.offset };
			let focusCaret;
			editorEl.addEventListener("focus", () => (focusCaret = getCaret()));

			tap(lineEl);

			expect(position.offset).toBeGreaterThan(0);
			expect(focusCaret).toEqual(caret);
			expect(getCaret()).toEqual(caret);
		});

		test("places the caret in the tapped line of a textarea", () => {
			const value = `First line\n${"Wrapped text ".repeat(20)}\nThird line\n\nLast line`;
			const { fieldEl } = render({
				blurred: true,
				field: `<textarea style="display: block; width: 200px; height: 120px; padding: 7px; border: 3px solid; line-height: 20px; font-size: 16px">${value}</textarea>`,
			});
			release = handOverKeyboardPan();
			const textareaEl = fieldEl as HTMLTextAreaElement;
			textareaEl.scrollTop = 60;
			const original = document.caretPositionFromPoint.bind(document);
			const rect = textareaEl.getBoundingClientRect();
			const expected = original(rect.left + 20, rect.top + 70)!.offset;
			// Safari counts the position from the last line break for the text that was typed or rendered with the textarea
			const spy = vi.spyOn(document, "caretPositionFromPoint").mockImplementation((x, y) => {
				const position = original(x, y);
				if (position?.offsetNode !== textareaEl) return position;

				const lineStart = value.lastIndexOf("\n", position.offset - 1) + 1;
				return { ...position, offsetNode: textareaEl, offset: position.offset - lineStart };
			});

			try {
				tap(textareaEl, { y: 70 });
			} finally {
				spy.mockRestore();
			}

			expect(expected).toBeGreaterThan(value.indexOf("Wrapped"));
			expect(textareaEl.selectionStart).toBe(expected);
			expect(textareaEl.selectionEnd).toBe(expected);
			expect(document.body.children).toHaveLength(1);
		});

		test.each([
			["textarea", '<textarea style="display: block; height: 600px"></textarea>'],
			["editor", '<div contenteditable="true" style="height: 600px"></div>'],
		])(
			"reveals the tapped line of the %s that doesn't fit above the keyboard",
			async (_, field) => {
				const { scrollEl } = render({ blurred: true, field });
				release = handOverKeyboardPan();
				const fieldEl = document.querySelector("textarea, [contenteditable]")!;
				// Line at the bottom of the container, 250px from the start of the field
				scrollEl.scrollTop += fieldEl.getBoundingClientRect().top - (window.innerHeight - 270);
				const lineY = 260;

				tap(fieldEl, { y: lineY });
				resize(window.innerHeight - 100);
				await frame();

				const lineTop = fieldEl.getBoundingClientRect().top + lineY;
				expect(lineTop).toBeLessThan(window.innerHeight - 100);
				expect(lineTop).toBeGreaterThan(window.innerHeight - 200);
				expect(window.scrollY).toBe(0);
			}
		);

		test("leaves the taps that select the text, move the caret or scroll to the browser", () => {
			const { fieldEl } = render({ blurred: true });
			release = handOverKeyboardPan();

			expect(tap(fieldEl, { duration: 600 }).defaultPrevented).toBe(false);
			expect(tap(fieldEl, { move: 20 }).defaultPrevented).toBe(false);
			expect(tap(fieldEl, { cancelable: false }).defaultPrevented).toBe(false);
			expect(document.activeElement).not.toBe(fieldEl);

			fieldEl.focus({ preventScroll: true });

			expect(tap(fieldEl).defaultPrevented).toBe(false);
		});

		test("leaves other elements, a zoomed page and a page the user can scroll alone", () => {
			const { fieldEl, staticEl } = render({
				blurred: true,
				field: `<input style="display: block" />
					<div contenteditable="true"><p contenteditable="false">Embed</p></div>
					<label><input /><a href="#">Link</a></label>`,
			});
			release = handOverKeyboardPan();

			expect(tap(document.querySelector("[contenteditable=false]")!).defaultPrevented).toBe(false);
			expect(tap(document.querySelector("label a")!).defaultPrevented).toBe(false);
			expect(tap(staticEl).defaultPrevented).toBe(false);

			viewport.scale = 2;
			expect(tap(fieldEl).defaultPrevented).toBe(false);

			viewport.scale = 1;
			document.body.style.overflow = "";
			expect(tap(fieldEl).defaultPrevented).toBe(false);
			expect(document.activeElement).not.toBe(fieldEl);
		});

		test("reveals the tapped field in its container once the keyboard is open", async () => {
			const { scrollEl, endScrollTop, fieldEl } = render({ blurred: true });
			release = handOverKeyboardPan();

			tap(fieldEl);
			resize(window.innerHeight - 100);
			await frame();

			// Field was at the bottom of the viewport, it's now above the keyboard with a gap
			expect(window.scrollY).toBe(0);
			expect(scrollEl.scrollTop).toBe(endScrollTop + 116);
			expect(fieldEl.getBoundingClientRect().bottom).toBe(window.innerHeight - 116);

			await wait(400);

			expect(window.scrollY).toBe(0);
			expect(scrollEl.scrollTop).toBe(endScrollTop + 116);
		});

		test("reveals the field tapped while the keyboard is open", async () => {
			const { scrollEl, endScrollTop, fieldEl } = render({ blurred: true });
			release = handOverKeyboardPan();
			resize(window.innerHeight - 100);

			tap(fieldEl);
			await frame();

			expect(window.scrollY).toBe(0);
			expect(scrollEl.scrollTop).toBe(endScrollTop + 116);
		});

		test("reveals the field clipped by a container that ends above the keyboard", async () => {
			const { scrollEl, endScrollTop, fieldEl } = render({ blurred: true, bottom: 400 });
			release = handOverKeyboardPan();
			scrollEl.scrollTop = endScrollTop - 10;

			tap(fieldEl);
			resize(window.innerHeight - 300);
			await frame();

			expect(window.scrollY).toBe(0);
			expect(scrollEl.scrollTop).toBe(endScrollTop + 16);
		});

		test("keeps the field in its container while the container shrinks with the keyboard", async () => {
			const { scrollEl, endScrollTop, fieldEl } = render({ blurred: true });
			release = handOverKeyboardPan();
			scrollEl.getBoundingClientRect();
			scrollEl.style.transition = "height 200ms linear";

			tap(fieldEl);
			resize(window.innerHeight - 100);
			scrollEl.style.height = "100px";
			await frame();

			// Room at the end of the container comes from its new height, so it isn't added on top of it
			expect(scrollEl.style.paddingBottom).toBe("");

			await Promise.all(scrollEl.getAnimations().map((animation) => animation.finished));
			await frame();
			await frame();

			const hidden =
				fieldEl.getBoundingClientRect().bottom - scrollEl.getBoundingClientRect().bottom;
			// Same gap as in the container that is resized at once
			expect(Math.round(hidden)).toBe(-16);
			expect(scrollEl.scrollTop).toBeCloseTo(endScrollTop + 116, 0);
			expect(parseFloat(scrollEl.style.paddingBottom)).toBeLessThanOrEqual(17);
			expect(window.scrollY).toBe(0);
		});

		test("leaves the field that is visible above the keyboard where it is", async () => {
			const { scrollEl, endScrollTop, fieldEl } = render({ blurred: true, bottom: 400 });
			release = handOverKeyboardPan();

			tap(fieldEl);
			resize(window.innerHeight - 300);
			await frame();

			expect(window.scrollY).toBe(0);
			expect(scrollEl.scrollTop).toBe(endScrollTop);
			expect(scrollEl.style.paddingBottom).toBe("");
		});

		test("pans the page for the tapped field that has no container to scroll", async () => {
			document.body.style.overflow = "hidden";
			document.body.innerHTML = `
				<div style="height: ${window.innerHeight - 40}px"></div>
				<input style="display: block; height: 40px; box-sizing: border-box" />
				<div style="height: 2000px"></div>
			`;
			const fieldEl = document.querySelector("input")!;
			release = handOverKeyboardPan();

			tap(fieldEl);
			resize(window.innerHeight - 300);
			await frame();

			expect(window.scrollY).toBe(300);

			await wait(400);

			expect(window.scrollY).toBe(300);
		});
	});

	describe("keyboard resizing the layout", () => {
		const initial = { width: window.innerWidth, height: window.innerHeight };

		/** Pages with interactive-widget=resizes-content get their layout resized together with the visual viewport */
		const resizeLayout = async (height: number) => {
			await page.viewport(initial.width, height);
			resize(window.innerHeight);
		};

		/** Scrollable layer with a field close to its end, filling the viewport by default */
		const renderLayer = (args?: { style?: string; fields?: string }) => {
			document.body.style.overflow = "hidden";
			const scrollEl = document.createElement("div");
			scrollEl.style.cssText = `position: fixed; inset: 0; overflow: auto; ${args?.style ?? ""}`;
			scrollEl.innerHTML = `
				<div style="height: ${initial.height - 60}px"></div>
				${args?.fields ?? '<input style="display: block; height: 20px" />'}
				<div style="height: 1000px"></div>
			`;
			document.body.appendChild(scrollEl);

			return { scrollEl, fieldEl: scrollEl.querySelector("input")! };
		};

		const isVisible = (el: Element, container: Element) => {
			const rect = el.getBoundingClientRect();
			const { top, bottom } = container.getBoundingClientRect();
			return rect.top >= Math.max(0, top) && rect.bottom <= Math.min(window.innerHeight, bottom);
		};

		afterEach(() => resizeLayout(initial.height));

		test("reveals the tapped field in its container", async () => {
			const { scrollEl, fieldEl } = renderLayer();
			release = handOverKeyboardPan();

			tap(fieldEl);
			await resizeLayout(initial.height - 300);

			await expect.poll(() => isVisible(fieldEl, scrollEl)).toBe(true);
			expect(window.scrollY).toBe(0);
		});

		test("reveals the field focused without a tap and the next one focused after it", async () => {
			const { scrollEl, fieldEl } = renderLayer({
				fields: `
					<input style="display: block; height: 20px" />
					<div style="height: 400px"></div>
					<input data-next style="display: block; height: 20px" />
				`,
			});
			const nextEl = scrollEl.querySelector<HTMLElement>("[data-next]")!;
			release = handOverKeyboardPan();

			fieldEl.focus({ preventScroll: true });
			await resizeLayout(initial.height - 300);
			await expect.poll(() => isVisible(fieldEl, scrollEl)).toBe(true);

			nextEl.focus({ preventScroll: true });
			await expect.poll(() => isVisible(nextEl, scrollEl)).toBe(true);
		});

		test("doesn't scroll past the field while its container is still at its old position", async () => {
			const { scrollEl, fieldEl } = renderLayer();
			release = handOverKeyboardPan();

			tap(fieldEl);
			// Safari resizes the bottom sheet right away and moves it above the keyboard later
			scrollEl.style.inset = `${initial.height - 200}px 0 auto`;
			scrollEl.style.height = "200px";
			await resizeLayout(initial.height - 300);

			const isInContainer = () =>
				fieldEl.getBoundingClientRect().top >= scrollEl.getBoundingClientRect().top &&
				fieldEl.getBoundingClientRect().bottom <= scrollEl.getBoundingClientRect().bottom;
			await expect.poll(isInContainer).toBe(true);
			const { scrollTop } = scrollEl;

			scrollEl.style.inset = "auto 0 0";
			await wait(700);

			expect(isVisible(fieldEl, scrollEl)).toBe(true);
			expect(scrollEl.scrollTop).toBe(scrollTop);
		});

		test("reveals the field in a container that isn't resized with the layout", async () => {
			const { scrollEl, fieldEl } = renderLayer({
				style: `bottom: auto; height: ${initial.height}px`,
			});
			release = handOverKeyboardPan();

			tap(fieldEl);
			await resizeLayout(initial.height - 300);

			await expect.poll(() => isVisible(fieldEl, scrollEl)).toBe(true);
		});

		test("doesn't scroll back the content the user has scrolled", async () => {
			const { scrollEl, fieldEl } = renderLayer();
			release = handOverKeyboardPan();

			tap(fieldEl);
			await resizeLayout(initial.height - 300);
			await expect.poll(() => isVisible(fieldEl, scrollEl)).toBe(true);

			// Reveal scheduled by the resize itself
			await frame();
			await frame();

			touch("touchstart");
			scrollEl.scrollTop = 0;
			touch("touchend");
			await wait(700);

			expect(scrollEl.scrollTop).toBe(0);
		});

		test("leaves a page the user can scroll alone", async () => {
			const { scrollEl, fieldEl } = renderLayer();
			document.body.style.overflow = "";
			release = handOverKeyboardPan();

			fieldEl.focus({ preventScroll: true });
			await resizeLayout(initial.height - 300);
			await wait(700);

			expect(scrollEl.scrollTop).toBe(0);
		});
	});
});
