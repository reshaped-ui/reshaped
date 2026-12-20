/**
 * DEBUG BRANCH ONLY – timeline of the on-screen keyboard tracking and the overlay decisions.
 * Disabled until enableKeyboardDebug() is called, so it doesn't log anything in tests.
 * Doesn't read the layout, so logging doesn't change when the browser resolves styles.
 */

type Listener = () => void;

const MAX_LINES = 2000;
const lines: string[] = [];
const listeners = new Set<Listener>();
let enabled = false;
let lastTime: number | undefined;

export const enableKeyboardDebug = () => {
	enabled = true;
};

export const isKeyboardDebugEnabled = () => enabled;

export const describeElement = (el: unknown) => {
	if (el === null || el === undefined) return String(el);
	if (!(el instanceof Element)) return typeof el;

	const htmlEl = el as HTMLElement;
	const tag = el.tagName.toLowerCase();
	const editable = htmlEl.isContentEditable ? "[editable]" : "";
	const readOnly = el instanceof HTMLInputElement && el.readOnly ? "[readonly]" : "";
	const label =
		el.getAttribute("aria-label") ||
		el.getAttribute("role") ||
		el.getAttribute("name") ||
		(el.textContent || "").trim().replace(/\s+/g, " ").slice(0, 24);
	const detached = el.isConnected ? "" : "[detached]";

	return `${tag}${editable}${readOnly}${label ? `"${label}"` : ""}${detached}`;
};

const formatValue = (value: unknown): string => {
	if (typeof value === "number") {
		if (!Number.isFinite(value)) return String(value);
		return String(Math.round(value * 10) / 10);
	}
	if (value instanceof Element || value === null) return describeElement(value);
	if (value === undefined) return "-";

	return String(value);
};

export const debugKeyboard = (event: string, data?: Record<string, unknown>) => {
	if (!enabled || typeof performance === "undefined") return;

	const now = performance.now();
	const delta = lastTime === undefined ? 0 : now - lastTime;
	lastTime = now;

	const details = data
		? Object.entries(data)
				.map(([key, value]) => `${key}=${formatValue(value)}`)
				.join(" ")
		: "";
	const line = `${Math.round(now)} +${Math.round(delta)} ${event}${details ? ` ${details}` : ""}`;

	lines.push(line);
	if (lines.length > MAX_LINES) lines.shift();

	console.log(`[rs-keyboard] ${line}`);
	listeners.forEach((listener) => listener());
};

export const getKeyboardDebugLog = () => lines.join("\n");

export const clearKeyboardDebugLog = () => {
	lines.length = 0;
	lastTime = undefined;
	listeners.forEach((listener) => listener());
};

export const subscribeKeyboardDebugLog = (listener: Listener) => {
	listeners.add(listener);

	return () => {
		listeners.delete(listener);
	};
};
