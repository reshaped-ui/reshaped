"use client";

import React from "react";

import useIsomorphicLayoutEffect from "@/hooks/useIsomorphicLayoutEffect";
import type * as T from "./Modal.types";
import { getClosingSize, getRenderedOffset } from "./useModalDrag";

/**
 * Stack of the active modals in the order they were opened.
 * Modals attached to the screen edges, opened right after each other with the same position in the same container,
 * form a stack: the last one stays in front and the ones behind it scale down and peek out from behind it.
 *
 * Modals behind the front modal follow its rendered position while it's moving: opening, closing or being swiped.
 * Sizes and the position of the front modal are applied to the stacked elements directly, so they don't re-render the modals
 */

type Size = { width: number; height: number };

type Entry = {
	id: string;
	position: T.Position;
	/** Container the modal is contained in, modals from different containers don't stack */
	container: Element | null;
	el: HTMLElement;
	/** Size of the modal measured while it's not stacked behind another modal */
	size: Size;
	/** Modal is closed and stays in the stack until it slides out, so the modals behind it follow it */
	leaving: boolean;
	/** Modal is touched and can move on any frame */
	dragging: boolean;
	/** Frames left to wait for the modal transition to start after it was opened, closed or released */
	pendingFrames: number;
	/** Frames the modal has been in the same position for */
	idleFrames: number;
};

type StackState = {
	/** Modal is stacked behind other modals */
	stacked: boolean;
	/** Modal is stacked in front of another modal */
	nested: boolean;
};

/** Positions sliding in from the screen edges, modals with other positions don't stack */
const STACKABLE_POSITIONS: T.Position[] = ["bottom", "start", "end"];
const PROGRESS_PROPERTY = "--rs-modal-stack-progress";
const TRACKING_ATTRIBUTE = "data-rs-modal-stack-tracking";
const SIZE_PROPERTIES = [
	"--rs-modal-stack-depth",
	"--rs-modal-stack-width",
	"--rs-modal-stack-height",
	"--rs-modal-stack-next-width",
	"--rs-modal-stack-next-height",
	"--rs-modal-stack-own-height",
];
/** Frames it takes for the modal transition to start after its state changes */
const PENDING_FRAMES = 2;

/** Snapshots are shared constants, so useSyncExternalStore re-renders the modal only when they change */
const states: StackState[] = [
	{ stacked: false, nested: false },
	{ stacked: false, nested: true },
	{ stacked: true, nested: false },
	{ stacked: true, nested: true },
];
const defaultState = states[0];

let stack: Entry[] = [];
const listeners = new Set<() => void>();
let observer: ResizeObserver | undefined;
let frame: number | undefined;

const subscribe = (listener: () => void) => {
	listeners.add(listener);
	return () => {
		listeners.delete(listener);
	};
};

const isSamePlacement = (a: Pick<Entry, "position" | "container">, b: Entry) => {
	return a.position === b.position && a.container === b.container;
};

const isSameStack = (a: Entry, b: Entry) => {
	return STACKABLE_POSITIONS.includes(a.position) && isSamePlacement(a, b);
};

/** Finds the entry with the range of the entries forming a stack together with it */
const locate = (predicate: (entry: Entry) => boolean) => {
	const index = stack.findIndex(predicate);
	if (index === -1) return;

	const entry = stack[index];
	let start = index;
	let end = index;

	while (start > 0 && isSameStack(stack[start - 1], entry)) start -= 1;
	while (end < stack.length - 1 && isSameStack(stack[end + 1], entry)) end += 1;

	return { index, entry, start, end };
};

const locateOpen = (id: string) => locate((entry) => entry.id === id && !entry.leaving);

/** Calls the callback for every stack with the range of its entries */
const forEachGroup = (cb: (start: number, end: number) => void) => {
	for (let start = 0; start < stack.length; ) {
		let end = start;
		while (end < stack.length - 1 && isSameStack(stack[end + 1], stack[start])) end += 1;

		cb(start, end);
		start = end + 1;
	}
};

const getSnapshot = (id: string) => {
	const located = locateOpen(id);
	if (!located) return defaultState;

	const { index, start, end } = located;
	return states[Number(end > index) * 2 + Number(index > start)];
};

const getServerSnapshot = () => defaultState;

