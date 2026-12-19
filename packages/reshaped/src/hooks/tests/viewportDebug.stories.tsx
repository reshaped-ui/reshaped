import React from "react";

import useVirtualKeyboard from "@/hooks/useVirtualKeyboard";

/**
 * Temporary: readout of the viewport values on a device, to be removed before the PR is merged.
 * Lines mark where each viewport ends, so a screenshot shows them against the browser bars and the keyboard
 */
export default {
	title: "Debug/Viewport",
	parameters: { chromatic: { disableSnapshot: true } },
};

const units = ["100vh", "100dvh", "100svh", "100lvh"];
const insets = ["top", "bottom", "left", "right"];
const colors = ["#ff5252", "#40c4ff", "#69f0ae", "#ffd740", "#e040fb"];

const measure = () => {
	const probe = document.createElement("div");
	probe.style.cssText = "position:fixed;top:0;left:0;width:0;visibility:hidden;pointer-events:none";
	document.body.appendChild(probe);
	const read = (height: string) => {
		probe.style.height = height;
		return probe.getBoundingClientRect().height;
	};
	const values: Record<string, number> = {};

	units.forEach((unit) => (values[unit] = read(unit)));
	insets.forEach((side) => (values[`env ${side}`] = read(`env(safe-area-inset-${side}, 0px)`)));
	probe.style.cssText += ";height:100%";
	values["fixed 100%"] = probe.getBoundingClientRect().height;
	probe.remove();

	const viewport = window.visualViewport;

	return {
		...values,
		"screen.height": window.screen.height,
		innerHeight: window.innerHeight,
		"html clientHeight": document.documentElement.clientHeight,
		scrollY: window.scrollY,
		"vv height": viewport?.height ?? 0,
		"vv offsetTop": viewport?.offsetTop ?? 0,
		"vv pageTop": viewport?.pageTop ?? 0,
		"vv scale": viewport?.scale ?? 0,
		standalone: Number(window.matchMedia("(display-mode: standalone)").matches),
	};
};

const round = (value: number) => Math.round(value * 100) / 100;

const Line = (props: { index: number; label: string; top: string }) => (
	<div
		style={{
			position: "fixed",
			top: props.top,
			left: 0,
			right: 0,
			height: 0,
			borderTop: `2px solid ${colors[props.index]}`,
			transform: "translateY(-2px)",
			zIndex: 10,
			pointerEvents: "none",
		}}
	>
		<span
			style={{
				position: "absolute",
				bottom: 2,
				left: `${4 + props.index * 19}%`,
				font: "10px/1 monospace",
				padding: 2,
				color: "#000",
				background: colors[props.index],
			}}
		>
			{props.label}
		</span>
	</div>
);

export const viewport = {
	name: "viewport",
	render: () => {
		const keyboard = useVirtualKeyboard();
		const [values, setValues] = React.useState<Record<string, number>>({});
		const [locked, setLocked] = React.useState(false);

		React.useEffect(() => {
			const update = () => setValues(measure());
			const timer = setInterval(update, 250);

			update();
			return () => clearInterval(timer);
		}, []);

		React.useEffect(() => {
			document.documentElement.style.overflow = locked ? "hidden" : "";
			return () => {
				document.documentElement.style.overflow = "";
			};
		}, [locked]);

		const all = { ...values, "keyboard height": keyboard.height, "keyboard top": keyboard.top };
		const visibleBottom = (values["vv offsetTop"] ?? 0) + (values["vv height"] ?? 0);

		return (
			<div style={{ height: 3000, font: "12px/1.5 monospace" }}>
				<div
					style={{
						position: "fixed",
						top: 0,
						left: 0,
						right: 0,
						zIndex: 11,
						padding: 8,
						color: "#fff",
						background: "rgb(0 0 0 / 85%)",
						display: "grid",
						gridTemplateColumns: "1fr 1fr",
						columnGap: 12,
					}}
				>
					{Object.entries(all).map(([key, value]) => (
						<div key={key} style={{ display: "flex", justifyContent: "space-between" }}>
							<span>{key}</span>
							<b>{round(value)}</b>
						</div>
					))}
					<input
						placeholder="tap to open the keyboard"
						style={{ gridColumn: "1 / -1", marginTop: 8, font: "16px monospace", padding: 6 }}
					/>
					<label style={{ gridColumn: "1 / -1", marginTop: 8 }}>
						<input type="checkbox" checked={locked} onChange={(e) => setLocked(e.target.checked)} />{" "}
						lock the page scroll
					</label>
				</div>

				<Line index={0} label="fixed bottom" top="100%" />
				<Line index={1} label="dvh" top="100dvh" />
				<Line index={2} label="svh" top="100svh" />
				<Line index={3} label="lvh" top="100lvh" />
				<Line index={4} label="visible" top={`${visibleBottom}px`} />
			</div>
		);
	},
};
