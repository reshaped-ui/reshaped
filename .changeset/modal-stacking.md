---
"reshaped": minor
---

`Modal` stacks the `bottom`, `start` and `end` modals opened one after another with the same position. The last modal slides in over the overlay of the modal behind it without adding another backdrop, and the modals behind it scale down and peek out from behind it: above its top side for the bottom position and past its side far from the screen edge for the side drawers. Modals behind it get its size, so the stack looks the same for modals with different heights or widths. The modals behind follow the position of the front modal while it opens, closes or is swiped: when it's larger, they stay in place until its edge reaches them and then move together with it. The swipe gesture closes the stacked modals one by one.

Swiping a modal opened from another modal no longer drags the modal behind it.
