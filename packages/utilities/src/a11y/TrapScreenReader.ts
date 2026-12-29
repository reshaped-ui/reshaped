class TrapScreenReader {
	/**
	 * Elements hidden by any of the traps, to tell them apart from the ones hidden by the page itself
	 */
	private static hiddenByTraps = new WeakSet<HTMLElement>();

	root: HTMLElement;

	/**
	 * Elements ignored by screen reader when trap is active
	 */
	private hiddenElements: HTMLElement[] = [];

	constructor(root: HTMLElement) {
		this.root = root;
	}

	/**
	 * Apply aria-hidden to all elements except the passed
	 */
	hideSiblingsFromScreenReader = (el: HTMLElement) => {
		let sibling = el.parentNode && (el.parentNode.firstChild as HTMLElement);

		while (sibling) {
			const notCurrent = sibling !== el;
			const isValid = sibling.nodeType === 1 && !sibling.hasAttribute("aria-hidden");

			if (notCurrent && isValid) {
				sibling.setAttribute("aria-hidden", "true");
				this.hiddenElements.push(sibling);
				TrapScreenReader.hiddenByTraps.add(sibling);
			}

			sibling = sibling.nextSibling as HTMLElement;
		}
	};

	release = () => {
		this.hiddenElements.forEach((el) => {
			el.removeAttribute("aria-hidden");
			TrapScreenReader.hiddenByTraps.delete(el);
		});
		this.hiddenElements = [];
	};

	trap = () => {
		let currentEl = this.root;

		this.release();

		// Stop at the body level for regular pages
		// And stop at shadow root
		while (currentEl !== document.body && currentEl.parentElement) {
			// Content that was already in the dom could be hidden by the trap activated before this one
			if (TrapScreenReader.hiddenByTraps.has(currentEl)) {
				currentEl.removeAttribute("aria-hidden");
				TrapScreenReader.hiddenByTraps.delete(currentEl);
			}

			this.hideSiblingsFromScreenReader(currentEl);
			currentEl = currentEl.parentElement as HTMLElement;
		}
	};
}

export default TrapScreenReader;
