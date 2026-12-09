"use client";

import React from "react";
import { classNames } from "@reshaped/utilities";

import Freeze from "@/components/_private/Freeze";
import Portal from "@/components/_private/Portal";
import useIsomorphicLayoutEffect from "@/hooks/useIsomorphicLayoutEffect";
import ScrollArea from "../ScrollArea";
import { ContentProvider, useFlyoutContext } from "./Flyout.context";
import type * as T from "./Flyout.types";
import cooldown from "./utilities/cooldown";
import s from "./Flyout.module.css";

const FlyoutContent: React.FC<T.ContentProps> = (props) => {
	const { children, className, attributes, colorMode } = props;
	const {
		active,
		flyout,
		id,
		triggerElRef,
		flyoutElRef,
		handleTransitionEnd,
		triggerType,
		handleContentMouseEnter,
		handleMouseLeave,
		handleContentMouseDown,
		handleContentMouseUp,
		handleContentKeyDown,
		contentClassName,
		contentAttributes,
		scrollableClassName,
		scrollableAttributes,
		contentMaxHeight,
		contentMaxWidth,
		contentZIndex,
		trapFocusMode,
		disableContentHover,
		autoFocus,
		width,
		isSubmenu,
	} = useFlyoutContext();
	const { status, position } = flyout;
	const [mounted, setMounted] = React.useState(false);
	const shadowRootRef = React.useRef<ShadowRoot | null>(null);

	useIsomorphicLayoutEffect(() => {
		setMounted(true);
	}, []);

	if (status === "idle" || !mounted) return null;

	const rootNode = triggerElRef?.current?.getRootNode();
	if (rootNode instanceof ShadowRoot) shadowRootRef.current = rootNode;

	const positionerClassNames = classNames(
		s.positioner,
		triggerType === "hover" && s["--hover"],
		status === "visible" && s["--visible"],
		// animating only when we're opening the first flyout or closing the last flyout within the same cooldown
		// content is rendered only once flyout is already warm so checking for timer instead
		(cooldown.status === "cooling" || !cooldown.timer || isSubmenu || triggerType !== "hover") &&
			s["--animated"],
		position && s[`--position-${position}`],
		width === "trigger" && s["--width-trigger"],
		triggerType === "hover" && disableContentHover && s["--hover-disabled"]
	);
	const contentClassNames = classNames(
		s.content,
		className,
		contentClassName,
		attributes?.className,
		contentAttributes?.className
	);
	let role = attributes?.role || contentAttributes?.role;

	// Hover content keeps the default dialog focus trapping for keyboard navigation but is announced as a tooltip,
	// explicit trap modes mean it contains interactive elements, e.g. submenus
	if (triggerType === "hover" && (trapFocusMode === "dialog" || !trapFocusMode)) {
		role = "tooltip";
	} else if (trapFocusMode === "dialog") {
		role = "dialog";
	} else if (trapFocusMode === "selection-menu") {
		role = "listbox";
	} else if (trapFocusMode === "action-menu") {
		role = "menu";
	} else if (trapFocusMode === "action-bar") {
		role = "menubar";
	}

	const content = (
		<ContentProvider value={{ elRef: flyoutElRef }}>
			{/* oxlint-disable-next-line jsx_a11y/no-static-element-interactions */}
			<div
				className={positionerClassNames}
				style={
					{
						"--rs-flyout-max-h": contentMaxHeight,
						"--rs-flyout-max-w": contentMaxWidth,
						"--rs-flyout-z-index": contentZIndex,
					} as React.CSSProperties
				}
				ref={flyoutElRef}
				onTransitionEnd={handleTransitionEnd}
				onMouseEnter={triggerType === "hover" ? handleContentMouseEnter : undefined}
				onMouseLeave={triggerType === "hover" ? handleMouseLeave : undefined}
				onMouseDown={handleContentMouseDown}
				onTouchStart={handleContentMouseDown}
				onMouseUp={handleContentMouseUp}
				onTouchEnd={handleContentMouseUp}
				onKeyDown={handleContentKeyDown}
			>
				<div
					role={role}
					{...contentAttributes}
					{...attributes}
					id={id}
					tabIndex={!autoFocus ? -1 : undefined}
					aria-modal={role === "dialog" ? true : undefined}
					style={{ ...contentAttributes?.style, ...attributes?.style }}
					className={contentClassNames}
				>
					<ScrollArea
						fade
						overscrollBehavior="contain"
						scrollableAttributes={scrollableAttributes}
						scrollableClassName={scrollableClassName}
					>
						<Freeze frozen={!active}>{children}</Freeze>
					</ScrollArea>
				</div>
			</div>
		</ContentProvider>
	);

	return (
		<Portal targetRef={shadowRootRef.current ? shadowRootRef : undefined} colorMode={colorMode}>
			{content}
		</Portal>
	);
};

FlyoutContent.displayName = "Flyout.Content";

export default FlyoutContent;
