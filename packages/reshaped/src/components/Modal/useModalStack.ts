"use client";

import React from "react";

import useIsomorphicLayoutEffect from "@/hooks/useIsomorphicLayoutEffect";
import type * as T from "./Modal.types";
import { getSheetOpenFraction } from "./useModalSheet";

/**
 * Stack of the active modals in the order they were opened.
 * Modals attached to the screen edges, opened right after each other with the same position in the same container,
 * form a stack: the last one stays in front and the ones behind it scale down and peek out from behind it.
 *
 * Modals behind the front modal follow its rendered position while it's moving: scrolling in, out or being swiped.
 * Sizes and the position of the front modal are applied to the stacked elements directly, so they don't re-render the modals
 */

type Entry = {
	id: string;
	position: T.Position;
	/** Container the modal is contained in, modals from different containers don't stack */
	container: Element | null;
	el: HTMLElement;
	/** Size of the modal measured while it's not stacked behind another modal */
	size: { width: number; height: number };
	/** Modal is closed and stays in the stack until it slides out, so the modals behind it follow it */
	leaving: boolean;
	/**
	 * Frames the modal has been in the same position for.
	 * Starts below 0 to wait for the modal to start scrolling after it was opened or closed
	 */
	idleFrames: number;
	/** Part of the modal outside of the screen on the last tracked frame */
	progress: number;
};

/** Positions sliding in from the screen edges, modals with other positions don't stack */
export const STACKABLE_POSITIONS: T.Position[] = ["bottom", "start", "end"];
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
/** Frames it takes for the modal to start scrolling after its state changes */
const PENDING_FRAMES = 2;
/** Frames a closed modal can stay in place before it's removed from the stack, in case it never scrolls out */
const LEAVING_FRAMES = 60;
/** Snapshot bits */
const NESTED = 1;
const STACKED = 2;

let stack: Entry[] = [];
const listeners = new Set<() => void>();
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

/** Range of the entries forming a stack together with the entry */
const getGroup = (index: number) => {
	const entry = stack[index];
	let start = index;
	let end = index;

	while (start > 0 && isSameStack(stack[start - 1], entry)) start -= 1;
	while (end < stack.length - 1 && isSameStack(stack[end + 1], entry)) end += 1;

	return { start, end };
};

const locateOpen = (id: string) => {
	const index = stack.findIndex((entry) => entry.id === id && !entry.leaving);
	if (index === -1) return;

	return { index, entry: stack[index], ...getGroup(index) };
};

/** Calls the callback for every stack with the range of its entries */
const forEachGroup = (cb: (start: number, end: number) => void) => {
	for (let start = 0; start < stack.length; ) {
		const { end } = getGroup(start);
		cb(start, end);
		start = end + 1;
	}
};

/** Primitive snapshot, so useSyncExternalStore re-renders the modal only when it changes */
const getSnapshot = (id: string) => {
	const located = locateOpen(id);
	if (!located) return 0;

	const { index, start, end } = located;
	return (end > index ? STACKED : 0) | (index > start ? NESTED : 0);
};

const getServerSnapshot = () => 0;

const clearStackStyles = (el: HTMLElement) => {
	SIZE_PROPERTIES.forEach((property) => el.style.removeProperty(property));
	el.style.removeProperty(PROGRESS_PROPERTY);
	el.removeAttribute(TRACKING_ATTRIBUTE);
};

/**
 * Modals stacked behind another modal get the size of the modal in front of them,
 * so their own size is only measured while they're in front of the stack
 */
const measure = () => {
	let changed = false;

	forEachGroup((_, end) => {
		const entry = stack[end];
		const width = entry.el.offsetWidth;
		const height = entry.el.offsetHeight;
		if (entry.leaving || (width === entry.size.width && height === entry.size.height)) return;

		entry.size = { width, height };
		changed = true;
	});

	return changed;
};

/**
 * Applies the sizes of the stack to the modals stacked behind other modals.
 * Next size is the size of the modal that gets in front of the stack once the front modal is closed
 */
const applyStackStyles = () => {
	forEachGroup((start, end) => {
		const front = stack[end].size;
		const next = stack[Math.max(start, end - 1)].size;

		clearStackStyles(stack[end].el);

		for (let index = start; index < end; index++) {
			const entry = stack[index];
			const properties = {
				"--rs-modal-stack-depth": end - index,
				"--rs-modal-stack-width": `${front.width}px`,
				"--rs-modal-stack-height": `${front.height}px`,
				"--rs-modal-stack-next-width": `${next.width}px`,
				"--rs-modal-stack-next-height": `${next.height}px`,
				"--rs-modal-stack-own-height": `${entry.size.height}px`,
			};

			Object.entries(properties).forEach(([property, value]) => {
				entry.el.style.setProperty(property, String(value));
			});
		}
	});
};

