---
"@reshaped/utilities": patch
"reshaped": patch
---

`Overlay` and `Modal` opened while a field outside of them still has the focus wait for the on-screen keyboard to close once the field loses the focus. The keyboard was treated as staying open when the focus left the field only after the overlay was opened, for example when the overlay content mounted later or the field was blurred after the overlay was opened, so the overlay appeared above the keyboard and moved down once it closed
