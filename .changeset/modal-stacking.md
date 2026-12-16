---
"reshaped": minor
---

`Modal` stacks the `bottom`, `start` and `end` modals opened one after another with the same position. The last modal slides in over the overlay of the modal behind it without adding another backdrop, and the modal right behind it scales down and peeks out from behind it: above its top side for the bottom position and past its side far from the screen edge for the side drawers. Modals further back fade out while they move back. Modals behind it get its size, so the stack looks the same for modals with different heights or widths. The modals behind follow the position of the front modal while it opens, closes or is swiped: when it's larger, they stay in place until its edge reaches them and then move together with it. The swipe gesture closes the stacked modals one by one. A modal with another position opened from a stacked modal renders on top of the stack with its own overlay.

Swiping a modal, or touching a flyout opened from a modal, no longer drags the modal behind it. `Overlay` instance exposes `isDismissible` to check if it's the latest opened overlay. Overlays opened from another overlay no longer inherit its transition, so a dialog opened from a bottom sheet fades its overlay out when it closes.

`bottom`, `start` and `end` modals and their overlay on touch devices animate with the `--rs-duration-slow` and `--rs-easing-standard` theme tokens instead of a fixed duration and easing.
