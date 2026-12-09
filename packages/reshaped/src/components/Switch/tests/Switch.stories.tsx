import { StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import Button from "@/components/Button";
import DropdownMenu from "@/components/DropdownMenu";
import Switch from "@/components/Switch";
import View from "@/components/View";
import { Example } from "@/utilities/storybook";

export default {
	title: "Components/Switch",
	component: Switch,
	parameters: {
		iframe: {
			url: "https://reshaped.so/docs/components/switch",
		},
	},
};

export const size = () => (
	<Example>
		<Example.Item title="size: small">
			<Switch name="active" size="small" inputAttributes={{ "aria-label": "test switch" }} />
		</Example.Item>
		<Example.Item title="size: medium">
			<Switch name="active" size="medium" inputAttributes={{ "aria-label": "test switch" }} />
		</Example.Item>
		<Example.Item title="size: large">
			<Switch name="active" size="large" inputAttributes={{ "aria-label": "test switch" }} />
		</Example.Item>
		<Example.Item title="size: responsive, s: small, m: large">
			<Switch
				name="active"
				size={{ s: "small", m: "large" }}
				inputAttributes={{ "aria-label": "test switch" }}
			/>
		</Example.Item>
	</Example>
);

export const label = () => (
	<Example>
		<Example.Item title="size: small">
			<View direction="row" gap={8}>
				<Switch name="active" size="small" inputAttributes={{ "aria-label": "test switch" }}>
					Wi-fi
				</Switch>
				<Switch
					reversed
					name="active"
					size="small"
					inputAttributes={{ "aria-label": "test switch" }}
				>
					Wi-fi
				</Switch>
			</View>
		</Example.Item>

		<Example.Item title="size: medium">
			<View direction="row" gap={8}>
				<Switch name="active" inputAttributes={{ "aria-label": "test switch" }}>
					Wi-fi
				</Switch>
				<Switch reversed name="active" inputAttributes={{ "aria-label": "test switch" }}>
					Wi-fi
				</Switch>
			</View>
		</Example.Item>

		<Example.Item title="size: large">
			<View direction="row" gap={8}>
				<Switch name="active" size="large" inputAttributes={{ "aria-label": "test switch" }}>
					Wi-fi
				</Switch>
				<Switch
					reversed
					name="active"
					size="large"
					inputAttributes={{ "aria-label": "test switch" }}
				>
					Wi-fi
				</Switch>
			</View>
		</Example.Item>
	</Example>
);

export const disabled: StoryObj = {
	name: "disabled",
	render: () => (
		<Example>
			<Example.Item title="disabled, unselected">
				<Switch name="active" disabled inputAttributes={{ "aria-label": "test switch" }} />
			</Example.Item>
			<Example.Item title="disabled, selected">
				<Switch
					name="active"
					disabled
					defaultChecked
					inputAttributes={{ "aria-label": "test switch" }}
				/>
			</Example.Item>
			<Example.Item title="disabled, with label">
				<Switch name="active" disabled>
					Switch
				</Switch>
			</Example.Item>
		</Example>
	),
	play: async ({ canvas }) => {
		const [input] = canvas.getAllByRole("switch");
		expect(input).toBeDisabled();
	},
};

export const testDropdownMenu: StoryObj = {
	name: "test: inside DropdownMenu",
	render: () => (
		<Example>
			<Example.Item title="unselected track stays visible on the overlay surface and highlighted items">
				<DropdownMenu defaultActive>
					<DropdownMenu.Trigger>
						{(attributes) => <Button attributes={attributes}>Open</Button>}
					</DropdownMenu.Trigger>
					<DropdownMenu.Content>
						<DropdownMenu.Item
							endSlot={<Switch name="wifi" inputAttributes={{ "aria-label": "Wi-fi" }} />}
						>
							Wi-fi
						</DropdownMenu.Item>
						<DropdownMenu.Item
							highlighted
							endSlot={<Switch name="bluetooth" inputAttributes={{ "aria-label": "Bluetooth" }} />}
						>
							Bluetooth, highlighted
						</DropdownMenu.Item>
						<DropdownMenu.Item
							endSlot={
								<Switch
									name="airdrop"
									defaultChecked
									inputAttributes={{ "aria-label": "Airdrop" }}
								/>
							}
						>
							Airdrop, selected
						</DropdownMenu.Item>
					</DropdownMenu.Content>
				</DropdownMenu>
			</Example.Item>
		</Example>
	),
};
