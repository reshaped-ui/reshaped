---
"@reshaped/utilities": patch
"reshaped": patch
---

On iOS, `Overlay`, `Modal` and other overlay-based components opened while the on-screen keyboard is sliding out wait for it to close before they are shown. The keyboard closes when the overlay takes the focus from a field, or when the field is blurred to open it, and iOS reports the new visible area only once the keyboard has gone, so content positioned against it used to open over the closing keyboard and move after it. Overlays with a field taking the focus, and overlays opened without the keyboard, open right away as before
