"use client";

import React from "react";

import useIsomorphicLayoutEffect from "@/hooks/useIsomorphicLayoutEffect";
import type * as T from "./Modal.types";

/**
 * Stack of the active modals in the order they were opened.
 * Modals opened right after each other with the same position in the same container form a stack:
 * the last one stays in front and the ones behind it scale down and peek out from behind it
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

export type StackState = {
	/** Number of modals stacked in front of the modal, 0 for the modal in front of the stack */
	depth: number;
	/** Modal is stacked in front of another modal */
	nested: boolean;
	/** Size of the modal in front of the stack */
	front: Size;
	/** Size of the modal that gets in front of the stack after the front modal is closed */
	next: Size;
	/** Own size of the modal */
	own: Size;
};

const emptySize: Size = { width: 0, height: 0 };
const defaultState: StackState = {
	depth: 0,
	nested: false,
	front: emptySize,
	next: emptySize,
	own: emptySize,
};

let stack: Entry[] = [];
const listeners = new Set<() => void>();
const snapshots = new Map<string, { key: string; state: StackState }>();
let observer: ResizeObserver | undefined;

const PROGRESS_PROPERTY = "--rs-modal-stack-progress";
const DRAGGING_ATTRIBUTE = "data-rs-modal-stack-dragging";

const notify = () => listeners.forEach((listener) => listener());

const subscribe = (listener: () => void) => {
	listeners.add(listener);
	return () => {
		listeners.delete(listener);
	};
};

const isSameStack = (a: Entry, b: Entry) => {
	return a.position === b.position && a.container === b.container;
};

/** Range of the stack entries forming a stack together with the entry at the index */
const getGroup = (index: number) => {
	const entry = stack[index];
	let start = index;
	let end = index;

	while (start > 0 && isSameStack(stack[start - 1], entry)) start -= 1;
	while (end < stack.length - 1 && isSameStack(stack[end + 1], entry)) end += 1;

	return { start, end };
};

const getState = (id: string): StackState => {
	const index = stack.findIndex((entry) => entry.id === id);
	if (index === -1) return defaultState;

	const { start, end } = getGroup(index);
	const entry = stack[index];

	return {
		depth: end - index,
		nested: index > start,
		front: stack[end].size,
		next: stack[Math.max(index, end - 1)].size,
		own: entry.size,
	};
};

/** Returns the same object while the state of the modal doesn't change, as required by useSyncExternalStore */
const getSnapshot = (id: string) => {
	const state = getState(id);
	const key = JSON.stringify(state);
	const cached = snapshots.get(id);

	if (cached?.key === key) return cached.state;

	snapshots.set(id, { key, state });
	return state;
};

const getServerSnapshot = () => defaultState;

/**
 * Modals stacked behind another modal get the size of the modal in front of them,
 * so their own size is only measured while they're not stacked
 */
const measure = (entry: Entry) => {
	const index = stack.indexOf(entry);
	if (index === -1) return false;

	const { start, end } = getGroup(index);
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
			const entry = stack.find((item) => item.el === record.target);
			if (entry && measure(entry)) changed = true;
		});

		if (changed) notify();
	});

	return observer;
};

/** Applies a style change to all modals stacked behind the modal in front of the stack */
const updateStackedElements = (id: string, cb: (el: HTMLElement) => void) => {
	const index = stack.findIndex((entry) => entry.id === id);
	if (index === -1) return;

	const { start, end } = getGroup(index);
	if (end !== index) return;

	for (let i = start; i < index; i++) cb(stack[i].el);
};

const resetStackedElement = (el: HTMLElement) => {
	el.style.removeProperty(PROGRESS_PROPERTY);
	el.removeAttribute(DRAGGING_ATTRIBUTE);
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

	if (!entry) {
		const created: Entry = { id, ...data, size: emptySize };

		stack.push(created);
		observer?.observe(el);
		measure(created);
		notify();
		return;
	}

	if (entry.el === el && entry.position === data.position && entry.container === data.container) {
		return;
	}

	if (entry.el !== el) {
		observer?.unobserve(entry.el);
		observer?.observe(el);
	}

	Object.assign(entry, data);
	measure(entry);
	notify();
};

const unregister = (id: string) => {
	const entry = stack.find((item) => item.id === id);
	if (!entry) return;

	getObserver()?.unobserve(entry.el);
	stack = stack.filter((item) => item !== entry);
	snapshots.delete(id);

	// Gesture state is cleared together with the stack update, so the modals behind it
	// animate from the position they were dragged to
	stack.forEach((item) => resetStackedElement(item.el));
	resetStackedElement(entry.el);
	notify();
};

const noopSubscribe = () => () => {};

const useModalStack = (args: {
	id: string;
	active?: boolean;
	position: T.Position;
	container: Element | null;
	rootRef: React.RefObject<HTMLElement | null>;
}) => {
	const { id, active, position, container, rootRef } = args;

	const state = React.useSyncExternalStore(
		active ? subscribe : noopSubscribe,
		() => (active ? getSnapshot(id) : defaultState),
		getServerSnapshot
	);

	// Modal element is rendered only after the overlay is mounted, so it's synced after every render.
	// Applied in a layout effect, so the modals behind it start moving in the same frame it starts opening
	useIsomorphicLayoutEffect(() => {
		const el = rootRef.current;
		if (!active || !el) return;

		sync(id, { position, container, el });
	});

	useIsomorphicLayoutEffect(() => {
		if (!active) return;
		return () => unregister(id);
	}, [active, id]);

	return state;
};

export default useModalStack;
