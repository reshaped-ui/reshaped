---
"@reshaped/utilities": patch
"reshaped": patch
---

`Flyout` and the components based on it, like `DropdownMenu`, `Popover` and `Select`, fit their content above the on-screen keyboard and inside the device safe areas. Content switches its position, or gets smaller with `fallbackAdjustLayout`, instead of continuing behind the keyboard, and follows the keyboard when it opens or closes
