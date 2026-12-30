---
"reshaped": patch
"@reshaped/utilities": patch
---

Fields focused on iOS keep the scroll position when the tapped line is visible above the on-screen keyboard, and are scrolled to the middle of the visible area otherwise. `scroll-padding-bottom` of the scrollable container is treated as covered, so it can be used for the content sticking to its end
