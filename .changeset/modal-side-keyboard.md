---
"reshaped": patch
---

`Modal` with `start`, `end` and `bottom` positions ends its content area above the on-screen keyboard without adding padding to it, so layouts filling the modal height and content attached to its bottom stay visible. Modal background still reaches under the keyboard, so the page behind it is no longer visible for a moment below the `start` and `end` modals when the keyboard opens
