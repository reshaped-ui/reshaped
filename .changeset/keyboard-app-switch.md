---
"reshaped": patch
"@reshaped/utilities": patch
---

`useVirtualKeyboard`, `Modal`, `Overlay` and `Toast` measure the on-screen keyboard again when the user returns to the page, so they don't stay above the keyboard that was closed while the user was in another app
