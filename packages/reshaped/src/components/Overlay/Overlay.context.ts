import { createContext } from "react";

/**
 * Whether the overlays opened here can be positioned on the page instead of being fixed to the viewport.
 * Overlays are rendered inside the overlay they're opened from, so they can't leave it when it's fixed or contained
 */
export const OverlayPageContext = createContext(true);
