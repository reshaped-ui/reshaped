---
"@reshaped/utilities": minor
"reshaped": minor
---

`useVirtualKeyboard` returns the keyboard's `top` edge in the layout viewport next to its `height`, so content can be positioned against the keyboard without measuring the viewport again. Keyboard measurement, its closing and the iOS page pan hand-over now share one check for the fields that bring up the keyboard: read-only fields and inputs like `date` no longer count as keyboard fields for the page pan hand-over or for overlays waiting for a closing keyboard
