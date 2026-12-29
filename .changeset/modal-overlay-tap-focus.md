---
"@reshaped/utilities": patch
"reshaped": patch
---

`TrapFocus` only moves the focus back to its content when it's lost together with a removed element, and no longer when it was moved to another element outside. `Modal` with the `bottom` position no longer focuses and highlights its first field while closing after a tap on the overlay
