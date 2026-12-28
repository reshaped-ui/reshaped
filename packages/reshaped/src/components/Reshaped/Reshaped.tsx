"use client";

import React from "react";
import { classNames } from "@reshaped/utilities";
import { handOverIOSKeyboardPan, subscribeVirtualKeyboard } from "@reshaped/utilities/internal";

import { GlobalColorMode, PrivateTheme } from "@/components/Theme";
import { useGlobalColorMode } from "@/components/Theme/useTheme";
import { ToastProvider } from "@/components/Toast";
import { SingletonHotkeysProvider } from "@/hooks/_internal/useSingletonHotkeys";
import { SingletonKeyboardModeProvider } from "@/hooks/_internal/useSingletonKeyboardMode";
import { SingletonRTLProvider } from "@/hooks/_internal/useSingletonRTL";
import { SingletonViewportProvider } from "@/hooks/_internal/useSingletonViewport";
import { trackTouch } from "@/utilities/touch";
import type * as T from "./Reshaped.types";
import "./Reshaped.css";
import s from "./Reshaped.module.css";

const Reshaped: React.FC<T.Props> = (props) => {
	const {
		theme,
		defaultTheme = "slate",
		colorMode,
		defaultColorMode,
		defaultViewport,
		defaultRTL,
		scoped,
		className,
	} = props;
	const rootClassNames = classNames(s.root, className);
	const scopeRef = React.useRef<HTMLDivElement>(null);
	const parentGlobalColorMode = useGlobalColorMode();

	// Pages scrolling inside their own container can't be scrolled back from the pan iOS adds for the keyboard,
	// with or without an open modal locking the page scroll
	React.useEffect(() => handOverIOSKeyboardPan(), []);
	// Keyboard is tracked before any overlay is opened, so an overlay opened after a field was blurred
	// waits for the keyboard that started sliding out or was already reported closed
	React.useEffect(() => subscribeVirtualKeyboard(() => {}), []);
	// Touches are tracked before any tooltip is mounted, since its trigger can be rendered as a result of a touch
	React.useEffect(() => trackTouch(), []);

	return (
		<SingletonRTLProvider defaultRTL={defaultRTL}>
			<SingletonKeyboardModeProvider>
				<SingletonHotkeysProvider>
					<GlobalColorMode
						defaultMode={defaultColorMode || parentGlobalColorMode.mode || "light"}
						mode={colorMode}
						scopeRef={!!parentGlobalColorMode && scoped ? scopeRef : undefined}
					>
						<PrivateTheme
							name={theme}
							defaultName={defaultTheme}
							className={rootClassNames}
							scoped={scoped}
							scopeRef={!!parentGlobalColorMode && scoped ? scopeRef : undefined}
						>
							<SingletonViewportProvider defaultViewport={defaultViewport}>
								<ToastProvider>{props.children}</ToastProvider>
							</SingletonViewportProvider>
						</PrivateTheme>
					</GlobalColorMode>
				</SingletonHotkeysProvider>
			</SingletonKeyboardModeProvider>
		</SingletonRTLProvider>
	);
};

Reshaped.displayName = "Reshaped";

export default Reshaped;
