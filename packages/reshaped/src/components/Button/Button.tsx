import { forwardRef } from "react";
import React from "react";
import { classNames } from "@reshaped/utilities";

import Actionable, { type ActionableRef } from "@/components/Actionable";
import Icon from "@/components/Icon";
import Loader from "@/components/Loader";
import { responsiveClassNames, responsivePropDependency } from "@/utilities/props";
import type * as T from "./Button.types";
import s from "./Button.module.css";

const Button = forwardRef<ActionableRef, T.Props>((props, ref) => {
	const {
		variant = "solid",
		color = "neutral",
		raised,
		highlighted,
		fullWidth,
		loading,
		loadingAriaLabel,
		disabled,
		type,
		href,
		size = "medium",
		children,
		rounded,
		onClick,
		icon,
		endIcon,
		stopPropagation,
		as,
		render,
		className,
		attributes,
	} = props;
	const iconOnly = (icon || endIcon) && !children;
	const rootClassName = classNames(
		s.root,
		className,
		color && s[`--color-${color}`],
		variant && s[`--variant-${variant}`],
		responsiveClassNames(s, "--size", size),
		responsiveClassNames(s, "--full-width", fullWidth),
		raised && variant !== "ghost" && color !== "media" && s["--raised"],
		rounded && s["--rounded"],
		disabled && s["--disabled"],
		loading && s["--loading"],
		highlighted && s["--highlighted"],
		iconOnly && s["--icon-only"]
	);

	const renderIcon = (position: "start" | "end") => {
		const isStartValid = position === "start" && icon;
		const isEndValid = position === "end" && endIcon;
		const isInvalid = !(isStartValid || isEndValid);

		if (isInvalid) return null;

		const iconClassName = classNames(s.icon, position === "end" && s["--icon-position-end"]);
		const iconSize = responsivePropDependency(size, (size) => {
			if (size === "large") return 5;
			if (size === "xlarge") return 6;
			if (size === "small") return 3.5;
			return 4;
		});

		return (
			<Icon
				className={iconClassName}
				svg={(position === "start" ? icon : endIcon)!}
				size={iconSize}
				autoWidth
			/>
		);
	};

	const loaderSize = responsivePropDependency(size, (size) => {
		if (size === "xlarge") return "medium";
		if (size === "small") return "xsmall";
		return "small";
	});

	return (
		<Actionable
			disabled={disabled || loading}
			className={rootClassName}
			attributes={{
				...attributes,
				"data-rs-aligner-target": true,
			}}
			type={type}
			onClick={onClick}
			href={href}
			ref={ref}
			as={as}
			stopPropagation={stopPropagation}
			render={render}
		>
			{loading && (
				<div className={s.loader}>
					<Loader
						color="inherit"
						size={loaderSize}
						attributes={{ "aria-label": loadingAriaLabel }}
					/>
				</div>
			)}
			{renderIcon("start")}
			{children && (
				<span className={s.text}>
					{React.Children.map(children, (child) => {
						if (typeof child === "string") {
							return <span className={s.label}>{child}</span>;
						}

						return child;
					})}
				</span>
			)}
			{renderIcon("end")}
			{["outline", "ghost"].includes(variant) && <span className={s.highlight} />}
		</Actionable>
	);
});

Button.displayName = "Button";

export default Button;
