"use client";

import React from "react";
import { classNames } from "@reshaped/utilities";

import Text from "@/components/Text";
import Theme from "@/components/Theme";
import type * as T from "./Slider.types";
import { getPrecision } from "./Slider.utilities";
import s from "./Slider.module.css";

const SliderThumb = React.forwardRef<HTMLDivElement, T.ThumbProps>((props, ref) => {
	const {
		name,
		value,
		disabled,
		active,
		position,
		max,
		min,
		step,
		onChange,
		onDragStart,
		renderValue,
		tooltipRef,
		inputRef,
		orientation,
		inputAttributes,
	} = props;
	const thumbClassNames = classNames(s.thumb, active && s["thumb--active"]);
	// Steps are counted from min, so its decimals are a part of the value too
	const precision = Math.max(getPrecision(step), getPrecision(min));
	const tooltipValue = renderValue ? renderValue({ value }) : value.toFixed(precision);

	const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		onChange(+e.target.value, { native: true });
	};

	return (
		<>
			<input
				{...inputAttributes}
				className={s.input}
				type="range"
				name={name}
				value={value}
				onChange={handleChange}
				disabled={disabled}
				max={max}
				min={min}
				step={step}
				aria-orientation={orientation}
				ref={inputRef}
			/>
			<div
				ref={ref}
				className={thumbClassNames}
				onMouseDown={onDragStart}
				onTouchStart={onDragStart}
				style={{ "--ts-slider-thumb-position": `${position}%` } as React.CSSProperties}
				aria-hidden="true"
			>
				{renderValue !== false && (
					<Theme colorMode="inverted">
						<Text
							variant="caption-1"
							weight="medium"
							className={s.tooltip}
							attributes={{ ref: tooltipRef }}
						>
							{tooltipValue}
						</Text>
					</Theme>
				)}
			</div>
		</>
	);
});

SliderThumb.displayName = "SliderThumb";

export default SliderThumb;
