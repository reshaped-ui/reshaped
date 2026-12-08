import { forwardRef } from "react";
import { classNames } from "@reshaped/utilities";

import Actionable, { type ActionableRef } from "@/components/Actionable";
import Icon from "@/components/Icon";
import View from "@/components/View";
import { responsiveClassNames, responsivePropDependency } from "@/utilities/props";
import type * as T from "./MenuItem.types";
import s from "./MenuItem.module.css";

const MenuItem = forwardRef<ActionableRef, T.Props>((props, ref) => {
	const {
		icon,
		startSlot,
		endSlot,
		children,
		color = "primary",
		selected,
		highlighted,
		focusIndicator = "outline",
		disabled,
		onClick,
		href,
		size = "medium",
		borderRadius,
		stopPropagation,
		as,
		render,
		className,
		attributes,
	} = props;
	const rootClassNames = classNames(
		s.root,
		className,
		responsiveClassNames(s, "--size", size),
		borderRadius && s[`--radius-${borderRadius}`],
		color && s[`--color-${color}`],
		selected && s["--selected"],
		disabled && s["--disabled"],
		highlighted && s["--highlighted"],
		focusIndicator === "highlight" && s["--focus-highlight"]
	);
	const gapSize = responsivePropDependency(size, (size) => {
		if (size === "large") return 3;
		if (size === "small") return 1.5;
		return 2;
	});
	const iconSize = responsivePropDependency(size, (size) => {
		if (size === "large") return 5;
		if (size === "small") return 3.5;
		return 4;
	});

	return (
		<Actionable
			disabled={disabled}
			className={rootClassNames}
			attributes={{ ...attributes, "data-rs-aligner-target": true }}
			onClick={onClick}
			href={href}
			ref={ref}
			as={as}
			stopPropagation={stopPropagation}
			render={render}
		>
			<View direction="row" gap={gapSize} align="center">
				{icon && <Icon svg={icon} className={s.icon} size={iconSize} />}
				{!icon && startSlot}
				{children && (
					<View.Item grow className={s.content}>
						{children}
					</View.Item>
				)}
				{endSlot}
			</View>
		</Actionable>
	);
});

MenuItem.displayName = "MenuItem";

export default MenuItem;
