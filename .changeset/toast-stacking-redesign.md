---
"reshaped": minor
---

`Toast` stacks collapsed toasts behind the front toast instead of clipping them into thin strips. Toasts behind it are scaled down, peek out from under it and never grow taller than it, while hovering the stack expands every toast to its own height. New toasts slide in from the edge of the screen, the front toast slides back there when it's hidden and the other toasts fade out in place.

`Toast` `color` only changes the icon color, all toasts use the same neutral background, border and text colors. Buttons in `actionsSlot` are wrapped with `Button.Aligner`, so they don't increase the toast height and align with the toast content edge. `width: "auto"` fits the toast to its content, and collapsed toasts behind the front toast take its width. Hidden toasts at the back of the stack and toasts hidden with reduced motion are removed right away instead of staying in the queue.
