"use client";

import {
	createContext,
	useCallback,
	useContext,
	useEffect,
	useMemo,
	useState,
	useRef,
	type FC,
} from "react";
import { classNames } from "@reshaped/utilities";

import { useScopedActive } from "@/components/_private/Portal";
import Overlay, { type OverlayInstance } from "@/components/Overlay";
import { OverlayPageContext } from "@/components/Overlay/Overlay.context";
import Text from "@/components/Text";
import useElementId from "@/hooks/useElementId";
import useResponsiveClientValue from "@/hooks/useResponsiveClientValue";
import { responsiveClassNames, responsiveVariables } from "@/utilities/props";
import type * as T from "./Modal.types";
import useModalDrag from "./useModalDrag";
import useModalStack, { setModalStackDragging, STACKABLE_POSITIONS } from "./useModalStack";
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
		active: passedActive,
		keepMounted,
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
		trapFocusMode,
		containerRef,
		contained,
		overlayClassName,
		className,
		attributes,
	} = props;
	const id = useElementId();
	const active = useScopedActive(passedActive);
	const clientPosition = resolvePosition(useResponsiveClientValue(position)!);
	const [titleMounted, setTitleMounted] = useState(false);
	const [subtitleMounted, setSubtitleMounted] = useState(false);
	const internalRootRef = useRef<HTMLDivElement>(null);
	const rootRef = attributes?.ref || internalRootRef;
	const overlayRef = useRef<OverlayInstance>(null);
	const edgeRef = useRef<HTMLDivElement>(null);
	const shouldBeContained = containerRef && contained !== false;
	const attachedToBottom = clientPosition === "bottom" && !shouldBeContained;
	// Requires the overlay to be rendered on the page with a locked scroll.
	// Side modals use it for the bottom modals opened from them, Safari keeps their color while a fixed overlay is open
	const behindToolbar =
		useContext(OverlayPageContext) &&
		clientPosition !== "center" &&
		!transparentOverlay &&
		!containerRef;
	// Modals attached to the screen edges on touch devices animate like the native sheets
	const touch = typeof navigator !== "undefined" && navigator.maxTouchPoints > 0;
	const sheet = touch && STACKABLE_POSITIONS.includes(clientPosition);
	const stack = useModalStack({
		id,
		active,
		position: clientPosition,
		container: (shouldBeContained && containerRef.current) || null,
		rootRef,
	});
	// Modal stacked in front of another modal slides in over the overlay of the modal behind it
	const blurred = blurredOverlay && !stack.nested;
	const { dragging, touchRef, handleTouchStart, handleTransitionEnd } = useModalDrag({
		position: clientPosition,
		rootRef,
		overlayRef,
		edgeRef,
		active,
		containerRef,
		transparentOverlay,
		disabled: disableSwipeGesture,
		onClose,
		// Modals stacked behind this modal follow its swipe gesture
		onDraggingChange: (dragging) => setModalStackDragging(id, dragging),
	});

	const { ref: stackRef } = stack;
	const handleRef = useCallback(
		(el: HTMLDivElement | null) => {
			stackRef(el);
			touchRef(el);
		},
		[stackRef, touchRef]
	);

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
			trapFocusMode={trapFocusMode}
			active={active}
			keepMounted={keepMounted}
			transparent={transparentOverlay}
			blurred={blurred}
			overflow={clientPosition === "center" ? "auto" : "hidden"}
			className={[
				// Modal stays opaque while it's moving and only the backdrop fades,
				// except for the blur that is applied to the overlay itself
				sheet && (blurred ? s["overlay--sheet-fade"] : s["overlay--sheet"]),
				stack.nested && s["overlay--nested"],
				clientPosition === "center" && s["overlay--center"],
				overlayClassName,
			]}
			backdropClassName={[sheet && s["overlay--sheet-fade"], stack.nested && s["backdrop--nested"]]}
			contained={contained}
			containerRef={containerRef}
			attributes={{
				onTouchStart: handleTouchStart,
				"data-rs-overlay-behind-toolbar": behindToolbar || undefined,
			}}
		>
			{({ active }) => {
				const rootClassNames = classNames(
					s.root,
					className,
					active && s["--active"],
					sheet && s["--sheet"],
					dragging && s["--dragging"],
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

				return (
					<Context.Provider value={value}>
						{/* Rendered before the modal so it stays behind it */}
						{active && attachedToBottom && !behindToolbar && (
							<div className={s.edge} ref={edgeRef} aria-hidden="true" />
						)}
						<div
							{...attributes}
							style={
								{
									...responsiveVariables("--rs-modal-size", size),
									...responsiveVariables("--rs-modal-p", padding),
									"--rs-modal-drag": "0px",
								} as React.CSSProperties
							}
							aria-labelledby={titleMounted ? `${id}-title` : undefined}
							aria-describedby={subtitleMounted ? `${id}-subtitle` : undefined}
							aria-label={ariaLabel || attributes?.["aria-label"]}
							className={rootClassNames}
							// Page behind the modal stays reachable when the focus isn't trapped
							aria-modal={trapFocusMode === false ? undefined : "true"}
							// oxlint-disable-next-line jsx-a11y/prefer-tag-over-role
							role="dialog"
							tabIndex={!autoFocus ? -1 : undefined}
							ref={handleRef}
							onTransitionEnd={handleTransitionEnd}
						>
							<OverlayPageContext.Provider value={behindToolbar}>
								{children}
							</OverlayPageContext.Provider>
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
