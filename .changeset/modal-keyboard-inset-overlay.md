---
"reshaped": patch
---

`Modal` keeps its content above the on-screen keyboard in every position. `Overlay` passes the bottom safe area as `--rs-safe-area-bottom`, which is the device safe area or the keyboard when it covers more, and modals use it as their only bottom inset: `bottom` modals keep their content above the keyboard with their background reaching under it, `start` and `end` modals keep their offset from it and `center` modals are centered in the area above it. Revealing the focused field is still left to the browser, and a page pan Safari leaves behind is handed over to the modal by the `Reshaped` provider as before. Contained modals are unaffected
