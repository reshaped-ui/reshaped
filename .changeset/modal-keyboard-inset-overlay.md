---
"reshaped": patch
---

`Modal` keeps its content above the on-screen keyboard in every position. `Overlay` passes the bottom safe area as `--rs-safe-area-bottom`, which is the device safe area or the keyboard when it covers more, and modals use it as their only bottom inset: `bottom` modals keep their content above the keyboard with their background reaching under it, `start` and `end` modals are inset by it and `center` modals are centered in the area above it. Contained modals are unaffected
