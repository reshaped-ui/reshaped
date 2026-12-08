import React from "react";
import { describe, expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";

import Button from "@/components/Button";
import { ToastProvider, useToast, type ToastShowProps } from "@/components/Toast";
import View from "@/components/View";
import { render } from "@/tests/render";

const ShowToasts = (props: { toasts: ToastShowProps[] }) => {
	const toast = useToast();

	return (
		<Button onClick={() => props.toasts.forEach((toastProps) => toast.show(toastProps))}>
			Show toasts
		</Button>
	);
};

const getHeight = (index: number) =>
	(page.getByRole("listitem").nth(index).element() as HTMLElement).offsetHeight;

describe("Components/Toast", () => {
	test("className, attributes", async () => {
		const Component = () => {
			const toast = useToast();

			return (
				<Button
					onClick={() => {
						toast.show({
							text: "Content",
							attributes: { "data-testid": "test-id" },
							className: "test-classname",
						});
					}}
				>
					Show toast
				</Button>
			);
		};
		await render(<Component />);

		await userEvent.click(page.getByRole("button", { name: "Show toast" }));

		const toast = page.getByTestId("test-id");
		await expect.element(toast).toBeInTheDocument();
		await expect.element(toast).toHaveClass("test-classname");
	});

	test("hide", async () => {
		const Component = () => {
			const toast = useToast();

			return (
				<Button
					onClick={() => {
						const id = toast.show({
							text: "Content",
							timeout: 0,
							actionsSlot: <Button onClick={() => toast.hide(id)}>Close</Button>,
						});
					}}
				>
					Show toast
				</Button>
			);
		};
		await render(<Component />);

		await userEvent.click(page.getByRole("button", { name: "Show toast" }));
		await expect.element(page.getByText("Content")).toBeVisible();

		await userEvent.click(page.getByRole("button", { name: "Close" }));
		await expect.element(page.getByText("Content")).not.toBeInTheDocument();
	});

	test("containerRef, global", async () => {
		const Demo = () => {
			const toast = useToast();
			const globalIdRef = React.useRef<string>(null);

			return (
				<View direction="row" gap={2}>
					<Button
						onClick={() => {
							toast.show({ text: "Content", position: "top-start" });
						}}
					>
						Show toast
					</Button>
					<Button
						onClick={() => {
							globalIdRef.current = toast.show({
								text: "Global content",
								position: "top-start",
								timeout: 0,
								global: true,
							});
						}}
					>
						Show global toast
					</Button>
					<Button
						onClick={() => {
							if (globalIdRef.current) toast.hide(globalIdRef.current, { global: true });
						}}
					>
						Hide global toast
					</Button>
				</View>
			);
		};
		const Component = () => {
			const ref = React.useRef<HTMLDivElement>(null);

			return (
				<ToastProvider containerRef={ref}>
					{/* Keep the triggers below the global top-start toast region */}
					<View gap={4} align="start" paddingTop={40}>
						<Demo />
						<View
							attributes={{ ref, "data-testid": "test-container-ref-id" }}
							position="relative"
							width="100%"
							minHeight={50}
						/>
					</View>
				</ToastProvider>
			);
		};
		await render(<Component />);
		const container = page.getByTestId("test-container-ref-id");

		// Local toast renders inside the containerRef target
		await userEvent.click(page.getByRole("button", { name: "Show toast" }));
		await expect.element(container.getByText("Content")).toBeInTheDocument();

		// Global toast renders outside the containerRef target
		await userEvent.click(page.getByRole("button", { name: "Show global toast" }));
		const globalToast = page.getByText("Global content");
		await expect.element(globalToast).toBeInTheDocument();
		expect(container.element()).not.toContainElement(globalToast.element() as HTMLElement);

		await userEvent.click(page.getByRole("button", { name: "Hide global toast" }));
		await expect.element(globalToast).not.toBeInTheDocument();
	});

	test("collapsed toasts don't grow taller than the front toast", async () => {
		await render(
			<ShowToasts
				toasts={[
					{ title: "Title", text: "Back toast with a longer content", timeout: 0 },
					{ text: "Front toast", timeout: 0 },
				]}
			/>
		);

		await userEvent.click(page.getByRole("button", { name: "Show toasts" }));
		await expect.element(page.getByText("Front toast")).toBeVisible();

		const getContentHeight = (index: number) => {
			const toast = page.getByRole("listitem").nth(index).element() as HTMLElement;
			return ((toast.lastElementChild as HTMLElement).firstElementChild as HTMLElement)
				.offsetHeight;
		};

		await expect.poll(() => getHeight(0)).toBe(getHeight(1));
		expect(getContentHeight(0)).toBeGreaterThan(getHeight(1));

		// Inspected stack shows every toast with its own height
		await userEvent.hover(page.getByText("Front toast"));
		await expect.poll(() => getHeight(0)).toBe(getContentHeight(0));
	});

	test("collapsed toasts use the front toast width", async () => {
		await render(
			<ShowToasts
				toasts={[
					{ text: "Back toast", width: "200px", timeout: 0 },
					{ text: "Front toast", width: "300px", timeout: 0 },
				]}
			/>
		);

		await userEvent.click(page.getByRole("button", { name: "Show toasts" }));
		await expect.element(page.getByText("Front toast")).toBeVisible();

		const backToast = page.getByRole("listitem").nth(0).element() as HTMLElement;
		const backContent = (backToast.lastElementChild as HTMLElement)
			.firstElementChild as HTMLElement;

		await expect.poll(() => backToast.offsetWidth).toBe(300);
		// Content keeps its own width, so it doesn't reflow while the toast width animates
		expect(backContent.offsetWidth).toBe(200);

		await userEvent.hover(page.getByText("Front toast"));
		await expect.poll(() => backToast.offsetWidth).toBe(200);
	});

	test("actionsSlot doesn't increase the toast height", async () => {
		await render(
			<ShowToasts
				toasts={[
					{ text: "Without action", timeout: 0, position: "bottom-start" },
					{
						text: "With action",
						timeout: 0,
						position: "bottom-end",
						actionsSlot: <Button onClick={() => {}}>Action</Button>,
					},
				]}
			/>
		);

		await userEvent.click(page.getByRole("button", { name: "Show toasts" }));
		await expect.element(page.getByRole("button", { name: "Action" })).toBeVisible();

		await expect.poll(() => getHeight(1)).toBeGreaterThan(0);
		expect(getHeight(1)).toBe(getHeight(0));
	});

	test("removes toasts hidden at the back of the stack", async () => {
		const Component = () => {
			const toast = useToast();
			const idRef = React.useRef<string>(null);

			return (
				<View direction="row" gap={2}>
					<Button
						onClick={() => {
							idRef.current = toast.show({ text: "Oldest toast", timeout: 0 });
							for (let i = 0; i < 4; i += 1) toast.show({ text: `Toast ${i}`, timeout: 0 });
						}}
					>
						Show toasts
					</Button>
					<Button onClick={() => idRef.current && toast.hide(idRef.current)}>Hide oldest</Button>
				</View>
			);
		};
		await render(<Component />);

		await userEvent.click(page.getByRole("button", { name: "Show toasts" }));
		await expect.element(page.getByText("Oldest toast")).toBeInTheDocument();
		await expect.poll(() => page.getByRole("listitem").all().length).toBe(5);

		await userEvent.click(page.getByRole("button", { name: "Hide oldest" }));
		await expect.element(page.getByText("Oldest toast")).not.toBeInTheDocument();
		expect(page.getByRole("listitem").all()).toHaveLength(4);
	});

	test("width auto uses the short preset", async () => {
		await render(
			<ShowToasts
				toasts={[
					{ text: "Auto", width: "auto", timeout: 0, position: "bottom-start" },
					{ text: "Short", width: "short", timeout: 0, position: "bottom-end" },
				]}
			/>
		);

		await userEvent.click(page.getByRole("button", { name: "Show toasts" }));
		await expect.element(page.getByText("Short")).toBeVisible();

		const [autoToast, shortToast] = page
			.getByRole("listitem")
			.all()
			.map((locator) => locator.element() as HTMLElement);

		expect(autoToast.offsetWidth).toBe(shortToast.offsetWidth);
	});
});
