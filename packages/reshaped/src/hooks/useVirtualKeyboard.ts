"use client";

import React from "react";
import {
	getVirtualKeyboard,
	subscribeVirtualKeyboard,
	type VirtualKeyboard,
} from "@reshaped/utilities/internal";

const serverKeyboard: VirtualKeyboard = { height: 0, top: 0 };
const getServerKeyboard = () => serverKeyboard;

/**
 * Returns the area the on-screen keyboard covers at the bottom of the viewport:
 * its `height`, 0 when the keyboard is closed or when the browser resizes the layout to fit above it,
 * and its `top` edge in the layout viewport, in the coordinates of `getBoundingClientRect()` and fixed positioning.
 * When the browser pans the visible area within the layout viewport, the keyboard is lower by `visualViewport.offsetTop`.
 * The bottom safe area the keyboard covers is counted once
 */
const useVirtualKeyboard = () =>
	React.useSyncExternalStore(subscribeVirtualKeyboard, getVirtualKeyboard, getServerKeyboard);

export default useVirtualKeyboard;
