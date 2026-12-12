import keys from "@/constants/keys";
import { isTextField } from "./elements";

export const keyboardModeAttribute = "data-rs-keyboard";

export const activateKeyboardMode = () => {
	document.documentElement.setAttribute(keyboardModeAttribute, "true");
};

export const deactivateKeyboardMode = () => {
	document.documentElement.removeAttribute(keyboardModeAttribute);
};

export const checkKeyboardMode = () => {
	return document.documentElement.hasAttribute(keyboardModeAttribute);
};

/**
 * Whether a keydown means the user is navigating with the keyboard
 */
export const shouldActivateKeyboardMode = (e: KeyboardEvent) => {
	// Browsers and password managers dispatch keydown events without e.key when autofilling fields
	if (typeof e.key !== "string") return false;
	// Also covers Meta, Control and Alt pressed on their own since they set their own flag
	if (e.metaKey || e.altKey || e.ctrlKey) return false;
	// Shift on its own isn't navigation, e.g. holding it before a click. Shift+Tab still activates
	if (e.key === keys.SHIFT) return false;
	// Prevent focus ring from appearing when using mouse but closing with esc
	if (e.key === keys.ESC) return false;
	// Typing in a text field isn't navigation, only Tab moves focus out of it
	if (e.key !== keys.TAB && isTextField(e.target)) return false;

	return true;
};
