---
"@reshaped/utilities": patch
---

`TrapFocus` in the dialog mode only applies the last activated trap to screen readers. Content that was already in the page is now available to them when it's trapped on top of another trap, and the page stays hidden when the traps are released in a different order. Releasing a trap keeps the previous one active when the element it was opened from is no longer in the page
