import { isIOS } from "@/platform";

const isStandalone = () => {
	const standalone = (window.navigator as Navigator & { standalone?: boolean }).standalone;

	return standalone === true || window.matchMedia("(display-mode: standalone)").matches;
};

/**
 * Web apps added to the iOS Home Screen render under the home indicator when they cover the viewport.
 * iOS keeps the indicator area out of the visual viewport while the keyboard covers it,
 * so the visible area ends above the keyboard by the height returned here.
 * It's 0 in Safari, where the reported visible area ends at the keyboard
 */
export const getHomeIndicatorHeight = () => {
	if (!isIOS() || !isStandalone()) return 0;

	const probeEl = document.createElement("div");
	probeEl.style.cssText =
		"position:fixed;top:0;left:0;width:0;height:env(safe-area-inset-bottom,0px);visibility:hidden;pointer-events:none";
	document.body.appendChild(probeEl);
	const height = probeEl.getBoundingClientRect().height;
	probeEl.remove();

	return height;
};
