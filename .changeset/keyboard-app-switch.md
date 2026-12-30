---
"reshaped": patch
"@reshaped/utilities": patch
---

`useVirtualKeyboard`, `Modal`, `Overlay` and `Toast` keep the height of the on-screen keyboard when the user returns from another app with the keyboard still open, so the content above it looks the same as before leaving. When the keyboard stays closed, they no longer stay above it
