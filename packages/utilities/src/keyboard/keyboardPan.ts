import { StyleCache } from "@/css";
import { canScrollWithDrag, findClosestScrollableContainer } from "@/dom";
import { isIOS } from "@/platform";
import { getViewportScroller } from "@/scroll/lockSafari";
import {
	getVirtualKeyboard,
	isKeyboardField,
	isKeyboardOpen,
	subscribeVirtualKeyboard,
} from "./virtualKeyboard";

/** Time the page has to hold still before it's handed over, longer than the pan Safari animates with the keyboard */
const SETTLE_DELAY = 200;

/**
 * Time in ms Safari can keep the fixed content at its old position for after the keyboard has resized the layout.
 * It's 415-440ms in the simulators
 */
const RESIZE_SETTLE_DELAY = 600;

/** Distance in px a touch moves before its direction is known, small enough to cancel the drag before the page follows it */
const DRAG_THRESHOLD = 6;

/** Distance in px a finger can move by and the time in ms it can stay down for the touch to still be a tap */
const TAP_DISTANCE = 10;
const TAP_DURATION = 500;

/** Space in px kept between the field and the edge it's revealed at */
const REVEAL_GAP = 16;

const styleCache = new StyleCache();

/** Page the user can't scroll, locked by Reshaped or by the app itself, e.g. a layout scrolling inside its own container */
const isPageScrollLocked = () =>
	/hidden|clip/.test(window.getComputedStyle(getViewportScroller()).overflowY);

type TextControl = HTMLInputElement | HTMLTextAreaElement;

/** Input or textarea bringing up the keyboard */
const isTextControl = (el: EventTarget | null | undefined): el is TextControl =>
	(el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) && isKeyboardField(el);

/** Field a tap on the element focuses: an input, a textarea or the root of an editor */
const getTappedField = (target: EventTarget | null) => {
	if (!(target instanceof HTMLElement)) return null;
	if (!target.isContentEditable) return isTextControl(target) ? target : null;

	let editor = target;
	while (editor.parentElement?.isContentEditable) editor = editor.parentElement;

	return editor;
};

/** Page is resized to fit above the open keyboard instead of being covered by it, see isKeyboardOpen */
const isLayoutResized = () => isKeyboardOpen() && !getVirtualKeyboard().height;

/** Position in the text at the point, Safari only supports the standard method since 26.2 */
const getCaretPosition = (x: number, y: number) => {
	const position = document.caretPositionFromPoint?.(x, y);
	if (position) return { node: position.offsetNode, offset: position.offset };

	const range = document.caretRangeFromPoint?.(x, y);
	return range && { node: range.startContainer, offset: range.startOffset };
};

type CaretPosition = ReturnType<typeof getCaretPosition>;

/** Caret goes where the field was tapped when the browser can resolve it, and stays where the focus has put it otherwise */
const placeCaret = (field: HTMLElement, position: CaretPosition) => {
	if (!position) return;

	if (!isTextControl(field)) {
		if (field.contains(position.node)) {
			window.getSelection()?.collapse(position.node, position.offset);
		}
		return;
	}

	if (position.node !== field || field.selectionStart === null) return;
	field.setSelectionRange(position.offset, position.offset);
};

/**
 * Safari decides how far to pan the page at the moment the field gets focused, and again when the caret
 * of a focused editor moves behind the opening keyboard, so the caret is placed before the focus.
 * Scrolling is prevented for the focus, and the field is also moved out of reach for the time of the call
 * since Safari can still pan for the fields inside transformed content.
 * Styles are back before the next paint
 */
const focusWithoutPan = (field: HTMLElement, position: CaretPosition) => {
	styleCache.set(field, { transition: "none", opacity: "0", transform: "translateY(-2000px)" });

	try {
		placeCaret(field, position);
		field.focus({ preventScroll: true });
	} finally {
		styleCache.reset(field);
	}
};

/** Area to keep above the keyboard: the whole input or textarea, or the line with the caret in an editor */
const getFieldRect = (field: HTMLElement) => {
	const selection = window.getSelection();
	if (isTextControl(field) || !selection?.rangeCount) return field.getBoundingClientRect();

	const range = selection.getRangeAt(0);
	const caretRect = range.getClientRects()[0];
	if (caretRect) return caretRect;

	// Caret in an empty line has no area of its own
	const node = range.startContainer;
	const lineEl = node instanceof Element ? (node.children[range.startOffset] ?? node) : field;
	return field.contains(lineEl) ? lineEl.getBoundingClientRect() : field.getBoundingClientRect();
};

