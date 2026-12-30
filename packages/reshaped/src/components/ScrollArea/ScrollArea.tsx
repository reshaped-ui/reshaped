"use client";

import React, { forwardRef } from "react";
import { classNames } from "@reshaped/utilities";
import { disableScroll, enableScroll } from "@reshaped/utilities/internal";

import useHandlerRef from "@/hooks/useHandlerRef";
import useIsomorphicLayoutEffect from "@/hooks/useIsomorphicLayoutEffect";
import { resolveMixin } from "@/styles/mixin";
import type * as T from "./ScrollArea.types";
import s from "./ScrollArea.module.css";

const ScrollAreaBar: React.FC<T.BarProps> = (props) => {
	const { ratio, vertical, scrollableRef, onThumbMove } = props;
	const onThumbMoveRef = useHandlerRef(onThumbMove);
	const [dragging, setDragging] = React.useState(false);
	const dragStartPositionRef = React.useRef(0);
	const barRef = React.useRef<HTMLDivElement>(null);
	const barClassNames = classNames(
		s.scrollbar,
		vertical ? s["--scrollbar-y"] : s["--scrollbar-x"],
		dragging && s["--scrollbar-dragging"]
	);

	const handleClick = (e: React.MouseEvent) => {
		const elBar = barRef.current;
		const isDirty = dragStartPositionRef.current;

		dragStartPositionRef.current = 0;
		if (isDirty) return;
		if (!elBar || e.currentTarget !== elBar) return;

		const rect = elBar.getBoundingClientRect();
		const diff = vertical ? e.pageY - rect.top : e.pageX - rect.left;
		const total = vertical ? elBar.clientHeight : elBar.clientWidth;

		// Move the center of the thumb to the clicked coordinates
		onThumbMove({ value: diff / total - ratio / 2, type: "absolute" });
	};

	const handleDrag = React.useCallback(
		(e: MouseEvent) => {
			if (!dragStartPositionRef.current) {
				dragStartPositionRef.current = vertical ? e.pageY : e.pageX;
			}

			const elBar = barRef.current;
			if (!elBar) return;
			if (!dragging) return;

			const diff = vertical ? e.movementY : e.movementX;
			const total = vertical ? elBar.scrollHeight : elBar.scrollWidth;

			onThumbMoveRef.current?.({ value: diff / total, type: "relative" });
		},
		[vertical, dragging, onThumbMoveRef]
	);

	const handleDragStart = () => {
		setDragging(true);
		disableScroll();
	};

	const handleDragEnd = React.useCallback(() => {
		setDragging(false);
		enableScroll();
	}, []);

	/**
	 * Thumb position is written directly to a css variable on the bar instead of the react state,
	 * so scrolling doesn't re-render the component and the style recalculation stays scoped to the bar
	 */
	useIsomorphicLayoutEffect(() => {
		const scrollableEl = scrollableRef.current;
		const barEl = barRef.current;
		if (!scrollableEl || !barEl) return;

		const updatePosition = () => {
			const { scrollLeft, scrollTop, clientWidth, clientHeight, scrollWidth, scrollHeight } =
				scrollableEl;
			const position = vertical
				? scrollHeight <= clientHeight
					? 0
					: scrollTop / scrollHeight
				: scrollWidth <= clientWidth
					? 0
					: scrollLeft / scrollWidth;

			barEl.style.setProperty("--rs-scroll-area-position", `${position}`);
		};

		updatePosition();
		scrollableEl.addEventListener("scroll", updatePosition, { passive: true });

		return () => scrollableEl.removeEventListener("scroll", updatePosition);
		// Ratio is included to re-sync the position after the content or the container size changes
	}, [vertical, scrollableRef, ratio]);

	React.useEffect(() => {
		if (!dragging) return;

		document.addEventListener("mousemove", handleDrag);
		document.addEventListener("mouseup", handleDragEnd);

		return () => {
			document.removeEventListener("mousemove", handleDrag);
			document.removeEventListener("mouseup", handleDragEnd);
		};
	}, [handleDrag, handleDragEnd, dragging]);

	return (
		<div
			className={barClassNames}
			style={{ "--rs-scroll-area-ratio": ratio } as React.CSSProperties}
			ref={barRef}
			onClick={handleClick}
			onMouseDown={handleDragStart}
			aria-hidden="true"
		>
			<div className={s.thumb} />
		</div>
	);
};

