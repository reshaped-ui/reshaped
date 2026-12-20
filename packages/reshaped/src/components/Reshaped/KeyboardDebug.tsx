"use client";

/**
 * DEBUG BRANCH ONLY – logs the focus, viewport, overlay and modal transition events next to the keyboard tracking
 * and shows a floating "KB" button with the log, so it can be read and copied on a phone.
 * Enabled on touch devices, or anywhere with ?rs-debug-keyboard in the url
 */

import React from "react";
import ReactDOM from "react-dom";
import {
	clearKeyboardDebugLog,
	debugKeyboard,
	enableKeyboardDebug,
	getKeyboardDebugLog,
	isKeyboardDebugEnabled,
	subscribeKeyboardDebugLog,
} from "@reshaped/utilities/internal";

const shouldEnable = () => {
	if (typeof window === "undefined") return false;
	if (new URLSearchParams(window.location.search).has("rs-debug-keyboard")) return true;

	return navigator.maxTouchPoints > 0;
};

if (shouldEnable()) enableKeyboardDebug();

const startDomLogger = () => {
	const viewport = window.visualViewport;
	let lastFocused: Element | null = document.activeElement;

	const viewportData = () => ({
		vvHeight: viewport?.height,
		vvTop: viewport?.offsetTop,
		vvScale: viewport?.scale,
		inner: window.innerHeight,
		scrollY: window.scrollY,
	});

	debugKeyboard("env", {
		ua: navigator.userAgent,
		standalone: (navigator as unknown as { standalone?: boolean }).standalone,
		touchPoints: navigator.maxTouchPoints,
		dpr: window.devicePixelRatio,
		screen: `${window.screen.width}x${window.screen.height}`,
		viewportMeta: document.querySelector("meta[name=viewport]")?.getAttribute("content"),
		...viewportData(),
	});

	const onFocusIn = (e: FocusEvent) => {
		lastFocused = e.target as Element;
		debugKeyboard("dom:focusin", {
			target: e.target as Element,
			from: e.relatedTarget as Element | null,
		});
	};
	const onFocusOut = (e: FocusEvent) => {
		lastFocused = e.relatedTarget as Element | null;
		debugKeyboard("dom:focusout", {
			target: e.target as Element,
			to: e.relatedTarget as Element | null,
		});
	};
	const onTouch = (e: TouchEvent) => {
		debugKeyboard(`dom:${e.type}`, {
			target: e.target as Element,
			prevented: e.defaultPrevented,
		});
	};
	const onMouseDown = (e: MouseEvent) => {
		debugKeyboard("dom:mousedown", { target: e.target as Element, prevented: e.defaultPrevented });
	};
	const onClick = (e: MouseEvent) => {
		debugKeyboard("dom:click", { target: e.target as Element, trusted: e.isTrusted });
	};
	const onKeyDown = (e: KeyboardEvent) => {
		debugKeyboard("dom:keydown", { key: e.key, target: e.target as Element });
	};
	const onViewport = (e: Event) => debugKeyboard(`dom:vv-${e.type}`, viewportData());
	const onWindowResize = () => debugKeyboard("dom:window-resize", viewportData());
	const onScroll = () => debugKeyboard("dom:scroll", viewportData());
	const onTransition = (e: TransitionEvent) => {
		const el = e.target as Element;
		const role = el.getAttribute?.("role");

		if (role === "dialog" && e.propertyName === "transform") {
			debugKeyboard(`dom:${e.type}`, { el: "dialog", elapsed: e.elapsedTime });
		}
		if (role === "presentation" && e.propertyName === "opacity") {
			debugKeyboard(`dom:${e.type}`, { el: "overlay", elapsed: e.elapsedTime });
		}
	};

	const hasDialog = (node: Node) =>
		node instanceof Element &&
		(node.matches("[role=dialog]") || Boolean(node.querySelector("[role=dialog]")));

	const observer = new MutationObserver((records) => {
		records.forEach((record) => {
			if (record.type === "attributes") {
				const el = record.target as Element;
				const role = el.getAttribute("role");
				if (role !== "presentation" && role !== "dialog") return;

				const token = role === "presentation" ? "--visible" : "--active";
				const had = (record.oldValue ?? "").includes(token);
				const has = (el.getAttribute("class") ?? "").includes(token);
				if (had === has) return;

				debugKeyboard(`dom:${role === "presentation" ? "overlay-visible" : "dialog-active"}`, {
					value: has,
				});
				return;
			}

			record.addedNodes.forEach((node) => {
				if (hasDialog(node)) debugKeyboard("dom:dialog-added");
			});
			record.removedNodes.forEach((node) => {
				if (hasDialog(node)) debugKeyboard("dom:dialog-removed");
			});
		});

		// Browsers don't dispatch a blur for the focused element removed from the page
		if (lastFocused && !lastFocused.isConnected) {
			debugKeyboard("dom:focused-element-removed", {
				el: lastFocused,
				active: document.activeElement,
			});
			lastFocused = null;
		}
	});

	observer.observe(document.body, {
		subtree: true,
		childList: true,
		attributes: true,
		attributeFilter: ["class"],
		attributeOldValue: true,
	});

	const capture = { capture: true, passive: true } as const;
	document.addEventListener("focusin", onFocusIn, true);
	document.addEventListener("focusout", onFocusOut, true);
	document.addEventListener("touchstart", onTouch, capture);
	document.addEventListener("touchend", onTouch, capture);
	document.addEventListener("mousedown", onMouseDown, true);
	document.addEventListener("click", onClick, true);
	document.addEventListener("keydown", onKeyDown, true);
	document.addEventListener("transitionrun", onTransition, true);
	document.addEventListener("transitionstart", onTransition, true);
	document.addEventListener("transitionend", onTransition, true);
	document.addEventListener("transitioncancel", onTransition, true);
	viewport?.addEventListener("resize", onViewport);
	viewport?.addEventListener("scroll", onViewport);
	window.addEventListener("resize", onWindowResize);
	window.addEventListener("scroll", onScroll, { passive: true });

	return () => {
		observer.disconnect();
		document.removeEventListener("focusin", onFocusIn, true);
		document.removeEventListener("focusout", onFocusOut, true);
		document.removeEventListener("touchstart", onTouch, capture);
		document.removeEventListener("touchend", onTouch, capture);
		document.removeEventListener("mousedown", onMouseDown, true);
		document.removeEventListener("click", onClick, true);
		document.removeEventListener("keydown", onKeyDown, true);
		document.removeEventListener("transitionrun", onTransition, true);
		document.removeEventListener("transitionstart", onTransition, true);
		document.removeEventListener("transitionend", onTransition, true);
		document.removeEventListener("transitioncancel", onTransition, true);
		viewport?.removeEventListener("resize", onViewport);
		viewport?.removeEventListener("scroll", onViewport);
		window.removeEventListener("resize", onWindowResize);
		window.removeEventListener("scroll", onScroll);
	};
};

