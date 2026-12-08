"use client";

import React from "react";
import { classNames, TrapFocus } from "@reshaped/utilities";
import { checkKeyboardMode } from "@reshaped/utilities/internal";

import View from "@/components/View";
import Toast from "./Toast";
import { resolveWidth, timeouts } from "./Toast.constants";
import ToastContext from "./Toast.context";
import type * as T from "./Toast.types";
import s from "./Toast.module.css";

const ToastContainer: React.FC<T.ContainerProps> = (props) => {
	const { toastProps, id, status, inspected, index, offset, height, onHeightChange } = props;
	const { timeout = "short", width } = toastProps;
	const { show, hide, remove } = React.useContext(ToastContext);
	const timeoutRef = React.useRef<ReturnType<typeof setTimeout>>(null);
	const rootRef = React.useRef<HTMLLIElement>(null);
	const contentRef = React.useRef<HTMLDivElement>(null);
	const visible = status === "entered";
	const exiting = status === "exiting";
	const stacked = visible || exiting;
	const collapsed = stacked && !inspected && index > 0;
	const containerClassNames = classNames(
		s.container,
		visible && s["container--mounted"],
		collapsed && s["container--collapsed"],
		stacked && inspected && s["container--expanded"],
		exiting && s["container--exiting"]
	);

	const stopTimer = React.useCallback(() => {
		if (!timeoutRef.current) return;
		clearTimeout(timeoutRef.current);
	}, []);

	const startTimer = React.useCallback(() => {
		stopTimer();

		const timeoutValue = typeof timeout === "string" ? timeouts[timeout] : timeout;
		if (timeout === 0) return;

		timeoutRef.current = setTimeout(() => hide(id), timeoutValue ?? timeouts.short);
	}, [hide, id, timeout, stopTimer]);

	React.useEffect(() => stopTimer, [stopTimer]);

	React.useEffect(() => {
		if (!exiting || !rootRef.current) return;

		// Wait for the fade out, toasts that are already hidden or have transitions disabled are removed right away
		const fadeOut = rootRef.current
			.getAnimations()
			.filter((animation) => (animation as CSSTransition).transitionProperty === "opacity");

		Promise.all(fadeOut.map((animation) => animation.finished)).then(
			() => remove(id),
			() => {}
		);
	}, [exiting, id, remove]);

	React.useEffect(() => {
		if (!visible) return;

		if (inspected) {
			stopTimer();
		} else {
			startTimer();
		}
	}, [inspected, startTimer, stopTimer, visible]);

	React.useEffect(() => {
		const contentEl = contentRef.current;
		if (!contentEl) return;

		// Content keeps its natural height, the toast height is animated separately
		const handleResize = () => onHeightChange(id, contentEl.offsetHeight);

		// Reading the layout also applies the initial styles, so the toast animates when it's shown
		handleResize();
		show(id);

		const observer = new ResizeObserver(handleResize);
		observer.observe(contentEl);

		return () => {
			observer.disconnect();
			onHeightChange(id, undefined);
		};
	}, [show, id, onHeightChange]);

	React.useEffect(() => {
		if (!contentRef.current || !visible) return;

		const trapFocus = new TrapFocus();
		trapFocus.trap(contentRef.current, {
			includeTrigger: true,
			mode: "content-menu",
		});

		return () => trapFocus.release({ withoutFocusReturn: !checkKeyboardMode() });
	}, [visible]);

	return (
		// oxlint-disable-next-line no-noninteractive-element-interactions
		<li
			ref={rootRef}
			className={containerClassNames}
			style={
				{
					// Collapsed toasts move one step further back in the stack while they're fading out
					"--rs-toast-index": exiting && collapsed ? index + 1 : index,
					"--rs-toast-offset": `${offset}px`,
					"--rs-toast-height": height !== undefined ? `${height}px` : undefined,
					"--rs-toast-width": resolveWidth(width),
				} as React.CSSProperties
			}
			onFocus={stopTimer}
			onBlur={startTimer}
		>
			<View
				position="absolute"
				inset={0}
				backgroundColor="elevation-overlay"
				borderColor="neutral-faded"
				borderRadius="medium"
				shadow="overlay"
			/>
			<div className={s.clip}>
				<Toast {...toastProps} attributes={{ ...toastProps.attributes, ref: contentRef }} />
			</div>
		</li>
	);
};

ToastContainer.displayName = "ToastContainer";

export default ToastContainer;
