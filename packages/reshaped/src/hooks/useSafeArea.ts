"use client";

import React from "react";
import { getSafeArea, type SafeArea, subscribeSafeArea } from "@reshaped/utilities/internal";

const serverSafeArea: SafeArea = { top: 0, right: 0, bottom: 0, left: 0 };
const getServerSafeArea = () => serverSafeArea;

/**
 * Returns how far each edge of the viewport is from its visible area, in px.
 * Combines the safe area of the device, the on-screen keyboard and the visible area moved by the browser to reveal a field,
 * so `position: fixed` elements inset by the returned values are never covered.
 * Sides are physical, like in css `env(safe-area-inset-*)`, and don't change in RTL.
 * Device safe area is only available on the pages using `viewport-fit=cover`
 */
const useSafeArea = () =>
	React.useSyncExternalStore(subscribeSafeArea, getSafeArea, getServerSafeArea);

export default useSafeArea;
