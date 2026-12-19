import { describe, expect, test } from "vitest";
import { page } from "vitest/browser";

import { render } from "@/tests/render";
import useVirtualKeyboard from "../useVirtualKeyboard";

const Component = () => {
	const { height, top } = useVirtualKeyboard();

	return <div data-testid="root">{`${height} ${top}`}</div>;
};

describe("Hooks/useVirtualKeyboard", () => {
	test("height and top", async () => {
		await render(<Component />);
		const root = page.getByTestId("root");
		const viewport = window.visualViewport!;

		await expect.element(root).toHaveTextContent(`0 ${window.innerHeight}`);

		try {
			// On-screen keyboard shrinks the visual viewport without changing the layout
			Object.defineProperty(viewport, "height", {
				configurable: true,
				value: window.innerHeight - 300,
			});
			viewport.dispatchEvent(new Event("resize"));

			await expect.element(root).toHaveTextContent(`300 ${window.innerHeight - 300}`);
		} finally {
			// @ts-expect-error Removes the stubbed value from the viewport itself
			delete viewport.height;
			viewport.dispatchEvent(new Event("resize"));
		}

		await expect.element(root).toHaveTextContent(`0 ${window.innerHeight}`);
	});
});
