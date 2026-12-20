---
"reshaped": minor
---

`Modal` in `bottom`, `start` and `end` positions now uses native scroll snapping for the swipe gesture instead of custom touch handling, similar to the React Aria sheet. Opening and closing scroll the modal in and out, the backdrop follows the modal with a view timeline, and the modal can also be swiped out with a mouse wheel or trackpad. On iOS Safari, bottom modals extend under the browser toolbars.
