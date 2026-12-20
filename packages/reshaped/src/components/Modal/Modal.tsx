"use client";

import { createContext, useContext, useEffect, useMemo, useState, useRef, type FC } from "react";
import { classNames } from "@reshaped/utilities";

import { type OverlayInstance } from "@/components/Overlay";
import { PrivateOverlay as Overlay } from "@/components/Overlay/Overlay";
import Text from "@/components/Text";
import useElementId from "@/hooks/useElementId";
import useResponsiveClientValue from "@/hooks/useResponsiveClientValue";
import useRTL from "@/hooks/useRTL";
import { responsiveClassNames, responsiveVariables } from "@/utilities/props";
import type * as T from "./Modal.types";
import useModalSheet from "./useModalSheet";
import useModalStack, { trackModalStack, STACKABLE_POSITIONS } from "./useModalStack";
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

/** Deprecated "full-screen" position falls back to the "end" side drawer */
const resolvePosition = (position: T.Position | "full-screen") =>
	position === "full-screen" ? "end" : position;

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
	const clientPosition = resolvePosition(useResponsiveClientValue(position)!);
	const [titleMounted, setTitleMounted] = useState(false);
	const [subtitleMounted, setSubtitleMounted] = useState(false);
	const internalRootRef = useRef<HTMLDivElement>(null);
	const rootRef = attributes?.ref || internalRootRef;
	const overlayRef = useRef<OverlayInstance>(null);
	const scrollerRef = useRef<HTMLDivElement>(null);
	const shouldBeContained = containerRef && contained !== false;
	const [rtl] = useRTL();
	// Modals attached to the screen edges slide in and out with native scrolling, so they can be swiped away
	const swipeable = STACKABLE_POSITIONS.includes(clientPosition);
	// Swipeable modals rendered over the viewport are positioned against the document, see Overlay
	const documentAnchored = swipeable && !containerRef;
	// Stacked modals attached to the screen edges on touch devices animate slower, like the native sheets
	const touch = typeof navigator !== "undefined" && navigator.maxTouchPoints > 0;
	const sheet = touch && swipeable;
	const stack = useModalStack({
		id,
		active,
		position: clientPosition,
		container: (shouldBeContained && containerRef.current) || null,
		rootRef,
	});
	// Modal stacked in front of another modal slides in over the overlay of the modal behind it
	const blurred = blurredOverlay && !stack.nested;
	const swipe = useModalSheet({
		id,
		enabled: swipeable,
		position: clientPosition,
		rtl,
		active,
		disabled: disableSwipeGesture,
		documentAnchored,
		transparentOverlay,
		scrollerRef,
		rootRef,
		overlayRef,
		onClose,
		// Modals stacked behind this modal follow it while it's scrolling
		onScroll: () => trackModalStack(id),
	});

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
			// Swipeable modals blur the page with the backdrop, so the blur follows the backdrop opacity
			blurred={blurred && !swipeable}
			overflow={clientPosition === "center" ? "auto" : "hidden"}
			className={overlayClassName}
			backdropClassName={[
				swipeable && s["backdrop--sheet"],
				swipeable && blurred && s["backdrop--blurred"],
				swipe.timeline && s["backdrop--timeline"],
				stack.nested && s["backdrop--nested"],
			]}
			backdropStyle={swipe.backdropStyle}
			onEnter={swipeable ? swipe.onEnter : undefined}
			onExit={swipeable ? swipe.onExit : undefined}
			anchor={documentAnchored ? "document" : undefined}
			contained={contained}
			containerRef={containerRef}
		>
			{({ active }) => {
				const rootClassNames = classNames(
					s.root,
					className,
					active && s["--active"],
					sheet && s["--sheet"],
					swipe.timeline && s["--timeline"],
					stack.stacked && s["--stacked"],
					overflow && s[`--overflow-${overflow}`],
					shouldBeContained && s["--contained"],
					responsiveClassNames(
						s,
						(value) => `--position-${resolvePosition(value as T.Position | "full-screen")}`,
						position,
						{ excludeValueFromClassName: true }
					)
				);

				/**
				 * Swipeable modals are rendered in a stage scrolled in and out of their frame,
				 * the structure is kept for the other positions with display: contents,
				 * so changing the position doesn't mount the modal content again
				 */
				const frameClassNames = classNames(
					s.frame,
					swipeable && s["frame--swipeable"],
					documentAnchored && s["frame--document"],
					transparentOverlay && s["frame--click-through"]
				);
				const scrollerClassNames = classNames(
					s.scroller,
					swipeable && s[`scroller--${swipe.axis}`],
					swipeable && swipe.side === "left" && s["scroller--before"],
					disableSwipeGesture && s["scroller--locked"]
				);

				return (
					<Context.Provider value={value}>
						<div
							className={frameClassNames}
							style={swipeable ? swipe.frameStyle : undefined}
							ref={swipe.frameRef}
							data-rs-modal-frame
							data-rs-overlay-outside
						>
							<div
								className={scrollerClassNames}
								ref={scrollerRef}
								data-rs-gesture-scroll={swipeable || undefined}
								data-rs-overlay-outside
							>
								{swipeable && (
									<div className={classNames(s.snap, s["snap--start"])} data-rs-overlay-outside />
								)}
								<div
									className={s.stage}
									// Scroll container is always left-to-right, so the modal gets the document direction back
									style={swipeable ? { direction: rtl ? "rtl" : "ltr" } : undefined}
									data-rs-modal-stage
									data-rs-overlay-outside
								>
									<div
										{...attributes}
										style={
											{
												...responsiveVariables("--rs-modal-size", size),
												...responsiveVariables("--rs-modal-p", padding),
												...swipe.rootStyle,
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
										ref={stack.ref}
									>
										{children}
									</div>
								</div>
								{swipeable && (
									<div className={classNames(s.snap, s["snap--end"])} data-rs-overlay-outside />
								)}
							</div>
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
