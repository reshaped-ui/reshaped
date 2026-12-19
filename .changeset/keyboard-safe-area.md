---
"@reshaped/utilities": patch
"reshaped": patch
---

`useVirtualKeyboard` counts the bottom safe area once. The keyboard covers that area, while browsers that keep reporting it while the keyboard is open, like Safari in a web app added to the iOS Home Screen, leave it out of the visible viewport on top of the keyboard. It was counted as a part of the keyboard there, so the content positioned with the returned height ended above the keyboard by the height of the safe area
