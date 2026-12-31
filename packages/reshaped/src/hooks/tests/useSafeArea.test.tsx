import { describe, expect, test } from "vitest";
import { page } from "vitest/browser";

import { render } from "@/tests/render";
import useSafeArea from "../useSafeArea";

const Component = () => {
	const { top, right, bottom, left } = useSafeArea();

	return <div data-testid="root">{[top, right, bottom, left].join(" ")}</div>;
};

describe("Hooks/useSafeArea", () => {
	test("returns the area covered by the on-screen keyboard", async () => {
		await render(<Component />);
		const root = page.getByTestId("root");
		const viewport = window.visualViewport!;

		await expect.element(root).toHaveTextContent("0 0 0 0");

		try {
			// On-screen keyboard shrinks the visual viewport without changing the layout
			Object.defineProperty(viewport, "height", {
				configurable: true,
				value: window.innerHeight - 300,
			});
			viewport.dispatchEvent(new Event("resize"));

			await expect.element(root).toHaveTextContent("0 0 300 0");
		} finally {
			// @ts-expect-error Removes the stubbed value from the viewport itself
			delete viewport.height;
			viewport.dispatchEvent(new Event("resize"));
		}

		await expect.element(root).toHaveTextContent("0 0 0 0");
	});
});
