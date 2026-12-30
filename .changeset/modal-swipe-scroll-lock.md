---
"@reshaped/utilities": patch
"reshaped": patch
---

`Modal` no longer lets scroll areas inside it scroll while it's swiped, for example when a side modal is swiped diagonally. Its content can also be scrolled again after a swipe when the modal is kept open by its `onClose` handler
