"use client";

import React from "react";

import useIsomorphicLayoutEffect from "@/hooks/useIsomorphicLayoutEffect";
import { checkTransitions } from "@/utilities/animation";
import type * as T from "./Calendar.types";

const animatingAttribute = "data-rs-calendar-animating";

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
	const prevStateRef = React.useRef({ monthTime, selectionMode });

	useIsomorphicLayoutEffect(() => {
		const rootEl = rootRef.current;
		const prevState = prevStateRef.current;
		const monthChanged = prevState.monthTime !== monthTime;
		const selectionModeChanged = prevState.selectionMode !== selectionMode;

		prevStateRef.current = { monthTime, selectionMode };

		// Effects replayed by StrictMode don't change the state, so they don't start the animation
		if (!rootEl || (!monthChanged && !selectionModeChanged)) return;

		const reset = () => {
			rootEl.removeAttribute(animatingAttribute);
			rootEl.style.height = "";
		};

		// Content is already rendered with the new month, while the inline height
		// still holds the previous size or the size in the middle of the running animation
		const currentHeight = rootEl.getBoundingClientRect().height;

		reset();

		if (selectionModeChanged || selectionMode !== "date" || !checkTransitions()) return;

		const targetHeight = rootEl.getBoundingClientRect().height;

		if (Math.abs(targetHeight - currentHeight) < 1) return;

		rootEl.style.height = `${currentHeight}px`;
		// Force the layout, so the height transition starts from the current height
		void rootEl.offsetHeight;
		rootEl.setAttribute(animatingAttribute, "true");
		rootEl.style.height = `${targetHeight}px`;
	}, [monthTime, selectionMode, rootRef]);

	useIsomorphicLayoutEffect(() => {
		const rootEl = rootRef.current;
		if (!rootEl) return;

		const handleTransitionEnd = (e: TransitionEvent) => {
			if (e.target !== rootEl || e.propertyName !== "height") return;

			rootEl.removeAttribute(animatingAttribute);
			rootEl.style.height = "";
		};

		rootEl.addEventListener("transitionend", handleTransitionEnd);
		return () => rootEl.removeEventListener("transitionend", handleTransitionEnd);
	}, [rootRef]);
};

export default useCalendarHeightAnimation;
