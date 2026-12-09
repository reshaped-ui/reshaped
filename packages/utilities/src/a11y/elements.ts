/**
 * Helpers for checking what kind of interactive element something is
 */

export const focusableSelector =
	'a,button,input:not([type="hidden"]),textarea,select,details,[tabindex],[contenteditable]';

const textInputTypes = ["text", "search", "email", "password", "url", "tel", "number"];

/**
 * Elements that take typed text: text-like inputs, textareas and contenteditable elements.
 * Checkboxes, radios, ranges and other inputs that are operated with the keyboard aren't text fields.
 */
export const isTextField = (el: EventTarget | null | undefined): el is HTMLElement => {
	if (!(el instanceof HTMLElement)) return false;
	if (el.isContentEditable || el instanceof HTMLTextAreaElement) return true;

	return el instanceof HTMLInputElement && textInputTypes.includes(el.type);
};
