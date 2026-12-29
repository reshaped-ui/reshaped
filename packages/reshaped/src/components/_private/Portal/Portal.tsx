"use client";

import React from "react";
import ReactDOM from "react-dom";

import { PrivateTheme } from "@/components/Theme";
import useIsomorphicLayoutEffect from "@/hooks/useIsomorphicLayoutEffect";
import useToggle from "@/hooks/useToggle";
import type * as T from "./Portal.types";
import s from "./Portal.module.css";

const PortalScopeContext = React.createContext<T.Context>({} as T.Context);

export const usePortalScope = () => {
	return React.useContext(PortalScopeContext);
};

/**
 * Disclaimer: Works only for components that don't show the portal immediately
 * That gives Portal time to receive scope on first render
 */
const Portal: React.FC<T.Props> = (props) => {
	const { children, targetRef, colorMode, hidden } = props;
	const mountedToggle = useToggle();
	const rootRef = React.useRef<HTMLDivElement>(null);
	const shadowRootRef = React.useRef<ShadowRoot | null>(null);

	/**
	 * Root element is removed after mount, so the detected shadow root is stored
	 * to keep rendering into it on the next renders
	 */
	const rootNode = rootRef.current?.getRootNode();
	if (rootNode instanceof ShadowRoot) shadowRootRef.current = rootNode;
	const defaultTargetEl = shadowRootRef.current ?? document.body;

	/**
	 * Check for parent portal to render inside it
	 * To avoid z-index issues
	 * Example:
	 * Dropdown rendered on the page should render under the modal
	 * Dropdown inside the modal should render above it
	 */
	const portal = usePortalScope();
	const nextScopeRef = targetRef || portal.scopeRef;

	const targetEl = nextScopeRef?.current || defaultTargetEl;

	useIsomorphicLayoutEffect(() => {
		mountedToggle.activate();
		return () => mountedToggle.deactivate();
	}, []);

	/* Preserve the current theme when rendered in body */
	return [
		ReactDOM.createPortal(
			<PrivateTheme colorMode={colorMode} hidden={hidden}>
				{children}
			</PrivateTheme>,
			targetEl
		),
		// Make sure this element doesn't affect components using :last-child when their children use portals
		!mountedToggle.active && <div ref={rootRef} className={s.root} key="root" />,
	];
};

export function PortalScope(props: T.ScopeProps<HTMLDivElement>): React.ReactNode {
	const { children, scopeRef, hidden } = props;
	const parentScope = usePortalScope();
	const internalRef = React.useRef<HTMLDivElement>(null);
	const ref = scopeRef || internalRef;

	return (
		<PortalScopeContext.Provider value={{ scopeRef: ref, hidden: hidden || parentScope.hidden }}>
			{children(ref)}
		</PortalScopeContext.Provider>
	);
}

Portal.displayName = "Portal";
PortalScope.displayName = "PortalScope";

export default Portal;