/**
 * Applies the sizes of the stack to the modals stacked behind other modals.
 * Next size is the size of the modal that gets in front of the stack once the front modal is closed
 */
const applyStackStyles = () => {
	forEachGroup((start, end) => {
		const front = stack[end].size;
		const next = stack[Math.max(start, end - 1)].size;

		for (let index = start; index <= end; index++) {
			const entry = stack[index];
			const { style } = entry.el;

			if (index === end) {
				SIZE_PROPERTIES.forEach((property) => style.removeProperty(property));
				continue;
			}

			const values = [
				end - index,
				`${front.width}px`,
				`${front.height}px`,
				`${next.width}px`,
				`${next.height}px`,
				`${entry.size.height}px`,
			];
			SIZE_PROPERTIES.forEach((property, i) => style.setProperty(property, String(values[i])));
		}
	});
};

const update = () => {
	applyStackStyles();
	listeners.forEach((listener) => listener());
};

/**
 * Part of the modal that slid in from the screen edge, from 0 when it's closed to 1 when it's open.
 * Resolved from its rendered transform, so it includes its transitions and the swipe gesture
 */
const getOpenFraction = (entry: Entry) => {
	const { el, position } = entry;
	if (!el.isConnected) return 0;

	const style = window.getComputedStyle(el);
	const axis = position === "bottom" ? "y" : "x";
	const leftSide = style.direction === "rtl" ? position === "end" : position === "start";
	const closingSign = leftSide ? -1 : 1;
	const offset = getRenderedOffset(style, { axis, closingSign });
	const size = getClosingSize(el, style, { axis, closingSign });

	return Math.min(1, Math.max(0, 1 - offset / size));
};

const isMoving = (entry: Entry) => {
	if (!entry.el.isConnected) return false;
	if (entry.dragging || entry.pendingFrames > 0) return true;

	return entry.el.getAnimations?.().some((animation) => {
		return animation instanceof CSSTransition && animation.transitionProperty === "transform";
	});
};

const remove = (entry: Entry) => {
	getObserver()?.unobserve(entry.el);
	stack = stack.filter((item) => item !== entry);

	entry.el.style.removeProperty(PROGRESS_PROPERTY);
	entry.el.removeAttribute(TRACKING_ATTRIBUTE);
	SIZE_PROPERTIES.forEach((property) => entry.el.style.removeProperty(property));
};

/**
 * Moves the modals behind the front modal of every stack to the position matching the front modal position.
 * While the front modal is moving, the modals behind it have no transitions and are updated on every frame
 */
const track = () => {
	if (frame !== undefined) cancelAnimationFrame(frame);
	frame = undefined;

	// Rendered positions are read before the styles are updated, so they don't trigger extra style recalculations
	const updates: Array<{ front: Entry; behind: Entry[]; progress: number; settled: boolean }> = [];

	forEachGroup((start, end) => {
		const front = stack[end];
		const behind = stack.slice(start, end);
		if (!behind.length) return;

		front.idleFrames = isMoving(front) ? 0 : front.idleFrames + 1;
		if (front.pendingFrames > 0) front.pendingFrames -= 1;

		updates.push({
			front,
			behind,
			progress: 1 - getOpenFraction(front),
			// Transitions are enabled after the final position was rendered for a frame,
			// so the last frame of the front modal transition doesn't start a transition of the modals behind it
			settled: front.idleFrames > 1,
		});
	});

	const slidOut: Entry[] = [];

	updates.forEach(({ front, behind, progress, settled }) => {
		behind.forEach(({ el }) => {
			if (progress) el.style.setProperty(PROGRESS_PROPERTY, String(progress));
			else el.style.removeProperty(PROGRESS_PROPERTY);

			if (settled) el.removeAttribute(TRACKING_ATTRIBUTE);
			else el.setAttribute(TRACKING_ATTRIBUTE, "");
		});

		if (settled && front.leaving) slidOut.push(front);
	});

	// Modals behind the closed modal are at the position they have without it,
	// so it's removed together with resetting their progress for the stack without it
	if (slidOut.length) {
		slidOut.forEach(remove);
		stack.forEach(({ el }) => {
			el.style.removeProperty(PROGRESS_PROPERTY);
			el.removeAttribute(TRACKING_ATTRIBUTE);
		});
		update();
		track();
		return;
	}

	if (updates.some(({ settled }) => !settled)) frame = requestAnimationFrame(track);
};

