---
"reshaped": patch
---

The `Reshaped` provider no longer pauses transitions on mount. Transitions are still paused for a couple of frames when the color mode changes, including when it's synced from the `data-rs-color-mode` attribute on `<html>`, so colors switch instantly instead of animating. Components that animate on mount, like an `Overlay` or `Modal` rendered as active, start their transitions right away on page load.
