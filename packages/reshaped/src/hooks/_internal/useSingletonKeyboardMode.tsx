"use client";

import React from "react";
import { activateKeyboardMode, deactivateKeyboardMode } from "@reshaped/utilities/internal";

const ESC = "Escape";

const TAB = "Tab";
const textInputTypes = ["text", "search", "email", "password", "url", "tel", "number"];

const isTextField = (el: HTMLElement) => {
	if (el.isContentEditable) return true;
	if (el instanceof HTMLTextAreaElement) return true;
	return el instanceof HTMLInputElement && textInputTypes.includes(el.type);
};

/**
 * Keys pressed while typing in a text field don't turn the keyboard mode on,
 * except for Tab since it moves focus out of the field
 */
const isEditing = (e: KeyboardEvent) => {
	const el = e.target;

	if (!(el instanceof HTMLElement)) return false;
	return isTextField(el) && e.key !== TAB;
};

type ContextProps = {
	disabledRef: React.RefObject<boolean> | null;
	disable: () => void;
	enable: () => void;
	activate: () => void;
	deactivate: () => void;
};

const SingletonKeyboardModeContext = React.createContext<ContextProps>({
	disabledRef: null,
	disable: () => {},
	enable: () => {},
	activate: () => {},
	deactivate: () => {},
});

export const SingletonKeyboardModeProvider: React.FC<{ children: React.ReactNode }> = (props) => {
	const disabledRef = React.useRef(false);

	const disable = React.useCallback(() => {
		disabledRef.current = true;
	}, []);

	const enable = React.useCallback(() => {
		disabledRef.current = false;
	}, []);

	const activate = React.useCallback(() => {
		if (disabledRef.current) return;
		activateKeyboardMode();
	}, []);

	const deactivate = React.useCallback(() => {
		if (disabledRef.current) return;
		deactivateKeyboardMode();
	}, []);

	const handleKeyDown = React.useCallback(
		(e: KeyboardEvent) => {
			// Browsers and password managers dispatch keydown events without e.key when autofilling fields
			if (typeof e.key !== "string") return;
			if (e.metaKey || e.altKey || e.ctrlKey) return;
			// Prevent focus ring from appearing when using mouse but closing with esc
			if (e.key === ESC) return;
			if (isEditing(e)) return;
			activate();
		},
		[activate]
	);

	const handleClick = React.useCallback(() => {
		deactivate();
	}, [deactivate]);

	React.useEffect(() => {
		window.addEventListener("keydown", handleKeyDown);
		window.addEventListener("mousedown", handleClick);

		return () => {
			window.removeEventListener("keydown", handleKeyDown);
			window.removeEventListener("mousedown", handleClick);
		};
	}, [handleClick, handleKeyDown]);

	const value = React.useMemo(
		() => ({
			disabledRef,
			disable,
			enable,
			activate,
			deactivate,
		}),
		[disable, enable, activate, deactivate]
	);

	return (
		<SingletonKeyboardModeContext.Provider value={value}>
			{props.children}
		</SingletonKeyboardModeContext.Provider>
	);
};

export const useSingletonKeyboardMode = () => React.useContext(SingletonKeyboardModeContext);
