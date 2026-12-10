import React from "react";

import Button from "../packages/reshaped/src/components/Button";
import DropdownMenu from "../packages/reshaped/src/components/DropdownMenu";
import Hidden from "../packages/reshaped/src/components/Hidden";
import Icon from "../packages/reshaped/src/components/Icon";
import Reshaped from "../packages/reshaped/src/components/Reshaped";
import Text from "../packages/reshaped/src/components/Text";
import { useTheme } from "../packages/reshaped/src/components/Theme";
import View from "../packages/reshaped/src/components/View";
import useRTL from "../packages/reshaped/src/hooks/useRTL";
import IconCheckmark from "../packages/reshaped/src/icons/Checkmark";
import "../packages/reshaped/src/themes/slate/theme.css";
import "../packages/reshaped/src/themes/figma/theme.css";
import "../packages/reshaped/src/themes/fragments/twitter/theme.css";

const THEME_STORAGE_KEY = "__reshaped-theme";
const MODE_STORAGE_KEY = "__reshaped-mode";
const getStoredTheme = () => localStorage.getItem(THEME_STORAGE_KEY) || "slate";
const getStoredColorMode = () => localStorage.getItem(MODE_STORAGE_KEY) || "dark";

/**
 * Storybook unmounts the story on every navigation and the root Reshaped provider removes
 * its theme attributes from <html> on unmount. Until the next story mounts, the page has no theme
 * and flashes with the default white background, so we keep the attributes on <html> between stories.
 */
let persistRootTheme = true;
const rootThemeAttributes = ["data-rs-theme", "data-rs-color-mode"];

const applyRootTheme = () => {
	const rootEl = document.documentElement;

	if (!rootEl.hasAttribute("data-rs-theme")) rootEl.setAttribute("data-rs-theme", getStoredTheme());
	if (!rootEl.hasAttribute("data-rs-color-mode")) {
		rootEl.setAttribute("data-rs-color-mode", getStoredColorMode());
	}
};

new MutationObserver(() => {
	if (persistRootTheme) applyRootTheme();
}).observe(document.documentElement, { attributeFilter: rootThemeAttributes });
applyRootTheme();

const ThemeSwitch = () => {
	const { invertColorMode, colorMode, setRootTheme, theme } = useTheme();
	const [rtl, setRTL] = useRTL();

	const handleThemeChange = (theme) => {
		setRootTheme(theme);
		localStorage.setItem(THEME_STORAGE_KEY, theme);
	};

	const handleModeChange = () => {
		invertColorMode();
		localStorage.setItem(MODE_STORAGE_KEY, colorMode === "dark" ? "light" : "dark");
	};

	return (
		<View
			direction="row"
			align="center"
			gap={2}
			position="fixed"
			zIndex={99}
			insetBottom={2}
			insetEnd={2}
			attributes={{ dir: "ltr", "data-chromatic": "ignore" }}
		>
			<Text variant="caption-1" weight="medium">
				<Hidden hide={{ s: false, m: true }} as="span">
					S
				</Hidden>
				<Hidden hide={{ s: true, m: false, l: true }} as="span">
					M
				</Hidden>
				<Hidden hide={{ s: true, l: false, xl: true }} as="span">
					L
				</Hidden>
				<Hidden hide={{ s: true, xl: false }} as="span">
					XL
				</Hidden>
			</Text>

			<Button onClick={() => setRTL(!rtl)} size="small">
				Toggle direction
			</Button>
			<Button onClick={handleModeChange} size="small">
				Toggle mode
			</Button>

			<DropdownMenu position="top-end" fallbackPositions={[]}>
				<DropdownMenu.Trigger>
					{(attributes) => (
						<Button attributes={attributes} size="small">
							Switch theme
						</Button>
					)}
				</DropdownMenu.Trigger>
				<DropdownMenu.Content>
					<DropdownMenu.Item
						onClick={() => handleThemeChange("slate")}
						endSlot={
							theme === "slate" ? <Icon svg={IconCheckmark} color="primary" size={5} /> : undefined
						}
					>
						Slate
					</DropdownMenu.Item>

					<DropdownMenu.Item
						onClick={() => handleThemeChange("figma")}
						endSlot={
							theme === "figma" ? <Icon svg={IconCheckmark} color="primary" size={5} /> : undefined
						}
					>
						Figma
					</DropdownMenu.Item>
				</DropdownMenu.Content>
			</DropdownMenu>
		</View>
	);
};

const reshapedDecorator = (Story, { parameters }) => {
	if (parameters.disableWrapper) {
		// Stories without the wrapper render their own provider and expect a clean <html>
		if (persistRootTheme) {
			persistRootTheme = false;
			rootThemeAttributes.forEach((name) => document.documentElement.removeAttribute(name));
		}

		return <Story />;
	}

	persistRootTheme = true;
	applyRootTheme();

	return (
		<React.StrictMode>
			<Reshaped defaultTheme={getStoredTheme()} defaultColorMode={getStoredColorMode()}>
				<View paddingBottom={10}>
					<Story />
				</View>
				<ThemeSwitch />
			</Reshaped>
		</React.StrictMode>
	);
};

const preview = {
	decorators: [reshapedDecorator],
	parameters: {
		actions: {
			disable: true,
		},

		options: {
			storySort: {
				order: ["Components", "Utility components", "Hooks", "Utilities", "Internal"],
			},
		},

		docs: {
			codePanel: true,
		},
	},
};

export const parameters = {
	layout: "fullscreen",
	a11y: {
		config: {
			rules: [
				{
					id: "region",
					enabled: true,
				},
			],
		},
	},
};

export default preview;
