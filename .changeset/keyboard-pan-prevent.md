---
"reshaped": patch
"@reshaped/utilities": patch
---

`Modal` no longer jumps when the on-screen keyboard opens on iOS. The page behind an open modal now stays in place for every focused input, textarea and rich text editor, and the field is scrolled above the keyboard inside of the modal. It also applies to moving between the fields while the keyboard is open. Previously the page was moved by Safari first and scrolled back after
