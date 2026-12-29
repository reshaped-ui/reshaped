---
"reshaped": minor
---

`Modal` and `Overlay` support a `keepMounted` property that keeps their content mounted while they're closed, so it preserves its state and doesn't load its data again on the next open. Closed content is not displayed and is ignored by the keyboard navigation and screen readers. Modals and flyouts opened from it are closed together with it
