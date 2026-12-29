import Chain from "./Chain";

class TrapScreenReader {
	/**
	 * Active traps in the order they were activated, only the last one hides the elements around it
	 */
	private static chain = new Chain<TrapScreenReader>();

	private chainId?: number;

	root: HTMLElement;

	/**
	 * Elements ignored by screen reader when trap is active
	 */
	private hiddenElements: HTMLElement[] = [];

	constructor(root: HTMLElement) {
		this.root = root;
	}

	private static getLast = () => {
		const { chain } = TrapScreenReader;
		return chain.tailId ? chain.get(chain.tailId).data : undefined;
	};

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
			}

			sibling = sibling.nextSibling as HTMLElement;
		}
	};

	private hide = () => {
		let currentEl = this.root;

		// Stop at the body level for regular pages
		// And stop at shadow root
		while (currentEl !== document.body && currentEl.parentElement) {
			this.hideSiblingsFromScreenReader(currentEl);
			currentEl = currentEl.parentElement as HTMLElement;
		}
	};

	private restore = () => {
		this.hiddenElements.forEach((el) => {
			el.removeAttribute("aria-hidden");
		});
		this.hiddenElements = [];
	};

	release = () => {
		if (!this.chainId) return;

		const wasLast = TrapScreenReader.chain.isLast(this.chainId);

		this.restore();
		TrapScreenReader.chain.remove(this.chainId);
		this.chainId = undefined;

		if (wasLast) TrapScreenReader.getLast()?.hide();
	};

	trap = () => {
		this.release();

		TrapScreenReader.getLast()?.restore();
		this.chainId = TrapScreenReader.chain.add(this);
		this.hide();
	};
}

export default TrapScreenReader;
