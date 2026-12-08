"use client";

import React from "react";
import { classNames, TrapFocus } from "@reshaped/utilities";
import { checkKeyboardMode } from "@reshaped/utilities/internal";

import View from "@/components/View";
import { checkTransitions } from "@/utilities/animation";
import Toast from "./Toast";
import { resolveWidth, timeouts } from "./Toast.constants";
import ToastContext from "./Toast.context";
import type * as T from "./Toast.types";
import s from "./Toast.module.css";

const ToastContainer: React.FC<T.ContainerProps> = (props) => {
	const { toastProps, id, status, inspected, index, offset, height, zIndex, onHeightChange } =
		props;
	const { timeout = "short", width } = toastProps;
	const { show, hide, remove } = React.useContext(ToastContext);
	const timeoutRef = React.useRef<ReturnType<typeof setTimeout>>(null);
	const rootRef = React.useRef<HTMLLIElement>(null);
	const contentRef = React.useRef<HTMLDivElement>(null);
	// Exiting toasts keep their last position in the stack while they're animating out
	const [stack, setStack] = React.useState({ index: 0, offset: 0 });
	const visible = status === "entered";
	const exiting = status === "exiting";

	if (visible && index !== undefined && (stack.index !== index || stack.offset !== (offset ?? 0))) {
		setStack({ index, offset: offset ?? 0 });
	}

	const stackIndex = stack.index;
	const front = stackIndex === 0;
	const stacked = visible || exiting;
	const collapsed = stacked && !inspected && !front;
	const expanded = stacked && inspected;
	const containerClassNames = classNames(
		s.container,
		visible && s["container--mounted"],
		collapsed && s["container--collapsed"],
		expanded && s["container--expanded"],
		collapsed && stackIndex > 2 && s["container--hidden"],
		exiting && s["container--exiting"],
		exiting && front && s["container--exiting-front"],
		exiting && expanded && !front && s["container--exiting-expanded"]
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

	const handleTransitionEnd = (e: React.TransitionEvent) => {
		if (e.target !== e.currentTarget || e.propertyName !== "opacity") return;
		if (!exiting) return;

		remove(id);
	};

	React.useEffect(() => {
		if (!exiting || !rootRef.current) return;

		// Remove right away when there is no transition to wait for, like for the toasts hidden in the stack
		const hiddenAlready = getComputedStyle(rootRef.current).opacity === "0";
		if (!checkTransitions() || hiddenAlready) remove(id);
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

		return () => observer.disconnect();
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
					"--rs-toast-index": exiting && collapsed ? stackIndex + 1 : stackIndex,
					"--rs-toast-offset": `${stack.offset}px`,
					"--rs-toast-height": height !== undefined ? `${height}px` : undefined,
					"--rs-toast-width": resolveWidth(width),
					zIndex,
				} as React.CSSProperties
			}
			onTransitionEnd={handleTransitionEnd}
			onFocus={stopTimer}
			onBlur={startTimer}
		>
			<div className={s.surface}>
				<View
					backgroundColor="elevation-overlay"
					borderColor="neutral-faded"
					borderRadius="medium"
					shadow="overlay"
					height="100%"
				/>
			</div>
			<div className={s.clip}>
				<Toast {...toastProps} attributes={{ ...toastProps.attributes, ref: contentRef }} />
			</div>
		</li>
	);
};

ToastContainer.displayName = "ToastContainer";

export default ToastContainer;
