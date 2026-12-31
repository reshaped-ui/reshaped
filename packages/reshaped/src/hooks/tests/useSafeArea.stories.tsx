import React from "react";
import { getSafeAreaBounds } from "@reshaped/utilities/internal";

import Button from "@/components/Button";
import TextField from "@/components/TextField";
import View from "@/components/View";
import useIsomorphicLayoutEffect from "@/hooks/useIsomorphicLayoutEffect";
import useSafeArea from "@/hooks/useSafeArea";
import useScrollLock from "@/hooks/useScrollLock";
import useToggle from "@/hooks/useToggle";
import Placeholder from "@/utilities/storybook/Placeholder";

/**
 * Made for checking the hook on touch devices and in simulators, where the on-screen keyboard and the safe areas are available.
 * Open the stories in a separate tab, since the safe areas aren't passed to the Storybook iframe
 */
export default {
	title: "Hooks/useSafeArea",
	parameters: {
		chromatic: { disableSnapshot: true },
	},
};

const GAP = 8;

const Values = () => {
	const { top, right, bottom, left } = useSafeArea();

	return <>{`top ${top}, right ${right}, bottom ${bottom}, left ${left}`}</>;
};

const useLockedPage = (locked?: boolean) => {
	const { lockScroll, unlockScroll } = useScrollLock();

	React.useEffect(() => {
		if (!locked) return;

		lockScroll();
		return () => unlockScroll();
	}, [locked, lockScroll, unlockScroll]);
};

const PageContent = () => (
	<View gap={4}>
		{Array.from({ length: 12 }, (_, index) => (
			<Placeholder key={index} h={160} minW={0}>
				Page content {index + 1}
			</Placeholder>
		))}
	</View>
);

const Fixed = (props: { locked?: boolean }) => {
	const { locked } = props;
	const safeArea = useSafeArea();
	const toggle = useToggle(true);
	useLockedPage(locked && toggle.active);

	return (
		<View padding={4} gap={4}>
			<Button onClick={toggle.activate}>Open</Button>
			<PageContent />

			{toggle.active && (
				<View
					position="fixed"
					backgroundColor="primary"
					borderRadius="medium"
					padding={4}
					justify="space-between"
					attributes={{
						"data-testid": "rectangle",
						style: {
							top: safeArea.top + GAP,
							right: safeArea.right + GAP,
							bottom: safeArea.bottom + GAP,
							left: safeArea.left + GAP,
							overflow: "auto",
							zIndex: "var(--rs-z-index-fixed)",
						},
					}}
				>
					<TextField name="top" placeholder="Top field" />
					<Values />
					<Button color="media" onClick={toggle.deactivate}>
						Close
					</Button>
					<TextField name="bottom" placeholder="Bottom field" />
				</View>
			)}
		</View>
	);
};

const HEIGHT = 300;

const FieldWithFlyout = (props: { name: string }) => {
	const { name } = props;
	const safeArea = useSafeArea();
	const { active, activate, deactivate } = useToggle();
	const triggerRef = React.useRef<HTMLDivElement>(null);
	const [position, setPosition] = React.useState({ side: "bottom", height: HEIGHT });

	useIsomorphicLayoutEffect(() => {
		if (!active) return;

		const update = () => {
			const trigger = triggerRef.current!.getBoundingClientRect();
			const bounds = getSafeAreaBounds();
			const above = trigger.top - bounds.top - GAP * 2;
			const below = bounds.top + bounds.height - trigger.bottom - GAP * 2;
			const side = below >= HEIGHT || below >= above ? "bottom" : "top";

			setPosition({ side, height: Math.min(HEIGHT, side === "top" ? above : below) });
		};

		update();
		window.addEventListener("scroll", update);
		return () => window.removeEventListener("scroll", update);
	}, [active, safeArea]);

	return (
		<View position="relative" attributes={{ ref: triggerRef }}>
			<TextField
				name={name}
				placeholder={`${name} field`}
				inputAttributes={{ onFocus: activate, onBlur: deactivate }}
			/>
			{active && (
				<View
					position="absolute"
					backgroundColor="primary"
					borderRadius="medium"
					padding={4}
					zIndex={10}
					attributes={{
						"data-testid": "rectangle",
						style: {
							[position.side === "top" ? "bottom" : "top"]: `calc(100% + ${GAP}px)`,
							insetInline: 0,
							height: position.height,
							overflow: "hidden",
						},
					}}
				>
					<Values />
				</View>
			)}
		</View>
	);
};

/** Page is as tall as the viewport and its fields scroll in their own container, the outline shows its visible area */
const ScrollContainer = (props: { locked?: boolean }) => {
	const { locked } = props;
	const safeArea = useSafeArea();
	useLockedPage(locked);

	return (
		<>
			<View position="absolute" inset={0} height="100dvh" overflow="auto">
				<View padding={4} gap={4}>
					{Array.from({ length: 20 }, (_, index) => (
						<TextField key={index} name={`${index + 1}`} placeholder={`Field ${index + 1}`} />
					))}
				</View>
			</View>
			<View
				position="fixed"
				align="end"
				attributes={{
					style: {
						top: safeArea.top,
						right: safeArea.right,
						bottom: safeArea.bottom,
						left: safeArea.left,
						outline: "2px solid var(--rs-color-border-primary)",
						outlineOffset: -2,
						pointerEvents: "none",
						zIndex: "var(--rs-z-index-fixed)",
					},
				}}
			>
				<View backgroundColor="primary" padding={2}>
					<Values />
				</View>
			</View>
		</>
	);
};

export const modal = {
	name: "modal, page scroll locked",
	render: () => <Fixed locked />,
};

export const fixed = {
	name: "fixed, page scrolls",
	render: () => <Fixed />,
};

export const flyout = {
	name: "flyout, page scrolls",
	render: () => (
		<View padding={4} gap={4}>
			<FieldWithFlyout name="Top" />
			<Placeholder h={360} minW={0} />
			<FieldWithFlyout name="Middle" />
			<PageContent />
			<FieldWithFlyout name="Bottom" />
		</View>
	),
};

export const flyoutShortPage = {
	name: "flyout, page doesn't scroll",
	render: () => (
		<View position="fixed" inset={0} padding={4} justify="space-between">
			<FieldWithFlyout name="Top" />
			<FieldWithFlyout name="Bottom" />
		</View>
	),
};

export const scrollContainer = {
	name: "scroll container, page doesn't scroll",
	render: () => <ScrollContainer />,
};

export const scrollContainerLocked = {
	name: "scroll container, page scroll locked",
	render: () => <ScrollContainer locked />,
};