/** Clipboard API needs a secure context, a page opened by its local ip address falls back to execCommand */
const copyText = async (text: string) => {
	if (window.isSecureContext && navigator.clipboard) {
		try {
			await navigator.clipboard.writeText(text);
			return true;
		} catch {
			// Falls back below
		}
	}

	const textarea = document.createElement("textarea");
	textarea.value = text;
	textarea.setAttribute("readonly", "");
	// 16px keeps iOS from zooming in on the selection
	textarea.style.cssText = "position:fixed;top:0;left:0;opacity:0;font-size:16px";
	document.body.appendChild(textarea);

	const range = document.createRange();
	range.selectNodeContents(textarea);
	const selection = window.getSelection();
	selection?.removeAllRanges();
	selection?.addRange(range);
	textarea.setSelectionRange(0, text.length);

	let copied = false;
	try {
		copied = document.execCommand("copy");
	} catch {
		copied = false;
	}

	textarea.remove();
	selection?.removeAllRanges();

	return copied;
};

const buttonStyle: React.CSSProperties = {
	background: "#333",
	color: "#fff",
	border: "1px solid #555",
	borderRadius: 6,
	padding: "6px 10px",
	fontSize: 13,
};

const Panel = () => {
	const [open, setOpen] = React.useState(false);
	const [log, setLog] = React.useState("");
	const [status, setStatus] = React.useState("");

	React.useEffect(() => {
		if (!open) return;

		setLog(getKeyboardDebugLog());
		return subscribeKeyboardDebugLog(() => setLog(getKeyboardDebugLog()));
	}, [open]);

	const handleCopy = async () => {
		const copied = await copyText(getKeyboardDebugLog());
		setStatus(copied ? "Copied" : "Copy failed, long press the text to select it");
	};

	if (!open) {
		return (
			<button
				type="button"
				onClick={() => setOpen(true)}
				style={{
					position: "fixed",
					right: 8,
					top: "45%",
					zIndex: 2147483647,
					width: 44,
					height: 44,
					borderRadius: 22,
					border: "none",
					background: "rgb(220 0 80 / 85%)",
					color: "#fff",
					fontSize: 12,
					fontWeight: 600,
				}}
			>
				KB
			</button>
		);
	}

	return (
		<div
			style={{
				position: "fixed",
				top: "max(8px, env(safe-area-inset-top))",
				right: 8,
				bottom: "max(8px, env(safe-area-inset-bottom))",
				left: 8,
				zIndex: 2147483647,
				display: "flex",
				flexDirection: "column",
				gap: 8,
				padding: 8,
				borderRadius: 12,
				background: "#111",
				color: "#eee",
			}}
		>
			<div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
				<button type="button" style={buttonStyle} onClick={handleCopy}>
					Copy
				</button>
				<button
					type="button"
					style={buttonStyle}
					onClick={() => {
						clearKeyboardDebugLog();
						setStatus("Cleared");
					}}
				>
					Clear
				</button>
				<button
					type="button"
					style={buttonStyle}
					onClick={() => {
						setStatus("");
						setOpen(false);
					}}
				>
					Close
				</button>
				<span style={{ fontSize: 12, opacity: 0.7 }}>
					{log ? log.split("\n").length : 0} lines {status && `· ${status}`}
				</span>
			</div>
			<pre
				style={{
					flex: 1,
					margin: 0,
					overflow: "auto",
					fontSize: 10,
					lineHeight: 1.4,
					whiteSpace: "pre-wrap",
					wordBreak: "break-all",
					userSelect: "text",
					WebkitUserSelect: "text",
				}}
			>
				{log || "Empty"}
			</pre>
		</div>
	);
};

/** One logger and panel for the page, also when the app renders several Reshaped providers */
let owner: object | null = null;

const KeyboardDebug = () => {
	const [rendered, setRendered] = React.useState(false);

	React.useEffect(() => {
		if (!isKeyboardDebugEnabled() || owner) return;

		const token = {};
		owner = token;
		setRendered(true);
		const stop = startDomLogger();

		return () => {
			stop();
			if (owner === token) owner = null;
			setRendered(false);
		};
	}, []);

	if (!rendered) return null;

	return ReactDOM.createPortal(<Panel />, document.body);
};

export default KeyboardDebug;
