---
"reshaped": patch
---

`Overlay` and `Modal` dim the iOS status bar area together with the page. Safari fills it, and the gradient it renders there over a scrolled page, with the `body` background color, so light pages kept a white status bar above the dimmed page. While an overlay is open, `body` gets the dimmed color with its original color painted over it, so the page itself looks the same. Pages with a background image are left as they are
