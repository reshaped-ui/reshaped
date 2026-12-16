---
"reshaped": minor
---

`Modal` stacks the modals opened one after another with the same position. The last modal stays in front and the modals behind it scale down and peek out from behind it: above the top side for the center and bottom positions, and past the far side for the side drawers. Modals behind it get its size, so the stack looks the same for modals with different heights or widths. The swipe gesture closes the stacked modals one by one, and the modals behind follow the swipe back into place. Modals opened from a modal with a different position don't stack.

Swiping a modal opened from another modal no longer drags the modal behind it.
