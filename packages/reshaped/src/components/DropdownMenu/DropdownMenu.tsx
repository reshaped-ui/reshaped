"use client";

import React from "react";

import { useFlyoutContext } from "@/components/Flyout";
import Icon from "@/components/Icon";
import MenuItem from "@/components/MenuItem";
import Popover from "@/components/Popover";
import useHotkeys from "@/hooks/useHotkeys";
import useRTL from "@/hooks/useRTL";
import * as keys from "@/constants/keys";
import IconChevronRight from "@/icons/ChevronRight";
import { DropdownMenuProvider, useDropdownMenu } from "./DropdownMenu.context";
import type * as T from "./DropdownMenu.types";
import s from "./DropdownMenu.module.css";

const DropdownMenuSubContext = React.createContext<React.RefObject<T.Instance> | null>(null);
const DropdownMenuSubTriggerContext = React.createContext<boolean>(false);
/**
 * Keeps the menu open after selecting an item, used by components built on top of DropdownMenu
 * For example, Select with multiple selection
 */
export const DropdownMenuKeepOpenContext = React.createContext<boolean>(false);

const DropdownMenu: React.FC<T.Props> = (props) => {
	const {
		children,
		position = "bottom-start",
		triggerType = "click",
		trapFocusMode = "action-menu",
		size,
		submenuTriggerType,
		borderRadius,
		...popoverProps
	} = props;
	const { borderRadius: parentBorderRadius } = useDropdownMenu();
	const resolvedBorderRadius = borderRadius ?? parentBorderRadius ?? "medium";

	return (
		<DropdownMenuProvider
			size={size}
			submenuTriggerType={submenuTriggerType}
			borderRadius={resolvedBorderRadius}
		>
			<Popover
				{...popoverProps}
				position={position}
				borderRadius={resolvedBorderRadius}
				padding={1}
				trapFocusMode={trapFocusMode}
				triggerType={triggerType}
			>
				{children}
			</Popover>
		</DropdownMenuProvider>
	);
};

export const DropdownMenuContent: React.FC<T.ContentProps> = (props) => {
	const { children, attributes, className } = props;
	const { flyout } = useFlyoutContext();
	const subMenuInstance = React.useContext(DropdownMenuSubContext);
	const [rtl] = useRTL();
	const { ref } = useHotkeys<HTMLDivElement>(
		{
			[rtl ? keys.RIGHT : keys.LEFT]: () => {
				subMenuInstance?.current?.close();
			},
		},
		[subMenuInstance?.current],
		{
			disabled: flyout.status === "idle",
			ref: attributes?.ref as React.RefObject<HTMLDivElement | null>,
		}
	);

	const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
		/**
		 * React events bubble through the portal, so item clicks would reach the components
		 * the menu is rendered in, like a clickable card. Wrappers inside the content still get them
		 */
		e.stopPropagation();
		attributes?.onClick?.(e);
	};

	return (
		<Popover.Content
			className={className}
			attributes={{ ...attributes, ref, onClick: handleClick }}
		>
			{children}
		</Popover.Content>
	);
};

export const DropdownMenuSection: React.FC<T.SectionProps> = (props) => {
	const { children } = props;

	return (
		// oxlint-disable-next-line jsx-a11y/prefer-tag-over-role
		<div className={s.section} role="group">
			{children}
		</div>
	);
};

export const DropdownMenuItem: React.FC<T.ItemProps> = (props) => {
	const { onClick, size, borderRadius } = props;
	const { handleClose } = useFlyoutContext();
	const { size: menuSize, borderRadius: menuBorderRadius } = useDropdownMenu();
	const subTriggerContext = React.useContext(DropdownMenuSubTriggerContext);
	const keepOpen = React.useContext(DropdownMenuKeepOpenContext);

	const handleClick = (e: React.MouseEvent<HTMLElement> | React.KeyboardEvent<HTMLElement>) => {
		/**
		 * Don't close the menu when clicking on a trigger of a submenu
		 */
		if (handleClose && !subTriggerContext && !keepOpen) {
			handleClose({ closeParents: true, reason: "item-selection" });
		}
		if (onClick) onClick(e);
	};

	return (
		<MenuItem
			{...props}
			size={size ?? menuSize}
			// Large menus leave the radius to the item size, so small items keep the small radius
			borderRadius={borderRadius ?? (menuBorderRadius === "large" ? undefined : "small")}
			focusIndicator="highlight"
			roundedCorners
			className={[s.item, props.className]}
			attributes={{ role: "menuitem", ...props.attributes }}
			onClick={handleClick}
		/>
	);
};

export const DropdownMenuSubMenu: React.FC<T.SubMenuProps> = (props) => {
	const {
		children,
		position = "end-top",
		contentGap = 0.5,
		triggerType,
		...dropdownMenuProps
	} = props;
	const { submenuTriggerType } = useDropdownMenu();
	const dropdownMenuRef = React.useRef<T.Instance>(null);

	return (
		<DropdownMenuSubContext.Provider value={dropdownMenuRef}>
			<DropdownMenu
				{...dropdownMenuProps}
				triggerType={triggerType ?? submenuTriggerType ?? "hover"}
				position={position}
				contentGap={contentGap}
				instanceRef={dropdownMenuRef}
			>
				{children}
			</DropdownMenu>
		</DropdownMenuSubContext.Provider>
	);
};

export const DropdownMenuSubTriggerItem: React.FC<T.SubTriggerProps> = (props) => {
	const { children, attributes, ...menuItemProps } = props;
	const subMenuInstance = React.useContext(DropdownMenuSubContext);
	const [rtl] = useRTL();
	const { ref } = useHotkeys(
		{
			[rtl ? keys.LEFT : keys.RIGHT]: () => {
				subMenuInstance?.current?.open();
			},
		},
		[],
		{ ref: attributes?.ref, preventDefault: true }
	);

	return (
		<DropdownMenuItem
			{...menuItemProps}
			attributes={{ ...attributes, ref: ref as React.RefObject<HTMLButtonElement> }}
			endSlot={<Icon autoWidth svg={IconChevronRight} className={s.arrow} />}
		>
			{children}
		</DropdownMenuItem>
	);
};

export const DropdownMenuSubTrigger: React.FC<T.SubTriggerProps> = (props) => {
	const { attributes, ...menuItemProps } = props;

	return (
		<DropdownMenuSubTriggerContext.Provider value={true}>
			<Popover.Trigger>
				{(triggerAttributes) => {
					return (
						<DropdownMenuSubTriggerItem
							{...menuItemProps}
							attributes={{
								...attributes,
								...triggerAttributes,
							}}
						/>
					);
				}}
			</Popover.Trigger>
		</DropdownMenuSubTriggerContext.Provider>
	);
};

DropdownMenu.displayName = "DropdownMenu";
DropdownMenuContent.displayName = "DropdownMenu.Content";
DropdownMenuSection.displayName = "DropdownMenu.Section";
DropdownMenuItem.displayName = "DropdownMenu.Item";
DropdownMenuSubMenu.displayName = "DropdownMenu.SubMenu";
DropdownMenuSubTrigger.displayName = "DropdownMenu.SubTrigger";

export default DropdownMenu;
