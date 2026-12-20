---
"reshaped": patch
---

`Overlay` clips the content that doesn't fit the screen vertically, like a `DropdownMenu` opened inside a `Modal`, with an inner container instead of its fixed root. iOS Safari picks the background of its status bar and toolbar based on the fixed elements attached to the screen edges, so the root is back to the styles it had when the toolbars stayed translucent over the dimmed page
