---
"reshaped": minor
"@reshaped/theming": minor
---

Updated the easing tokens to make the motion feel more responsive:

- `easing-standard` is now a strong ease-out curve, `cubic-bezier(0.23, 1, 0.32, 1)`. Use it for elements entering, exiting or changing their state
- Added the `easing-move` token with a strong ease-in-out curve, `cubic-bezier(0.77, 0, 0.175, 1)`. Use it for elements moving or changing their size while staying on screen
- `easing-accelerate` and `easing-decelerate` are deprecated and kept with their previous values for backwards compatibility. Components don't use them anymore: `Overlay`, `Modal`, `Flyout`, `Checkbox`, `Radio`, `ProgressBar` and `Tabs` scroll controls now use `easing-standard`, while `Switch` thumb, `Tabs` selection, `ProgressIndicator` and the closing `Expandable` use `easing-move`
