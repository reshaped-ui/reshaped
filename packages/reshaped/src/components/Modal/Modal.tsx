"use client";

import { createContext, useContext, useEffect, useMemo, useState, useRef, type FC } from "react";
import { classNames } from "@reshaped/utilities";

import Overlay, { type OverlayInstance } from "@/components/Overlay";
import Text from "@/components/Text";
import useElementId from "@/hooks/useElementId";
import useIsomorphicLayoutEffect from "@/hooks/useIsomorphicLayoutEffect";
import useResponsiveClientValue from "@/hooks/useResponsiveClientValue";
import { responsiveClassNames, responsiveVariables } from "@/utilities/props";
import type * as T from "./Modal.types";
import useModalDrag from "./useModalDrag";
import useModalStack, { setModalStackDragging, setModalStackProgress } from "./useModalStack";
import s from "./Modal.module.css";

const Context = createContext<T.Context>({
	id: "",
	titleMounted: false,
	setTitleMounted: () => {},
	subtitleMounted: false,
	setSubtitleMounted: () => {},
});
const useModal = () => useContext(Context);

export const ModalTitle: FC<T.TitleProps> = (props) => {
	const { children } = props;
	const { id, setTitleMounted } = useModal();

	useEffect(() => {
		setTitleMounted(true);
		return () => setTitleMounted(false);
	}, [setTitleMounted]);

	return (
		<Text variant="featured-6" weight="bold" attributes={{ id: `${id}-title` }}>
			{children}
		</Text>
	);
};

export const ModalSubtitle: FC<T.SubtitleProps> = (props) => {
	const { children } = props;
	const { id, setSubtitleMounted } = useModal();

	useEffect(() => {
		setSubtitleMounted(true);
		return () => setSubtitleMounted(false);
	}, [setSubtitleMounted]);

	return (
		<Text variant="body-2" color="neutral-faded" attributes={{ id: `${id}-subtitle` }}>
			{children}
		</Text>
	);
};

