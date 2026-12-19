---
"@reshaped/utilities": patch
"reshaped": patch
---

`Overlay` and `Modal` opened while the on-screen keyboard is closing wait until it has slid out of the screen. Browsers report the closed keyboard at different points of its slide out: iOS web apps added to the Home Screen and Safari with the address bar at the top report it as soon as it starts sliding out, so a modal opened after its field was blurred, for example from a toolbar above the keyboard, appeared while the keyboard was still on screen. The slide out is timed from the blur, so there is no extra delay when the keyboard is reported closed only once it has gone. The `Reshaped` provider tracks the keyboard on all platforms, so modals rendered only once they open wait for it too
