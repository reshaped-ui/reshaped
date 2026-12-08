"use client";

import React from "react";

import Button, { type ButtonProps } from "@/components/Button";
import Icon from "@/components/Icon";
import Text from "@/components/Text";
import View from "@/components/View";
import type * as T from "./Toast.types";
import s from "./Toast.module.css";

const defaultActionProps: Partial<ButtonProps> = {
	variant: "ghost",
	size: "small",
	color: "inherit",
};

const Toast: React.FC<T.Props> = (props) => {
	const {
		text,
		children,
		color = "neutral",
		orientation = "horizontal",
		icon,
		title,
		actionsSlot,
		startSlot,
		className,
		attributes,
	} = props;
	const isVertical = orientation === "vertical";
	let actions: React.ReactNode[] = [];

	if (actionsSlot) {
		actions = Array.isArray(actionsSlot) ? actionsSlot : [actionsSlot];
	}

	const textContent = (title || text) && (
		<React.Fragment>
			{title && (
				<Text variant="body-2" weight="semibold" as="h3">
					{title}
				</Text>
			)}
			<Text variant="body-2" as="p" color={title ? "neutral-faded" : undefined}>
				{text}
			</Text>
		</React.Fragment>
	);

	return (
		<View
			padding={4}
			direction="row"
			gap={3}
			align={isVertical || title ? "start" : "center"}
			className={[s.content, className]}
			attributes={attributes}
		>
			{icon && <Icon size={5} svg={icon} color={color === "neutral" ? undefined : color} />}
			{startSlot && !icon && <View.Item>{startSlot}</View.Item>}

			<View.Item grow>
				<View
					direction={isVertical ? "column" : "row"}
					align={isVertical ? "start" : "center"}
					gap={3}
				>
					<View.Item grow>
						{textContent && children ? (
							<View gap={0.5}>
								{textContent}
								<View gap={3}>{children}</View>
							</View>
						) : (
							textContent || children
						)}
					</View.Item>

					{actions.length > 0 && (
						// Negative margins keep the buttons from increasing the toast size
						// and align the edge button text with the toast content
						<Button.Aligner side={isVertical ? ["start", "block"] : ["end", "block"]}>
							<div className={s.actions}>
								{actions.map((slot, index) => {
									if (!React.isValidElement<ButtonProps>(slot) || slot.type !== Button) {
										return <React.Fragment key={index}>{slot}</React.Fragment>;
									}

									return <Button {...defaultActionProps} {...slot.props} key={slot.key ?? index} />;
								})}
							</div>
						</Button.Aligner>
					)}
				</View>
			</View.Item>
		</View>
	);
};

Toast.displayName = "Toast";

export default Toast;
