---
"reshaped": patch
"@reshaped/utilities": patch
---

`Modal` no longer jumps when the on-screen keyboard opens on iOS. Pages that can't be scrolled, like the ones behind an open modal or with the content scrolling in its own container, now stay in place for every focused input, textarea and rich text editor, and the field is scrolled above the keyboard inside of its container. It also applies to moving between the fields while the keyboard is open. Previously the page was moved by Safari first and scrolled back after
