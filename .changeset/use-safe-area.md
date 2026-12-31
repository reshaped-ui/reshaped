---
"reshaped": minor
---

Added `useSafeArea` hook returning the `top`, `right`, `bottom` and `left` insets of the visible area of the viewport in px. It combines the device safe areas, the on-screen keyboard and the shift browsers apply to reveal the focused field, so `position: fixed` content inset by these values is never covered. It replaces the `useVirtualKeyboard` hook, which is no longer exported: use `bottom` instead of its `height`
