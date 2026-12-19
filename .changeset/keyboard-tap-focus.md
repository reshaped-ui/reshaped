---
"@reshaped/utilities": patch
"reshaped": patch
---

On iOS, tapping an input or a textarea on a page that can't be scrolled no longer slides the page up before it settles, for example a field inside a `Modal`. Safari decides how far to pan at the moment the field gets focused, before the page knows about the keyboard, so the tap is now taken over: the field is focused without scrolling, the caret is placed where it was tapped when the browser supports resolving it, and the click still reaches the field. Once the keyboard is open, the field is scrolled into view inside its scrollable container, or the page is moved for the part no container can take. Focus moved by the keyboard arrows or by the app, long presses, taps on an already focused field and editors keep the native behavior, where the pan is scrolled back after Safari is done with it