const observer =
	typeof ResizeObserver === "undefined"
		? undefined
		: new ResizeObserver(() => {
				if (measure()) applyStackStyles();
			});

const update = () => {
	measure();
	applyStackStyles();
	listeners.forEach((listener) => listener());
};

/**
 * Part of the modal that slid in from the screen edge, from 0 when it's closed to 1 when it's open.
 * Resolved from its rendered position, so it includes the scroll animations and the swipe gesture
 */
const getOpenFraction = (entry: Entry) => getSheetOpenFraction(entry.el, entry.position);

const remove = (entry: Entry) => {
	observer?.unobserve(entry.el);
	stack = stack.filter((item) => item !== entry);
	clearStackStyles(entry.el);
};

/**
 * Moves the modals behind the front modal of every stack to the position matching the front modal position.
 * While the front modal is moving, the modals behind it have no transitions and are updated on every frame
 */
const track = () => {
	if (frame !== undefined) cancelAnimationFrame(frame);
	frame = undefined;

	const slidOut: Entry[] = [];
	let moving = false;

	forEachGroup((start, end) => {
		const front = stack[end];

		// Modals behind the closed modal were closed too
		if (start === end) {
			if (front.leaving) slidOut.push(front);
			return;
		}

		const progress = 1 - getOpenFraction(front);
		const changed = progress !== front.progress;
		front.progress = progress;
		front.idleFrames = changed ? Math.min(front.idleFrames + 1, 0) : front.idleFrames + 1;

		// Transitions are enabled after the final position was rendered for a frame,
		// so the last frame of the front modal scroll doesn't start a transition of the modals behind it.
		// Closed modal stays in the stack until it has scrolled out
		const left = progress >= 1 || front.idleFrames > LEAVING_FRAMES;
		const settled = front.idleFrames > 1 && (!front.leaving || left);

		for (let index = start; index < end; index++) {
			const { el } = stack[index];

			if (progress) el.style.setProperty(PROGRESS_PROPERTY, String(progress));
			else el.style.removeProperty(PROGRESS_PROPERTY);

			if (settled) el.removeAttribute(TRACKING_ATTRIBUTE);
			else el.setAttribute(TRACKING_ATTRIBUTE, "");
		}

		if (!settled) moving = true;
		else if (front.leaving) slidOut.push(front);
	});

	// Modals behind the closed modal are at the position they have without it,
	// so they continue from the stack without it
	if (slidOut.length) {
		slidOut.forEach(remove);
		update();
		track();
		return;
	}

	if (moving) frame = requestAnimationFrame(track);
};

/** Starts tracking the front modal after its state has changed, until it stops moving */
const startTracking = (entry: Entry, idleFrames = -PENDING_FRAMES) => {
	entry.idleFrames = idleFrames;
	track();
};

/**
 * Modals behind the scrolled modal follow it, including the closed modal scrolling out.
 * Called on every scroll of the modal, so tracking continues for as long as it moves
 */
export const trackModalStack = (id: string) => {
	const index = stack.findIndex((entry) => entry.id === id);
	if (index === -1 || getGroup(index).start === index) return;

	const entry = stack[index];
	entry.idleFrames = Math.min(entry.idleFrames, 0);
	if (frame === undefined) track();
};

/**
 * Adds the modal to the stack once its element is rendered, so it's measured before the modals behind it start moving.
 * Position changes of the modal already in the stack are applied without changing the order of the stack
 */
const sync = (id: string, data: Pick<Entry, "position" | "container" | "el">) => {
	const { el } = data;
	const entry = locateOpen(id)?.entry;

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
			idleFrames: 0,
			progress: 1,
		});
		observer?.observe(el);
	}

	update();
	const located = locateOpen(id)!;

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
	const stateRef = React.useRef(0);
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
	const ref = React.useCallback((el: HTMLElement | null) => {
		const { id, active, position, container, rootRef } = argsRef.current;
		(rootRef as React.MutableRefObject<HTMLElement | null>).current = el;
		if (active && el) sync(id, { position, container, el });
	}, []);

	// Position changes and modals opened again before their element is removed
	useIsomorphicLayoutEffect(() => {
		ref(rootRef.current);
	});

	useIsomorphicLayoutEffect(() => {
		if (!active) return;
		return () => unregister(id);
	}, [active, id]);

	return { stacked: Boolean(state & STACKED), nested: Boolean(state & NESTED), ref };
};

export default useModalStack;
