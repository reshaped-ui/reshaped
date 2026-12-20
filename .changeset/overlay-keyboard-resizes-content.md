---
"@reshaped/utilities": patch
"reshaped": patch
---

`Overlay`, `Modal` and other overlay-based components wait for the closing on-screen keyboard on pages using `interactive-widget=resizes-content`, supported by Safari since iOS 27.3. The browser resizes the page to fit above the keyboard there, so no keyboard was detected and the overlay opened right away, then moved once the page got its height back. Overlays also wait for the keyboard longer, since Safari can report it closed later than 500ms after the field is blurred
