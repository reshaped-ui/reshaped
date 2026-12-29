"use client";

import React from "react";
import ReactDOM from "react-dom";

import Theme from "@/components/Theme";
import useIsomorphicLayoutEffect from "@/hooks/useIsomorphicLayoutEffect";
import useToggle from "@/hooks/useToggle";
import type * as T from "./Portal.types";
import s from "./Portal.module.css";

const PortalScopeContext = React.createContext<T.Context>({} as T.Context);

export const usePortalScope = () => {
	return React.useContext(PortalScopeContext);
};

/** Components opened from an overlay that is closed but kept mounted are closed together with it */
export const useScopedActive = (active?: boolean) => {
	const scope = usePortalScope();
	return scope.hidden ? false : active;
};

/**
 * Disclaimer: Works only for components that don't show the portal immediately
 * That gives Portal time to receive scope on first render
 */
const Portal: React.FC<T.Props> = (props) => {
	const { children, targetRef, colorMode } = props;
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
		ReactDOM.createPortal(<Theme colorMode={colorMode}>{children}</Theme>, targetEl),
		// Make sure this element doesn't affect components using :last-child when their children use portals
		!mountedToggle.active && <div ref={rootRef} className={s.root} key="root" />,
	];
};

export function PortalScope(props: T.ScopeProps<HTMLDivElement>): React.ReactNode {
	const { children, scopeRef, hidden } = props;
	const parentScope = usePortalScope();
	const internalRef = React.useRef<HTMLDivElement>(null);
	const ref = scopeRef || internalRef;
	const scopeHidden = hidden || parentScope.hidden;
	// Memoized to only update the components opened from the scope when its visibility changes
	const value = React.useMemo(() => ({ scopeRef: ref, hidden: scopeHidden }), [ref, scopeHidden]);

	return <PortalScopeContext.Provider value={value}>{children(ref)}</PortalScopeContext.Provider>;
}

Portal.displayName = "Portal";
PortalScope.displayName = "PortalScope";

export default Portal;
