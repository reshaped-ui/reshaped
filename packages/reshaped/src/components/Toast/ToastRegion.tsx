"use client";

import React from "react";
import { classNames } from "@reshaped/utilities";
import { focusableSelector, isVirtualKeyboardOnScreen } from "@reshaped/utilities/internal";

import useIsomorphicLayoutEffect from "@/hooks/useIsomorphicLayoutEffect";
import useSafeArea from "@/hooks/useSafeArea";
import { safeAreaVariables } from "@/utilities/props";
import { resolveWidth } from "./Toast.constants";
import ToastContext from "./Toast.context";
import * as T from "./Toast.types";
import ToastContainer from "./ToastContainer";
import s from "./Toast.module.css";

const ToastRegion: React.FC<T.RegionProps> = (props) => {
	const { position, nested } = props;
	const { queues } = React.useContext(ToastContext);
	const safeArea = useSafeArea();
	const [inspecting, setInspecting] = React.useState(false);
	const [heights, setHeights] = React.useState<Record<string, number>>({});
	const ignoreHoverRef = React.useRef(false);
	const rootRef = React.useRef<HTMLUListElement>(null);
	const queue = queues[position];
	const [side, align = "center"] = position.split("-");
	const regionClassNames = classNames(
		s.region,
		s[`region--${side}`],
		s[`region--${align}`],
		nested && s["region--nested"],
		inspecting && s["region--inspected"]
	);

	// Toasts from the front to the back of the stack, only the entered toasts take space in it
	// and the exiting ones keep the position they had before they started animating out
	const stackLayout: Record<string, { index: number; offset: number }> = {};
	const widths: Array<string | undefined> = [];
	let stackHeight = 0;
	let frontHeight = 0;
	let frontWidth: string | undefined;
	let stackCount = 0;

	for (let index = queue.length - 1; index >= 0; index -= 1) {
		const item = queue[index];
		const width = resolveWidth(item.toastProps.width);
		widths.push(width);
		stackLayout[item.id] = { index: stackCount, offset: stackHeight };
		if (item.status !== "entered") continue;

		const height = heights[item.id] ?? 0;
		if (stackCount === 0) {
			frontHeight = height;
			frontWidth = width;
		}

		stackHeight += height;
		stackCount += 1;
	}

	const handleHeightChange = React.useCallback((id: string, height?: number) => {
		setHeights((prev) => {
			if (prev[id] === height) return prev;

			const next = { ...prev };
			if (height === undefined) delete next[id];
			else next[id] = height;
			return next;
		});
	}, []);

	// If touch event was triggered – ignore hover events
	const handleTouchStart = () => {
		ignoreHoverRef.current = true;
	};

	const handleClick = (e: React.MouseEvent) => {
		let currentEl = e.target as Element | null;
		let isFocusable = false;

		while (currentEl && currentEl !== rootRef.current && !isFocusable) {
			isFocusable = currentEl.matches(focusableSelector);
			currentEl = currentEl.parentElement;
		}

		// Change inspecting mode when clicking on static content
		if (!isFocusable) {
			setInspecting((prevInspecting) => !prevInspecting);
		}

		// Click is called last so we reset our hover events ignore
		ignoreHoverRef.current = false;
	};

	const handleMouseEnter = () => {
		if (ignoreHoverRef.current) return;
		setInspecting(true);
	};

	const handleMouseLeave = () => {
		if (ignoreHoverRef.current) return;
		setInspecting(false);
	};

	React.useEffect(() => {
		if (queue.length === 0) setInspecting(false);
	}, [queue.length]);

	/**
	 * iOS Safari cuts the fixed elements at its floating toolbar, see Overlay.module.css.
	 * Region is positioned on the page while its toasts are moving, so they slide from behind the toolbar,
	 * and is fixed again once they stop or when the page scrolls
	 */
	useIsomorphicLayoutEffect(() => {
		const rootEl = rootRef.current;
		if (!rootEl || nested || !CSS.supports("-webkit-touch-callout", "none")) return;
		if (isVirtualKeyboardOnScreen()) return;

		const { top, left } = rootEl.getBoundingClientRect();
		rootEl.style.position = "absolute";
		const rect = rootEl.getBoundingClientRect();
		rootEl.style.translate = `${left - rect.left}px ${top - rect.top}px`;

		const reset = () => {
			rootEl.style.position = "";
			rootEl.style.translate = "";
		};

		const controller = new AbortController();
		const { signal } = controller;
		window.addEventListener("scroll", reset, { once: true, signal });

		// Safari fills the area behind the toolbar when a fixed toast crosses the screen edge, even if it's not visible,
		// so the region stays on the page until the entering toasts are shown and the exiting ones are removed
		if (queue.every((item) => item.status === "entered")) {
			const transitions = rootEl
				.getAnimations({ subtree: true })
				.filter((animation) => animation instanceof CSSTransition);

			Promise.allSettled(transitions.map((transition) => transition.finished)).then(() => {
				if (!signal.aborted) reset();
			});
		}

		return () => {
			controller.abort();
			reset();
		};
	}, [queue, nested]);

	if (!queue.length) return null;

	return (
		// We only use onClick for touch devices since touchend is not supported
		// oxlint-disable-next-line jsx_a11y/no-noninteractive-element-interactions, jsx_a11y/click-events-have-key-events
		<ul
			// oxlint-disable-next-line jsx-a11y/prefer-tag-over-role
			role="region"
			aria-live="polite"
			className={regionClassNames}
			ref={rootRef}
			style={
				{
					// Nested regions are positioned against their container instead of the viewport
					...(nested ? undefined : safeAreaVariables(safeArea)),
					"--rs-toast-front-height": `${frontHeight}px`,
					"--rs-toast-stack-height": `${stackHeight}px`,
					"--rs-toast-front-width": frontWidth,
					"--rs-toast-count": stackCount,
					// Toasts are positioned absolutely, so the region gets the width of the widest one
					width: `max(${widths.join(", ")})`,
				} as React.CSSProperties
			}
			onTouchStart={handleTouchStart}
			onClick={handleClick}
			onMouseEnter={handleMouseEnter}
			onMouseLeave={handleMouseLeave}
		>
			{queue.map((data) => (
				<ToastContainer
					key={data.id}
					{...data}
					{...stackLayout[data.id]}
					height={heights[data.id]}
					inspected={inspecting}
					onHeightChange={handleHeightChange}
				/>
			))}
		</ul>
	);
};

ToastRegion.displayName = "ToastRegion";

export default ToastRegion;
