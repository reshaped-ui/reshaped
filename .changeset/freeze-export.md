---
"reshaped": minor
---

Added `Freeze` utility component, previously used internally by the flyout components. `<Freeze frozen>` stops committing updates to its children and keeps their last rendered output on the screen, for content that shouldn't change while it animates out