/** Starts tracking the front modal after its state has changed, until it stops moving */
const startTracking = (entry: Entry) => {
	entry.pendingFrames = PENDING_FRAMES;
	entry.idleFrames = 0;
	track();
};

/**
 * Modals stacked behind another modal get the size of the modal in front of them,
 * so their own size is only measured while they're in front of the stack
 */
const measure = (located: NonNullable<ReturnType<typeof locate>>) => {
	const { index, entry, start, end } = located;
	if (end !== index || entry.leaving) return false;

	const size = { width: entry.el.offsetWidth, height: entry.el.offsetHeight };
	if (size.width === entry.size.width && size.height === entry.size.height) return false;

	entry.size = size;
	// Size of a modal that is not stacked with other modals doesn't affect any other modal
	return start !== end;
};

const getObserver = () => {
	if (observer || typeof ResizeObserver === "undefined") return observer;

	observer = new ResizeObserver((records) => {
		let changed = false;

		records.forEach((record) => {
			const located = locate((entry) => entry.el === record.target);
			if (located && measure(located)) changed = true;
		});

		if (changed) applyStackStyles();
	});

	return observer;
};

/** Modals behind the dragged modal follow the finger */
export const setModalStackDragging = (id: string, dragging: boolean) => {
	const located = locateOpen(id);
	if (!located || located.start === located.index) return;

	located.entry.dragging = dragging;
	startTracking(located.entry);
};

/**
 * Adds the modal to the stack once its element is rendered, so it's measured before the modals behind it start moving.
 * Position changes of the modal already in the stack are applied without changing the order of the stack
 */
const sync = (id: string, data: Pick<Entry, "position" | "container" | "el">) => {
	const { el } = data;
	const entry = locateOpen(id)?.entry;
	const observer = getObserver();

	if (entry?.el === el && isSamePlacement(data, entry)) return;

	if (entry) {
		if (entry.el !== el) {
			observer?.unobserve(entry.el);
			observer?.observe(el);
		}

		Object.assign(entry, data);
	} else {
		// Modal opened while others are still sliding out stacks with the modals that stay open
		stack.filter((item) => item.leaving).forEach(remove);
		stack.push({
			id,
			...data,
			size: { width: 0, height: 0 },
			leaving: false,
			dragging: false,
			pendingFrames: 0,
			idleFrames: 0,
		});
		observer?.observe(el);
	}

	const located = locateOpen(id)!;
	measure(located);
	update();

	// Modals behind it start following it from its closed position, before its transition starts
	if (located.start !== located.index) startTracking(located.entry);
};

const unregister = (id: string) => {
	const located = locateOpen(id);
	if (!located) return;

	const { entry, index, start, end } = located;

	// Front modal stays in the stack while it slides out, so the modals behind it follow it
	if (index === end && start !== end) {
		entry.leaving = true;
		entry.dragging = false;
		startTracking(entry);
		return;
	}

	remove(entry);
	update();
	track();
};

const noopSubscribe = () => () => {};

const useModalStack = (args: {
	id: string;
	active?: boolean;
	position: T.Position;
	container: Element | null;
	rootRef: React.RefObject<HTMLElement | null>;
}) => {
	const { id, active, rootRef } = args;
	const argsRef = React.useRef(args);
	argsRef.current = args;

	// Closing modal keeps its stack state, so it slides out the same way it slid in
	const stateRef = React.useRef(defaultState);
	const state = React.useSyncExternalStore(
		active ? subscribe : noopSubscribe,
		() => (active ? getSnapshot(id) : stateRef.current),
		getServerSnapshot
	);
	stateRef.current = state;

	/**
	 * Modal element is rendered by the overlay after it's mounted, without re-rendering the modal,
	 * so it's synced from its ref and is added in the same frame it starts opening
	 */
	const syncElement = React.useCallback((el: HTMLElement | null) => {
		const { id, active, position, container } = argsRef.current;
		if (active && el) sync(id, { position, container, el });
	}, []);

	// Position changes and modals opened again before their element is removed
	useIsomorphicLayoutEffect(() => {
		syncElement(rootRef.current);
	});

	useIsomorphicLayoutEffect(() => {
		if (!active) return;
		return () => unregister(id);
	}, [active, id]);

	return { ...state, ref: syncElement };
};

export default useModalStack;
