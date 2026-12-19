---
"@reshaped/utilities": patch
"reshaped": patch
---

`useVirtualKeyboard` returns the height of the keyboard itself in web apps added to the iOS Home Screen. iOS keeps the home indicator area out of the visible viewport while the keyboard covers it there, so it was counted as a part of the keyboard and the content positioned with the returned height ended above the keyboard by the height of the indicator area
