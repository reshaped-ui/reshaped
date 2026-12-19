---
"@reshaped/utilities": patch
"reshaped": patch
---

On iOS, a `Modal` that fits above the on-screen keyboard stays in place when its field is focused. Safari pans the page to bring a focused field closer to the middle of the visible area even when the field is already visible, which moved the modal up, under the status bar, with a gap above the keyboard. Once Safari is done panning, the page is now scrolled back to where it rested, and only the part of the pan the field needs to stay above the keyboard is handed over to its scrollable container
