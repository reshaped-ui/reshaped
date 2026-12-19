---
"@reshaped/utilities": patch
"reshaped": patch
---

On iOS, the page pan Safari leaves behind when it reveals a focused field is now also handed over to a scroll container whose content fits, like a side `Modal` with a short form. Safari pans the page to bring the field closer to the middle of the visible area even when it's already visible, and only containers that were already scrollable could take that pan before, so the modal stayed moved up with a gap above the keyboard. The container gets room at its end for the pan and is scrolled by it, while the page goes back to where it rested
