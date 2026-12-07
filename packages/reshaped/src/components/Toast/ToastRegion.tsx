"use client";

import React from "react";
import { classNames } from "@reshaped/utilities";
import { focusableSelector } from "@reshaped/utilities/internal";

import { resolveWidth } from "./Toast.constants";
import ToastContext from "./Toast.context";
import * as T from "./Toast.types";
import ToastContainer from "./ToastContainer";
import s from "./Toast.module.css";

const ToastRegion: React.FC<T.RegionProps> = (props) => {
	const { position, nested } = props;
	const { queues } = React.useContext(ToastContext);
	const [inspecting, setInspecting] = React.useState(false);
	const [heights, setHeights] = React.useState<Record<string, number>>({});
	const ignoreHoverRef = React.useRef(false);
	const rootRef = React.useRef<HTMLUListElement>(null);
	const queue = queues[position];
	const collapsedWidth = React.useMemo(() => {
		for (let index = queue.length - 1; index >= 0; index -= 1) {
			const item = queue[index];
			if (item.status === "exiting") continue;
			return item.toastProps.width;
		}

		return undefined;
	}, [queue]);
	const regionClassNames = classNames(
		s.region,
		s[`region--position-${position}`],
		nested && s["region--nested"],
		inspecting && s["region--inspected"]
	);

	// Entered toasts from the front to the back of the stack
	const stackLayout: Record<string, { index: number; offset: number }> = {};
	let stackHeight = 0;
	let frontHeight = 0;
	let stackCount = 0;

	for (let index = queue.length - 1; index >= 0; index -= 1) {
		const item = queue[index];
		if (item.status !== "entered") continue;

		const height = heights[item.id] ?? 0;
		if (stackCount === 0) frontHeight = height;

		stackLayout[item.id] = { index: stackCount, offset: stackHeight };
		stackHeight += height;
		stackCount += 1;
	}

	const regionWidth = inspecting
		? `max(${queue.map((item) => resolveWidth(item.toastProps.width) ?? "0px").join(", ")})`
		: resolveWidth(collapsedWidth);

	const handleHeightChange = React.useCallback((id: string, height: number) => {
		setHeights((prev) => (prev[id] === height ? prev : { ...prev, [id]: height }));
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

	// Clean up the heights of the removed toasts
	React.useEffect(() => {
		setHeights((prev) => {
			const next: Record<string, number> = {};
			queue.forEach((item) => {
				if (prev[item.id] !== undefined) next[item.id] = prev[item.id];
			});

			return Object.keys(next).length === Object.keys(prev).length ? prev : next;
		});
	}, [queue]);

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
					"--rs-toast-front-height": `${frontHeight}px`,
					"--rs-toast-stack-height": `${stackHeight}px`,
					"--rs-toast-count": stackCount,
					width: regionWidth,
				} as React.CSSProperties
			}
			onTouchStart={handleTouchStart}
			onClick={handleClick}
			onMouseEnter={handleMouseEnter}
			onMouseLeave={handleMouseLeave}
		>
			{queue.map((data, index) => (
				<ToastContainer
					key={data.id}
					{...data}
					{...stackLayout[data.id]}
					height={heights[data.id]}
					// Newer toasts are rendered above the older ones, including the ones animating out
					zIndex={index + 1}
					inspected={inspecting}
					collapsedWidth={collapsedWidth}
					onHeightChange={handleHeightChange}
				/>
			))}
		</ul>
	);
};

ToastRegion.displayName = "ToastRegion";

export default ToastRegion;
