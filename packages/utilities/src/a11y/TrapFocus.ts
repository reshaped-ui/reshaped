import keys from "@/constants/keys";
import { getShadowRoot } from "@/dom";
import Chain from "./Chain";
import { focusElement, getActiveElement, getFocusableElements, getFocusData } from "./focus";
import { checkKeyboardMode } from "./keyboardMode";
import TrapScreenReader from "./TrapScreenReader";
import type { FocusableElement, TrapMode } from "./types";

type ReleaseOptions = { withoutFocusReturn?: boolean };
type TrapOptions = {
	onRelease?: () => void;
	includeTrigger?: boolean;
	initialFocusEl?: FocusableElement | null;
	mode?: TrapMode;
};

class TrapFocus {
	static chain = new Chain<TrapFocus>();

	// Monotonic counter bumped on every trap() call. Used by the deferred
	// observer to tell whether a newer trap was triggered after this one.
	static #globalTrapCounter = 0;

	#trapCounter = 0;

	#chainId?: number;

	#root: HTMLElement | null = null;

	#trigger: FocusableElement | null = null;

	/** Last focused element inside the root, stays set after the element is removed */
	#lastFocusedEl: HTMLElement | null = null;

	#options: TrapOptions & { pseudoFocus?: boolean } = {};

	trapped?: boolean;

	#screenReaderTrap: TrapScreenReader | null = null;

	#mutationObserver: MutationObserver | null = null;

	constructor() {}