const ScrollArea = forwardRef<HTMLDivElement, T.Props>((props, ref) => {
	const {
		children,
		height,
		maxHeight,
		orientation = "both",
		scrollbarDisplay = "hover",
		overscrollBehavior = "auto",
		fade,
		onScroll,
		className,
		attributes,
		scrollableAttributes,
		scrollableClassName,
	} = props;
	const [scrollRatio, setScrollRatio] = React.useState({ x: 1, y: 1 });
	const [scrolling, setScrolling] = React.useState(false);
	const scrollingTimeoutRef = React.useRef<ReturnType<typeof setTimeout>>(undefined);
	const scrollableRef = React.useRef<HTMLDivElement>(null);
	const contentRef = React.useRef<HTMLDivElement>(null);
	const rootRef = React.useRef<HTMLDivElement>(null);
	const mixinStyles = resolveMixin({ height, maxHeight });
	const rootClassNames = classNames(
		s.root,
		scrollbarDisplay && s[`--display-${scrollbarDisplay}`],
		scrolling && s["--scrolling"],
		mixinStyles.classNames,
		className
	);
	const scrollableClassNames = classNames(
		s.scrollable,
		orientation && s[`--orientation-${orientation}`],
		overscrollBehavior && s[`--overscroll-${overscrollBehavior}`],
		fade && s["--fade"]
	);

	/**
	 * Fade follows the scroll position from js instead of a css scroll-driven animation,
	 * because Safari only starts those a few frames after the content begins to overflow
	 */
	const updateFade = React.useCallback(() => {
		const scrollableEl = scrollableRef.current;
		if (!scrollableEl || !fade) return;

		const { scrollTop, clientWidth, clientHeight, scrollWidth, scrollHeight } = scrollableEl;
		// Negative in RTL
		const scrollLeft = Math.abs(scrollableEl.scrollLeft);

		const setSize = (side: string, distance: number) =>
			scrollableEl.style.setProperty(
				`--rs-scroll-area-fade-${side}`,
				`clamp(0px, ${distance}px, var(--rs-scroll-area-fade-size))`
			);

		setSize("block-start", scrollTop);
		setSize("block-end", scrollHeight - clientHeight - scrollTop);
		setSize("inline-start", scrollLeft);
		setSize("inline-end", scrollWidth - clientWidth - scrollLeft);
	}, [fade]);

	const updateScroll = React.useCallback(() => {
		const scrollableEl = scrollableRef.current;
		if (!scrollableEl) return;

		const { clientWidth, clientHeight, scrollWidth, scrollHeight } = scrollableEl;

		setScrollRatio({
			x: scrollWidth === 0 ? 1 : Math.min(clientWidth / scrollWidth, 1),
			y: scrollHeight === 0 ? 1 : Math.min(clientHeight / scrollHeight, 1),
		});
		updateFade();
	}, [updateFade]);

	const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
		const { scrollLeft, scrollTop, clientWidth, clientHeight, scrollWidth, scrollHeight } =
			e.currentTarget;

		updateFade();

		if (scrollbarDisplay === "scroll") {
			setScrolling(true);
			clearTimeout(scrollingTimeoutRef.current);
			scrollingTimeoutRef.current = setTimeout(() => setScrolling(false), 1000);
		}

		onScroll?.({
			x: scrollWidth === clientWidth ? 0 : scrollLeft / (scrollWidth - clientWidth),
			y: scrollHeight === clientHeight ? 0 : scrollTop / (scrollHeight - clientHeight),
		});
	};

	const handleThumbYMove: T.BarProps["onThumbMove"] = (args) => {
		const scrollableEl = scrollableRef.current;
		if (!scrollableEl) return;

		const value = scrollableEl.scrollHeight * args.value;

		if (args.type === "absolute") {
			scrollableEl.scrollTop = value;
		} else {
			scrollableEl.scrollTop += value;
		}
	};

	const handleThumbXMove: T.BarProps["onThumbMove"] = (args) => {
		const scrollableEl = scrollableRef.current;
		if (!scrollableEl) return;

		const value = scrollableEl.scrollWidth * args.value;

		if (args.type === "absolute") {
			scrollableEl.scrollLeft = value;
		} else {
			scrollableEl.scrollLeft += value;
		}
	};

	React.useImperativeHandle(ref, () => scrollableRef.current!);

	React.useEffect(() => {
		return () => clearTimeout(scrollingTimeoutRef.current);
	}, []);

	useIsomorphicLayoutEffect(() => {
		updateScroll();
	}, [updateScroll]);

	useIsomorphicLayoutEffect(() => {
		const scrollableEl = scrollableRef.current;
		const contentEl = contentRef.current;
		if (!scrollableEl || !contentEl) return;

		const resizeObserver = new ResizeObserver(updateScroll);
		resizeObserver.observe(scrollableEl);

		// Since scrollable elements have to follow the root height,
		// we need to observe the children for detecting size changes
		const observeChildren = () => {
			for (const child of contentEl.children) resizeObserver.observe(child);
		};

		observeChildren();

		const mutationObserver = new MutationObserver(() => {
			observeChildren();
			updateScroll();
		});

		mutationObserver.observe(contentEl, { childList: true });

		return () => {
			resizeObserver.disconnect();
			mutationObserver.disconnect();
		};
	}, [updateScroll]);

	return (
		<div {...attributes} ref={rootRef} className={rootClassNames} style={mixinStyles.variables}>
			<div className={scrollableClassNames} ref={scrollableRef} onScroll={handleScroll}>
				<div
					{...scrollableAttributes}
					className={classNames(s.content, scrollableClassName)}
					ref={contentRef}
				>
					{children}
				</div>
			</div>
			{orientation !== "horizontal" && scrollRatio.y < 1 && scrollbarDisplay !== "hidden" && (
				<ScrollAreaBar
					vertical
					onThumbMove={handleThumbYMove}
					ratio={scrollRatio.y}
					scrollableRef={scrollableRef}
				/>
			)}
			{orientation !== "vertical" && scrollRatio.x < 1 && scrollbarDisplay !== "hidden" && (
				<ScrollAreaBar
					onThumbMove={handleThumbXMove}
					ratio={scrollRatio.x}
					scrollableRef={scrollableRef}
				/>
			)}
		</div>
	);
});

ScrollArea.displayName = "ScrollArea";

export default ScrollArea;
