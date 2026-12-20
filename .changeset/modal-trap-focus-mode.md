---
"reshaped": patch
---

`Modal` and `Overlay` support `trapFocusMode={false}` to leave the focus where it was while they're open. A field outside of them keeps the focus, so its on-screen keyboard stays open and the component opens over it right away instead of waiting for the keyboard to close.
