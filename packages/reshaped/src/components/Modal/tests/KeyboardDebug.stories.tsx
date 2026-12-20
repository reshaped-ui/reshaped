/**
 * DEBUG BRANCH ONLY – bottom sheet opened from an editor in another bottom sheet while the on-screen keyboard is open.
 * Open it on a phone, reproduce, then read or copy the log from the floating "KB" button
 */

import React from "react";

import Button from "@/components/Button";
import MenuItem from "@/components/MenuItem";
import Modal from "@/components/Modal";
import Text from "@/components/Text";
import View from "@/components/View";
import useToggle from "@/hooks/useToggle";

export default {
	title: "Debug/Keyboard sheet",
	parameters: {
		chromatic: { disableSnapshot: true },
	},
};

const ITEMS = [
	"Heading 1",
	"Heading 2",
	"Heading 3",
	"List",
	"Numbered list",
	"Checkbox list",
	"Task card",
	"Quote",
	"Toggle",
	"Code snippet",
	"Table",
	"Image",
	"Divider",
];

const EditorSheet: React.FC<{ editorInModal: boolean }> = (props) => {
	const { editorInModal } = props;
	const editorToggle = useToggle(!editorInModal);
	const menuToggle = useToggle();
	const editorRef = React.useRef<HTMLDivElement>(null);
	const [lastAction, setLastAction] = React.useState("");

	const openMenu = (action: string) => {
		setLastAction(action);
		menuToggle.activate();
	};

	const editor = (
		<View gap={3}>
			<div
				ref={editorRef}
				// oxlint-disable-next-line jsx-a11y/prefer-tag-over-role
				role="textbox"
				aria-label="Editor"
				aria-multiline="true"
				tabIndex={0}
				contentEditable
				suppressContentEditableWarning
				onKeyDown={(e) => {
					// Typing a slash opens the menu while the editor keeps the focus
					if (e.key === "/") openMenu("typed /");
				}}
				style={{
					minHeight: 80,
					padding: 12,
					borderRadius: 8,
					border: "1px solid var(--rs-color-border-neutral)",
					outline: "none",
				}}
			>
				her
			</div>
			<View direction="row" gap={2} wrap>
				<Button
					size="small"
					// Editor toolbars keep the focus in the editor
					attributes={{ onMouseDown: (e) => e.preventDefault() }}
					onClick={() => openMenu("+ keeps focus")}
				>
					+ keeps focus
				</Button>
				<Button
					size="small"
					onClick={() => {
						editorRef.current?.blur();
						openMenu("+ blur before");
					}}
				>
					+ blur before
				</Button>
				<Button
					size="small"
					onClick={() => {
						openMenu("+ blur after");
						requestAnimationFrame(() => editorRef.current?.blur());
					}}
				>
					+ blur after
				</Button>
			</View>
			{lastAction && (
				<Text variant="caption-1" color="neutral-faded">
					Last: {lastAction}
				</Text>
			)}
		</View>
	);

	return (
		<>
			{editorInModal ? (
				<View gap={3} padding={4}>
					<Text variant="body-2">
						Open the editor, focus it, then open the menu with one of its buttons or by typing /.
					</Text>
					<View.Item>
						<Button onClick={editorToggle.activate}>Open editor</Button>
					</View.Item>
					<Modal active={editorToggle.active} onClose={editorToggle.deactivate} position="bottom">
						<View gap={3}>
							<Modal.Title>Hey</Modal.Title>
							<Modal.Subtitle>Add a property</Modal.Subtitle>
							{editor}
						</View>
					</Modal>
				</View>
			) : (
				<View padding={4}>{editor}</View>
			)}

			<Modal
				active={menuToggle.active}
				onClose={menuToggle.deactivate}
				position="bottom"
				padding={2}
				ariaLabel="Blocks"
			>
				<View gap={1}>
					{ITEMS.map((item) => (
						<MenuItem key={item} roundedCorners onClick={() => menuToggle.deactivate()}>
							{item}
						</MenuItem>
					))}
				</View>
			</Modal>
		</>
	);
};

export const editorInModal = {
	name: "editor in a bottom sheet",
	render: () => <EditorSheet editorInModal />,
};

export const editorOnPage = {
	name: "editor on the page",
	render: () => <EditorSheet editorInModal={false} />,
};
