"use client";

import React from "react";

import useIsomorphicLayoutEffect from "@/hooks/useIsomorphicLayoutEffect";
import type * as T from "./Modal.types";

/**
 * Stack of the active modals in the order they were opened.
 * Modals attached to the screen edges, opened right after each other with the same position in the same container,
 * form a stack: the last one stays in front and the ones behind it scale down and peek out from behind it.
 * Sizes of the stack are applied to the stacked elements directly, so they don't re-render the modals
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
const DRAGGING_ATTRIBUTE = "data-rs-modal-stack-dragging";
const SIZE_PROPERTIES = [
	"--rs-modal-stack-depth",
	"--rs-modal-stack-width",
	"--rs-modal-stack-height",
	"--rs-modal-stack-next-width",
	"--rs-modal-stack-next-height",
	"--rs-modal-stack-own-height",
];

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

const getSnapshot = (id: string) => {
	const located = locate((entry) => entry.id === id);
	if (!located) return defaultState;

	const { index, start, end } = located;
	return states[Number(end > index) * 2 + Number(index > start)];
};

const getServerSnapshot = () => defaultState;

/**
 * Applies the sizes of the stack to the modals stacked behind other modals.
 * Next size is the size of the modal that gets in front of the stack once the front modal is closed,
 * it's used for interpolating the swipe gesture
 */
const applyStackStyles = () => {
	for (let start = 0; start < stack.length; ) {
		let end = start;
		while (end < stack.length - 1 && isSameStack(stack[end + 1], stack[start])) end += 1;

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

		start = end + 1;
	}
};

const update = () => {
	applyStackStyles();
	listeners.forEach((listener) => listener());
};

/**
 * Modals stacked behind another modal get the size of the modal in front of them,
 * so their own size is only measured while they're in front of the stack
 */
const measure = (located: NonNullable<ReturnType<typeof locate>>) => {
	const { index, entry, start, end } = located;
	if (end !== index) return false;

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

/** Applies a style change to all modals stacked behind the modal in front of the stack */
const updateStackedElements = (id: string, cb: (el: HTMLElement) => void) => {
	const located = locate((entry) => entry.id === id);
	if (!located || located.end !== located.index) return;

	for (let i = located.start; i < located.index; i++) cb(stack[i].el);
};

/**
 * Progress of the swipe gesture closing the modal in front of the stack, from 0 to 1.
 * Modals behind it follow the gesture and move to the position they get once it's closed
 */
export const setModalStackProgress = (id: string, progress: number) => {
	updateStackedElements(id, (el) => {
		if (progress) el.style.setProperty(PROGRESS_PROPERTY, String(progress));
		else el.style.removeProperty(PROGRESS_PROPERTY);
	});
};

/** Modals behind the dragged modal follow the finger without their transitions */
export const setModalStackDragging = (id: string, dragging: boolean) => {
	updateStackedElements(id, (el) => {
		if (dragging) el.setAttribute(DRAGGING_ATTRIBUTE, "");
		else el.removeAttribute(DRAGGING_ATTRIBUTE);
	});
};

/**
 * Adds the modal to the stack once its element is rendered, so it's measured before the modals behind it start moving.
 * Position changes of the modal already in the stack are applied without changing the order of the stack
 */
const sync = (id: string, data: Pick<Entry, "position" | "container" | "el">) => {
	const { el } = data;
	const entry = stack.find((item) => item.id === id);
	const observer = getObserver();

	if (entry?.el === el && isSamePlacement(data, entry)) return;

	if (!entry) {
		stack.push({ id, ...data, size: { width: 0, height: 0 } });
		observer?.observe(el);
	} else {
		if (entry.el !== el) {
			observer?.unobserve(entry.el);
			observer?.observe(el);
		}

		Object.assign(entry, data);
	}

	measure(locate((item) => item.id === id)!);
	update();
};

const unregister = (id: string) => {
	const entry = stack.find((item) => item.id === id);
	if (!entry) return;

	getObserver()?.unobserve(entry.el);
	stack = stack.filter((item) => item !== entry);

	// Gesture state is cleared together with the stack update, so the modals behind it
	// animate from the position they were dragged to
	[entry, ...stack].forEach(({ el }) => {
		el.style.removeProperty(PROGRESS_PROPERTY);
		el.removeAttribute(DRAGGING_ATTRIBUTE);
	});
	SIZE_PROPERTIES.forEach((property) => entry.el.style.removeProperty(property));
	update();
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
