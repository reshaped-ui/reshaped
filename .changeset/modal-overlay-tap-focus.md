---
"@reshaped/utilities": patch
"reshaped": patch
---

`TrapFocus` only moves the focus back to its content when the focused element is removed, instead of on any content change while the focus is outside. `Modal` with the `bottom` position no longer focuses and highlights its first field while closing after a tap on the overlay
