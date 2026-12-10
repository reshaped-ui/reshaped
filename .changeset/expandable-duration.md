---
"reshaped": patch
---

`Expandable` and `Accordion` animation duration now depends on the content size, from `duration-fast` for small content to `duration-slow` for large content, instead of using `duration-medium` for any content. The size animates with `easing-standard` in both directions, so closing no longer starts slowly and stops abruptly, while the content opacity still fades towards the end of the closing animation to keep it readable while collapsing.
