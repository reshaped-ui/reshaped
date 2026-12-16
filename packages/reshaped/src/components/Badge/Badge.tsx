"use client";

import React, { forwardRef } from "react";
import { classNames } from "@reshaped/utilities";

import Actionable, { type ActionableProps, type ActionableRef } from "@/components/Actionable";
import Icon from "@/components/Icon";
import Text from "@/components/Text";
import useIsomorphicLayoutEffect from "@/hooks/useIsomorphicLayoutEffect";
import IconClose from "@/icons/Close";
import BadgeContainerContext from "./Badge.context";
import type * as T from "./Badge.types";
import s from "./Badge.module.css";

const Badge = forwardRef<ActionableRef, T.Props>((props, ref) => {
	const {
		children,
		color,
		rounded,
		size = "medium",
		icon,
		endIcon,
		variant,
		hidden,
		highlighted,
		href,
		onClick,
		onDismiss,
		dismissAriaLabel,
		className,
		attributes,
		as,
	} = props;
	const rootRef = React.useRef<ActionableRef>(null);
	const containerRef = React.useContext(BadgeContainerContext);
	const isActionable = !!(onClick || href);
	const iconSize = {
		small: 3,
		medium: 3.5,
		large: 4,
	}[size];
	const hasText = children !== undefined && children !== null;
	const empty = !hasText && !icon && !endIcon;
	const rootClassName = classNames(
		s.root,
		className,
		rounded && s["--rounded"],
		hidden && s["--hidden"],
		size && s[`--size-${size}`],
		color && s[`--color-${color}`],
		variant && s[`--variant-${variant}`],
		isActionable && s["--actionable"],
		highlighted && s["--highlighted"],
		empty && s["--empty"]
	);

	React.useImperativeHandle(ref, () => rootRef.current!);

	// Pass the badge size to Badge.Container for the cutout mask, border box size ignores the badge transforms
	useIsomorphicLayoutEffect(() => {
		const badgeEl = rootRef.current;
		if (!containerRef || !badgeEl) return;

		const resizeObserver = new ResizeObserver(([entry]) => {
			// Resolved here since child layout effects run before the parent container ref is attached on mount
			const containerEl = containerRef.current;
			if (!containerEl) return;

			const { inlineSize, blockSize } = entry.borderBoxSize[0];

			containerEl.style.setProperty("--rs-badge-width", `${inlineSize}px`);
			containerEl.style.setProperty("--rs-badge-height", `${blockSize}px`);
		});

		resizeObserver.observe(badgeEl);
		return () => resizeObserver.disconnect();
	}, [containerRef]);

	const handleDismiss: ActionableProps["onClick"] = (e) => {
		// Prevent the parent Actionable from handling the click,
		// including following the link when the badge is rendered as one
		e.preventDefault();
		e.stopPropagation();
		onDismiss?.();
	};

	return (
		<Actionable
			onClick={onClick}
			href={href}
			className={rootClassName}
			attributes={attributes}
			ref={rootRef}
			as={as}
			touchHitbox={isActionable}
		>
			<span className={s.content}>
				{icon && <Icon svg={icon} autoWidth size={iconSize} className={s.icon} />}
				{hasText && (
					<Text
						as="span"
						variant={size === "large" ? "body-2" : "caption-1"}
						weight="medium"
						className={s.text}
						attributes={{
							"aria-hidden": hidden ? "true" : undefined,
						}}
					>
						{children}
					</Text>
				)}
				{endIcon && <Icon svg={endIcon} autoWidth size={iconSize} className={s.icon} />}
				{onDismiss && (
					<Actionable
						onClick={handleDismiss}
						className={s.dismiss}
						as="span"
						attributes={{ "aria-label": dismissAriaLabel }}
						touchHitbox
					>
						<Icon svg={IconClose} size={iconSize} className={s.dismissIcon} />
					</Actionable>
				)}
			</span>
		</Actionable>
	);
});

Badge.displayName = "Badge";

export default Badge;
