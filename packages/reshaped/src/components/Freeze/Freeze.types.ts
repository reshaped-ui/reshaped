import type React from "react";

export type Props = {
	/**
	 * Stop committing updates to the children and keep their last rendered output on the screen.
	 * Their state keeps updating while frozen and the latest render is shown once it's turned off
	 */
	frozen: boolean;
	/** Node for inserting children, rendered in a wrapper that doesn't affect their layout */
	children?: React.ReactNode;
};

export type State = {
	/** Frozen render was committed, children stay suspended until unfrozen */
	committed?: boolean;
	/** Frozen render wasn't committed in time, children render without freezing */
	expired?: boolean;
	pending?: Promise<void>;
};
