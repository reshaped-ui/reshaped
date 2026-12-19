---
"@reshaped/utilities": patch
"reshaped": patch
---

`Overlay` and `Modal` opened while the iOS keyboard is closing wait until it has slid out of the screen. In web apps added to the Home Screen and with the Safari address bar at the top, iOS reports the final viewport size as soon as the keyboard starts sliding out, so a modal opened after its field was blurred, for example from a toolbar above the keyboard, appeared while the keyboard was still on screen. The slide out is timed from the blur, so there is no extra delay when iOS reports the keyboard closed only once it has gone