	/**
	 * Handle keyboard navigation while focus is trapped
	 */
	#handleKeyDown = (event: KeyboardEvent) => {
		if (event.defaultPrevented) return;
		if (TrapFocus.chain.tailId !== this.#chainId) return;
		if (!this.#root) return;

		const { mode, onRelease, pseudoFocus, includeTrigger } = this.#options;
		let navigationMode: "tabs" | "arrows" = "tabs";
		if (mode === "action-menu" || mode === "selection-menu" || mode === "action-bar") {
			navigationMode = "arrows";
		}

		const key = event.key;

		const isTab = key === keys.TAB;
		const isPrevTab = isTab && event.shiftKey;
		const isNextTab = isTab && !event.shiftKey;
		const isArrow = [keys.LEFT, keys.RIGHT, keys.UP, keys.DOWN].includes(key);
		const isPrevArrow =
			navigationMode === "arrows" && key === (mode === "action-bar" ? keys.LEFT : keys.UP);
		const isNextArrow =
			navigationMode === "arrows" && key === (mode === "action-bar" ? keys.RIGHT : keys.DOWN);
		const isPrev = (isPrevTab && navigationMode === "tabs") || isPrevArrow;
		const isNext = (isNextTab && navigationMode === "tabs") || isNextArrow;
		const isFocusedOnTrigger = getActiveElement(this.#root) === this.#trigger;
		const focusData = getFocusData({
			root: this.#root,
			target: isPrev ? "prev" : "next",
			options: {
				additionalElement: includeTrigger ? this.#trigger : undefined,
				circular: true,
			},
		});

		// Release the trap when tab is used in navigation modes that support arrows
		const hasNavigatedOutside =
			(isTab && navigationMode === "arrows") ||
			(mode === "content-menu" && isTab && focusData.overflow);

		if (hasNavigatedOutside) {
			// Prevent shift + tab event to avoid focus moving after the trap release
			if (isPrevTab && !isFocusedOnTrigger) event.preventDefault();

			this.release();
			onRelease?.();
			return;
		}

		if (!isPrev && !isNext) {
			// Avoid page from scrolling with arrow keys while focus it trapped
			if (isArrow && (mode === "action-bar" || mode === "action-menu")) event.preventDefault();
			return;
		}

		event.preventDefault();

		if (!focusData.el) return;
		focusElement(focusData.el, { pseudoFocus });
	};

	#addListeners = () => {
		const shadowRoot = getShadowRoot(this.#root);
		const el = shadowRoot ?? document;

		el.addEventListener("keydown", this.#handleKeyDown as EventListener);
	};

	#removeListeners = () => {
		this.#root?.removeEventListener("focusin", this.#handleFocusIn);

		const shadowRoot = getShadowRoot(this.#root);
		const el = shadowRoot ?? document;

		el.removeEventListener("keydown", this.#handleKeyDown as EventListener);
	};

	#isLast = () => {
		const tailItem = TrapFocus.chain.tailId && TrapFocus.chain.get(TrapFocus.chain.tailId);
		return tailItem && tailItem.data.#root === this.#root;
	};

	#getFocusable = () => {
		if (!this.#root) return [];
		return getFocusableElements(this.#root, {
			additionalElement: this.#options.includeTrigger ? this.#trigger : undefined,
		});
	};

	#handleFocusIn = (event: FocusEvent) => {
		this.#lastFocusedEl = event.target as HTMLElement;
	};

	/**
	 * Browsers reset the focus to the body when the focused element is removed.
	 * Focus moved any other way, e.g. by pressing the modal overlay, is not lost and stays where it is
	 */
	#isFocusLost = () => {
		if (!this.#root) return false;

		const activeEl = getActiveElement(this.#root);
		if (this.#root.contains(activeEl)) return false;
		// Real focus always stays outside with the pseudo focus, so it's only missing when its element is removed
		if (this.#options.pseudoFocus) return true;
		if (activeEl && activeEl !== document.body) return false;

		return !this.#root.contains(this.#lastFocusedEl);
	};

	/**
	 * Establish the trap once there is something focusable inside.
	 * Stays a no-op while the container is empty, so an empty container remains
	 * deferred until its observer detects focusable content being added.
	 */
	#activate = () => {
		if (!this.#root || this.trapped) return;

		const { mode, initialFocusEl, pseudoFocus } = this.#options;
		const focusable = this.#getFocusable();

		// Nothing to focus yet — stay deferred.
		if (!focusable.length && !initialFocusEl) return;

		this.#addListeners();
		if (mode === "dialog") this.#screenReaderTrap?.trap();

		// Don't add back to the chain if we're traversing back
		if (!this.#isLast()) {
			this.#chainId = TrapFocus.chain.add(this);

			const focusInside = this.#root.contains(getActiveElement(this.#root));

			if (initialFocusEl) {
				focusElement(initialFocusEl, { pseudoFocus });
				// If the focus was moved manually (e.g. with autoFocus) - keep it there
			} else if (!focusInside) {
				focusElement(focusable[0], { pseudoFocus });
			}
		}

		this.trapped = true;
	};

	/**
	 * Trap the focus, add observer and keyboard event listeners
	 * and create a chain item
	 */
	trap = (root: HTMLElement, options: TrapOptions = {}) => {
		const { mode = "dialog" } = options;
		const pseudoFocus = mode === "selection-menu";

		this.#root = root;
		this.#screenReaderTrap = new TrapScreenReader(root);
		this.#trigger = getActiveElement(root);
		this.#options = { ...options, mode, pseudoFocus };
		this.#trapCounter = ++TrapFocus.#globalTrapCounter;

		this.#removeListeners();
		this.#mutationObserver?.disconnect();

		this.#mutationObserver = new MutationObserver(() => {
			if (!this.#root) return;

			// Still deferred: trap once focusable content is added (e.g. async-loaded
			// dialog content), as long as no newer trap was triggered in the meantime.
			if (!this.trapped) {
				if (this.#trapCounter !== TrapFocus.#globalTrapCounter) {
					this.#mutationObserver?.disconnect();
					return;
				}

				this.#activate();
				return;
			}

			// Active trap: return the focus to the region if the focused element was removed.
			// Content can have nothing to focus at that point, e.g. while it's loading,
			// so the focus is returned once there is something focusable again.
			if (!this.#isLast()) return;
			if (!this.#isFocusLost()) return;

			const focusable = this.#getFocusable();
			if (!focusable.length) return;
			focusElement(focusable[0], { pseudoFocus });
		});

		this.#mutationObserver.observe(root, { childList: true, subtree: true });

		this.#lastFocusedEl = root.contains(this.#trigger) ? this.#trigger : null;
		root.addEventListener("focusin", this.#handleFocusIn);

		this.#activate();
	};

	/**
	 * Disabled the trap focus for the element,
	 * cleanup all observers/handlers and trap for the previous element in the chain
	 */
	release = (releaseOptions: ReleaseOptions = {}) => {
		const { withoutFocusReturn } = releaseOptions;

		if (!this.trapped || !this.#chainId || !this.#root) {
			// A deferred (never-trapped) empty container may still be observing for
			// focusable content — disconnect it so it can't trap after release.
			this.#mutationObserver?.disconnect();
			this.#removeListeners();
			return;
		}
		this.trapped = false;

		if (this.#trigger && !withoutFocusReturn) {
			this.#trigger.focus({ preventScroll: !checkKeyboardMode() });
		}

		const wasTail = TrapFocus.chain.tailId === this.#chainId;

		TrapFocus.chain.removePreviousTill(this.#chainId, (item) =>
			document.body.contains(item.data.#trigger)
		);
		this.#mutationObserver?.disconnect();

		this.#removeListeners();
		this.#screenReaderTrap?.release();

		if (wasTail) {
			const previousItem = TrapFocus.chain.tailId && TrapFocus.chain.get(TrapFocus.chain.tailId);

			if (previousItem && previousItem.data.#root) {
				const trapInstance = new TrapFocus();
				trapInstance.trap(previousItem.data.#root, previousItem.data.#options);
			}
		}
	};
}

export default TrapFocus;
