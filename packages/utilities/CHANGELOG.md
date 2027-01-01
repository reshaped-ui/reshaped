# @reshaped/utilities

## 4.5.0-canary.5

## 4.5.0-canary.4

## 4.5.0-canary.3

## 4.5.0-canary.2

### Patch Changes

- [#780](https://github.com/reshaped-ui/reshaped/pull/780) [`82ea862`](https://github.com/reshaped-ui/reshaped/commit/82ea86285b0c5b4919af8151d6b5eb32a58635f4) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Fixed the content opened over the page, like `Modal`, moving off the screen on iOS when a contenteditable element inside it is focused with `focus()`

- [#780](https://github.com/reshaped-ui/reshaped/pull/780) [`82ea862`](https://github.com/reshaped-ui/reshaped/commit/82ea86285b0c5b4919af8151d6b5eb32a58635f4) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Fixed the first drag being ignored on iOS when the content opened over the page, like `Modal`, only starts to overflow after the keyboard opens

- [#780](https://github.com/reshaped-ui/reshaped/pull/780) [`82ea862`](https://github.com/reshaped-ui/reshaped/commit/82ea86285b0c5b4919af8151d6b5eb32a58635f4) Thanks [@blvdmitry](https://github.com/blvdmitry)! - The page is only kept in place for the on-screen keyboard on iOS while its scroll is locked, by `Modal`, `Overlay`, `useScrollLock` or `lockScroll`. Other pages keep the browser behavior, including the ones scrolling inside their own container

- [#781](https://github.com/reshaped-ui/reshaped/pull/781) [`d7f4b12`](https://github.com/reshaped-ui/reshaped/commit/d7f4b12086f0578068af98d046194f5b4a5b3e2e) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Flyout` and the components based on it, like `DropdownMenu`, `Popover` and `Select`, fit their content above the on-screen keyboard and inside the device safe areas, and follow the keyboard when it opens or closes. `Modal` and `Toast` stay in the visible area when the browser moves it to reveal the focused field, and `Modal` with `center` position is centered between the top and bottom safe areas

## 4.5.0-canary.1

### Patch Changes

- [#773](https://github.com/reshaped-ui/reshaped/pull/773) [`f0342a5`](https://github.com/reshaped-ui/reshaped/commit/f0342a59e330fb653f8bbf4f726aab2a522e22fd) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `useVirtualKeyboard`, `Modal`, `Overlay` and `Toast` keep the position of the on-screen keyboard when the user returns from another app with the keyboard still open, including when Safari has resized the page for it, so the content above it looks the same as before leaving. When the keyboard stays closed, they no longer stay above it

- [#777](https://github.com/reshaped-ui/reshaped/pull/777) [`c217522`](https://github.com/reshaped-ui/reshaped/commit/c21752235964c22f8b4d367dc335e03fee48805e) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Fields focused on iOS are also scrolled into view when they're above the visible area, focused with a tap on their label or with Tab on a hardware keyboard. `Modal` with a responsive `position` keeps its size above the on-screen keyboard, and closed modals no longer render again when the window is resized

- [#773](https://github.com/reshaped-ui/reshaped/pull/773) [`f0342a5`](https://github.com/reshaped-ui/reshaped/commit/f0342a59e330fb653f8bbf4f726aab2a522e22fd) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Fields focused on iOS keep the scroll position when the tapped line is visible above the on-screen keyboard, and are scrolled to the middle of the visible area otherwise. `scroll-padding-bottom` of the scrollable container is treated as covered, so it can be used for the content sticking to its end

- [#772](https://github.com/reshaped-ui/reshaped/pull/772) [`f569778`](https://github.com/reshaped-ui/reshaped/commit/f5697789dc4bc742a8e918cbc9f0321f2be52dd3) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Modal` no longer jumps when the on-screen keyboard opens on iOS. Pages that can't be scrolled, like the ones behind an open modal or with the content scrolling in its own container, now stay in place for every focused input, textarea and rich text editor, and the field is scrolled above the keyboard inside of its container. It also applies to moving between the fields while the keyboard is open. Previously the page was moved by Safari first and scrolled back after

- [#774](https://github.com/reshaped-ui/reshaped/pull/774) [`5c88bbc`](https://github.com/reshaped-ui/reshaped/commit/5c88bbced2cf44d8ee9e9cda5a7dbdfecebb753f) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Modal` no longer lets scroll areas inside it scroll while it's swiped, for example when a side modal is swiped diagonally, and iOS Safari no longer moves the page with the same touch when the keyboard is open. Its content can also be scrolled again after a swipe when the modal is kept open by its `onClose` handler

- [#777](https://github.com/reshaped-ui/reshaped/pull/777) [`c217522`](https://github.com/reshaped-ui/reshaped/commit/c21752235964c22f8b4d367dc335e03fee48805e) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `useScrollLock` and `lockScroll` keep the inline `overflow-x` and `overflow-y` of the locked container, and its padding in the browsers without `scrollbar-gutter` support

## 4.5.0-canary.0

### Patch Changes

- [#763](https://github.com/reshaped-ui/reshaped/pull/763) [`dc3e757`](https://github.com/reshaped-ui/reshaped/commit/dc3e75706e7c225fa51a859deb524c5ba2a07a72) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `TrapFocus` only moves the focus back to its content when it's lost together with a removed element, and no longer when it was moved to another element outside. `Modal` with the `bottom` position no longer focuses and highlights its first field while closing after a tap on the overlay

- [#764](https://github.com/reshaped-ui/reshaped/pull/764) [`cd88419`](https://github.com/reshaped-ui/reshaped/commit/cd884191ab6b646bfb868152e0f58b36da952d23) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `TrapFocus` in the dialog mode only applies the last activated trap to screen readers. Content that was already in the page is now available to them when it's trapped on top of another trap, and the page stays hidden when the traps are released in a different order. Releasing a trap keeps the previous one active when the element it was opened from is no longer in the page

## 4.4.0

### Minor Changes

- [#751](https://github.com/reshaped-ui/reshaped/pull/751) [`d1c1135`](https://github.com/reshaped-ui/reshaped/commit/d1c11351f6c12e5fd44640559b8034d454c473af) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `useVirtualKeyboard` returns the keyboard's `top` edge in the layout viewport next to its `height`, so content can be positioned against the keyboard without measuring the viewport again. Keyboard measurement and the iOS page pan hand-over now share one check for the fields that bring up the keyboard, so inputs like `date` no longer count as keyboard fields for the page pan hand-over

### Patch Changes

- [#721](https://github.com/reshaped-ui/reshaped/pull/721) [`979424d`](https://github.com/reshaped-ui/reshaped/commit/979424d0b4be26dddb9b105c69d6264ed2b49ce5) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Flyout` measures its content once when it opens instead of twice, and reuses that measurement while following the trigger on scroll. Positioning used to clone and lay out the whole content on every scroll frame, which made scrolling with an open `Popover`, `DropdownMenu`, `Select` or `Autocomplete` drop frames on mobile devices, especially for long lists. The content is measured again when it gets resized, its children change or the position is updated manually

- [#732](https://github.com/reshaped-ui/reshaped/pull/732) [`b25ef16`](https://github.com/reshaped-ui/reshaped/commit/b25ef161eda93a9fcdb8349b46018a773d95814f) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Flyout` and `Tooltip` measure their content with the `contentMaxWidth` and `contentMaxHeight` it's rendered with. The content was measured without them, so on narrow screens content wider than the viewport without the max width, like a `Tooltip` with long text, couldn't fit next to its trigger and fell back to the full-width layout, rendering far from the trigger. The content is measured with all of its inline styles except the ones used for positioning, and changing them while the content is open measures it again

- [#759](https://github.com/reshaped-ui/reshaped/pull/759) [`d3cc57b`](https://github.com/reshaped-ui/reshaped/commit/d3cc57b9061fad45653882f9e88a2d5a1fcfa11e) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `useVirtualKeyboard` and modals no longer measure the on-screen keyboard one bottom safe area too short in web apps added to the iOS Home Screen, so content stays above the bar iOS shows over the keyboard. They also no longer keep reporting a keyboard after iOS resizes the page at launch

- [#743](https://github.com/reshaped-ui/reshaped/pull/743) [`f580236`](https://github.com/reshaped-ui/reshaped/commit/f580236912d234258f5a200550fad7a65bad477c) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Keyboard mode no longer turns on when Shift is pressed on its own, so holding Shift before a click doesn't show focus rings

- [#730](https://github.com/reshaped-ui/reshaped/pull/730) [`b0aad57`](https://github.com/reshaped-ui/reshaped/commit/b0aad573146b4cdbe432cca45725487a37f61271) Thanks [@blvdmitry](https://github.com/blvdmitry)! - On iOS, a pan Safari leaves on a page the user can't scroll is handed over to the scrollable container of the focused field. When a field is focused near the end of a scrolled container, Safari pans the whole page to reveal it, which moved the top of the page or of an open modal off screen with no way to scroll back while the keyboard was open. That happened under the page scroll lock and on pages that scroll inside their own container with `overflow: hidden` on the document. Once Safari is done panning, the container is scrolled by the same distance and the page is scrolled back in the same frame, with room added at the end of the container while the keyboard is open. The `Reshaped` provider runs this automatically. Focusing fields and revealing them is still left to Safari, and pages the user can scroll are left alone

- [#751](https://github.com/reshaped-ui/reshaped/pull/751) [`d1c1135`](https://github.com/reshaped-ui/reshaped/commit/d1c11351f6c12e5fd44640559b8034d454c473af) Thanks [@blvdmitry](https://github.com/blvdmitry)! - On iOS, a `Modal` that fits above the on-screen keyboard stays in place when its field is focused. Safari pans the page to bring a focused field closer to the middle of the visible area even when the field is already visible, which moved the modal up, under the status bar, with a gap above the keyboard. Once Safari is done panning, the page is now scrolled back to where it rested, and only the part of the pan the field needs to stay above the keyboard is handed over to its scrollable container. Dragging can no longer pan the page under an open modal while the keyboard is open: vertical drags that have nothing to scroll are canceled, scrollable content and the focused field keep their native gestures

- [#751](https://github.com/reshaped-ui/reshaped/pull/751) [`d1c1135`](https://github.com/reshaped-ui/reshaped/commit/d1c11351f6c12e5fd44640559b8034d454c473af) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `useVirtualKeyboard` counts the bottom safe area once. The keyboard covers that area, while browsers that keep reporting it while the keyboard is open, like Safari in a web app added to the iOS Home Screen, leave it out of the visible viewport on top of the keyboard. It was counted as a part of the keyboard there, so the content positioned with the returned height ended above the keyboard by the height of the safe area

- [#751](https://github.com/reshaped-ui/reshaped/pull/751) [`d1c1135`](https://github.com/reshaped-ui/reshaped/commit/d1c11351f6c12e5fd44640559b8034d454c473af) Thanks [@blvdmitry](https://github.com/blvdmitry)! - On iOS, tapping an input or a textarea on a page that can't be scrolled no longer slides the page up before it settles, for example a field inside a `Modal`. Safari decides how far to pan at the moment the field gets focused, before the page knows about the keyboard, so the tap is now taken over: the field is focused without scrolling, the caret is placed where it was tapped when the browser supports resolving it, and the click still reaches the field. Once the keyboard is open, the field is scrolled into view inside its scrollable container, or the page is moved for the part no container can take. Focus moved by the keyboard arrows or by the app, long presses, taps on an already focused field and editors keep the native behavior, where the pan is scrolled back after Safari is done with it

- [#729](https://github.com/reshaped-ui/reshaped/pull/729) [`e6fc413`](https://github.com/reshaped-ui/reshaped/commit/e6fc413b9ebb84bd2858a9dce07b08c91f2d368d) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Page scroll lock on iOS and `Modal` leave revealing the focused field above the on-screen keyboard to the browser. Scroll lock no longer takes over focusing the pressed fields or puts back the page Safari panned for the keyboard, and `Modal` no longer ends above the keyboard. Both raced Safari's own panning, which moved the modal content around while focusing fields. `useVirtualKeyboard` stays available for positioning custom content above the keyboard

- [#751](https://github.com/reshaped-ui/reshaped/pull/751) [`d1c1135`](https://github.com/reshaped-ui/reshaped/commit/d1c11351f6c12e5fd44640559b8034d454c473af) Thanks [@blvdmitry](https://github.com/blvdmitry)! - On iOS, `Overlay`, `Modal` and other overlay-based components opened while the on-screen keyboard is sliding out wait for it to close before they are shown. The keyboard closes when the overlay takes the focus from a field, or when the field is blurred to open it, and iOS reports the new visible area only once the keyboard has gone, so content positioned against it used to open over the closing keyboard and move after it. Overlays with a field taking the focus, and overlays opened without the keyboard, open right away as before

- [#753](https://github.com/reshaped-ui/reshaped/pull/753) [`101c31c`](https://github.com/reshaped-ui/reshaped/commit/101c31cad27d93efee995c463c63a75550c343e9) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Overlay` and `Modal` opened while a field outside of them still has the focus wait for the on-screen keyboard to close once the field loses the focus. The keyboard was treated as staying open when the focus left the field only after the overlay was opened, for example when the overlay content mounted later or the field was blurred after the overlay was opened, so the overlay appeared above the keyboard and moved down once it closed

- [#757](https://github.com/reshaped-ui/reshaped/pull/757) [`b218c5b`](https://github.com/reshaped-ui/reshaped/commit/b218c5b17105305f2fce8505dc8517611e86b53a) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Overlay`, `Modal` and other overlay-based components wait for the closing on-screen keyboard on pages using `interactive-widget=resizes-content`, supported by Safari since iOS 27.3. The browser resizes the page to fit above the keyboard there, so no keyboard was detected and the overlay opened right away, then moved once the page got its height back. Overlays also wait for the keyboard longer, since Safari can report it closed later than 500ms after the field is blurred

- [#752](https://github.com/reshaped-ui/reshaped/pull/752) [`502ae44`](https://github.com/reshaped-ui/reshaped/commit/502ae44c6b6e1e5d6b32c7e185d1261ae303f6f3) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Overlay` and `Modal` opened while the on-screen keyboard is closing wait until it has slid out of the screen. Browsers report the closed keyboard at different points of its slide out: iOS web apps added to the Home Screen and Safari with the address bar at the top report it as soon as it starts sliding out, so a modal opened after its field was blurred, for example from a toolbar above the keyboard, appeared while the keyboard was still on screen. The slide out is timed from the blur, so there is no extra delay when the keyboard is reported closed only once it has gone. The `Reshaped` provider tracks the keyboard on all platforms, so modals rendered only once they open wait for it too

- [#758](https://github.com/reshaped-ui/reshaped/pull/758) [`5635e01`](https://github.com/reshaped-ui/reshaped/commit/5635e01c8a9a4311dd325f837110284185a6643a) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Focused inputs in modals and other locked scroll areas are scrolled into view on iOS when the page is resized by the on-screen keyboard with `interactive-widget=resizes-content`

## 4.4.0-canary.13

### Patch Changes

- [#759](https://github.com/reshaped-ui/reshaped/pull/759) [`d3cc57b`](https://github.com/reshaped-ui/reshaped/commit/d3cc57b9061fad45653882f9e88a2d5a1fcfa11e) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `useVirtualKeyboard` and modals no longer measure the on-screen keyboard one bottom safe area too short in web apps added to the iOS Home Screen, so content stays above the bar iOS shows over the keyboard. They also no longer keep reporting a keyboard after iOS resizes the page at launch

## 4.4.0-canary.12

### Patch Changes

- [#757](https://github.com/reshaped-ui/reshaped/pull/757) [`b218c5b`](https://github.com/reshaped-ui/reshaped/commit/b218c5b17105305f2fce8505dc8517611e86b53a) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Overlay`, `Modal` and other overlay-based components wait for the closing on-screen keyboard on pages using `interactive-widget=resizes-content`, supported by Safari since iOS 27.3. The browser resizes the page to fit above the keyboard there, so no keyboard was detected and the overlay opened right away, then moved once the page got its height back. Overlays also wait for the keyboard longer, since Safari can report it closed later than 500ms after the field is blurred

- [#758](https://github.com/reshaped-ui/reshaped/pull/758) [`5635e01`](https://github.com/reshaped-ui/reshaped/commit/5635e01c8a9a4311dd325f837110284185a6643a) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Focused inputs in modals and other locked scroll areas are scrolled into view on iOS when the page is resized by the on-screen keyboard with `interactive-widget=resizes-content`

## 4.4.0-canary.11

### Patch Changes

- [#753](https://github.com/reshaped-ui/reshaped/pull/753) [`101c31c`](https://github.com/reshaped-ui/reshaped/commit/101c31cad27d93efee995c463c63a75550c343e9) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Overlay` and `Modal` opened while a field outside of them still has the focus wait for the on-screen keyboard to close once the field loses the focus. The keyboard was treated as staying open when the focus left the field only after the overlay was opened, for example when the overlay content mounted later or the field was blurred after the overlay was opened, so the overlay appeared above the keyboard and moved down once it closed

## 4.4.0-canary.10

### Patch Changes

- [#752](https://github.com/reshaped-ui/reshaped/pull/752) [`502ae44`](https://github.com/reshaped-ui/reshaped/commit/502ae44c6b6e1e5d6b32c7e185d1261ae303f6f3) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Overlay` and `Modal` opened while the on-screen keyboard is closing wait until it has slid out of the screen. Browsers report the closed keyboard at different points of its slide out: iOS web apps added to the Home Screen and Safari with the address bar at the top report it as soon as it starts sliding out, so a modal opened after its field was blurred, for example from a toolbar above the keyboard, appeared while the keyboard was still on screen. The slide out is timed from the blur, so there is no extra delay when the keyboard is reported closed only once it has gone. The `Reshaped` provider tracks the keyboard on all platforms, so modals rendered only once they open wait for it too

## 4.4.0-canary.9

### Minor Changes

- [#751](https://github.com/reshaped-ui/reshaped/pull/751) [`d1c1135`](https://github.com/reshaped-ui/reshaped/commit/d1c11351f6c12e5fd44640559b8034d454c473af) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `useVirtualKeyboard` returns the keyboard's `top` edge in the layout viewport next to its `height`, so content can be positioned against the keyboard without measuring the viewport again. Keyboard measurement and the iOS page pan hand-over now share one check for the fields that bring up the keyboard, so inputs like `date` no longer count as keyboard fields for the page pan hand-over

### Patch Changes

- [#751](https://github.com/reshaped-ui/reshaped/pull/751) [`d1c1135`](https://github.com/reshaped-ui/reshaped/commit/d1c11351f6c12e5fd44640559b8034d454c473af) Thanks [@blvdmitry](https://github.com/blvdmitry)! - On iOS, a `Modal` that fits above the on-screen keyboard stays in place when its field is focused. Safari pans the page to bring a focused field closer to the middle of the visible area even when the field is already visible, which moved the modal up, under the status bar, with a gap above the keyboard. Once Safari is done panning, the page is now scrolled back to where it rested, and only the part of the pan the field needs to stay above the keyboard is handed over to its scrollable container. Dragging can no longer pan the page under an open modal while the keyboard is open: vertical drags that have nothing to scroll are canceled, scrollable content and the focused field keep their native gestures

- [#751](https://github.com/reshaped-ui/reshaped/pull/751) [`d1c1135`](https://github.com/reshaped-ui/reshaped/commit/d1c11351f6c12e5fd44640559b8034d454c473af) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `useVirtualKeyboard` counts the bottom safe area once. The keyboard covers that area, while browsers that keep reporting it while the keyboard is open, like Safari in a web app added to the iOS Home Screen, leave it out of the visible viewport on top of the keyboard. It was counted as a part of the keyboard there, so the content positioned with the returned height ended above the keyboard by the height of the safe area

- [#751](https://github.com/reshaped-ui/reshaped/pull/751) [`d1c1135`](https://github.com/reshaped-ui/reshaped/commit/d1c11351f6c12e5fd44640559b8034d454c473af) Thanks [@blvdmitry](https://github.com/blvdmitry)! - On iOS, tapping an input or a textarea on a page that can't be scrolled no longer slides the page up before it settles, for example a field inside a `Modal`. Safari decides how far to pan at the moment the field gets focused, before the page knows about the keyboard, so the tap is now taken over: the field is focused without scrolling, the caret is placed where it was tapped when the browser supports resolving it, and the click still reaches the field. Once the keyboard is open, the field is scrolled into view inside its scrollable container, or the page is moved for the part no container can take. Focus moved by the keyboard arrows or by the app, long presses, taps on an already focused field and editors keep the native behavior, where the pan is scrolled back after Safari is done with it

- [#751](https://github.com/reshaped-ui/reshaped/pull/751) [`d1c1135`](https://github.com/reshaped-ui/reshaped/commit/d1c11351f6c12e5fd44640559b8034d454c473af) Thanks [@blvdmitry](https://github.com/blvdmitry)! - On iOS, `Overlay`, `Modal` and other overlay-based components opened while the on-screen keyboard is sliding out wait for it to close before they are shown. The keyboard closes when the overlay takes the focus from a field, or when the field is blurred to open it, and iOS reports the new visible area only once the keyboard has gone, so content positioned against it used to open over the closing keyboard and move after it. Overlays with a field taking the focus, and overlays opened without the keyboard, open right away as before

## 4.4.0-canary.8

### Patch Changes

- [#743](https://github.com/reshaped-ui/reshaped/pull/743) [`f580236`](https://github.com/reshaped-ui/reshaped/commit/f580236912d234258f5a200550fad7a65bad477c) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Keyboard mode no longer turns on when Shift is pressed on its own, so holding Shift before a click doesn't show focus rings

- [#730](https://github.com/reshaped-ui/reshaped/pull/730) [`b0aad57`](https://github.com/reshaped-ui/reshaped/commit/b0aad573146b4cdbe432cca45725487a37f61271) Thanks [@blvdmitry](https://github.com/blvdmitry)! - On iOS, a pan Safari leaves on a page the user can't scroll is handed over to the scrollable container of the focused field. When a field is focused near the end of a scrolled container, Safari pans the whole page to reveal it, which moved the top of the page or of an open modal off screen with no way to scroll back while the keyboard was open. That happened under the page scroll lock and on pages that scroll inside their own container with `overflow: hidden` on the document. Once Safari is done panning, the container is scrolled by the same distance and the page is scrolled back in the same frame, with room added at the end of the container while the keyboard is open. The `Reshaped` provider runs this automatically. Focusing fields and revealing them is still left to Safari, and pages the user can scroll are left alone

## 4.4.0-canary.7

### Patch Changes

- [#732](https://github.com/reshaped-ui/reshaped/pull/732) [`b25ef16`](https://github.com/reshaped-ui/reshaped/commit/b25ef161eda93a9fcdb8349b46018a773d95814f) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Flyout` and `Tooltip` measure their content with the `contentMaxWidth` and `contentMaxHeight` it's rendered with. The content was measured without them, so on narrow screens content wider than the viewport without the max width, like a `Tooltip` with long text, couldn't fit next to its trigger and fell back to the full-width layout, rendering far from the trigger. The content is measured with all of its inline styles except the ones used for positioning, and changing them while the content is open measures it again

## 4.4.0-canary.6

### Patch Changes

- [#729](https://github.com/reshaped-ui/reshaped/pull/729) [`e6fc413`](https://github.com/reshaped-ui/reshaped/commit/e6fc413b9ebb84bd2858a9dce07b08c91f2d368d) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Page scroll lock on iOS and `Modal` leave revealing the focused field above the on-screen keyboard to the browser. Scroll lock no longer takes over focusing the pressed fields or puts back the page Safari panned for the keyboard, and `Modal` no longer ends above the keyboard. Both raced Safari's own panning, which moved the modal content around while focusing fields. `useVirtualKeyboard` stays available for positioning custom content above the keyboard

## 4.4.0-canary.5

### Patch Changes

- [#727](https://github.com/reshaped-ui/reshaped/pull/727) [`8b8ae9a`](https://github.com/reshaped-ui/reshaped/commit/8b8ae9aecd3eee58ddc77e26c636a745a0e3e1e8) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Page scroll lock on iOS keeps Safari from panning the page for the on-screen keyboard. Safari pans the whole page to reveal a focused field even while the page scroll is locked, which moved the fixed content rendered above it outside of the screen: a `Modal` ending above the keyboard was pushed up by the keyboard height, leaving a gap below it with its top unreachable. While `Overlay`, `Modal` and other components locking the page scroll are open, the pressed fields are focused without letting Safari pan for them, the focused field is revealed inside its own scrollable container instead, and a page panned anyway is put back

## 4.4.0-canary.4

## 4.4.0-canary.3

### Patch Changes

- [#721](https://github.com/reshaped-ui/reshaped/pull/721) [`979424d`](https://github.com/reshaped-ui/reshaped/commit/979424d0b4be26dddb9b105c69d6264ed2b49ce5) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Flyout` measures its content once when it opens instead of twice, and reuses that measurement while following the trigger on scroll. Positioning used to clone and lay out the whole content on every scroll frame, which made scrolling with an open `Popover`, `DropdownMenu`, `Select` or `Autocomplete` drop frames on mobile devices, especially for long lists. The content is measured again when it gets resized, its children change or the position is updated manually

## 4.4.0-canary.2

## 4.4.0-canary.1

## 4.3.1-canary.0

## 4.3.0

### Patch Changes

- [#704](https://github.com/reshaped-ui/reshaped/pull/704) [`8ff0310`](https://github.com/reshaped-ui/reshaped/commit/8ff03109006e519f48a51ef196ba29ee816a268a) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `lockScroll` on iOS now locks the document scroll with `overflow: hidden` on the element that scrolls the page, instead of moving `body` to a fixed position. Fixing the body collapsed the document height, which made Safari lose its translucent toolbars while a `Modal` or other overlay was open, and the scroll position no longer has to be restored when unlocking. Unlocking the scroll on other platforms now also restores the original inline `padding-right` and `scrollbar-gutter` of the scroll container instead of clearing them

## 4.3.0-canary.2

## 4.3.0-canary.1

### Patch Changes

- [#704](https://github.com/reshaped-ui/reshaped/pull/704) [`8ff0310`](https://github.com/reshaped-ui/reshaped/commit/8ff03109006e519f48a51ef196ba29ee816a268a) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `lockScroll` on iOS now locks the document scroll with `overflow: hidden` on the element that scrolls the page, instead of moving `body` to a fixed position. Fixing the body collapsed the document height, which made Safari lose its translucent toolbars while a `Modal` or other overlay was open, and the scroll position no longer has to be restored when unlocking. Unlocking the scroll on other platforms now also restores the original inline `padding-right` and `scrollbar-gutter` of the scroll container instead of clearing them

## 4.3.0-canary.0

## 4.2.0

### Patch Changes

- [`531f4af`](https://github.com/reshaped-ui/reshaped/commit/531f4af72fdc0c5c60aacc7feafa810a02a2dcef) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Focus utilities: Moving the focus with `focusElement` and the `focusFirstElement`, `focusLastElement`, `focusNextElement` and `focusPreviousElement` helpers now only scrolls the element into view while the keyboard mode is active, matching how TrapFocus returns the focus to the trigger on release. Closing a nested menu with the mouse leaves the focus outside the parent trapped region, and restoring it used to scroll the scrollable parents to the top

## 4.2.0-canary.1

## 4.2.0-canary.0

## 4.1.0

### Patch Changes

- [#640](https://github.com/reshaped-ui/reshaped/pull/640) [`4aaa491`](https://github.com/reshaped-ui/reshaped/commit/4aaa49116b642ffa354491b3a2132930229e83d0) Thanks [@blvdmitry](https://github.com/blvdmitry)! - lockScroll: Fixed stacked/nested scroll locks releasing the scroll prematurely by reference-counting locks per container

- [#639](https://github.com/reshaped-ui/reshaped/pull/639) [`0b67118`](https://github.com/reshaped-ui/reshaped/commit/0b6711823ba22b493fee2ac6135bbafe18cd5305) Thanks [@blvdmitry](https://github.com/blvdmitry)! - lockScroll: Fixed scrollbar-width compensation not being applied when locking a scrollable container, which caused a layout shift

- [#641](https://github.com/reshaped-ui/reshaped/pull/641) [`64b1574`](https://github.com/reshaped-ui/reshaped/commit/64b1574c3c34c87a8550ef11ab7aa99753cd9751) Thanks [@blvdmitry](https://github.com/blvdmitry)! - StyleCache: `reset()` used to restore and clear the entire cache, which let one scroll lock wipe the saved styles of another still-active lock. It now takes a required element and restores only that one. `set()` is also a no-op when the element is already cached, so locking an already-locked element keeps its original styles intact.

- [#638](https://github.com/reshaped-ui/reshaped/pull/638) [`193948e`](https://github.com/reshaped-ui/reshaped/commit/193948ec044e4123a241492a4054d96708d13c22) Thanks [@blvdmitry](https://github.com/blvdmitry)! - TrapFocus: Trapping a container with no focusable content now defers instead of bailing — once focusable content is added (e.g. async-loaded dialog content) the focus is trapped automatically, as long as no other trap was triggered in the meantime. Also fixed the observer leaking in this case

- [`52cb0a4`](https://github.com/reshaped-ui/reshaped/commit/52cb0a4e6a6cc5032b027eee3ced95efe7089c8b) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Flyout: Improved handling the edge cases when none of the sides fit the flyout

## 4.1.0-canary.0

### Patch Changes

- [#640](https://github.com/reshaped-ui/reshaped/pull/640) [`4aaa491`](https://github.com/reshaped-ui/reshaped/commit/4aaa49116b642ffa354491b3a2132930229e83d0) Thanks [@blvdmitry](https://github.com/blvdmitry)! - lockScroll: Fixed stacked/nested scroll locks releasing the scroll prematurely by reference-counting locks per container

- [#639](https://github.com/reshaped-ui/reshaped/pull/639) [`0b67118`](https://github.com/reshaped-ui/reshaped/commit/0b6711823ba22b493fee2ac6135bbafe18cd5305) Thanks [@blvdmitry](https://github.com/blvdmitry)! - lockScroll: Fixed scrollbar-width compensation not being applied when locking a scrollable container, which caused a layout shift

- [#641](https://github.com/reshaped-ui/reshaped/pull/641) [`64b1574`](https://github.com/reshaped-ui/reshaped/commit/64b1574c3c34c87a8550ef11ab7aa99753cd9751) Thanks [@blvdmitry](https://github.com/blvdmitry)! - StyleCache: `reset()` used to restore and clear the entire cache, which let one scroll lock wipe the saved styles of another still-active lock. It now takes a required element and restores only that one. `set()` is also a no-op when the element is already cached, so locking an already-locked element keeps its original styles intact.

- [#638](https://github.com/reshaped-ui/reshaped/pull/638) [`193948e`](https://github.com/reshaped-ui/reshaped/commit/193948ec044e4123a241492a4054d96708d13c22) Thanks [@blvdmitry](https://github.com/blvdmitry)! - TrapFocus: Trapping a container with no focusable content now defers instead of bailing — once focusable content is added (e.g. async-loaded dialog content) the focus is trapped automatically, as long as no other trap was triggered in the meantime. Also fixed the observer leaking in this case

- [`52cb0a4`](https://github.com/reshaped-ui/reshaped/commit/52cb0a4e6a6cc5032b027eee3ced95efe7089c8b) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Flyout: Improved handling the edge cases when none of the sides fit the flyout

## 4.0.3

### Patch Changes

- [`c3584c4`](https://github.com/reshaped-ui/reshaped/commit/c3584c4032b567489e3cea2667c3681fc9c454c8) Thanks [@blvdmitry](https://github.com/blvdmitry)! - ScrollArea: Added overscrollBehavior prop

- [`c3584c4`](https://github.com/reshaped-ui/reshaped/commit/c3584c4032b567489e3cea2667c3681fc9c454c8) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Flyout: Set overscroll behavior to contain

- [`c3584c4`](https://github.com/reshaped-ui/reshaped/commit/c3584c4032b567489e3cea2667c3681fc9c454c8) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Select: Remove adjustFallbackLayout for touch devices

## 4.0.2

### Patch Changes

- [`a947bb2`](https://github.com/reshaped-ui/reshaped/commit/a947bb26c3398bc8a81a217a13883463f4e150e4) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Sync all package versions

## 4.0.1

## 4.0.0

## 4.0.0-canary.7

## 4.0.0-canary.6

## 4.0.0-canary.5

## 3.11.0-canary.5

## 3.11.0-canary.4

## 3.11.0-canary.3

## 3.11.0-canary.2

## 3.11.0-canary.1

## 3.11.0-canary.0

## 3.10.2

## 3.10.1

## 3.10.0

### Minor Changes

- [#572](https://github.com/reshaped-ui/reshaped/pull/572) [`e69c177`](https://github.com/reshaped-ui/reshaped/commit/e69c177c2bd2478670aed9b13d0ecef86f5ee740) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Extracted Reshaped provider and all of its dependencies into @reshaped/headless

- [#564](https://github.com/reshaped-ui/reshaped/pull/564) [`b5ea590`](https://github.com/reshaped-ui/reshaped/commit/b5ea590927b1f70ffa4e5522531c3fe2fc0ae40a) Thanks [@blvdmitry](https://github.com/blvdmitry)! - TrapFocus: Moved to the @reshaped/utilities package and re-exported from reshaped

### Patch Changes

- [`ed23b45`](https://github.com/reshaped-ui/reshaped/commit/ed23b4575f401954ff137d9d510f384c5fa6df1b) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Flyout: Simplified position calculations

- [#565](https://github.com/reshaped-ui/reshaped/pull/565) [`f84659d`](https://github.com/reshaped-ui/reshaped/commit/f84659d7b75441dcc61a4908c5d09109a83117dd) Thanks [@blvdmitry](https://github.com/blvdmitry)! - classNames: moved to @reshaped/utilities and re-exported from reshaped

- [`5d83fff`](https://github.com/reshaped-ui/reshaped/commit/5d83fff1dc4b964fcf867aea062434d52d395a22) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Flyout: improved positioning inside containers and other edge cases

- [#557](https://github.com/reshaped-ui/reshaped/pull/557) [`4742502`](https://github.com/reshaped-ui/reshaped/commit/474250201d1ea8dc8e5f6086ac4e1e8af20b5404) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Flyout: Moved implementation to the new utilities package

- [`54c43ee`](https://github.com/reshaped-ui/reshaped/commit/54c43ee5c55dd4427b2261ce52e742d5094b41f4) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Added package readme

- [`69d77c8`](https://github.com/reshaped-ui/reshaped/commit/69d77c83a005fbea596f31499b32ca0aa98b8feb) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Flyout: Fixed width resolving for contentMaxWidth and fallback edge cases

- [`f2b61ed`](https://github.com/reshaped-ui/reshaped/commit/f2b61ed8365da5a9bc5c7fef034c980a9af91122) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Flyout: fixed position inside scrollable containers

- [`12e2e83`](https://github.com/reshaped-ui/reshaped/commit/12e2e8379a02835e0f2cd2587f515ab5d7c76f89) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Flyout: Removed thrown errors for not found trigger bounds and return the passed position instead

- [`f5a4d53`](https://github.com/reshaped-ui/reshaped/commit/f5a4d53d0082c0f728a95f1bb49d996c12ee3d27) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Flyout: New utility

- [#570](https://github.com/reshaped-ui/reshaped/pull/570) [`a23c79d`](https://github.com/reshaped-ui/reshaped/commit/a23c79d4508f6d16a44e0d2372385b14c9d26691) Thanks [@blvdmitry](https://github.com/blvdmitry)! - lockScroll: moved to @reshaped/utilities and re-exported from reshaped

## 3.10.0-canary.16

## 3.10.0-canary.15

## 3.10.0-canary.14

## 3.10.0-canary.13

## 3.10.0-canary.12

### Patch Changes

- [`12e2e83`](https://github.com/reshaped-ui/reshaped/commit/12e2e8379a02835e0f2cd2587f515ab5d7c76f89) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Flyout: Removed thrown errors for not found trigger bounds and return the passed position instead

## 3.10.0-canary.11

## 3.10.0-canary.10

## 3.10.0-canary.9

## 3.10.0-canary.8

## 3.10.0-canary.7

### Minor Changes

- [#572](https://github.com/reshaped-ui/reshaped/pull/572) [`e69c177`](https://github.com/reshaped-ui/reshaped/commit/e69c177c2bd2478670aed9b13d0ecef86f5ee740) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Extracted Reshaped provider and all of its dependencies into @reshaped/headless

## 3.10.0-canary.6

### Patch Changes

- [`69d77c8`](https://github.com/reshaped-ui/reshaped/commit/69d77c83a005fbea596f31499b32ca0aa98b8feb) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Flyout: Fixed width resolving for contentMaxWidth and fallback edge cases

## 3.10.0-canary.5

### Patch Changes

- [`54c43ee`](https://github.com/reshaped-ui/reshaped/commit/54c43ee5c55dd4427b2261ce52e742d5094b41f4) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Added package readme

## 3.10.0-canary.4

### Minor Changes

- [#564](https://github.com/reshaped-ui/reshaped/pull/564) [`b5ea590`](https://github.com/reshaped-ui/reshaped/commit/b5ea590927b1f70ffa4e5522531c3fe2fc0ae40a) Thanks [@blvdmitry](https://github.com/blvdmitry)! - TrapFocus: Moved to the @reshaped/utilities package and re-exported from reshaped

### Patch Changes

- [#565](https://github.com/reshaped-ui/reshaped/pull/565) [`f84659d`](https://github.com/reshaped-ui/reshaped/commit/f84659d7b75441dcc61a4908c5d09109a83117dd) Thanks [@blvdmitry](https://github.com/blvdmitry)! - classNames: moved to @reshaped/utilities and re-exported from reshaped

- [#570](https://github.com/reshaped-ui/reshaped/pull/570) [`a23c79d`](https://github.com/reshaped-ui/reshaped/commit/a23c79d4508f6d16a44e0d2372385b14c9d26691) Thanks [@blvdmitry](https://github.com/blvdmitry)! - lockScroll: moved to @reshaped/utilities and re-exported from reshaped

## 3.9.1-canary.3

### Patch Changes

- [`ed23b45`](https://github.com/reshaped-ui/reshaped/commit/ed23b4575f401954ff137d9d510f384c5fa6df1b) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Flyout: Simplified position calculations

- [`5d83fff`](https://github.com/reshaped-ui/reshaped/commit/5d83fff1dc4b964fcf867aea062434d52d395a22) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Flyout: improved positioning inside containers and other edge cases

- [`f2b61ed`](https://github.com/reshaped-ui/reshaped/commit/f2b61ed8365da5a9bc5c7fef034c980a9af91122) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Flyout: fixed position inside scrollable containers

## 3.9.1-canary.2

### Patch Changes

- [`4629116`](https://github.com/reshaped-ui/reshaped/commit/4629116fc1ae48f7b704271ca2ba7474b8b49f00) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Flyout: New utility

## 3.9.1-canary.0

### Patch Changes

- [#557](https://github.com/reshaped-ui/reshaped/pull/557) [`4742502`](https://github.com/reshaped-ui/reshaped/commit/474250201d1ea8dc8e5f6086ac4e1e8af20b5404) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Flyout: Moved implementation to the new utilities package

## 3.9.0

### Patch Changes

- [`bca3487`](https://github.com/reshaped-ui/reshaped/commit/bca34879d5590f18d91cc2d2784f363bdaad73e6) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Fixed incorrect color compilation

- [#540](https://github.com/reshaped-ui/reshaped/pull/540) [`59b23f3`](https://github.com/reshaped-ui/reshaped/commit/59b23f36578962d2f8b10d55d12b7184d920c374) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Switched project to a monorepo

## 3.9.0-canary.31

## 3.9.0-canary.30

## 3.9.0-canary.29

## 3.9.0-canary.28

## 3.9.0-canary.27

## 3.9.0-canary.26

## 3.9.0-canary.25

## 3.9.0-canary.24

## 3.9.0-canary.23

## 3.9.0-canary.22

## 3.9.0-canary.21

## 3.9.0-canary.20

## 3.9.0-canary.19

## 3.9.0-canary.18

### Patch Changes

- [`bca3487`](https://github.com/reshaped-ui/reshaped/commit/bca34879d5590f18d91cc2d2784f363bdaad73e6) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Fixed incorrect color compilation

## 3.9.0-canary.17

### Patch Changes

- [#540](https://github.com/reshaped-ui/reshaped/pull/540) [`59b23f3`](https://github.com/reshaped-ui/reshaped/commit/59b23f36578962d2f8b10d55d12b7184d920c374) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Switched project to a monorepo