/** Whether the element or the content it's rendered in is still moving, e.g. a modal following the opening keyboard */
const isTransitioning = (el: Element | null) => {
	let node = el;

	while (node) {
		if (node.getAnimations().some((animation) => animation instanceof CSSTransition)) return true;
		node = node.parentElement;
	}

	return false;
};

/** Whether a container between the element and the page can still scroll with a vertical drag */
const canScrollVertically = (el: Element | null, distance: number) => {
	let node = el;

	while (node && node !== document.body && node !== document.documentElement) {
		if (canScrollWithDrag(node, { axis: "y", direction: distance })) return true;
		node = node.parentElement;
	}

	return false;
};

/**
 * iOS Safari pans the whole page to reveal a focused field when its scrollable container can't scroll far enough,
 * for example when it's scrolled to its end, and does that even when the page can't be scrolled by the user:
 * while its scroll is locked for a modal, or when the app scrolls its layout inside its own container.
 * Fixed content, like modals, moves up with the page, and nothing can pan it back while the keyboard is open,
 * so the top of the page or the modal stays off screen. Safari also pans for a field that is already visible.
 *
 * - Taps on inputs, textareas and editors are taken over to focus them without the pan, see handleTap
 * - Pan of a focus moved any other way is scrolled back once Safari is done, see handOver
 * - Drags that would pan the page while the keyboard is open are canceled, see handleTouchMove
 * - Pages resized by the keyboard don't stay panned, but Safari leaves the field behind the end of its container there,
 *   so it's revealed no matter how it was focused, see reveal
 *
 * Pages the user can scroll are left alone, since the user can scroll the pan back.
 */
