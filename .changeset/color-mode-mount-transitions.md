---
"reshaped": patch
---

The `Reshaped` provider no longer pauses transitions on mount, since the page is rendered with its initial color mode already applied. Transitions are still paused for a couple of frames when the color mode changes after mount, including when it's synced from the `data-rs-color-mode` attribute on `<html>`, so colors switch instantly instead of animating.
