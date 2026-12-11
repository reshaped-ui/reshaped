"use client";

import React from "react";

import useIsomorphicLayoutEffect from "@/hooks/useIsomorphicLayoutEffect";
import { checkTransitions } from "@/utilities/animation";
import type * as T from "./Calendar.types";

/**
 * Animates the height of the dates area when the displayed month changes
 * and the new month has more or fewer week rows than the previous one.
 * Switching between the date and month selection modes isn't animated
 */
const useCalendarHeightAnimation = (args: {
	rootRef: React.RefObject<HTMLElement | null>;
	monthDate: Date;
	selectionMode: T.SelectionMode;
}) => {
	const { rootRef, monthDate, selectionMode } = args;
	const monthTime = +monthDate;
	const [animated, setAnimated] = React.useState(false);
	const prevStateRef = React.useRef({ monthTime, selectionMode });
	// Layout effects run with the new month already rendered, so the previous height is tracked separately.
	// Resize observer reports after the layout, which keeps the last rendered height until the next frame
	const renderedHeightRef = React.useRef(0);

	React.useEffect(() => {
		const rootEl = rootRef.current;
		if (!rootEl) return;

		const observer = new ResizeObserver(([entry]) => {
			renderedHeightRef.current = entry.borderBoxSize[0].blockSize;
		});

		observer.observe(rootEl);
		return () => observer.disconnect();
	}, [rootRef]);

	useIsomorphicLayoutEffect(() => {
		const rootEl = rootRef.current;
		const prevState = prevStateRef.current;
		const selectionModeChanged = prevState.selectionMode !== selectionMode;

		prevStateRef.current = { monthTime, selectionMode };

		// Effects replayed by StrictMode don't change the state, so they don't start the animation
		if (!rootEl || (prevState.monthTime === monthTime && !selectionModeChanged)) return;

		rootEl.style.height = "";

		const startHeight = renderedHeightRef.current;
		const animate = !selectionModeChanged && checkTransitions();
		const targetHeight = animate ? rootEl.getBoundingClientRect().height : startHeight;

		if (Math.abs(targetHeight - startHeight) < 1) {
			setAnimated(false);
			return;
		}

		rootEl.style.height = `${startHeight}px`;
		// Apply the start height before the target height, so the transition starts from it
		void rootEl.offsetHeight;
		rootEl.style.height = `${targetHeight}px`;
		setAnimated(true);
	}, [monthTime, selectionMode, rootRef]);

	const handleTransitionEnd = (e: React.TransitionEvent) => {
		const rootEl = rootRef.current;
		if (!rootEl || e.target !== rootEl || e.propertyName !== "height") return;

		rootEl.style.height = "";
		setAnimated(false);
	};

	return { animated, onTransitionEnd: handleTransitionEnd };
};

export default useCalendarHeightAnimation;
