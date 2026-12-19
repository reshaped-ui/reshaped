---
"reshaped": patch
---

Modal: On iOS, `start` and `end` modals run to the bottom edge of the screen instead of floating above it. Safari's toolbar, the home indicator and the on-screen keyboard float over the page beyond the area the page can lay out against, so a floating side modal ended with a gap above them. The modal's background now reaches under them, like the `bottom` modal does, and its content is padded to end above the bottom safe area and the keyboard. Modals rendered inside a container keep floating
