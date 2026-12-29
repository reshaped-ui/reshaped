import React from "react";

import { ThemeProps } from "@/components/Theme";

export type Props = {
	children?: React.ReactNode;
	targetRef?: React.RefObject<HTMLElement | ShadowRoot | null>;
	colorMode?: ThemeProps["colorMode"];
	/** Keep the children in the dom but hide them from the page */
	hidden?: boolean;
};

export type ScopeProps<T extends HTMLElement> = {
	scopeRef?: React.RefObject<T | null>;
	/** Content of the scope is mounted but hidden, so the components opened from it should be closed */
	hidden?: boolean;
	children: (ref: React.RefObject<T | null>) => React.ReactNode;
};

export type Context = {
	scopeRef: React.RefObject<HTMLElement | null>;
	hidden?: boolean;
};