const Modal: FC<T.Props> = (props) => {
	const {
		children,
		onClose,
		onAfterClose,
		onAfterOpen,
		active,
		size,
		padding = 4,
		position = "center",
		overflow,
		transparentOverlay,
		blurredOverlay,
		ariaLabel,
		autoFocus = true,
		disableSwipeGesture,
		disableCloseOnOutsideClick,
		containerRef,
		contained,
		overlayClassName,
		className,
		attributes,
	} = props;
	const id = useElementId();
	const clientPosition = useResponsiveClientValue(position)!;
	const [titleMounted, setTitleMounted] = useState(false);
	const [subtitleMounted, setSubtitleMounted] = useState(false);
	const internalRootRef = useRef<HTMLDivElement>(null);
	const rootRef = attributes?.ref || internalRootRef;
	const overlayRef = useRef<OverlayInstance>(null);
	const edgeRef = useRef<HTMLDivElement>(null);
	const shouldBeContained = containerRef && contained !== false;
	// Modals attached to the screen edges on touch devices animate like the native sheets
	const touch = typeof navigator !== "undefined" && navigator.maxTouchPoints > 0;
	const sheet = touch && ["bottom", "start", "end"].includes(clientPosition);
	const stack = useModalStack({
		id,
		active,
		position: clientPosition,
		container: (shouldBeContained && containerRef.current) || null,
		rootRef,
	});
	const stacked = stack.depth > 0;
	// Content of the modal fades out while it's stacked and fades back in once the modals in front of it are closed
	const [stackParent, setStackParent] = useState(false);
	if (stacked && !stackParent) setStackParent(true);
	if (!active && stackParent) setStackParent(false);

	const { dragging, handleTouchStart, handleTransitionEnd } = useModalDrag({
		position: clientPosition,
		rootRef,
		overlayRef,
		edgeRef,
		active,
		containerRef,
		transparentOverlay,
		disabled: disableSwipeGesture,
		onClose,
		onProgress: (progress) => setModalStackProgress(id, progress),
		onDraggingChange: (dragging) => setModalStackDragging(id, dragging),
	});

	/**
	 * Center modal stacked behind another modal gets its height, which can't be animated from the auto height.
	 * Its current height is applied first and is removed once it animates back to its own height
	 */
	useIsomorphicLayoutEffect(() => {
		const el = rootRef.current;
		if (!el) return;

		const { style } = el;

		// Responsive position changed while the modal was stacked
		if (clientPosition !== "center") {
			style.removeProperty("height");
			return;
		}

		if (stacked) {
			if (!style.height) {
				style.height = `${el.offsetHeight}px`;
				el.getBoundingClientRect();
			}

			style.height = `${stack.front.height}px`;
			return;
		}

		if (!style.height) return;

		const stackHeight = style.height;
		style.removeProperty("height");
		const height = el.offsetHeight;
		style.height = stackHeight;
		el.getBoundingClientRect();
		style.height = `${height}px`;
	}, [stacked, stack.front.height, clientPosition, rootRef]);

	const handleRootTransitionEnd = (e: React.TransitionEvent<HTMLDivElement>) => {
		handleTransitionEnd(e);

		if (e.propertyName !== "height" || e.currentTarget !== e.target || stacked) return;
		e.currentTarget.style.removeProperty("height");
	};

	const value = useMemo(
		() => ({
			titleMounted,
			setTitleMounted,
			subtitleMounted,
			setSubtitleMounted,
			id,
		}),
		[id, subtitleMounted, titleMounted]
	);

	return (
		<Overlay
			instanceRef={overlayRef}
			onClose={onClose}
			onAfterClose={onAfterClose}
			onAfterOpen={onAfterOpen}
			disableCloseOnClick={disableCloseOnOutsideClick}
			active={active}
			transparent={transparentOverlay}
			blurred={blurredOverlay}
			overflow={clientPosition === "center" ? "auto" : "hidden"}
			className={[
				// Modal stays opaque while it's moving and only the backdrop fades,
				// except for the blur that is applied to the overlay itself
				sheet && (blurredOverlay ? s["overlay--sheet-fade"] : s["overlay--sheet"]),
				overlayClassName,
			]}
			// Modal stacked in front of another modal uses the backdrop of the modal behind it
			backdropClassName={[sheet && s["overlay--sheet-fade"], stack.nested && s["overlay--nested"]]}
			contained={contained}
			containerRef={containerRef}
			attributes={{
				onTouchStart: handleTouchStart,
			}}
		>
			{({ active }) => {
				const rootClassNames = classNames(
					s.root,
					className,
					active && s["--active"],
					sheet && s["--sheet"],
					dragging && s["--dragging"],
					stacked && s["--stacked"],
					stackParent && s["--stack-parent"],
					overflow && s[`--overflow-${overflow}`],
					shouldBeContained && s["--contained"],
					responsiveClassNames(s, "--position", position)
				);

				return (
					<Context.Provider value={value}>
						{/* Rendered before the modal so it stays behind it */}
						{active && clientPosition === "bottom" && !shouldBeContained && (
							<div className={s.edge} ref={edgeRef} aria-hidden="true" />
						)}
						<div
							{...attributes}
							style={
								{
									...responsiveVariables("--rs-modal-size", size),
									...responsiveVariables("--rs-modal-p", padding),
									"--rs-modal-drag": "0px",
									...(stacked && {
										"--rs-modal-stack-depth": stack.depth,
										"--rs-modal-stack-width": `${stack.front.width}px`,
										"--rs-modal-stack-height": `${stack.front.height}px`,
										"--rs-modal-stack-next-width": `${stack.next.width}px`,
										"--rs-modal-stack-next-height": `${stack.next.height}px`,
										"--rs-modal-stack-own-height": `${stack.own.height}px`,
									}),
								} as React.CSSProperties
							}
							aria-labelledby={titleMounted ? `${id}-title` : undefined}
							aria-describedby={subtitleMounted ? `${id}-subtitle` : undefined}
							aria-label={ariaLabel || attributes?.["aria-label"]}
							className={rootClassNames}
							aria-modal="true"
							// oxlint-disable-next-line jsx-a11y/prefer-tag-over-role
							role="dialog"
							tabIndex={!autoFocus ? -1 : undefined}
							ref={rootRef}
							onTransitionEnd={handleRootTransitionEnd}
						>
							{children}
						</div>
					</Context.Provider>
				);
			}}
		</Overlay>
	);
};

Modal.displayName = "Modal";
ModalTitle.displayName = "Modal.Title";
ModalSubtitle.displayName = "Modal.Subtitle";

export default Modal;