export const handOverKeyboardPan = () => {
	const viewport = window.visualViewport;
	if (!viewport) return () => {};

	// Where the page rests, before Safari pans it for the keyboard
	let restX = window.scrollX;
	let restY = window.scrollY;
	let timeout: ReturnType<typeof setTimeout> | undefined;
	let frame: number | undefined;
	let settledTimeout: ReturnType<typeof setTimeout> | undefined;
	let touching = false;
	let slack: { el: HTMLElement; paddingBottom: string } | null = null;
	// Touch that could turn into a tap or a drag, contained once its direction is known
	let drag: { x: number; y: number; time: number; contained?: boolean } | null = null;
	// Field focused without the pan, revealed without waiting for Safari
	let tapped: Element | null = null;

	const resetSlack = () => {
		if (!slack) return;
		slack.el.style.paddingBottom = slack.paddingBottom;
		slack = null;
	};

	/** Room at the end of the container for the part of the pan it can't scroll by, kept while the keyboard is open */
	const addSlack = (el: HTMLElement, value: number) => {
		if (slack?.el !== el) {
			resetSlack();
			slack = { el, paddingBottom: el.style.paddingBottom };
		}

		const padding = parseFloat(window.getComputedStyle(el).paddingBottom) || 0;
		el.style.paddingBottom = `${padding + Math.ceil(value)}px`;
	};

	const getContainer = (el: HTMLElement | null) => el && findClosestScrollableContainer({ el });

	/** Scrolls the container of the field by the distance the field needs, returns the distance it has scrolled by */
	const scrollContainer = (container: HTMLElement | null, value: number) => {
		if (!container) return 0;

		const room = container.scrollHeight - container.clientHeight - container.scrollTop;
		if (room < value) {
			const clientHeight = container.clientHeight;
			addSlack(container, value - room);
			// Container sized by its content grows with the padding instead of scrolling further
			if (container.clientHeight !== clientHeight) resetSlack();
		}

		const scrollTop = container.scrollTop;
		container.scrollTop = scrollTop + value;

		return container.scrollTop - scrollTop;
	};

	/** Instant behavior ignores the smooth scrolling that could be enabled for the page */
	const scrollPage = (top: number) => window.scrollTo({ left: restX, top, behavior: "instant" });

	/**
	 * Safari pans the page only for a focused field, and only the page the user can't scroll stays panned.
	 * Doesn't wait for the keyboard, since Safari can start panning before the viewport resize for it
	 */
	const isPanning = () => isKeyboardField(document.activeElement) && isPageScrollLocked();

	/**
	 * Page goes back to where it rested, and the part of the pan the field needs to stay above the keyboard
	 * is handed over to its scrollable container in the same frame, the rest of the content comes back on screen.
	 * Safari also pans for a field that is already visible, to bring it closer to the middle of the visible area,
	 * which isn't handed over
	 */
	const handOver = () => {
		const keyboard = getVirtualKeyboard();
		// Zoomed page and a finger on the screen pan the page themselves
		if (touching || viewport.scale !== 1 || !keyboard.height || !isPanning()) return;

		const pan = window.scrollY - restY;
		const field = document.activeElement as HTMLElement;
		if (pan < 1) return;

		// Page goes back to where it rested first: positions are then measured against the visible area,
		// whichever of the viewports the browser reports them against while the page is panned
		scrollPage(restY);

		const hidden = Math.min(pan, field.getBoundingClientRect().bottom - keyboard.top);
		if (hidden < 1) return;

		// Part of it the container can't take stays with the page
		// Field scrolling its own content can't take the page pan, so the lookup starts from its parent
		const left = hidden - scrollContainer(getContainer(field.parentElement), hidden);
		if (left >= 1) scrollPage(restY + left);
	};

	/**
	 * Field focused without the pan is revealed here instead: by its container when it can scroll,
	 * and by the page for the part that is still behind the keyboard.
	 * Page that has panned anyway is left to the hand over.
	 * Fixed content of a resized page isn't in its final place until it has settled,
	 * so the field is only revealed within its container before that.
	 * Container that is still moving with the keyboard is followed on every frame, without adding room to it
	 * since it gets the room by the time it stops
	 */
	const reveal = (args?: { settled?: boolean; following?: boolean }) => {
		const field = document.activeElement;
		const keyboard = getVirtualKeyboard();
		const resized = isLayoutResized();

		if (!isKeyboardField(field) || !isKeyboardOpen()) return;
		// Editors focused without a tap are left out: their caret is placed and revealed by the browser
		if (field !== tapped && !(isTextControl(field) && resized && isPageScrollLocked())) return;
		if (viewport.scale !== 1 || window.scrollY - restY >= 1) return;

		// Caret of an editor can also be revealed by the editor scrolling its own content
		const container = getContainer(isTextControl(field) ? field.parentElement : field);
		const moving = isTransitioning(container);
		const containerOnly = container && (moving || (resized && !args?.settled));
		const containerRect = container?.getBoundingClientRect();
		const containerBottom = containerRect?.bottom ?? keyboard.top;
		const rect = getFieldRect(field);
		// Container ending above the keyboard is the one clipping the field
		const edge = containerOnly ? containerBottom : Math.min(keyboard.top, containerBottom);
		const hidden = rect.bottom - edge;
		// Field taller than the visible area keeps its start on screen
		const room = Math.max(0, rect.top - Math.max(0, containerRect?.top ?? 0));

		// Field that was already revealed for the moving container keeps its gap until the container stops
		const following = hidden >= 1 || args?.following;
		const distance = following ? Math.max(0, Math.min(hidden + REVEAL_GAP, room)) : 0;

		if (moving) {
			container!.scrollTop += distance;
			frame = requestAnimationFrame(() => reveal({ ...args, following }));
			return;
		}

		if (distance >= 1) scrollContainer(container, distance);
		if (containerOnly) return;

		const left = getFieldRect(field).bottom - keyboard.top;
		if (left >= 1) scrollPage(restY + left);
	};

	const scheduleHandOver = () => {
		clearTimeout(timeout);
		timeout = setTimeout(handOver, SETTLE_DELAY);
	};

	const handleScroll = () => {
		if (isPanning()) {
			scheduleHandOver();
			return;
		}

		restX = window.scrollX;
		restY = window.scrollY;
	};

	/** Content laid out against the keyboard is in place by the next frame, and there is no pan to wait for */
	const scheduleReveal = () => {
		if (frame) cancelAnimationFrame(frame);
		frame = requestAnimationFrame(() => reveal());

		clearTimeout(settledTimeout);
		if (!isLayoutResized()) return;
		settledTimeout = setTimeout(() => reveal({ settled: true }), RESIZE_SETTLE_DELAY);
	};

	const handleFocusIn = () => {
		scheduleHandOver();
		// Keyboard that is already open doesn't report anything for the next field
		if (isLayoutResized()) scheduleReveal();
	};

	/**
	 * Tap on a field that isn't focused yet focuses it here instead of the browser, which lets it prevent the pan.
	 * Canceling the touch also cancels its mouse events and click, so they're dispatched in their place.
	 * Editors handle the taps on their content, like mentions, with them.
	 * Longer touches and the taps on the focused field stay native, they select the text and move the caret
	 */
	const handleTap = (e: TouchEvent) => {
		const touch = e.changedTouches[0];
		const field = getTappedField(e.target);

		if (!drag || !touch || e.touches.length || !e.cancelable) return;
		if (!field || field === document.activeElement) return;
		if (viewport.scale !== 1 || !isPageScrollLocked()) return;
		if (e.timeStamp - drag.time > TAP_DURATION) return;
		if (Math.hypot(touch.clientX - drag.x, touch.clientY - drag.y) > TAP_DISTANCE) return;

		e.preventDefault();
		// Resolved before the field is moved out of reach for the focus
		focusWithoutPan(field, getCaretPosition(touch.clientX, touch.clientY));
		// Field that has refused the focus, or passed it on, isn't ours to handle
		tapped = document.activeElement === field ? field : null;

		const eventInit = {
			bubbles: true,
			cancelable: true,
			clientX: touch.clientX,
			clientY: touch.clientY,
			detail: 1,
			view: window,
		};
		e.target?.dispatchEvent(new MouseEvent("mousedown", { ...eventInit, buttons: 1 }));
		e.target?.dispatchEvent(new MouseEvent("mouseup", eventInit));
		e.target?.dispatchEvent(new PointerEvent("click", eventInit));

		if (tapped) scheduleReveal();
	};

	const handleTouch = (e: TouchEvent) => {
		touching = e.touches.length > 0;
		// Content scrolled by the user isn't scrolled back to the field
		if (touching) clearTimeout(settledTimeout);
		if (!touching) scheduleHandOver();
		if (e.type === "touchend") handleTap(e);

		const touch = e.touches.length === 1 && e.type === "touchstart" ? e.touches[0] : null;
		drag = touch && { x: touch.clientX, y: touch.clientY, time: e.timeStamp };
	};

	/**
	 * While the keyboard is open, the visible area is smaller than the layout and a vertical drag pans it over the page,
	 * even when the page scroll is locked, which moves fixed content like modals off screen.
	 * Drags that have nothing to scroll in their direction are canceled, the rest stay native.
	 * Focused field keeps its own gestures for moving the caret and selecting text
	 */
	const handleTouchMove = (e: TouchEvent) => {
		const touch = e.touches[0];
		if (!drag || e.touches.length !== 1) return;

		if (drag.contained === undefined) {
			const x = touch.clientX - drag.x;
			const y = touch.clientY - drag.y;
			if (Math.max(Math.abs(x), Math.abs(y)) < DRAG_THRESHOLD) return;

			const target = e.target instanceof Element ? e.target : null;
			drag.contained =
				Math.abs(y) > Math.abs(x) &&
				isPageScrollLocked() &&
				!document.activeElement?.contains(target) &&
				!canScrollVertically(target, y);
		}

		if (drag.contained && e.cancelable) e.preventDefault();
	};

	const handleKeyboardChange = () => {
		if (isKeyboardOpen()) {
			scheduleHandOver();
			scheduleReveal();
		} else {
			clearTimeout(settledTimeout);
			resetSlack();
		}

		// Non-passive listener makes the scrolling wait for it, so it's only added while the keyboard covers the page
		if (getVirtualKeyboard().height) {
			document.addEventListener("touchmove", handleTouchMove, { passive: false });
		} else {
			document.removeEventListener("touchmove", handleTouchMove);
		}
	};

	const unsubscribeKeyboard = subscribeVirtualKeyboard(handleKeyboardChange);
	window.addEventListener("scroll", handleScroll, { passive: true });
	viewport.addEventListener("scroll", scheduleHandOver);
	document.addEventListener("focusin", handleFocusIn);
	document.addEventListener("touchstart", handleTouch, { passive: true, capture: true });
	// Taps are canceled from it
	document.addEventListener("touchend", handleTouch, { passive: false, capture: true });
	document.addEventListener("touchcancel", handleTouch, { passive: true, capture: true });

	return () => {
		clearTimeout(timeout);
		clearTimeout(settledTimeout);
		if (frame) cancelAnimationFrame(frame);
		resetSlack();
		unsubscribeKeyboard();
		window.removeEventListener("scroll", handleScroll);
		viewport.removeEventListener("scroll", scheduleHandOver);
		document.removeEventListener("focusin", handleFocusIn);
		document.removeEventListener("touchstart", handleTouch, { capture: true });
		document.removeEventListener("touchend", handleTouch, { capture: true });
		document.removeEventListener("touchcancel", handleTouch, { capture: true });
		document.removeEventListener("touchmove", handleTouchMove);
	};
};

/** Started by the Reshaped provider, only on iOS where the keyboard pans the page */
export const handOverIOSKeyboardPan = () => (isIOS() ? handOverKeyboardPan() : () => {});
