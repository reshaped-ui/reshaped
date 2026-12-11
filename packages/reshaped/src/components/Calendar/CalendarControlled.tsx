"use client";

import React from "react";
import { classNames } from "@reshaped/utilities";

import View from "@/components/View";
import { onNextFrame } from "@/utilities/animation";
import type * as T from "./Calendar.types";
import {
	applyNavigationBounds,
	setMonthTo,
	setMonthToNext,
	setMonthToPrevious,
	setYearToNext,
	setYearToPrevious,
} from "./Calendar.utils";
import CalendarControls from "./CalendarControls";
import CalendarMonth from "./CalendarMonth";
import CalendarYear from "./CalendarYear";
import useCalendarHeightAnimation from "./useCalendarHeightAnimation";
import useCalendarKeyboardNavigation from "./useCalendarKeyboardNavigation";
import s from "./Calendar.module.css";

const CalendarControlled: React.FC<T.ControlledProps & T.BaseProps> = (props) => {
	const {
		value,
		onChange,
		defaultMonth,
		month,
		onMonthChange,
		min,
		max,
		range,
		firstWeekDay,
		selectedDates,
		disabledDates,
		monthsToRender = 1,
		renderMonthLabel,
		renderSelectedMonthLabel,
		renderWeekDay,
		previousMonthAriaLabel,
		previousYearAriaLabel,
		nextMonthAriaLabel,
		nextYearAriaLabel,
		monthSelectionAriaLabel,
		renderMonthAriaLabel,
		renderDateAriaLabel,
		renderDateSlot,
		renderDateValue,
	} = props;

	const [selectionMode, setSelectionMode] = React.useState<T.SelectionMode>("date");
	const [monthDate, setMonthDate] = React.useState(month || defaultMonth || new Date());
	const [hoveredDate, setHoveredDate] = React.useState<Date | null>(null);
	const monthTitleRef = React.useRef<HTMLButtonElement>(null);
	const prevSelectionModeRef = React.useRef<typeof selectionMode>(selectionMode);
	const bounds = applyNavigationBounds({ date: monthDate, min, max });
	const selectionRootRef = React.useRef<HTMLDivElement>(null);

	const handlePreviousClick = () => {
		if (selectionMode === "month") {
			const updatedMonth = setYearToPrevious(monthDate);

			onMonthChange?.({ date: updatedMonth });
			if (month === undefined) setMonthDate(updatedMonth);

			return;
		}

		const updatedMonth = setMonthToPrevious(monthDate);

		onMonthChange?.({ date: updatedMonth });
		if (month === undefined) setMonthDate(updatedMonth);
	};

	const handleNextClick = () => {
		if (selectionMode === "month") {
			const updatedMonth = setYearToNext(monthDate);

			onMonthChange?.({ date: updatedMonth });
			if (month === undefined) setMonthDate(updatedMonth);

			return;
		}

		const updatedMonth = setMonthToNext(monthDate);

		onMonthChange?.({ date: updatedMonth });
		if (month === undefined) setMonthDate(updatedMonth);
	};

	const handleMonthTitleClick = () => {
		setSelectionMode("month");
	};

	const handleMonthClick = (i: number) => {
		const updatedMonth = setMonthTo(monthDate, i);

		onMonthChange?.({ date: updatedMonth });
		if (month === undefined) setMonthDate(updatedMonth);

		setSelectionMode("date");
	};

	const handleDateHover = (date: Date) => {
		setHoveredDate(date);
	};

	const handleDateHoverEnd = (date: Date) => {
		if (hoveredDate && +hoveredDate === +date) setHoveredDate(null);
	};

	React.useEffect(() => {
		if (selectionMode === "date" && selectionMode !== prevSelectionModeRef.current) {
			onNextFrame(() => {
				monthTitleRef.current?.focus();
			});
		}

		prevSelectionModeRef.current = selectionMode;
	}, [selectionMode]);

	/**
	 * Handle rendering in controlled mode
	 */
	React.useEffect(() => {
		if (!month) return;
		setMonthDate(month);
	}, [month]);

	useCalendarKeyboardNavigation({
		monthDate,
		rootRef: selectionRootRef,
		changeToNextMonth: handleNextClick,
		changeToPreviousMonth: handlePreviousClick,
		// Each row has 7 days in date selection and 3 months in month
		verticalDelta: selectionMode === "date" ? 7 : 3,
		min,
		max,
	});

	const heightAnimation = useCalendarHeightAnimation({
		rootRef: selectionRootRef,
		monthDate,
		selectionMode,
	});

	return (
		<View gap={2}>
			<View direction="row" gap={4}>
				{Array.from({ length: selectionMode === "date" ? monthsToRender : 1 }).map((_, index) => {
					const hidePrevious = bounds.isFirstMonth || (monthsToRender > 0 && index > 0);
					const hideNext =
						bounds.isLastMonth ||
						(selectionMode === "date" && monthsToRender > 0 && index < monthsToRender - 1);
					const currentMonthDate = new Date(monthDate);

					currentMonthDate.setMonth(currentMonthDate.getMonth() + index);

					return (
						<View.Item grow key={index}>
							<CalendarControls
								renderSelectedMonthLabel={renderSelectedMonthLabel}
								monthDate={currentMonthDate}
								selectionMode={selectionMode}
								hidePrevious={hidePrevious}
								hideNext={hideNext}
								monthTitleRef={index === 0 ? monthTitleRef : undefined}
								onMonthTitleClick={handleMonthTitleClick}
								onNextClick={handleNextClick}
								onPreviousClick={handlePreviousClick}
								previousMonthAriaLabel={previousMonthAriaLabel}
								previousYearAriaLabel={previousYearAriaLabel}
								nextMonthAriaLabel={nextMonthAriaLabel}
								nextYearAriaLabel={nextYearAriaLabel}
								monthSelectionAriaLabel={monthSelectionAriaLabel}
								monthsToRender={monthsToRender}
							/>
						</View.Item>
					);
				})}
			</View>

			<View
				direction="row"
				gap={4}
				className={classNames(s.container, heightAnimation.animated && s["container--animated"])}
				attributes={{ ref: selectionRootRef, onTransitionEnd: heightAnimation.onTransitionEnd }}
			>
				{selectionMode === "date" &&
					Array.from({ length: monthsToRender }).map((_, index) => {
						const currentMonthDate = new Date(monthDate);
						currentMonthDate.setMonth(currentMonthDate.getMonth() + index);

						return (
							<View.Item grow key={index}>
								<CalendarMonth
									date={currentMonthDate}
									value={value}
									onChange={onChange}
									min={min}
									max={max}
									range={range}
									firstWeekDay={firstWeekDay}
									hoveredDate={hoveredDate}
									selectedDates={selectedDates}
									disabledDates={disabledDates}
									onDateHover={handleDateHover}
									onDateHoverEnd={handleDateHoverEnd}
									renderWeekDay={renderWeekDay}
									renderDateAriaLabel={renderDateAriaLabel}
									renderDateSlot={renderDateSlot}
									renderDateValue={renderDateValue}
								/>
							</View.Item>
						);
					})}

				{selectionMode === "month" && (
					<CalendarYear
						monthDate={monthDate}
						onMonthClick={handleMonthClick}
						renderMonthLabel={renderMonthLabel}
						renderMonthAriaLabel={renderMonthAriaLabel}
						min={min}
						max={max}
					/>
				)}
			</View>
		</View>
	);
};

CalendarControlled.displayName = "CalendarControlled";

export default CalendarControlled;
