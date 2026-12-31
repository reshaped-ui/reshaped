export const getPrecision = (value: number) => {
	const floatPart = value.toString().split(".")[1];
	return floatPart?.length || 0;
};

export const applyStepToValue = (value: number, step: number, min: number, max: number) => {
	// Handle javascript floats manually with string conversion
	const precision = Math.max(getPrecision(step), getPrecision(min));
	const toPrecision = (result: number) => Number(result.toFixed(precision));

	// Steps are counted from min and never go past max, the same way the native range input does it
	const clamped = Math.max(min, Math.min(max, value));
	// Float division can end up just below a half, for example 0.35 / 0.1
	const stepCount = Math.round(Number(((clamped - min) / step).toFixed(6)));
	const result = toPrecision(min + stepCount * step);

	return result > max ? toPrecision(result - step) : result;
};

export const getDragCoord = ({
	event,
	vertical,
}: {
	event: MouseEvent | TouchEvent;
	vertical?: boolean;
}) => {
	if (vertical) {
		if (event instanceof MouseEvent) return event.clientY;
		return event.changedTouches[0].clientY;
	}

	if (event instanceof MouseEvent) return event.clientX;
	return event.changedTouches[0].clientX;
};

/**
 * Workaround for changing a hidden input value with triggering
 * React input onChange and form onChange handlers
 *
 * Based on https://stackoverflow.com/a/60378508
 */
export const triggerChangeEvent = (el: HTMLInputElement, value: string) => {
	const nativeInputValueSetter = Object!.getOwnPropertyDescriptor(
		window.HTMLInputElement.prototype,
		"value"
	)!.set;

	nativeInputValueSetter!.call(el, value);
	el.dispatchEvent(new Event("change", { bubbles: true }));
};
