---
"reshaped": patch
---

`Modal` ends above the on-screen keyboard in every position. The overlay ends where the keyboard starts, so `bottom` modals sit on the keyboard, `start` and `end` modals keep their offset from it, `full-screen` modals end at it and `center` modals are centered in the area above it. The bottom safe area is left out while the keyboard covers it, including in web apps added to the iOS Home Screen, where iOS keeps reporting it. Revealing the focused field is still left to the browser, and a page pan Safari leaves behind is handed over to the modal by the `Reshaped` provider as before. Contained modals are unaffected
