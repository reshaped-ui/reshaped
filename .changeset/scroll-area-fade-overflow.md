---
"reshaped": patch
---

`ScrollArea` with `fade` shows the fade as soon as its content overflows in Safari, for example while an `Accordion` inside it is expanding. The fade no longer depends on CSS scroll-driven animations, so it also works in browsers that do not support them
