import { createContext } from "react";

/** Whether the overlays opened here can be positioned on the page, false inside the overlays that are fixed or contained */
export const OverlayPageContext = createContext(true);
