---
"@reshaped/utilities": patch
"reshaped": patch
---

`useVirtualKeyboard` and modals no longer measure the on-screen keyboard one bottom safe area too short in web apps added to the iOS Home Screen, so content stays above the bar iOS shows over the keyboard. They also no longer keep reporting a keyboard after iOS resizes the page at launch
