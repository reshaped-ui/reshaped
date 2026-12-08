---
"reshaped": minor
---

`Toast` stacking and animations follow the Sonner toast behavior. Toasts behind the front toast take its width and height, lift by the gap and scale down, while hovering the stack expands every toast to its own size. Their content fades out and keeps its own width, so it doesn't reflow while the toast size animates. New toasts slide in by their height and fade in. The front toast slides back out when it's hidden, while the toasts behind it drop down and fade out.

`Toast` `color` only changes the icon color, all toasts use the same neutral background, border and text colors with the overlay elevation shadow used by `Popover`. Buttons in `actionsSlot` are wrapped with `Button.Aligner`, so they don't increase the toast height and align with the toast content edge. `width: "auto"` uses the `short` width preset. Hidden toasts at the back of the stack and toasts hidden with reduced motion are removed right away instead of staying in the queue.
