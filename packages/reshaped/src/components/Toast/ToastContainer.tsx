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
	const { toastProps, id, status, inspected, index, offset, size, zIndex, onResize } = props;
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
	// Front toast slides back to the screen edge, other toasts fade out in their position
	const stacked = visible || (exiting && stackIndex > 0);
	const collapsed = stacked && !inspected && stackIndex > 0;
	const containerClassNames = classNames(
		s.container,
		stacked && s["container--stacked"],
		collapsed && s["container--collapsed"],
		collapsed && stackIndex > 2 && s["container--hidden"],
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
		const rootEl = rootRef.current;
		if (!rootEl) return;

		// Toast keeps its own size in every state of the stack.
		// offsetWidth and offsetHeight also ignore the stack transforms, unlike getBoundingClientRect
		const handleResize = () =>
			onResize(id, { height: rootEl.offsetHeight, width: rootEl.offsetWidth });

		// Reading the layout also applies the initial styles, so the toast animates when it's shown
		handleResize();
		show(id);

		const observer = new ResizeObserver(handleResize);
		observer.observe(rootEl);

		return () => observer.disconnect();
	}, [show, id, onResize]);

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
					"--rs-toast-index": stackIndex,
					"--rs-toast-offset": `${stack.offset}px`,
					"--rs-toast-width": size ? `${size.width}px` : undefined,
					"--rs-toast-height": size ? `${size.height}px` : undefined,
					// Collapsed toasts keep their size, so their content doesn't depend on the region width
					width: collapsed && size ? `${size.width}px` : resolveWidth(width),
					maxWidth: collapsed && size ? "none" : undefined,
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
			<Toast {...toastProps} attributes={{ ...toastProps.attributes, ref: contentRef }} />
		</li>
	);
};

ToastContainer.displayName = "ToastContainer";

export default ToastContainer;
