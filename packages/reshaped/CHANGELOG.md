# reshaped

## 4.5.0-canary.5

### Patch Changes

- [#787](https://github.com/reshaped-ui/reshaped/pull/787) [`5686785`](https://github.com/reshaped-ui/reshaped/commit/5686785e50c7fde42ff615842a634cca96cbf80f) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Link` underline is thinner in large text. It still scales with the font size and is never thinner than 1px

- [#784](https://github.com/reshaped-ui/reshaped/pull/784) [`e141c7d`](https://github.com/reshaped-ui/reshaped/commit/e141c7dace0dcb007b446843af46594ef0c75d47) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Area behind the floating toolbar in iOS Safari 26+ stays transparent after closing a bottom `Modal` opened from a `Modal` with `start` or `end` position. Bottom modals use the full height of the screen when Safari hides its toolbars in landscape

- [#785](https://github.com/reshaped-ui/reshaped/pull/785) [`ce094a0`](https://github.com/reshaped-ui/reshaped/commit/ce094a0ac179aeb33f74e065cde0e186b148f108) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Swiping a bottom `Modal` closed works in iOS Safari 26.0 when its toolbar is collapsed, without scrolling the page behind it

- [#786](https://github.com/reshaped-ui/reshaped/pull/786) [`0cba230`](https://github.com/reshaped-ui/reshaped/commit/0cba230260804782f839208824302b45e2401290) Thanks [@9mk8](https://github.com/9mk8)! - Slider: count `step` from `min`, like the native range input. With `min={1} step={2}`, a value of `3` is no longer shown and submitted as `5`, and a pointer now snaps to the nearest step.

- Updated dependencies []:
  - @reshaped/utilities@4.5.0-canary.5
  - @reshaped/theming@4.5.0-canary.5

## 4.5.0-canary.4

### Patch Changes

- [`eec6d73`](https://github.com/reshaped-ui/reshaped/commit/eec6d735939aadcc5df5de5c064dc524f08bdbd8) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Canary forced release

- Updated dependencies []:
  - @reshaped/utilities@4.5.0-canary.4
  - @reshaped/theming@4.5.0-canary.4

## 4.5.0-canary.3

### Patch Changes

- [#783](https://github.com/reshaped-ui/reshaped/pull/783) [`30b4d3b`](https://github.com/reshaped-ui/reshaped/commit/30b4d3b4974f1cdb40d95906013706cdb72dfdc8) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Modal` with `bottom` position and `Toast` slide from behind the floating toolbar in iOS Safari 26+ instead of getting cut at its edge. The modal background fills the area behind the toolbar without adding a padding to the modal

- Updated dependencies []:
  - @reshaped/utilities@4.5.0-canary.3
  - @reshaped/theming@4.5.0-canary.3

## 4.5.0-canary.2

### Minor Changes

- [#781](https://github.com/reshaped-ui/reshaped/pull/781) [`d7f4b12`](https://github.com/reshaped-ui/reshaped/commit/d7f4b12086f0578068af98d046194f5b4a5b3e2e) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Added `useSafeArea` hook returning the `top`, `right`, `bottom` and `left` insets of the visible area of the viewport in px. It combines the device safe areas, the on-screen keyboard and the shift browsers apply to reveal the focused field, so `position: fixed` content inset by these values is never covered. It replaces the `useVirtualKeyboard` hook, which is no longer exported: use `bottom` instead of its `height`

### Patch Changes

- [#780](https://github.com/reshaped-ui/reshaped/pull/780) [`82ea862`](https://github.com/reshaped-ui/reshaped/commit/82ea86285b0c5b4919af8151d6b5eb32a58635f4) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Fixed the content opened over the page, like `Modal`, moving off the screen on iOS when a contenteditable element inside it is focused with `focus()`

- [#780](https://github.com/reshaped-ui/reshaped/pull/780) [`82ea862`](https://github.com/reshaped-ui/reshaped/commit/82ea86285b0c5b4919af8151d6b5eb32a58635f4) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Fixed the first drag being ignored on iOS when the content opened over the page, like `Modal`, only starts to overflow after the keyboard opens

- [#780](https://github.com/reshaped-ui/reshaped/pull/780) [`82ea862`](https://github.com/reshaped-ui/reshaped/commit/82ea86285b0c5b4919af8151d6b5eb32a58635f4) Thanks [@blvdmitry](https://github.com/blvdmitry)! - The page is only kept in place for the on-screen keyboard on iOS while its scroll is locked, by `Modal`, `Overlay`, `useScrollLock` or `lockScroll`. Other pages keep the browser behavior, including the ones scrolling inside their own container

- [#781](https://github.com/reshaped-ui/reshaped/pull/781) [`d7f4b12`](https://github.com/reshaped-ui/reshaped/commit/d7f4b12086f0578068af98d046194f5b4a5b3e2e) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Flyout` and the components based on it, like `DropdownMenu`, `Popover` and `Select`, fit their content above the on-screen keyboard and inside the device safe areas, and follow the keyboard when it opens or closes. `Modal` and `Toast` stay in the visible area when the browser moves it to reveal the focused field, and `Modal` with `center` position is centered between the top and bottom safe areas

- [#778](https://github.com/reshaped-ui/reshaped/pull/778) [`4adc74e`](https://github.com/reshaped-ui/reshaped/commit/4adc74e75717143bbacda99f65d96902668f25bd) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `ScrollArea` with `fade` shows the fade as soon as its content overflows in Safari, for example while an `Accordion` inside it is expanding. The fade no longer depends on CSS scroll-driven animations, so it also works in browsers that do not support them

- Updated dependencies [[`82ea862`](https://github.com/reshaped-ui/reshaped/commit/82ea86285b0c5b4919af8151d6b5eb32a58635f4), [`82ea862`](https://github.com/reshaped-ui/reshaped/commit/82ea86285b0c5b4919af8151d6b5eb32a58635f4), [`82ea862`](https://github.com/reshaped-ui/reshaped/commit/82ea86285b0c5b4919af8151d6b5eb32a58635f4), [`d7f4b12`](https://github.com/reshaped-ui/reshaped/commit/d7f4b12086f0578068af98d046194f5b4a5b3e2e)]:
  - @reshaped/utilities@4.5.0-canary.2
  - @reshaped/theming@4.5.0-canary.2

## 4.5.0-canary.1

### Patch Changes

- [#773](https://github.com/reshaped-ui/reshaped/pull/773) [`f0342a5`](https://github.com/reshaped-ui/reshaped/commit/f0342a59e330fb653f8bbf4f726aab2a522e22fd) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `useVirtualKeyboard`, `Modal`, `Overlay` and `Toast` keep the position of the on-screen keyboard when the user returns from another app with the keyboard still open, including when Safari has resized the page for it, so the content above it looks the same as before leaving. When the keyboard stays closed, they no longer stay above it

- [#777](https://github.com/reshaped-ui/reshaped/pull/777) [`c217522`](https://github.com/reshaped-ui/reshaped/commit/c21752235964c22f8b4d367dc335e03fee48805e) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Fields focused on iOS are also scrolled into view when they're above the visible area, focused with a tap on their label or with Tab on a hardware keyboard. `Modal` with a responsive `position` keeps its size above the on-screen keyboard, and closed modals no longer render again when the window is resized

- [#773](https://github.com/reshaped-ui/reshaped/pull/773) [`f0342a5`](https://github.com/reshaped-ui/reshaped/commit/f0342a59e330fb653f8bbf4f726aab2a522e22fd) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Fields focused on iOS keep the scroll position when the tapped line is visible above the on-screen keyboard, and are scrolled to the middle of the visible area otherwise. `scroll-padding-bottom` of the scrollable container is treated as covered, so it can be used for the content sticking to its end

- [#772](https://github.com/reshaped-ui/reshaped/pull/772) [`f569778`](https://github.com/reshaped-ui/reshaped/commit/f5697789dc4bc742a8e918cbc9f0321f2be52dd3) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Modal` no longer jumps when the on-screen keyboard opens on iOS. Pages that can't be scrolled, like the ones behind an open modal or with the content scrolling in its own container, now stay in place for every focused input, textarea and rich text editor, and the field is scrolled above the keyboard inside of its container. It also applies to moving between the fields while the keyboard is open. Previously the page was moved by Safari first and scrolled back after

- [#773](https://github.com/reshaped-ui/reshaped/pull/773) [`f0342a5`](https://github.com/reshaped-ui/reshaped/commit/f0342a59e330fb653f8bbf4f726aab2a522e22fd) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Modal` with `bottom` position ends its content area above the on-screen keyboard without adding padding to it, so layouts filling the modal height and content attached to its bottom stay visible. Modal with a `size` keeps this size above the keyboard

- [#773](https://github.com/reshaped-ui/reshaped/pull/773) [`f0342a5`](https://github.com/reshaped-ui/reshaped/commit/f0342a59e330fb653f8bbf4f726aab2a522e22fd) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Modal` with `bottom` position no longer has its top cut off by the iOS Safari toolbars or the status bar when its content is taller than the screen

- [#771](https://github.com/reshaped-ui/reshaped/pull/771) [`d23c09c`](https://github.com/reshaped-ui/reshaped/commit/d23c09c265b7d05bca464a8623ff14226d4ea5b5) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Modal` no longer starts its swipe gesture in the same touch that scrolled its content. Once the content reaches its edge, the finger has to be released first and the next touch can swipe the modal away

- [#773](https://github.com/reshaped-ui/reshaped/pull/773) [`f0342a5`](https://github.com/reshaped-ui/reshaped/commit/f0342a59e330fb653f8bbf4f726aab2a522e22fd) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Stacked `Modal` components with `bottom` position stay right behind the modal in front of them when their height changes, e.g. when the on-screen keyboard opens

- [#774](https://github.com/reshaped-ui/reshaped/pull/774) [`5c88bbc`](https://github.com/reshaped-ui/reshaped/commit/5c88bbced2cf44d8ee9e9cda5a7dbdfecebb753f) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Modal` no longer lets scroll areas inside it scroll while it's swiped, for example when a side modal is swiped diagonally, and iOS Safari no longer moves the page with the same touch when the keyboard is open. Its content can also be scrolled again after a swipe when the modal is kept open by its `onClose` handler

- [#777](https://github.com/reshaped-ui/reshaped/pull/777) [`c217522`](https://github.com/reshaped-ui/reshaped/commit/c21752235964c22f8b4d367dc335e03fee48805e) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `useScrollLock` and `lockScroll` keep the inline `overflow-x` and `overflow-y` of the locked container, and its padding in the browsers without `scrollbar-gutter` support

- [#767](https://github.com/reshaped-ui/reshaped/pull/767) [`f11ebb9`](https://github.com/reshaped-ui/reshaped/commit/f11ebb96d9f1f71b9a748dcd77d598d1b628ad94) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Tooltip` no longer opens from hover events triggered by touch, including the ones browsers emulate when the touch started outside of its trigger. On devices without a mouse or a trackpad it only opens with keyboard focus

- Updated dependencies [[`f0342a5`](https://github.com/reshaped-ui/reshaped/commit/f0342a59e330fb653f8bbf4f726aab2a522e22fd), [`c217522`](https://github.com/reshaped-ui/reshaped/commit/c21752235964c22f8b4d367dc335e03fee48805e), [`f0342a5`](https://github.com/reshaped-ui/reshaped/commit/f0342a59e330fb653f8bbf4f726aab2a522e22fd), [`f569778`](https://github.com/reshaped-ui/reshaped/commit/f5697789dc4bc742a8e918cbc9f0321f2be52dd3), [`5c88bbc`](https://github.com/reshaped-ui/reshaped/commit/5c88bbced2cf44d8ee9e9cda5a7dbdfecebb753f), [`c217522`](https://github.com/reshaped-ui/reshaped/commit/c21752235964c22f8b4d367dc335e03fee48805e)]:
  - @reshaped/utilities@4.5.0-canary.1
  - @reshaped/theming@4.5.0-canary.1

## 4.5.0-canary.0

### Minor Changes

- [#764](https://github.com/reshaped-ui/reshaped/pull/764) [`cd88419`](https://github.com/reshaped-ui/reshaped/commit/cd884191ab6b646bfb868152e0f58b36da952d23) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Modal` and `Overlay` support a `keepMounted` property that keeps their content mounted while they're closed, so it preserves its state and doesn't load its data again on the next open. Closed content is not displayed and is ignored by the keyboard navigation and screen readers. Modals and flyouts opened from it are closed together with it

### Patch Changes

- [#760](https://github.com/reshaped-ui/reshaped/pull/760) [`b56e171`](https://github.com/reshaped-ui/reshaped/commit/b56e171ec204234415076e41e2d97bb17519457b) Thanks [@monlex13](https://github.com/monlex13)! - `Calendar`: Fixed `monthsToRender` skipping a month when it's opened on a day the next month doesn't have, e.g. showing January and March on January 31

- [#766](https://github.com/reshaped-ui/reshaped/pull/766) [`7b55d5f`](https://github.com/reshaped-ui/reshaped/commit/7b55d5fa043094286a17db6e9d7494ae5af5ee96) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Calendar`: Removed the browser tap highlight shown around dates and months when tapping them on touch devices

- [#763](https://github.com/reshaped-ui/reshaped/pull/763) [`dc3e757`](https://github.com/reshaped-ui/reshaped/commit/dc3e75706e7c225fa51a859deb524c5ba2a07a72) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `TrapFocus` only moves the focus back to its content when it's lost together with a removed element, and no longer when it was moved to another element outside. `Modal` with the `bottom` position no longer focuses and highlights its first field while closing after a tap on the overlay

- [#765](https://github.com/reshaped-ui/reshaped/pull/765) [`b1aebb5`](https://github.com/reshaped-ui/reshaped/commit/b1aebb52f72dfa34cdb72db61e3f6de382f61910) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Modal` stacked behind a larger modal gradually slows down to its own position while the front modal is swiped, opened or closed, instead of stopping instantly

- [#762](https://github.com/reshaped-ui/reshaped/pull/762) [`8a5f9e7`](https://github.com/reshaped-ui/reshaped/commit/8a5f9e7c70be4305d56651aed5fcd81ae6e6e8dd) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Toast` stays above the on-screen keyboard and inside the device safe areas, so toasts are no longer hidden behind the keyboard, the notch or the home indicator on mobile devices. Toasts that are already shown move together with the keyboard when it opens or closes. Toasts rendered in a `containerRef` or a nested `ToastProvider` are unaffected

- Updated dependencies [[`dc3e757`](https://github.com/reshaped-ui/reshaped/commit/dc3e75706e7c225fa51a859deb524c5ba2a07a72), [`cd88419`](https://github.com/reshaped-ui/reshaped/commit/cd884191ab6b646bfb868152e0f58b36da952d23)]:
  - @reshaped/utilities@4.5.0-canary.0
  - @reshaped/theming@4.5.0-canary.0

## 4.4.0

### Minor Changes

- [#715](https://github.com/reshaped-ui/reshaped/pull/715) [`ad23786`](https://github.com/reshaped-ui/reshaped/commit/ad23786a36fdc3fa495facd8fe9ee652b5f2c9e0) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `DropdownMenu` and `ContextMenu` support `submenuTriggerType="click"` to open their submenus on click instead of hover, inherited by nested submenus. `DropdownMenu.SubMenu` supports `triggerType` to override it for a single submenu. Click submenus stay open when the mouse leaves them and close when another item of the same menu is pressed, including another submenu trigger

- [#751](https://github.com/reshaped-ui/reshaped/pull/751) [`d1c1135`](https://github.com/reshaped-ui/reshaped/commit/d1c11351f6c12e5fd44640559b8034d454c473af) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Added `Freeze` utility component, previously used internally by the flyout components. `<Freeze frozen>` stops committing updates to its children and keeps their last rendered output on the screen, for content that shouldn't change while it animates out

- [#736](https://github.com/reshaped-ui/reshaped/pull/736) [`be714eb`](https://github.com/reshaped-ui/reshaped/commit/be714eb3b42ea5a8323f83a9bc9239358e73ca56) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Loader` supports the `xsmall` size, and the small `Button` uses it for its loading state

- [#735](https://github.com/reshaped-ui/reshaped/pull/735) [`88a6a6b`](https://github.com/reshaped-ui/reshaped/commit/88a6a6b9fe60c3b06a777ced1d99aaf24f3bdd5d) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `MenuItem` supports `borderRadius` to switch between the small and medium radius, and the small size uses the small radius by default, like `Button`. `DropdownMenu` and `ContextMenu` support `borderRadius`, inherited by their submenus, and resolve the radius of their items from it: the medium menu radius gives the items the small radius and the large one keeps the default radius of their size

- [#751](https://github.com/reshaped-ui/reshaped/pull/751) [`d1c1135`](https://github.com/reshaped-ui/reshaped/commit/d1c11351f6c12e5fd44640559b8034d454c473af) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Modal` drops the `full-screen` position. It's deprecated and renders as the `end` side drawer, including in responsive values, so existing code keeps working while it's moved to another position

- [#745](https://github.com/reshaped-ui/reshaped/pull/745) [`bf520ab`](https://github.com/reshaped-ui/reshaped/commit/bf520aba2d2a4518a110bb0a29d12f2a5ba2b950) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Modal` stacks the `bottom`, `start` and `end` modals opened one after another with the same position. The last modal slides in over the overlay of the modal behind it without adding another backdrop, and the modal right behind it scales down and peeks out from behind it: above its top side for the bottom position and past its side far from the screen edge for the side drawers. Modals further back fade out while they move back. Modals behind it get its size, so the stack looks the same for modals with different heights or widths. The modals behind follow the position of the front modal while it opens, closes or is swiped: when it's larger, they stay in place until its edge reaches them and then move together with it. The swipe gesture closes the stacked modals one by one. A modal with another position opened from a stacked modal renders on top of the stack with its own overlay.

  Swiping a modal, or touching a flyout opened from a modal, no longer drags the modal behind it. `Overlay` instance exposes `isDismissible` to check if it's the latest opened overlay. Overlays opened from another overlay no longer inherit its transition, so a dialog opened from a bottom sheet fades its overlay out when it closes.

  `bottom`, `start` and `end` modals and their overlay on touch devices animate with the `--rs-duration-slow` and `--rs-easing-standard` theme tokens instead of a fixed duration and easing.

- [#721](https://github.com/reshaped-ui/reshaped/pull/721) [`979424d`](https://github.com/reshaped-ui/reshaped/commit/979424d0b4be26dddb9b105c69d6264ed2b49ce5) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Modal` swipe gesture on touch devices behaves closer to the native iOS sheets:
  - Modal follows the finger 1:1 from the start of the gesture, it used to ignore the first 32px and stay behind the finger by that distance
  - Released modal closes when it would stop past the middle of its size with the release velocity, it used to close after any 32px drag
  - Dragging past the open position uses the iOS rubber band resistance and the background of the bottom modal is extended below it
  - Content scrolling on the swipe axis scrolls first and the modal starts following the finger once the content reaches its edge, within the same gesture
  - Modal released towards its closed position can't be caught again and the page receives input while it's closing
  - Modal kept open in `onClose` returns to its open position instead of staying where it was released
  - `full-screen` modals move with the swipe towards the end side, they used to close without any visual feedback
  - Touches starting at the screen edges are left to the browser back and forward gestures for all horizontal positions
  - `bottom`, `start` and `end` modals use a longer decelerating animation similar to the native sheets and stay opaque while they slide, only the backdrop fades

  `Overlay` supports `backdropClassName` and its transition can be customized with `--rs-overlay-duration`, `--rs-overlay-easing-open` and `--rs-overlay-easing-close` variables. Closing overlays let the page receive input right away, and an overlay deactivated before its open transition has started is now removed correctly.

- [#717](https://github.com/reshaped-ui/reshaped/pull/717) [`8eb87a4`](https://github.com/reshaped-ui/reshaped/commit/8eb87a4e0198a6c93d082f27f4948adb0297cbf0) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `ToastProvider`: Added `containerRef` prop to render toast regions into a specific DOM element, and a `global` option in `show` and `hide` to render a toast in the root provider, ignoring any nested providers and their `containerRef`

- [#733](https://github.com/reshaped-ui/reshaped/pull/733) [`51de0fa`](https://github.com/reshaped-ui/reshaped/commit/51de0fa9f6916755c1524306624577487a2c6257) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Toast` stacking and animations follow the Sonner toast behavior. Toasts behind the front toast take its width and height, lift by the gap and scale down, while hovering the stack expands every toast to its own size. Their content fades out and keeps its own width, so it doesn't reflow while the toast size animates. New toasts slide in by their height and fade in. The front toast slides back out when it's hidden, while the toasts behind it drop down and fade out.

  `Toast` `color` only changes the icon color, all toasts use the same neutral background, border and text colors with the overlay elevation shadow used by `Popover`. Buttons in `actionsSlot` are wrapped with `Button.Aligner`, so they don't increase the toast height and align with the toast content edge. `width: "auto"` uses the `short` width preset. Hidden toasts at the back of the stack and toasts hidden with reduced motion are removed right away instead of staying in the queue.

- [#715](https://github.com/reshaped-ui/reshaped/pull/715) [`ad23786`](https://github.com/reshaped-ui/reshaped/commit/ad23786a36fdc3fa495facd8fe9ee652b5f2c9e0) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `useOnClickOutside` supports the `capture` option to handle clicks in the capture phase, so they're detected even when the clicked element stops the event propagation

- [#720](https://github.com/reshaped-ui/reshaped/pull/720) [`4f58aee`](https://github.com/reshaped-ui/reshaped/commit/4f58aeeb64ef518ccc3a450ce549a68e32c8838d) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Added `useVirtualKeyboard` hook returning the `height` of the area the on-screen keyboard covers at the bottom of the viewport. It's 0 when the keyboard is closed and when the browser resizes the layout to fit above the keyboard

- [#751](https://github.com/reshaped-ui/reshaped/pull/751) [`d1c1135`](https://github.com/reshaped-ui/reshaped/commit/d1c11351f6c12e5fd44640559b8034d454c473af) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `useVirtualKeyboard` returns the keyboard's `top` edge in the layout viewport next to its `height`, so content can be positioned against the keyboard without measuring the viewport again. Keyboard measurement and the iOS page pan hand-over now share one check for the fields that bring up the keyboard, so inputs like `date` no longer count as keyboard fields for the page pan hand-over

### Patch Changes

- [#719](https://github.com/reshaped-ui/reshaped/pull/719) [`8eaf64b`](https://github.com/reshaped-ui/reshaped/commit/8eaf64bb933c1857d7b68021eeeba6945b35b92c) Thanks [@blvdmitry](https://github.com/blvdmitry)! - The `reshaped` package includes the agent skills in the `skills` folder: guidelines for building with Reshaped and the v3 to v4 migration. They're also available as a Claude Code plugin with `/plugin marketplace add reshaped-ui/reshaped`.

- [#746](https://github.com/reshaped-ui/reshaped/pull/746) [`086c753`](https://github.com/reshaped-ui/reshaped/commit/086c753bd2e8a60811d5835eada64d231bcc6e5e) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Badge` now animates its background and border color with the same duration as its text and icons when `color` or `variant` changes, so the content no longer finishes changing color before the background.

- [#744](https://github.com/reshaped-ui/reshaped/pull/744) [`8e0301d`](https://github.com/reshaped-ui/reshaped/commit/8e0301d2076a21496ed3738819ef2c0011c67a50) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Badge` now renders its label as a `<span>` instead of a `<div>`, so it no longer produces invalid HTML when used inside a paragraph or other phrasing content.

- [#741](https://github.com/reshaped-ui/reshaped/pull/741) [`6d95f2f`](https://github.com/reshaped-ui/reshaped/commit/6d95f2f8916c62bb5a3d5710669fc991b2268daa) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Calendar` animates its height when the displayed month has more or fewer week rows than the previous one. Switching to the month selection and back isn't animated, and the animation is skipped when the user prefers reduced motion

- [#721](https://github.com/reshaped-ui/reshaped/pull/721) [`979424d`](https://github.com/reshaped-ui/reshaped/commit/979424d0b4be26dddb9b105c69d6264ed2b49ce5) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Carousel` doesn't render itself and all of its items on every frame while it's scrolling. Its navigation controls only depend on the scroll reaching the start or the end, so the component renders when that changes. Resolving the first visible item, which reads the layout of the items, is skipped when `onChange` is not passed

- [#747](https://github.com/reshaped-ui/reshaped/pull/747) [`07f9037`](https://github.com/reshaped-ui/reshaped/commit/07f9037c570b3a9c9e2139d8b9ac3b330e18a211) Thanks [@blvdmitry](https://github.com/blvdmitry)! - The `Reshaped` provider no longer pauses transitions on mount, since the page is rendered with its initial color mode already applied. Transitions are still paused for a couple of frames when the color mode changes after mount, including when it's synced from the `data-rs-color-mode` attribute on `<html>`, so colors switch instantly instead of animating.

- [#739](https://github.com/reshaped-ui/reshaped/pull/739) [`c4a25a3`](https://github.com/reshaped-ui/reshaped/commit/c4a25a396bc23005ff6b5cd8950471d444e2906b) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Expandable` and `Accordion` animation duration now depends on the content size, from `duration-fast` for small content to `duration-slow` for large content, instead of using `duration-medium` for any content. The size animates with `easing-standard` in both directions, so closing no longer starts slowly and stops abruptly, while the content opacity still fades towards the end of the closing animation to keep it readable while collapsing.

- [#716](https://github.com/reshaped-ui/reshaped/pull/716) [`84d7e6e`](https://github.com/reshaped-ui/reshaped/commit/84d7e6eb500455be3d5fe76bec05c9a5d224d9b4) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Flyout` and `Tooltip` with `disableContentHover` let the pointer through the visible content again and close as soon as the pointer leaves the trigger, without keeping the content open in the hover safe area. Other hover triggers also stay interactive while such content is open, so moving across rows or columns of tooltips no longer stacks them up

- [#721](https://github.com/reshaped-ui/reshaped/pull/721) [`979424d`](https://github.com/reshaped-ui/reshaped/commit/979424d0b4be26dddb9b105c69d6264ed2b49ce5) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Flyout` measures its content once when it opens instead of twice, and reuses that measurement while following the trigger on scroll. Positioning used to clone and lay out the whole content on every scroll frame, which made scrolling with an open `Popover`, `DropdownMenu`, `Select` or `Autocomplete` drop frames on mobile devices, especially for long lists. The content is measured again when it gets resized, its children change or the position is updated manually

- [#732](https://github.com/reshaped-ui/reshaped/pull/732) [`b25ef16`](https://github.com/reshaped-ui/reshaped/commit/b25ef161eda93a9fcdb8349b46018a773d95814f) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Flyout` and `Tooltip` measure their content with the `contentMaxWidth` and `contentMaxHeight` it's rendered with. The content was measured without them, so on narrow screens content wider than the viewport without the max width, like a `Tooltip` with long text, couldn't fit next to its trigger and fell back to the full-width layout, rendering far from the trigger. The content is measured with all of its inline styles except the ones used for positioning, and changing them while the content is open measures it again

- [#715](https://github.com/reshaped-ui/reshaped/pull/715) [`ad23786`](https://github.com/reshaped-ui/reshaped/commit/ad23786a36fdc3fa495facd8fe9ee652b5f2c9e0) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Popover` and other Flyout based components don't treat clicks inside their nested flyouts as outside clicks, even though nested flyouts are rendered outside of the parent content element. Flyouts detect outside clicks in the capture phase, so clicks are detected even when the clicked element stops their propagation

- [#737](https://github.com/reshaped-ui/reshaped/pull/737) [`0df192d`](https://github.com/reshaped-ui/reshaped/commit/0df192d11e96ed714769f92f1c576ae1e498452f) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `ScrollArea` with `maxHeight` and flyout-based components with `contentMaxHeight` (`Popover`, `DropdownMenu`, `Select`, `Autocomplete`) scroll their content instead of clipping it when the height is only limited by the max height. Flyout content now shows a fade on the edges it can be scrolled towards

- [#759](https://github.com/reshaped-ui/reshaped/pull/759) [`d3cc57b`](https://github.com/reshaped-ui/reshaped/commit/d3cc57b9061fad45653882f9e88a2d5a1fcfa11e) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `useVirtualKeyboard` and modals no longer measure the on-screen keyboard one bottom safe area too short in web apps added to the iOS Home Screen, so content stays above the bar iOS shows over the keyboard. They also no longer keep reporting a keyboard after iOS resizes the page at launch

- [#725](https://github.com/reshaped-ui/reshaped/pull/725) [`60f82ca`](https://github.com/reshaped-ui/reshaped/commit/60f82ca95f1c9b8cd56dfd62af76438410a123d7) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Keyboard mode doesn't throw on `keydown` events without a `key`, which browsers and password managers dispatch when autofilling fields, and these events don't turn the keyboard mode on

- [#743](https://github.com/reshaped-ui/reshaped/pull/743) [`f580236`](https://github.com/reshaped-ui/reshaped/commit/f580236912d234258f5a200550fad7a65bad477c) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Keyboard mode no longer turns on when Shift is pressed on its own, so holding Shift before a click doesn't show focus rings

- [#734](https://github.com/reshaped-ui/reshaped/pull/734) [`c0cbff1`](https://github.com/reshaped-ui/reshaped/commit/c0cbff1a90515508290ccd1a6c92808a952d2816) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Keyboard mode only turns on with Tab or Shift+Tab when pressed inside text fields, so pressing Enter, Shift, Backspace or arrow keys while typing doesn't show focus rings across the app

- [#730](https://github.com/reshaped-ui/reshaped/pull/730) [`b0aad57`](https://github.com/reshaped-ui/reshaped/commit/b0aad573146b4cdbe432cca45725487a37f61271) Thanks [@blvdmitry](https://github.com/blvdmitry)! - On iOS, a pan Safari leaves on a page the user can't scroll is handed over to the scrollable container of the focused field. When a field is focused near the end of a scrolled container, Safari pans the whole page to reveal it, which moved the top of the page or of an open modal off screen with no way to scroll back while the keyboard was open. That happened under the page scroll lock and on pages that scroll inside their own container with `overflow: hidden` on the document. Once Safari is done panning, the container is scrolled by the same distance and the page is scrolled back in the same frame, with room added at the end of the container while the keyboard is open. The `Reshaped` provider runs this automatically. Focusing fields and revealing them is still left to Safari, and pages the user can scroll are left alone

- [#751](https://github.com/reshaped-ui/reshaped/pull/751) [`d1c1135`](https://github.com/reshaped-ui/reshaped/commit/d1c11351f6c12e5fd44640559b8034d454c473af) Thanks [@blvdmitry](https://github.com/blvdmitry)! - On iOS, a `Modal` that fits above the on-screen keyboard stays in place when its field is focused. Safari pans the page to bring a focused field closer to the middle of the visible area even when the field is already visible, which moved the modal up, under the status bar, with a gap above the keyboard. Once Safari is done panning, the page is now scrolled back to where it rested, and only the part of the pan the field needs to stay above the keyboard is handed over to its scrollable container. Dragging can no longer pan the page under an open modal while the keyboard is open: vertical drags that have nothing to scroll are canceled, scrollable content and the focused field keep their native gestures

- [#751](https://github.com/reshaped-ui/reshaped/pull/751) [`d1c1135`](https://github.com/reshaped-ui/reshaped/commit/d1c11351f6c12e5fd44640559b8034d454c473af) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `useVirtualKeyboard` counts the bottom safe area once. The keyboard covers that area, while browsers that keep reporting it while the keyboard is open, like Safari in a web app added to the iOS Home Screen, leave it out of the visible viewport on top of the keyboard. It was counted as a part of the keyboard there, so the content positioned with the returned height ended above the keyboard by the height of the safe area

- [#751](https://github.com/reshaped-ui/reshaped/pull/751) [`d1c1135`](https://github.com/reshaped-ui/reshaped/commit/d1c11351f6c12e5fd44640559b8034d454c473af) Thanks [@blvdmitry](https://github.com/blvdmitry)! - On iOS, tapping an input or a textarea on a page that can't be scrolled no longer slides the page up before it settles, for example a field inside a `Modal`. Safari decides how far to pan at the moment the field gets focused, before the page knows about the keyboard, so the tap is now taken over: the field is focused without scrolling, the caret is placed where it was tapped when the browser supports resolving it, and the click still reaches the field. Once the keyboard is open, the field is scrolled into view inside its scrollable container, or the page is moved for the part no container can take. Focus moved by the keyboard arrows or by the app, long presses, taps on an already focused field and editors keep the native behavior, where the pan is scrolled back after Safari is done with it

- [#759](https://github.com/reshaped-ui/reshaped/pull/759) [`d3cc57b`](https://github.com/reshaped-ui/reshaped/commit/d3cc57b9061fad45653882f9e88a2d5a1fcfa11e) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Modal` with the `bottom` position scrolls its content from the first swipe in iOS Safari. The first touch used to change the modal shadow, so Safari ignored that swipe or scrolled the page together with the modal when the keyboard was open

- [#751](https://github.com/reshaped-ui/reshaped/pull/751) [`d1c1135`](https://github.com/reshaped-ui/reshaped/commit/d1c11351f6c12e5fd44640559b8034d454c473af) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Modal` keeps its content above the on-screen keyboard in every position. `Overlay` passes the bottom safe area as `--rs-safe-area-bottom`, which is the device safe area or the keyboard when it covers more, and modals use it as their only bottom inset: `bottom` modals keep their content above the keyboard with their background reaching under it, `start` and `end` modals are inset by it and `center` modals are centered in the area above it. Contained modals are unaffected

- [#749](https://github.com/reshaped-ui/reshaped/pull/749) [`7f79a83`](https://github.com/reshaped-ui/reshaped/commit/7f79a83c00383e8a48430020343341be3656f0f4) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Modal`: `start` and `end` modals stacked behind a modal of the same width keep their width and peek out from behind it by moving towards its far side while they scale down, so their content doesn't resize. Their width only changes when the modal in front of them has a different width.

- [#728](https://github.com/reshaped-ui/reshaped/pull/728) [`09f1b44`](https://github.com/reshaped-ui/reshaped/commit/09f1b44c3c5393b27879738077c539b80a9b937c) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Modal` dragged past its open position resists the swipe gesture more, moving only slightly with the finger like before. The overshoot is damped with a square root curve again instead of scaling with the modal size, which let large modals travel too far

- [#755](https://github.com/reshaped-ui/reshaped/pull/755) [`f30ef6d`](https://github.com/reshaped-ui/reshaped/commit/f30ef6dcdad9558b3c8c3ca4769cafa35bc48987) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Modal` and `Overlay` support `trapFocusMode={false}` to leave the focus where it was while they're open. A field outside of them keeps the focus, so its on-screen keyboard stays open and the component opens over it right away instead of waiting for the keyboard to close.

- [#729](https://github.com/reshaped-ui/reshaped/pull/729) [`e6fc413`](https://github.com/reshaped-ui/reshaped/commit/e6fc413b9ebb84bd2858a9dce07b08c91f2d368d) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Page scroll lock on iOS and `Modal` leave revealing the focused field above the on-screen keyboard to the browser. Scroll lock no longer takes over focusing the pressed fields or puts back the page Safari panned for the keyboard, and `Modal` no longer ends above the keyboard. Both raced Safari's own panning, which moved the modal content around while focusing fields. `useVirtualKeyboard` stays available for positioning custom content above the keyboard

- [#738](https://github.com/reshaped-ui/reshaped/pull/738) [`6d3012a`](https://github.com/reshaped-ui/reshaped/commit/6d3012a48f791c29ea6701f7a8c8945e1db7bcc2) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Switch uses a translucent neutral track, so it keeps the same contrast on any surface. For example, an unchecked Switch inside a highlighted DropdownMenu item in dark mode is now clearly visible. Light mode looks the same as before.

- [#756](https://github.com/reshaped-ui/reshaped/pull/756) [`433fa3e`](https://github.com/reshaped-ui/reshaped/commit/433fa3ed330060b1223f422f8047405539d276e9) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Overlay` clips the content that doesn't fit the screen vertically, like a `DropdownMenu` opened inside a `Modal`, with an inner container instead of its fixed root. iOS Safari picks the background of its status bar and toolbar based on the fixed elements attached to the screen edges, so the root is back to the styles it had when the toolbars stayed translucent over the dimmed page

- [#752](https://github.com/reshaped-ui/reshaped/pull/752) [`502ae44`](https://github.com/reshaped-ui/reshaped/commit/502ae44c6b6e1e5d6b32c7e185d1261ae303f6f3) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Overlay` clips its content vertically as well as horizontally. Flyouts opened inside a `Modal`, like `DropdownMenu`, that didn't fit the screen extended past the overlay and made the page or the overlay scrollable on iOS while the page scroll was locked

- [#723](https://github.com/reshaped-ui/reshaped/pull/723) [`f6f5ef6`](https://github.com/reshaped-ui/reshaped/commit/f6f5ef63b76d78ec852ffe3b75a06996c39f5215) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Overlay` backdrop on iOS bleeds under the browser toolbars with a shadow instead of extending its own size past the viewport. Its size made the document scrollable while an overlay was open, even with the page scroll locked, so Safari could scroll the page to reveal a focused field and then blurred the status bar area over the scrolled page

- [#709](https://github.com/reshaped-ui/reshaped/pull/709) [`8f75674`](https://github.com/reshaped-ui/reshaped/commit/8f756748ae54d948a5c5600791f0316b567e7843) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Overlay` backdrop is now rendered outside of the fixed overlay container and uses absolute positioning on iOS, following the Base UI approach. iOS Safari fills its toolbar area with the color of the fixed elements attached to the screen edges, which painted the overlay as a solid dark bar behind the toolbar. Safari now renders the dimmed page under its toolbar for overlays, centered and side modals. `Modal` with `start` and `end` positions doesn't render its shadow on iOS since it was picked up by Safari as the toolbar color, and `full-screen` modal background is extended past the screen edges to avoid the overlay showing between the modal and the toolbars

- [#756](https://github.com/reshaped-ui/reshaped/pull/756) [`433fa3e`](https://github.com/reshaped-ui/reshaped/commit/433fa3ed330060b1223f422f8047405539d276e9) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Overlay` and `Modal` dim the iOS status bar area together with the page. Safari fills it, and the gradient it renders there over a scrolled page, with the `body` background color, so light pages kept a white status bar above the dimmed page. While an overlay is open, `body` gets the dimmed color with its original color painted over it, so the page itself looks the same. Pages with a background image are left as they are

- [#751](https://github.com/reshaped-ui/reshaped/pull/751) [`d1c1135`](https://github.com/reshaped-ui/reshaped/commit/d1c11351f6c12e5fd44640559b8034d454c473af) Thanks [@blvdmitry](https://github.com/blvdmitry)! - On iOS, `Overlay`, `Modal` and other overlay-based components opened while the on-screen keyboard is sliding out wait for it to close before they are shown. The keyboard closes when the overlay takes the focus from a field, or when the field is blurred to open it, and iOS reports the new visible area only once the keyboard has gone, so content positioned against it used to open over the closing keyboard and move after it. Overlays with a field taking the focus, and overlays opened without the keyboard, open right away as before

- [#753](https://github.com/reshaped-ui/reshaped/pull/753) [`101c31c`](https://github.com/reshaped-ui/reshaped/commit/101c31cad27d93efee995c463c63a75550c343e9) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Overlay` and `Modal` opened while a field outside of them still has the focus wait for the on-screen keyboard to close once the field loses the focus. The keyboard was treated as staying open when the focus left the field only after the overlay was opened, for example when the overlay content mounted later or the field was blurred after the overlay was opened, so the overlay appeared above the keyboard and moved down once it closed

- [#757](https://github.com/reshaped-ui/reshaped/pull/757) [`b218c5b`](https://github.com/reshaped-ui/reshaped/commit/b218c5b17105305f2fce8505dc8517611e86b53a) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Overlay`, `Modal` and other overlay-based components wait for the closing on-screen keyboard on pages using `interactive-widget=resizes-content`, supported by Safari since iOS 27.3. The browser resizes the page to fit above the keyboard there, so no keyboard was detected and the overlay opened right away, then moved once the page got its height back. Overlays also wait for the keyboard longer, since Safari can report it closed later than 500ms after the field is blurred

- [#752](https://github.com/reshaped-ui/reshaped/pull/752) [`502ae44`](https://github.com/reshaped-ui/reshaped/commit/502ae44c6b6e1e5d6b32c7e185d1261ae303f6f3) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Overlay` and `Modal` opened while the on-screen keyboard is closing wait until it has slid out of the screen. Browsers report the closed keyboard at different points of its slide out: iOS web apps added to the Home Screen and Safari with the address bar at the top report it as soon as it starts sliding out, so a modal opened after its field was blurred, for example from a toolbar above the keyboard, appeared while the keyboard was still on screen. The slide out is timed from the blur, so there is no extra delay when the keyboard is reported closed only once it has gone. The `Reshaped` provider tracks the keyboard on all platforms, so modals rendered only once they open wait for it too

- [#747](https://github.com/reshaped-ui/reshaped/pull/747) [`07f9037`](https://github.com/reshaped-ui/reshaped/commit/07f9037c570b3a9c9e2139d8b9ac3b330e18a211) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Overlay` and `Modal` rendered with `active` from the start now mount hidden and animate in, the same as when they're opened later, and call `onAfterOpen` once the transition ends.

- [#721](https://github.com/reshaped-ui/reshaped/pull/721) [`979424d`](https://github.com/reshaped-ui/reshaped/commit/979424d0b4be26dddb9b105c69d6264ed2b49ce5) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Overlay` and `Modal` start their open animation in the same frame they're triggered in. They used to stay hidden for around 3 frames (50ms on 60Hz screens) before starting to animate, which made opening them feel delayed after a tap. `Overlay` rendered inside `containerRef` also applies the container scroll offset before its first frame

- [#750](https://github.com/reshaped-ui/reshaped/pull/750) [`c2c98ef`](https://github.com/reshaped-ui/reshaped/commit/c2c98ef45d205d902282e1f2624157c37fb6c734) Thanks [@blvdmitry](https://github.com/blvdmitry)! - PinField shows the native paste menu on long press on mobile. Pasted codes can contain dashes as well as whitespace, pasting over a selection replaces the selected characters, and `inputAttributes.onClick` is now called

- [#714](https://github.com/reshaped-ui/reshaped/pull/714) [`e0d2d1d`](https://github.com/reshaped-ui/reshaped/commit/e0d2d1dd5d601486a73b764af45451c01190de49) Thanks [@Xapollon430](https://github.com/Xapollon430)! - Prevent autocomplete selections while the autocomplete or its form control is disabled.

- [#758](https://github.com/reshaped-ui/reshaped/pull/758) [`5635e01`](https://github.com/reshaped-ui/reshaped/commit/5635e01c8a9a4311dd325f837110284185a6643a) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Focused inputs in modals and other locked scroll areas are scrolled into view on iOS when the page is resized by the on-screen keyboard with `interactive-widget=resizes-content`

- [#718](https://github.com/reshaped-ui/reshaped/pull/718) [`6ae1679`](https://github.com/reshaped-ui/reshaped/commit/6ae16796086b79faefab66a0751bc4d09ce85f04) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Reviewed the prop documentation comments of all components: fixed inaccurate descriptions and default values, added missing defaults and notes on how properties interact with each other. Added the `reshaped` skill with general guidelines for building with the library.

- [#734](https://github.com/reshaped-ui/reshaped/pull/734) [`c0cbff1`](https://github.com/reshaped-ui/reshaped/commit/c0cbff1a90515508290ccd1a6c92808a952d2816) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Select type-ahead is ignored while typing in any text field inside the dropdown, including textareas and contenteditable elements, and keeps working when a checkbox or radio inside the dropdown is focused

- [#742](https://github.com/reshaped-ui/reshaped/pull/742) [`3312b35`](https://github.com/reshaped-ui/reshaped/commit/3312b35b0e34197da5c156cdd0b39a67a9055629) Thanks [@blvdmitry](https://github.com/blvdmitry)! - The default slate theme now uses the semibold font weight instead of bold for the headline typography tokens (`headline-1`, `headline-2`, `headline-3`), matching the featured tokens. To keep the previous look, set `fontWeightToken: "bold"` for these tokens in a custom theme definition.

- [#721](https://github.com/reshaped-ui/reshaped/pull/721) [`979424d`](https://github.com/reshaped-ui/reshaped/commit/979424d0b4be26dddb9b105c69d6264ed2b49ce5) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Slider` and `Resizable` handle the touches taken over by the system, for example by an incoming call or a system swipe on iOS. Those touches end with `touchcancel` instead of `touchend`, which kept the slider thumb and the resizable handle in their dragging state

- Updated dependencies [[`979424d`](https://github.com/reshaped-ui/reshaped/commit/979424d0b4be26dddb9b105c69d6264ed2b49ce5), [`b25ef16`](https://github.com/reshaped-ui/reshaped/commit/b25ef161eda93a9fcdb8349b46018a773d95814f), [`d3cc57b`](https://github.com/reshaped-ui/reshaped/commit/d3cc57b9061fad45653882f9e88a2d5a1fcfa11e), [`f580236`](https://github.com/reshaped-ui/reshaped/commit/f580236912d234258f5a200550fad7a65bad477c), [`b0aad57`](https://github.com/reshaped-ui/reshaped/commit/b0aad573146b4cdbe432cca45725487a37f61271), [`d1c1135`](https://github.com/reshaped-ui/reshaped/commit/d1c11351f6c12e5fd44640559b8034d454c473af), [`d1c1135`](https://github.com/reshaped-ui/reshaped/commit/d1c11351f6c12e5fd44640559b8034d454c473af), [`d1c1135`](https://github.com/reshaped-ui/reshaped/commit/d1c11351f6c12e5fd44640559b8034d454c473af), [`e6fc413`](https://github.com/reshaped-ui/reshaped/commit/e6fc413b9ebb84bd2858a9dce07b08c91f2d368d), [`d1c1135`](https://github.com/reshaped-ui/reshaped/commit/d1c11351f6c12e5fd44640559b8034d454c473af), [`101c31c`](https://github.com/reshaped-ui/reshaped/commit/101c31cad27d93efee995c463c63a75550c343e9), [`b218c5b`](https://github.com/reshaped-ui/reshaped/commit/b218c5b17105305f2fce8505dc8517611e86b53a), [`502ae44`](https://github.com/reshaped-ui/reshaped/commit/502ae44c6b6e1e5d6b32c7e185d1261ae303f6f3), [`5635e01`](https://github.com/reshaped-ui/reshaped/commit/5635e01c8a9a4311dd325f837110284185a6643a), [`3312b35`](https://github.com/reshaped-ui/reshaped/commit/3312b35b0e34197da5c156cdd0b39a67a9055629), [`d1c1135`](https://github.com/reshaped-ui/reshaped/commit/d1c11351f6c12e5fd44640559b8034d454c473af)]:
  - @reshaped/utilities@4.4.0
  - @reshaped/theming@4.4.0

## 4.4.0-canary.13

### Patch Changes

- [#759](https://github.com/reshaped-ui/reshaped/pull/759) [`d3cc57b`](https://github.com/reshaped-ui/reshaped/commit/d3cc57b9061fad45653882f9e88a2d5a1fcfa11e) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `useVirtualKeyboard` and modals no longer measure the on-screen keyboard one bottom safe area too short in web apps added to the iOS Home Screen, so content stays above the bar iOS shows over the keyboard. They also no longer keep reporting a keyboard after iOS resizes the page at launch

- [#759](https://github.com/reshaped-ui/reshaped/pull/759) [`d3cc57b`](https://github.com/reshaped-ui/reshaped/commit/d3cc57b9061fad45653882f9e88a2d5a1fcfa11e) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Modal` with the `bottom` position scrolls its content from the first swipe in iOS Safari. The first touch used to change the modal shadow, so Safari ignored that swipe or scrolled the page together with the modal when the keyboard was open

- Updated dependencies [[`d3cc57b`](https://github.com/reshaped-ui/reshaped/commit/d3cc57b9061fad45653882f9e88a2d5a1fcfa11e)]:
  - @reshaped/utilities@4.4.0-canary.13
  - @reshaped/theming@4.4.0-canary.13

## 4.4.0-canary.12

### Patch Changes

- [#755](https://github.com/reshaped-ui/reshaped/pull/755) [`f30ef6d`](https://github.com/reshaped-ui/reshaped/commit/f30ef6dcdad9558b3c8c3ca4769cafa35bc48987) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Modal` and `Overlay` support `trapFocusMode={false}` to leave the focus where it was while they're open. A field outside of them keeps the focus, so its on-screen keyboard stays open and the component opens over it right away instead of waiting for the keyboard to close.

- [#756](https://github.com/reshaped-ui/reshaped/pull/756) [`433fa3e`](https://github.com/reshaped-ui/reshaped/commit/433fa3ed330060b1223f422f8047405539d276e9) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Overlay` clips the content that doesn't fit the screen vertically, like a `DropdownMenu` opened inside a `Modal`, with an inner container instead of its fixed root. iOS Safari picks the background of its status bar and toolbar based on the fixed elements attached to the screen edges, so the root is back to the styles it had when the toolbars stayed translucent over the dimmed page

- [#756](https://github.com/reshaped-ui/reshaped/pull/756) [`433fa3e`](https://github.com/reshaped-ui/reshaped/commit/433fa3ed330060b1223f422f8047405539d276e9) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Overlay` and `Modal` dim the iOS status bar area together with the page. Safari fills it, and the gradient it renders there over a scrolled page, with the `body` background color, so light pages kept a white status bar above the dimmed page. While an overlay is open, `body` gets the dimmed color with its original color painted over it, so the page itself looks the same. Pages with a background image are left as they are

- [#757](https://github.com/reshaped-ui/reshaped/pull/757) [`b218c5b`](https://github.com/reshaped-ui/reshaped/commit/b218c5b17105305f2fce8505dc8517611e86b53a) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Overlay`, `Modal` and other overlay-based components wait for the closing on-screen keyboard on pages using `interactive-widget=resizes-content`, supported by Safari since iOS 27.3. The browser resizes the page to fit above the keyboard there, so no keyboard was detected and the overlay opened right away, then moved once the page got its height back. Overlays also wait for the keyboard longer, since Safari can report it closed later than 500ms after the field is blurred

- [#758](https://github.com/reshaped-ui/reshaped/pull/758) [`5635e01`](https://github.com/reshaped-ui/reshaped/commit/5635e01c8a9a4311dd325f837110284185a6643a) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Focused inputs in modals and other locked scroll areas are scrolled into view on iOS when the page is resized by the on-screen keyboard with `interactive-widget=resizes-content`

- Updated dependencies [[`b218c5b`](https://github.com/reshaped-ui/reshaped/commit/b218c5b17105305f2fce8505dc8517611e86b53a), [`5635e01`](https://github.com/reshaped-ui/reshaped/commit/5635e01c8a9a4311dd325f837110284185a6643a)]:
  - @reshaped/utilities@4.4.0-canary.12
  - @reshaped/theming@4.4.0-canary.12

## 4.4.0-canary.11

### Patch Changes

- [#753](https://github.com/reshaped-ui/reshaped/pull/753) [`101c31c`](https://github.com/reshaped-ui/reshaped/commit/101c31cad27d93efee995c463c63a75550c343e9) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Overlay` and `Modal` opened while a field outside of them still has the focus wait for the on-screen keyboard to close once the field loses the focus. The keyboard was treated as staying open when the focus left the field only after the overlay was opened, for example when the overlay content mounted later or the field was blurred after the overlay was opened, so the overlay appeared above the keyboard and moved down once it closed

- Updated dependencies [[`101c31c`](https://github.com/reshaped-ui/reshaped/commit/101c31cad27d93efee995c463c63a75550c343e9)]:
  - @reshaped/utilities@4.4.0-canary.11
  - @reshaped/theming@4.4.0-canary.11

## 4.4.0-canary.10

### Patch Changes

- [#752](https://github.com/reshaped-ui/reshaped/pull/752) [`502ae44`](https://github.com/reshaped-ui/reshaped/commit/502ae44c6b6e1e5d6b32c7e185d1261ae303f6f3) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Overlay` clips its content vertically as well as horizontally. Flyouts opened inside a `Modal`, like `DropdownMenu`, that didn't fit the screen extended past the overlay and made the page or the overlay scrollable on iOS while the page scroll was locked

- [#752](https://github.com/reshaped-ui/reshaped/pull/752) [`502ae44`](https://github.com/reshaped-ui/reshaped/commit/502ae44c6b6e1e5d6b32c7e185d1261ae303f6f3) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Overlay` and `Modal` opened while the on-screen keyboard is closing wait until it has slid out of the screen. Browsers report the closed keyboard at different points of its slide out: iOS web apps added to the Home Screen and Safari with the address bar at the top report it as soon as it starts sliding out, so a modal opened after its field was blurred, for example from a toolbar above the keyboard, appeared while the keyboard was still on screen. The slide out is timed from the blur, so there is no extra delay when the keyboard is reported closed only once it has gone. The `Reshaped` provider tracks the keyboard on all platforms, so modals rendered only once they open wait for it too

- [#750](https://github.com/reshaped-ui/reshaped/pull/750) [`c2c98ef`](https://github.com/reshaped-ui/reshaped/commit/c2c98ef45d205d902282e1f2624157c37fb6c734) Thanks [@blvdmitry](https://github.com/blvdmitry)! - PinField shows the native paste menu on long press on mobile. Pasted codes can contain dashes as well as whitespace, pasting over a selection replaces the selected characters, and `inputAttributes.onClick` is now called

- Updated dependencies [[`502ae44`](https://github.com/reshaped-ui/reshaped/commit/502ae44c6b6e1e5d6b32c7e185d1261ae303f6f3)]:
  - @reshaped/utilities@4.4.0-canary.10
  - @reshaped/theming@4.4.0-canary.10

## 4.4.0-canary.9

### Minor Changes

- [#751](https://github.com/reshaped-ui/reshaped/pull/751) [`d1c1135`](https://github.com/reshaped-ui/reshaped/commit/d1c11351f6c12e5fd44640559b8034d454c473af) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Added `Freeze` utility component, previously used internally by the flyout components. `<Freeze frozen>` stops committing updates to its children and keeps their last rendered output on the screen, for content that shouldn't change while it animates out

- [#751](https://github.com/reshaped-ui/reshaped/pull/751) [`d1c1135`](https://github.com/reshaped-ui/reshaped/commit/d1c11351f6c12e5fd44640559b8034d454c473af) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Modal` drops the `full-screen` position. It's deprecated and renders as the `end` side drawer, including in responsive values, so existing code keeps working while it's moved to another position

- [#751](https://github.com/reshaped-ui/reshaped/pull/751) [`d1c1135`](https://github.com/reshaped-ui/reshaped/commit/d1c11351f6c12e5fd44640559b8034d454c473af) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `useVirtualKeyboard` returns the keyboard's `top` edge in the layout viewport next to its `height`, so content can be positioned against the keyboard without measuring the viewport again. Keyboard measurement and the iOS page pan hand-over now share one check for the fields that bring up the keyboard, so inputs like `date` no longer count as keyboard fields for the page pan hand-over

### Patch Changes

- [#746](https://github.com/reshaped-ui/reshaped/pull/746) [`086c753`](https://github.com/reshaped-ui/reshaped/commit/086c753bd2e8a60811d5835eada64d231bcc6e5e) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Badge` now animates its background and border color with the same duration as its text and icons when `color` or `variant` changes, so the content no longer finishes changing color before the background.

- [#747](https://github.com/reshaped-ui/reshaped/pull/747) [`07f9037`](https://github.com/reshaped-ui/reshaped/commit/07f9037c570b3a9c9e2139d8b9ac3b330e18a211) Thanks [@blvdmitry](https://github.com/blvdmitry)! - The `Reshaped` provider no longer pauses transitions on mount, since the page is rendered with its initial color mode already applied. Transitions are still paused for a couple of frames when the color mode changes after mount, including when it's synced from the `data-rs-color-mode` attribute on `<html>`, so colors switch instantly instead of animating.

- [#751](https://github.com/reshaped-ui/reshaped/pull/751) [`d1c1135`](https://github.com/reshaped-ui/reshaped/commit/d1c11351f6c12e5fd44640559b8034d454c473af) Thanks [@blvdmitry](https://github.com/blvdmitry)! - On iOS, a `Modal` that fits above the on-screen keyboard stays in place when its field is focused. Safari pans the page to bring a focused field closer to the middle of the visible area even when the field is already visible, which moved the modal up, under the status bar, with a gap above the keyboard. Once Safari is done panning, the page is now scrolled back to where it rested, and only the part of the pan the field needs to stay above the keyboard is handed over to its scrollable container. Dragging can no longer pan the page under an open modal while the keyboard is open: vertical drags that have nothing to scroll are canceled, scrollable content and the focused field keep their native gestures

- [#751](https://github.com/reshaped-ui/reshaped/pull/751) [`d1c1135`](https://github.com/reshaped-ui/reshaped/commit/d1c11351f6c12e5fd44640559b8034d454c473af) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `useVirtualKeyboard` counts the bottom safe area once. The keyboard covers that area, while browsers that keep reporting it while the keyboard is open, like Safari in a web app added to the iOS Home Screen, leave it out of the visible viewport on top of the keyboard. It was counted as a part of the keyboard there, so the content positioned with the returned height ended above the keyboard by the height of the safe area

- [#751](https://github.com/reshaped-ui/reshaped/pull/751) [`d1c1135`](https://github.com/reshaped-ui/reshaped/commit/d1c11351f6c12e5fd44640559b8034d454c473af) Thanks [@blvdmitry](https://github.com/blvdmitry)! - On iOS, tapping an input or a textarea on a page that can't be scrolled no longer slides the page up before it settles, for example a field inside a `Modal`. Safari decides how far to pan at the moment the field gets focused, before the page knows about the keyboard, so the tap is now taken over: the field is focused without scrolling, the caret is placed where it was tapped when the browser supports resolving it, and the click still reaches the field. Once the keyboard is open, the field is scrolled into view inside its scrollable container, or the page is moved for the part no container can take. Focus moved by the keyboard arrows or by the app, long presses, taps on an already focused field and editors keep the native behavior, where the pan is scrolled back after Safari is done with it

- [#751](https://github.com/reshaped-ui/reshaped/pull/751) [`d1c1135`](https://github.com/reshaped-ui/reshaped/commit/d1c11351f6c12e5fd44640559b8034d454c473af) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Modal` keeps its content above the on-screen keyboard in every position. `Overlay` passes the bottom safe area as `--rs-safe-area-bottom`, which is the device safe area or the keyboard when it covers more, and modals use it as their only bottom inset: `bottom` modals keep their content above the keyboard with their background reaching under it, `start` and `end` modals are inset by it and `center` modals are centered in the area above it. Contained modals are unaffected

- [#749](https://github.com/reshaped-ui/reshaped/pull/749) [`7f79a83`](https://github.com/reshaped-ui/reshaped/commit/7f79a83c00383e8a48430020343341be3656f0f4) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Modal`: `start` and `end` modals stacked behind a modal of the same width keep their width and peek out from behind it by moving towards its far side while they scale down, so their content doesn't resize. Their width only changes when the modal in front of them has a different width.

- [#751](https://github.com/reshaped-ui/reshaped/pull/751) [`d1c1135`](https://github.com/reshaped-ui/reshaped/commit/d1c11351f6c12e5fd44640559b8034d454c473af) Thanks [@blvdmitry](https://github.com/blvdmitry)! - On iOS, `Overlay`, `Modal` and other overlay-based components opened while the on-screen keyboard is sliding out wait for it to close before they are shown. The keyboard closes when the overlay takes the focus from a field, or when the field is blurred to open it, and iOS reports the new visible area only once the keyboard has gone, so content positioned against it used to open over the closing keyboard and move after it. Overlays with a field taking the focus, and overlays opened without the keyboard, open right away as before

- [#747](https://github.com/reshaped-ui/reshaped/pull/747) [`07f9037`](https://github.com/reshaped-ui/reshaped/commit/07f9037c570b3a9c9e2139d8b9ac3b330e18a211) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Overlay` and `Modal` rendered with `active` from the start now mount hidden and animate in, the same as when they're opened later, and call `onAfterOpen` once the transition ends.

- Updated dependencies [[`d1c1135`](https://github.com/reshaped-ui/reshaped/commit/d1c11351f6c12e5fd44640559b8034d454c473af), [`d1c1135`](https://github.com/reshaped-ui/reshaped/commit/d1c11351f6c12e5fd44640559b8034d454c473af), [`d1c1135`](https://github.com/reshaped-ui/reshaped/commit/d1c11351f6c12e5fd44640559b8034d454c473af), [`d1c1135`](https://github.com/reshaped-ui/reshaped/commit/d1c11351f6c12e5fd44640559b8034d454c473af), [`d1c1135`](https://github.com/reshaped-ui/reshaped/commit/d1c11351f6c12e5fd44640559b8034d454c473af)]:
  - @reshaped/utilities@4.4.0-canary.9
  - @reshaped/theming@4.4.0-canary.9

## 4.4.0-canary.8

### Minor Changes

- [#745](https://github.com/reshaped-ui/reshaped/pull/745) [`bf520ab`](https://github.com/reshaped-ui/reshaped/commit/bf520aba2d2a4518a110bb0a29d12f2a5ba2b950) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Modal` stacks the `bottom`, `start` and `end` modals opened one after another with the same position. The last modal slides in over the overlay of the modal behind it without adding another backdrop, and the modal right behind it scales down and peeks out from behind it: above its top side for the bottom position and past its side far from the screen edge for the side drawers. Modals further back fade out while they move back. Modals behind it get its size, so the stack looks the same for modals with different heights or widths. The modals behind follow the position of the front modal while it opens, closes or is swiped: when it's larger, they stay in place until its edge reaches them and then move together with it. The swipe gesture closes the stacked modals one by one. A modal with another position opened from a stacked modal renders on top of the stack with its own overlay.

  Swiping a modal, or touching a flyout opened from a modal, no longer drags the modal behind it. `Overlay` instance exposes `isDismissible` to check if it's the latest opened overlay. Overlays opened from another overlay no longer inherit its transition, so a dialog opened from a bottom sheet fades its overlay out when it closes.

  `bottom`, `start` and `end` modals and their overlay on touch devices animate with the `--rs-duration-slow` and `--rs-easing-standard` theme tokens instead of a fixed duration and easing.

### Patch Changes

- [#744](https://github.com/reshaped-ui/reshaped/pull/744) [`8e0301d`](https://github.com/reshaped-ui/reshaped/commit/8e0301d2076a21496ed3738819ef2c0011c67a50) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Badge` now renders its label as a `<span>` instead of a `<div>`, so it no longer produces invalid HTML when used inside a paragraph or other phrasing content.

- [#741](https://github.com/reshaped-ui/reshaped/pull/741) [`6d95f2f`](https://github.com/reshaped-ui/reshaped/commit/6d95f2f8916c62bb5a3d5710669fc991b2268daa) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Calendar` animates its height when the displayed month has more or fewer week rows than the previous one. Switching to the month selection and back isn't animated, and the animation is skipped when the user prefers reduced motion

- [#743](https://github.com/reshaped-ui/reshaped/pull/743) [`f580236`](https://github.com/reshaped-ui/reshaped/commit/f580236912d234258f5a200550fad7a65bad477c) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Keyboard mode no longer turns on when Shift is pressed on its own, so holding Shift before a click doesn't show focus rings

- [#730](https://github.com/reshaped-ui/reshaped/pull/730) [`b0aad57`](https://github.com/reshaped-ui/reshaped/commit/b0aad573146b4cdbe432cca45725487a37f61271) Thanks [@blvdmitry](https://github.com/blvdmitry)! - On iOS, a pan Safari leaves on a page the user can't scroll is handed over to the scrollable container of the focused field. When a field is focused near the end of a scrolled container, Safari pans the whole page to reveal it, which moved the top of the page or of an open modal off screen with no way to scroll back while the keyboard was open. That happened under the page scroll lock and on pages that scroll inside their own container with `overflow: hidden` on the document. Once Safari is done panning, the container is scrolled by the same distance and the page is scrolled back in the same frame, with room added at the end of the container while the keyboard is open. The `Reshaped` provider runs this automatically. Focusing fields and revealing them is still left to Safari, and pages the user can scroll are left alone

- [#742](https://github.com/reshaped-ui/reshaped/pull/742) [`3312b35`](https://github.com/reshaped-ui/reshaped/commit/3312b35b0e34197da5c156cdd0b39a67a9055629) Thanks [@blvdmitry](https://github.com/blvdmitry)! - The default slate theme now uses the semibold font weight instead of bold for the headline typography tokens (`headline-1`, `headline-2`, `headline-3`), matching the featured tokens. To keep the previous look, set `fontWeightToken: "bold"` for these tokens in a custom theme definition.

- Updated dependencies [[`f580236`](https://github.com/reshaped-ui/reshaped/commit/f580236912d234258f5a200550fad7a65bad477c), [`b0aad57`](https://github.com/reshaped-ui/reshaped/commit/b0aad573146b4cdbe432cca45725487a37f61271), [`3312b35`](https://github.com/reshaped-ui/reshaped/commit/3312b35b0e34197da5c156cdd0b39a67a9055629)]:
  - @reshaped/utilities@4.4.0-canary.8
  - @reshaped/theming@4.4.0-canary.8

## 4.4.0-canary.7

### Minor Changes

- [#736](https://github.com/reshaped-ui/reshaped/pull/736) [`be714eb`](https://github.com/reshaped-ui/reshaped/commit/be714eb3b42ea5a8323f83a9bc9239358e73ca56) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Loader` supports the `xsmall` size, and the small `Button` uses it for its loading state

- [#735](https://github.com/reshaped-ui/reshaped/pull/735) [`88a6a6b`](https://github.com/reshaped-ui/reshaped/commit/88a6a6b9fe60c3b06a777ced1d99aaf24f3bdd5d) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `MenuItem` supports `borderRadius` to switch between the small and medium radius, and the small size uses the small radius by default, like `Button`. `DropdownMenu` and `ContextMenu` support `borderRadius`, inherited by their submenus, and resolve the radius of their items from it: the medium menu radius gives the items the small radius and the large one keeps the default radius of their size

- [#733](https://github.com/reshaped-ui/reshaped/pull/733) [`51de0fa`](https://github.com/reshaped-ui/reshaped/commit/51de0fa9f6916755c1524306624577487a2c6257) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Toast` stacking and animations follow the Sonner toast behavior. Toasts behind the front toast take its width and height, lift by the gap and scale down, while hovering the stack expands every toast to its own size. Their content fades out and keeps its own width, so it doesn't reflow while the toast size animates. New toasts slide in by their height and fade in. The front toast slides back out when it's hidden, while the toasts behind it drop down and fade out.

  `Toast` `color` only changes the icon color, all toasts use the same neutral background, border and text colors with the overlay elevation shadow used by `Popover`. Buttons in `actionsSlot` are wrapped with `Button.Aligner`, so they don't increase the toast height and align with the toast content edge. `width: "auto"` uses the `short` width preset. Hidden toasts at the back of the stack and toasts hidden with reduced motion are removed right away instead of staying in the queue.

### Patch Changes

- [#739](https://github.com/reshaped-ui/reshaped/pull/739) [`c4a25a3`](https://github.com/reshaped-ui/reshaped/commit/c4a25a396bc23005ff6b5cd8950471d444e2906b) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Expandable` and `Accordion` animation duration now depends on the content size, from `duration-fast` for small content to `duration-slow` for large content, instead of using `duration-medium` for any content. The size animates with `easing-standard` in both directions, so closing no longer starts slowly and stops abruptly, while the content opacity still fades towards the end of the closing animation to keep it readable while collapsing.

- [#732](https://github.com/reshaped-ui/reshaped/pull/732) [`b25ef16`](https://github.com/reshaped-ui/reshaped/commit/b25ef161eda93a9fcdb8349b46018a773d95814f) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Flyout` and `Tooltip` measure their content with the `contentMaxWidth` and `contentMaxHeight` it's rendered with. The content was measured without them, so on narrow screens content wider than the viewport without the max width, like a `Tooltip` with long text, couldn't fit next to its trigger and fell back to the full-width layout, rendering far from the trigger. The content is measured with all of its inline styles except the ones used for positioning, and changing them while the content is open measures it again

- [#737](https://github.com/reshaped-ui/reshaped/pull/737) [`0df192d`](https://github.com/reshaped-ui/reshaped/commit/0df192d11e96ed714769f92f1c576ae1e498452f) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `ScrollArea` with `maxHeight` and flyout-based components with `contentMaxHeight` (`Popover`, `DropdownMenu`, `Select`, `Autocomplete`) scroll their content instead of clipping it when the height is only limited by the max height. Flyout content now shows a fade on the edges it can be scrolled towards

- [#734](https://github.com/reshaped-ui/reshaped/pull/734) [`c0cbff1`](https://github.com/reshaped-ui/reshaped/commit/c0cbff1a90515508290ccd1a6c92808a952d2816) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Keyboard mode only turns on with Tab or Shift+Tab when pressed inside text fields, so pressing Enter, Shift, Backspace or arrow keys while typing doesn't show focus rings across the app

- [#738](https://github.com/reshaped-ui/reshaped/pull/738) [`6d3012a`](https://github.com/reshaped-ui/reshaped/commit/6d3012a48f791c29ea6701f7a8c8945e1db7bcc2) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Switch uses a translucent neutral track, so it keeps the same contrast on any surface. For example, an unchecked Switch inside a highlighted DropdownMenu item in dark mode is now clearly visible. Light mode looks the same as before.

- [#734](https://github.com/reshaped-ui/reshaped/pull/734) [`c0cbff1`](https://github.com/reshaped-ui/reshaped/commit/c0cbff1a90515508290ccd1a6c92808a952d2816) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Select type-ahead is ignored while typing in any text field inside the dropdown, including textareas and contenteditable elements, and keeps working when a checkbox or radio inside the dropdown is focused

- Updated dependencies [[`b25ef16`](https://github.com/reshaped-ui/reshaped/commit/b25ef161eda93a9fcdb8349b46018a773d95814f)]:
  - @reshaped/utilities@4.4.0-canary.7
  - @reshaped/theming@4.4.0-canary.7

## 4.4.0-canary.6

### Patch Changes

- [#728](https://github.com/reshaped-ui/reshaped/pull/728) [`09f1b44`](https://github.com/reshaped-ui/reshaped/commit/09f1b44c3c5393b27879738077c539b80a9b937c) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Modal` dragged past its open position resists the swipe gesture more, moving only slightly with the finger like before. The overshoot is damped with a square root curve again instead of scaling with the modal size, which let large modals travel too far

- [#729](https://github.com/reshaped-ui/reshaped/pull/729) [`e6fc413`](https://github.com/reshaped-ui/reshaped/commit/e6fc413b9ebb84bd2858a9dce07b08c91f2d368d) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Page scroll lock on iOS and `Modal` leave revealing the focused field above the on-screen keyboard to the browser. Scroll lock no longer takes over focusing the pressed fields or puts back the page Safari panned for the keyboard, and `Modal` no longer ends above the keyboard. Both raced Safari's own panning, which moved the modal content around while focusing fields. `useVirtualKeyboard` stays available for positioning custom content above the keyboard

- Updated dependencies [[`e6fc413`](https://github.com/reshaped-ui/reshaped/commit/e6fc413b9ebb84bd2858a9dce07b08c91f2d368d)]:
  - @reshaped/utilities@4.4.0-canary.6
  - @reshaped/theming@4.4.0-canary.6

## 4.4.0-canary.5

### Patch Changes

- [#725](https://github.com/reshaped-ui/reshaped/pull/725) [`60f82ca`](https://github.com/reshaped-ui/reshaped/commit/60f82ca95f1c9b8cd56dfd62af76438410a123d7) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Keyboard mode doesn't throw on `keydown` events without a `key`, which browsers and password managers dispatch when autofilling fields, and these events don't turn the keyboard mode on

- [#727](https://github.com/reshaped-ui/reshaped/pull/727) [`8b8ae9a`](https://github.com/reshaped-ui/reshaped/commit/8b8ae9aecd3eee58ddc77e26c636a745a0e3e1e8) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Page scroll lock on iOS keeps Safari from panning the page for the on-screen keyboard. Safari pans the whole page to reveal a focused field even while the page scroll is locked, which moved the fixed content rendered above it outside of the screen: a `Modal` ending above the keyboard was pushed up by the keyboard height, leaving a gap below it with its top unreachable. While `Overlay`, `Modal` and other components locking the page scroll are open, the pressed fields are focused without letting Safari pan for them, the focused field is revealed inside its own scrollable container instead, and a page panned anyway is put back

- Updated dependencies [[`8b8ae9a`](https://github.com/reshaped-ui/reshaped/commit/8b8ae9aecd3eee58ddc77e26c636a745a0e3e1e8)]:
  - @reshaped/utilities@4.4.0-canary.5
  - @reshaped/theming@4.4.0-canary.5

## 4.4.0-canary.4

### Patch Changes

- [#723](https://github.com/reshaped-ui/reshaped/pull/723) [`f6f5ef6`](https://github.com/reshaped-ui/reshaped/commit/f6f5ef63b76d78ec852ffe3b75a06996c39f5215) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Modal` with `bottom`, `start`, `end` and `full-screen` positions ends above the on-screen keyboard when the browser doesn't resize the layout for it, like iOS Safari. These modals used to stay under the keyboard, so the end of their content could only be reached by panning the page

- [#723](https://github.com/reshaped-ui/reshaped/pull/723) [`f6f5ef6`](https://github.com/reshaped-ui/reshaped/commit/f6f5ef63b76d78ec852ffe3b75a06996c39f5215) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Overlay` backdrop on iOS bleeds under the browser toolbars with a shadow instead of extending its own size past the viewport. Its size made the document scrollable while an overlay was open, even with the page scroll locked, so Safari could scroll the page to reveal a focused field and then blurred the status bar area over the scrolled page

- Updated dependencies []:
  - @reshaped/utilities@4.4.0-canary.4
  - @reshaped/theming@4.4.0-canary.4

## 4.4.0-canary.3

### Minor Changes

- [#721](https://github.com/reshaped-ui/reshaped/pull/721) [`979424d`](https://github.com/reshaped-ui/reshaped/commit/979424d0b4be26dddb9b105c69d6264ed2b49ce5) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Modal` swipe gesture on touch devices behaves closer to the native iOS sheets:
  - Modal follows the finger 1:1 from the start of the gesture, it used to ignore the first 32px and stay behind the finger by that distance
  - Released modal closes when it would stop past the middle of its size with the release velocity, it used to close after any 32px drag
  - Dragging past the open position uses the iOS rubber band resistance and the background of the bottom modal is extended below it
  - Content scrolling on the swipe axis scrolls first and the modal starts following the finger once the content reaches its edge, within the same gesture
  - Modal released towards its closed position can't be caught again and the page receives input while it's closing
  - Modal kept open in `onClose` returns to its open position instead of staying where it was released
  - `full-screen` modals move with the swipe towards the end side, they used to close without any visual feedback
  - Touches starting at the screen edges are left to the browser back and forward gestures for all horizontal positions
  - `bottom`, `start` and `end` modals use a longer decelerating animation similar to the native sheets and stay opaque while they slide, only the backdrop fades

  `Overlay` supports `backdropClassName` and its transition can be customized with `--rs-overlay-duration`, `--rs-overlay-easing-open` and `--rs-overlay-easing-close` variables. Closing overlays let the page receive input right away, and an overlay deactivated before its open transition has started is now removed correctly.

### Patch Changes

- [#721](https://github.com/reshaped-ui/reshaped/pull/721) [`979424d`](https://github.com/reshaped-ui/reshaped/commit/979424d0b4be26dddb9b105c69d6264ed2b49ce5) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Carousel` doesn't render itself and all of its items on every frame while it's scrolling. Its navigation controls only depend on the scroll reaching the start or the end, so the component renders when that changes. Resolving the first visible item, which reads the layout of the items, is skipped when `onChange` is not passed

- [#721](https://github.com/reshaped-ui/reshaped/pull/721) [`979424d`](https://github.com/reshaped-ui/reshaped/commit/979424d0b4be26dddb9b105c69d6264ed2b49ce5) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Flyout` measures its content once when it opens instead of twice, and reuses that measurement while following the trigger on scroll. Positioning used to clone and lay out the whole content on every scroll frame, which made scrolling with an open `Popover`, `DropdownMenu`, `Select` or `Autocomplete` drop frames on mobile devices, especially for long lists. The content is measured again when it gets resized, its children change or the position is updated manually

- [#721](https://github.com/reshaped-ui/reshaped/pull/721) [`979424d`](https://github.com/reshaped-ui/reshaped/commit/979424d0b4be26dddb9b105c69d6264ed2b49ce5) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Overlay` and `Modal` start their open animation in the same frame they're triggered in. They used to stay hidden for around 3 frames (50ms on 60Hz screens) before starting to animate, which made opening them feel delayed after a tap. `Overlay` rendered inside `containerRef` also applies the container scroll offset before its first frame

- [#721](https://github.com/reshaped-ui/reshaped/pull/721) [`979424d`](https://github.com/reshaped-ui/reshaped/commit/979424d0b4be26dddb9b105c69d6264ed2b49ce5) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Slider` and `Resizable` handle the touches taken over by the system, for example by an incoming call or a system swipe on iOS. Those touches end with `touchcancel` instead of `touchend`, which kept the slider thumb and the resizable handle in their dragging state

- Updated dependencies [[`979424d`](https://github.com/reshaped-ui/reshaped/commit/979424d0b4be26dddb9b105c69d6264ed2b49ce5)]:
  - @reshaped/utilities@4.4.0-canary.3
  - @reshaped/theming@4.4.0-canary.3

## 4.4.0-canary.2

### Minor Changes

- [#717](https://github.com/reshaped-ui/reshaped/pull/717) [`8eb87a4`](https://github.com/reshaped-ui/reshaped/commit/8eb87a4e0198a6c93d082f27f4948adb0297cbf0) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `ToastProvider`: Added `containerRef` prop to render toast regions into a specific DOM element, and a `global` option in `show` and `hide` to render a toast in the root provider, ignoring any nested providers and their `containerRef`

- [#720](https://github.com/reshaped-ui/reshaped/pull/720) [`4f58aee`](https://github.com/reshaped-ui/reshaped/commit/4f58aeeb64ef518ccc3a450ce549a68e32c8838d) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Added `useVirtualKeyboard` hook returning the `height` of the area the on-screen keyboard covers at the bottom of the viewport. It's 0 when the keyboard is closed and when the browser resizes the layout to fit above the keyboard

### Patch Changes

- [#719](https://github.com/reshaped-ui/reshaped/pull/719) [`8eaf64b`](https://github.com/reshaped-ui/reshaped/commit/8eaf64bb933c1857d7b68021eeeba6945b35b92c) Thanks [@blvdmitry](https://github.com/blvdmitry)! - The `reshaped` package includes the agent skills in the `skills` folder: guidelines for building with Reshaped and the v3 to v4 migration. They're also available as a Claude Code plugin with `/plugin marketplace add reshaped-ui/reshaped`.

- [#720](https://github.com/reshaped-ui/reshaped/pull/720) [`4f58aee`](https://github.com/reshaped-ui/reshaped/commit/4f58aeeb64ef518ccc3a450ce549a68e32c8838d) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Modal` doesn't keep the bottom safe area inset while the on-screen keyboard covers it. iOS keeps reporting the home indicator inset with the keyboard open, which left a gap between the keyboard and the modals with `start` and `end` positions, and an extra bottom padding in the modals with `bottom` position

- [#718](https://github.com/reshaped-ui/reshaped/pull/718) [`6ae1679`](https://github.com/reshaped-ui/reshaped/commit/6ae16796086b79faefab66a0751bc4d09ce85f04) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Reviewed the prop documentation comments of all components: fixed inaccurate descriptions and default values, added missing defaults and notes on how properties interact with each other. Added the `reshaped` skill with general guidelines for building with the library.

- Updated dependencies []:
  - @reshaped/utilities@4.4.0-canary.2
  - @reshaped/theming@4.4.0-canary.2

## 4.4.0-canary.1

### Minor Changes

- [#715](https://github.com/reshaped-ui/reshaped/pull/715) [`ad23786`](https://github.com/reshaped-ui/reshaped/commit/ad23786a36fdc3fa495facd8fe9ee652b5f2c9e0) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `DropdownMenu` and `ContextMenu` support `submenuTriggerType="click"` to open their submenus on click instead of hover, inherited by nested submenus. `DropdownMenu.SubMenu` supports `triggerType` to override it for a single submenu. Click submenus stay open when the mouse leaves them and close when another item of the same menu is pressed, including another submenu trigger

- [#715](https://github.com/reshaped-ui/reshaped/pull/715) [`ad23786`](https://github.com/reshaped-ui/reshaped/commit/ad23786a36fdc3fa495facd8fe9ee652b5f2c9e0) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `useOnClickOutside` supports the `capture` option to handle clicks in the capture phase, so they're detected even when the clicked element stops the event propagation

### Patch Changes

- [#716](https://github.com/reshaped-ui/reshaped/pull/716) [`84d7e6e`](https://github.com/reshaped-ui/reshaped/commit/84d7e6eb500455be3d5fe76bec05c9a5d224d9b4) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Flyout` and `Tooltip` with `disableContentHover` let the pointer through the visible content again and close as soon as the pointer leaves the trigger, without keeping the content open in the hover safe area. Other hover triggers also stay interactive while such content is open, so moving across rows or columns of tooltips no longer stacks them up

- [#715](https://github.com/reshaped-ui/reshaped/pull/715) [`ad23786`](https://github.com/reshaped-ui/reshaped/commit/ad23786a36fdc3fa495facd8fe9ee652b5f2c9e0) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Popover` and other Flyout based components don't treat clicks inside their nested flyouts as outside clicks, even though nested flyouts are rendered outside of the parent content element. Flyouts detect outside clicks in the capture phase, so clicks are detected even when the clicked element stops their propagation

- [#714](https://github.com/reshaped-ui/reshaped/pull/714) [`e0d2d1d`](https://github.com/reshaped-ui/reshaped/commit/e0d2d1dd5d601486a73b764af45451c01190de49) Thanks [@Xapollon430](https://github.com/Xapollon430)! - Prevent autocomplete selections while the autocomplete or its form control is disabled.

- Updated dependencies []:
  - @reshaped/utilities@4.4.0-canary.1
  - @reshaped/theming@4.4.0-canary.1

## 4.3.1-canary.0

### Patch Changes

- [#709](https://github.com/reshaped-ui/reshaped/pull/709) [`8f75674`](https://github.com/reshaped-ui/reshaped/commit/8f756748ae54d948a5c5600791f0316b567e7843) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Overlay` backdrop is now rendered outside of the fixed overlay container and uses absolute positioning on iOS, following the Base UI approach. iOS Safari fills its toolbar area with the color of the fixed elements attached to the screen edges, which painted the overlay as a solid dark bar behind the toolbar. Safari now renders the dimmed page under its toolbar for overlays, centered and side modals. `Modal` with `start` and `end` positions doesn't render its shadow on iOS since it was picked up by Safari as the toolbar color, and `full-screen` modal background is extended past the screen edges to avoid the overlay showing between the modal and the toolbars

- Updated dependencies []:
  - @reshaped/utilities@4.3.1-canary.0
  - @reshaped/theming@4.3.1-canary.0

## 4.3.0

### Minor Changes

- [#700](https://github.com/reshaped-ui/reshaped/pull/700) [`138845e`](https://github.com/reshaped-ui/reshaped/commit/138845ef53d511d231d420a2d676bd5b3c65e5fd) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Badge.Container: Badge now cuts a transparent gap around itself out of the content it's positioned against, so it stands out on top of images and colored backgrounds

- [#697](https://github.com/reshaped-ui/reshaped/pull/697) [`3344cc3`](https://github.com/reshaped-ui/reshaped/commit/3344cc3e39c025e503a5e1c81feecb35e80da46c) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Calendar` now renders today's date in bold and marks it with `aria-current="date"`

- [#691](https://github.com/reshaped-ui/reshaped/pull/691) [`2068cb6`](https://github.com/reshaped-ui/reshaped/commit/2068cb6491a1bb3138173a53ba2f559fd27f6eba) Thanks [@blvdmitry](https://github.com/blvdmitry)! - ContextMenu: `onOpen` now receives the native `contextmenu` event that opened the menu as `{ event }`. A single `ContextMenu` rendered over many items, for example with `triggerRef` pointing at a table, can now find the item that was right clicked with `event.target` without adding its own `contextmenu` listener.

- [#704](https://github.com/reshaped-ui/reshaped/pull/704) [`8ff0310`](https://github.com/reshaped-ui/reshaped/commit/8ff03109006e519f48a51ef196ba29ee816a268a) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Moved the dark mode `elevation-raised` and `elevation-overlay` background colors closer to `elevation-base`, so overlay components like `Modal` and `Popover` no longer look washed out on top of the page. Regenerate custom themes to pick up the new values

- [#675](https://github.com/reshaped-ui/reshaped/pull/675) [`d9770c5`](https://github.com/reshaped-ui/reshaped/commit/d9770c54651b915f82a14a431dc8e995c24f8656) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Restored the `Flyout` hide animation by default for `Select`, `DropdownMenu` and `Autocomplete`. Flyout content is now frozen while animating out, so it keeps its last rendered state even when the component updates on close, for example when `Select` changes its selected value. `disableHideAnimation` is still supported to opt out of the animation. Content that's animating out no longer reacts to pointer events, content closed right after opening no longer stays mounted, and focus now returns to the trigger when the content is closed without an animation, for example with reduced motion enabled.

- [#698](https://github.com/reshaped-ui/reshaped/pull/698) [`bc9a4f2`](https://github.com/reshaped-ui/reshaped/commit/bc9a4f20dec2355ea5ec90e7bdc9153992a57b1c) Thanks [@blvdmitry](https://github.com/blvdmitry)! - MenuItem: Added `focusIndicator` property to choose between the default `outline` keyboard focus ring and a `highlight` style matching the hover state. `DropdownMenu.Item` now always uses `highlight`.

- [#670](https://github.com/reshaped-ui/reshaped/pull/670) [`cf7ac31`](https://github.com/reshaped-ui/reshaped/commit/cf7ac31a5aa91ea50ae2c5fd3bb3b420329adaf1) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Improved the `Modal` swipe gesture physics. On release, the closing or returning animation now continues from the current velocity of the gesture using a critically damped spring, so a quick flick closes the modal right away while a slow release settles smoothly, instead of restarting a fixed-duration transition from zero. Returning to the open position is animated as well, where previously it snapped back, and starting a new swipe while the modal is still animating picks it up from its current position instead of snapping to the position the animation was heading to.

- [#704](https://github.com/reshaped-ui/reshaped/pull/704) [`8ff0310`](https://github.com/reshaped-ui/reshaped/commit/8ff03109006e519f48a51ef196ba29ee816a268a) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Modal` with `bottom`, `start` and `end` positions now follows the swipe gesture past its open position with a damped rubber band effect and springs back on release. Content scrolling in that direction still takes priority over the gesture

- [#704](https://github.com/reshaped-ui/reshaped/pull/704) [`8ff0310`](https://github.com/reshaped-ui/reshaped/commit/8ff03109006e519f48a51ef196ba29ee816a268a) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Modal` with `bottom` position now adds the browser safe area insets to its padding on the sides attached to the screen edges, so the content isn't covered by the device corners or the home indicator in apps added to the home screen. The insets only apply when the page uses `viewport-fit=cover` and are ignored for contained modals

- [#704](https://github.com/reshaped-ui/reshaped/pull/704) [`8ff0310`](https://github.com/reshaped-ui/reshaped/commit/8ff03109006e519f48a51ef196ba29ee816a268a) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Modal` with `start` and `end` positions now floats with an offset from the screen edges and rounds all its corners. The offset grows to the browser safe area insets when they're larger, and more space is left for the overlay on the side far from the screen edge. All modals except `full-screen` now render a neutral faded border, `bottom` only renders it on the top side

- [#701](https://github.com/reshaped-ui/reshaped/pull/701) [`10b7cbd`](https://github.com/reshaped-ui/reshaped/commit/10b7cbd7cbc334648156405bc624df4bcf9e707d) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Tooltip` no longer opens when its trigger is tapped on touch devices. Tapping usually runs the trigger action, so the tooltip stayed open behind it, for example behind the overlay of a `Modal` opened by the trigger. Tooltips still open on hover and keyboard focus, and you can show them on touch by controlling them with the `active` prop. Added a `disableTouchTrigger` prop to `Flyout` to ignore touch interactions with hover triggers.

### Patch Changes

- [#706](https://github.com/reshaped-ui/reshaped/pull/706) [`b69f1eb`](https://github.com/reshaped-ui/reshaped/commit/b69f1eb04d4fcef8f192932437ddbad08ba48674) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Badge.Container: Fixed the cutout around the badge not rendering outside of React strict mode

- [#694](https://github.com/reshaped-ui/reshaped/pull/694) [`55cda7f`](https://github.com/reshaped-ui/reshaped/commit/55cda7f740566892a329d06b3b129f187d406ba7) Thanks [@shkomg](https://github.com/shkomg)! - `Button` with `icon` and `endIcon` and no children now keeps `--rs-button-gap` between the two icons

- [#682](https://github.com/reshaped-ui/reshaped/pull/682) [`c12f6a7`](https://github.com/reshaped-ui/reshaped/commit/c12f6a7d39d67d7498622fae3ea06c482b4c8fbc) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Switch: Added `role="switch"` to the input element so it's announced as a switch instead of a checkbox. Checkbox, Radio, HiddenInput: `onChange` is now called when the component is used without a `name`, and `disabled` from a group or the component itself can no longer be overridden by `FormControl disabled={false}`.

- [#678](https://github.com/reshaped-ui/reshaped/pull/678) [`4d8b937`](https://github.com/reshaped-ui/reshaped/commit/4d8b937f933f2c4a720ed7814b4cccd4df00f8cb) Thanks [@blvdmitry](https://github.com/blvdmitry)! - ContextMenu: Fixed the open menu staying on the screen when right clicking another ContextMenu trigger, only the new menu is shown now. Right clicking the trigger of the open menu again moves the menu to the new position.

- [#699](https://github.com/reshaped-ui/reshaped/pull/699) [`1bc5e32`](https://github.com/reshaped-ui/reshaped/commit/1bc5e3210a5dad01bfbd94a29d94ec0ee1a4ea38) Thanks [@blvdmitry](https://github.com/blvdmitry)! - ContextMenu: Disabled the hide animation by default to match the native context menu behavior, the menu now closes instantly. Pass `disableHideAnimation={false}` to bring the animation back.

- [#680](https://github.com/reshaped-ui/reshaped/pull/680) [`de2c249`](https://github.com/reshaped-ui/reshaped/commit/de2c249321fd61be453caf5325532064633053e7) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Expandable` now uses an accelerating easing when closing, so the content collapses over the whole duration instead of disappearing in the first frames

- [#684](https://github.com/reshaped-ui/reshaped/pull/684) [`6e02315`](https://github.com/reshaped-ui/reshaped/commit/6e0231597e47530244202f463f08c77ddd8e0e09) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Flyout: Fixed the content role for hover flyouts with an explicit `trapFocusMode`, so `DropdownMenu` submenus now use the `menu` role and hover `Popover` content is no longer announced as a tooltip. Pressing Escape now closes nested hover and focus flyouts one by one, starting from the latest opened one, instead of closing all of them at once. `Popover.Dismissible` now passes the `close-button` reason to `onClose`. Autocomplete: the highlighted option is scrolled into view when navigating with the keyboard. MenuItem: hovering a menu item removes the highlight from the focused one, so only one item is highlighted at a time.

- [#695](https://github.com/reshaped-ui/reshaped/pull/695) [`5f567cb`](https://github.com/reshaped-ui/reshaped/commit/5f567cbbb09bf7190575e9bf5bac6e6a0ce9cbfb) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Fixed other `Flyout` triggers staying unclickable after a hover flyout, for example a `Tooltip`, was unmounted while open. Opening a hover flyout disables pointer events on the other open triggers while the mouse moves to its content, and they were only restored when the flyout closed through its own close handler. They are now also restored when the flyout unmounts while open or gets hidden with the `active` or `disabled` props, so a `Popover` or `DropdownMenu` trigger no longer stops responding after clicking a button with a tooltip that removes itself.

- [#681](https://github.com/reshaped-ui/reshaped/pull/681) [`f1bd3d7`](https://github.com/reshaped-ui/reshaped/commit/f1bd3d7b33aebe785febaf933752311cd509bb3b) Thanks [@blvdmitry](https://github.com/blvdmitry)! - FormControl: Fixed the accessibility wiring between `FormControl` and the form fields. `FormControl.Helper` is no longer announced as an alert and `FormControl.Error` is announced politely. `aria-describedby` is updated when the captions unmount and isn't rendered when there are no captions. `useFormControl` attributes now include `aria-invalid` and `aria-required` based on `hasError` and `required`. With `group`, the attributes are empty and the captions describe the fieldset instead, so every field inside the group can spread them safely. `Checkbox`, `Radio` and `Slider` are now linked to `FormControl.Label` and the captions when used without a group, `Slider` inputs are no longer labelled by their thumb value, `TextField` icons focus the field when used inside `FormControl`, and `PinField` now supports the `FormControl` `disabled` and `hasError` states and hides its visual characters from assistive technologies.

- [#676](https://github.com/reshaped-ui/reshaped/pull/676) [`6150f4f`](https://github.com/reshaped-ui/reshaped/commit/6150f4fc37306e8d27b28eb8df56dd4cfe1f8ae9) Thanks [@mahirhir](https://github.com/mahirhir)! - Fixed `useHotkeys` reacting to keys that belong to an IME composition. With a Japanese, Chinese or Korean input method, the Enter that confirms a conversion no longer triggers hotkeys, so `Autocomplete` no longer selects the highlighted option or calls `onEnter` with unfinished text.

- [#696](https://github.com/reshaped-ui/reshaped/pull/696) [`d64a630`](https://github.com/reshaped-ui/reshaped/commit/d64a630a471891c24e8becba47b327bbb0615a77) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Fixed `Image` with `outline` and `aspectRatio` growing to the image's natural height in Safari, which made an `Avatar` with a large `src` render as a tall pill inside a centered `Modal`. The outline wrapper now lays out the image as a flex item instead of relying on `height: 100%`, which WebKit doesn't resolve against an `aspect-ratio` height. Root `attributes` and sizing styles are also no longer duplicated on the image element inside the outline wrapper, so `id`, `ref` and event handlers passed in `attributes` only apply to the root element.

- [#669](https://github.com/reshaped-ui/reshaped/pull/669) [`9c58807`](https://github.com/reshaped-ui/reshaped/commit/9c5880724416c9dea4b2186524262704d796e6d5) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Improved the `Modal` swipe-to-close performance on mobile. The drag offset custom property is now registered as non-inherited, so updating it on every frame of the gesture only recalculates the style of the modal root instead of every element of the modal content.

- [#704](https://github.com/reshaped-ui/reshaped/pull/704) [`8ff0310`](https://github.com/reshaped-ui/reshaped/commit/8ff03109006e519f48a51ef196ba29ee816a268a) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Modal` with `bottom` position now renders a strip with its background fixed to the bottom edge of the screen while it's open. iOS Safari doesn't render the modal under its floating toolbar and fills the toolbar area with the color of the fixed elements attached to the screen edge instead, so the modal now visually continues under the toolbar instead of showing the page behind it

- [#703](https://github.com/reshaped-ui/reshaped/pull/703) [`2715250`](https://github.com/reshaped-ui/reshaped/commit/271525060625800d495f9be56b6a4065698b6a8e) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Modal` with `start` and `end` positions now supports swipe-to-close when its content is scrolled vertically, and horizontally scrollable areas inside it take priority over the swipe only while they can still scroll in the swipe direction. The gesture direction is resolved after the first few pixels, so vertical scrolling never moves the modal and swiping never scrolls the content, for all positions

- [#683](https://github.com/reshaped-ui/reshaped/pull/683) [`6f4019f`](https://github.com/reshaped-ui/reshaped/commit/6f4019f869eebb80783f3e2c45fbc195761bec59) Thanks [@blvdmitry](https://github.com/blvdmitry)! - NumberField: Fixed the increase and decrease controls not being disabled when the value, `min` or `max` is `0`, typed text being replaced while typing values like `-0.5`, and press-and-hold controls continuing to change the value after the pointer is cancelled or the component unmounts. The input now uses the decimal mobile keyboard when `step` is fractional or `min` is negative. ProgressBar: Fixed the progress value calculation when `min` is not `0`. Slider: Keyboard navigation no longer moves a range thumb past the other one. PinField: Pasted values containing whitespace are no longer rejected.

- [#690](https://github.com/reshaped-ui/reshaped/pull/690) [`0756cbf`](https://github.com/reshaped-ui/reshaped/commit/0756cbff12f5f510dd8d75ffc8c3de5bb722e5ae) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `useOnClickOutside` no longer adds document listeners while disabled, which speeds up mounting many components using it, like editable items in long lists

- [#667](https://github.com/reshaped-ui/reshaped/pull/667) [`3d94de2`](https://github.com/reshaped-ui/reshaped/commit/3d94de232da541d4c6ee513cdc308e744c7c35e5) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Improved the `Overlay` animation performance by rendering its backdrop as a separate layer with a static color and transitioning only its `opacity`. Previously the full-viewport root transitioned `background-color` on open and close and during the `Modal` drag-to-close gesture, which forced the browser to repaint the whole viewport on every frame on the main thread. The transition now runs entirely on the compositor thread while keeping the same visual result.

- [#686](https://github.com/reshaped-ui/reshaped/pull/686) [`33532fe`](https://github.com/reshaped-ui/reshaped/commit/33532fecb00251f1959296f2d77c55122a18cdd9) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Overlay: Replaced the `button` role of the root element with `presentation`, since clicking outside the content is a pointer shortcut and keyboard users close it with Escape. Modal: Fixed the swipe to close gesture direction for `start` and `end` positions in RTL. Portal: Fixed the content rendered inside a shadow root moving to `document.body` after re-rendering.

- [#668](https://github.com/reshaped-ui/reshaped/pull/668) [`3c21d21`](https://github.com/reshaped-ui/reshaped/commit/3c21d21e6c5c63572c791d93382acc686a74e624) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Improved the `ScrollArea` scrolling performance. The custom scrollbar thumb now follows the scroll position with a `transform` instead of `inset`, so the scroll-linked updates run on the compositor thread without triggering layout and paint, and the scroll position is written directly to a css variable instead of re-rendering the component on every scroll event. This also fixes the horizontal thumb moving outside of the scrollbar track when scrolling in RTL.

- [#685](https://github.com/reshaped-ui/reshaped/pull/685) [`5cc5e96`](https://github.com/reshaped-ui/reshaped/commit/5cc5e9656817419a1e1fb7f7956debbf34dee9f0) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Select: Fixed the custom Select accessibility semantics. The content now uses the `listbox` role with `aria-multiselectable` for multiple selection, and the trigger uses `aria-haspopup="listbox"`. When used inside `FormControl`, the trigger is labelled by `FormControl.Label` and described by its captions. Selecting an option with `multiple` no longer closes the content.

- [#708](https://github.com/reshaped-ui/reshaped/pull/708) [`de2a1da`](https://github.com/reshaped-ui/reshaped/commit/de2a1da6b31a8c98d0e7d86b6b8bab0689b9d9fe) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Tabs: Fixed `Tabs.List` not becoming scrollable when its available width or content width changes without a window resize

- [#689](https://github.com/reshaped-ui/reshaped/pull/689) [`21e0bc7`](https://github.com/reshaped-ui/reshaped/commit/21e0bc7703503f757b72f900f3444af090a8c006) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Fixed `useRTL` creating its own RTL state for every component that calls it. It now reads the `Reshaped` provider state, so only the provider observes and updates the `dir` attribute and `setRTL` changes the direction for the whole app.

- Updated dependencies [[`8ff0310`](https://github.com/reshaped-ui/reshaped/commit/8ff03109006e519f48a51ef196ba29ee816a268a), [`8ff0310`](https://github.com/reshaped-ui/reshaped/commit/8ff03109006e519f48a51ef196ba29ee816a268a)]:
  - @reshaped/theming@4.3.0
  - @reshaped/utilities@4.3.0

## 4.3.0-canary.2

### Patch Changes

- [#706](https://github.com/reshaped-ui/reshaped/pull/706) [`b69f1eb`](https://github.com/reshaped-ui/reshaped/commit/b69f1eb04d4fcef8f192932437ddbad08ba48674) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Badge.Container: Fixed the cutout around the badge not rendering outside of React strict mode

- Updated dependencies []:
  - @reshaped/utilities@4.3.0-canary.2
  - @reshaped/theming@4.3.0-canary.2

## 4.3.0-canary.1

### Minor Changes

- [#700](https://github.com/reshaped-ui/reshaped/pull/700) [`138845e`](https://github.com/reshaped-ui/reshaped/commit/138845ef53d511d231d420a2d676bd5b3c65e5fd) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Badge.Container: Badge now cuts a transparent gap around itself out of the content it's positioned against, so it stands out on top of images and colored backgrounds

- [#697](https://github.com/reshaped-ui/reshaped/pull/697) [`3344cc3`](https://github.com/reshaped-ui/reshaped/commit/3344cc3e39c025e503a5e1c81feecb35e80da46c) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Calendar` now renders today's date in bold and marks it with `aria-current="date"`

- [#691](https://github.com/reshaped-ui/reshaped/pull/691) [`2068cb6`](https://github.com/reshaped-ui/reshaped/commit/2068cb6491a1bb3138173a53ba2f559fd27f6eba) Thanks [@blvdmitry](https://github.com/blvdmitry)! - ContextMenu: `onOpen` now receives the native `contextmenu` event that opened the menu as `{ event }`. A single `ContextMenu` rendered over many items, for example with `triggerRef` pointing at a table, can now find the item that was right clicked with `event.target` without adding its own `contextmenu` listener.

- [#704](https://github.com/reshaped-ui/reshaped/pull/704) [`8ff0310`](https://github.com/reshaped-ui/reshaped/commit/8ff03109006e519f48a51ef196ba29ee816a268a) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Moved the dark mode `elevation-raised` and `elevation-overlay` background colors closer to `elevation-base`, so overlay components like `Modal` and `Popover` no longer look washed out on top of the page. Regenerate custom themes to pick up the new values

- [#698](https://github.com/reshaped-ui/reshaped/pull/698) [`bc9a4f2`](https://github.com/reshaped-ui/reshaped/commit/bc9a4f20dec2355ea5ec90e7bdc9153992a57b1c) Thanks [@blvdmitry](https://github.com/blvdmitry)! - MenuItem: Added `focusIndicator` property to choose between the default `outline` keyboard focus ring and a `highlight` style matching the hover state. `DropdownMenu.Item` now always uses `highlight`.

- [#704](https://github.com/reshaped-ui/reshaped/pull/704) [`8ff0310`](https://github.com/reshaped-ui/reshaped/commit/8ff03109006e519f48a51ef196ba29ee816a268a) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Modal` with `bottom`, `start` and `end` positions now follows the swipe gesture past its open position with a damped rubber band effect and springs back on release. Content scrolling in that direction still takes priority over the gesture

- [#704](https://github.com/reshaped-ui/reshaped/pull/704) [`8ff0310`](https://github.com/reshaped-ui/reshaped/commit/8ff03109006e519f48a51ef196ba29ee816a268a) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Modal` with `bottom` position now adds the browser safe area insets to its padding on the sides attached to the screen edges, so the content isn't covered by the device corners or the home indicator in apps added to the home screen. The insets only apply when the page uses `viewport-fit=cover` and are ignored for contained modals

- [#704](https://github.com/reshaped-ui/reshaped/pull/704) [`8ff0310`](https://github.com/reshaped-ui/reshaped/commit/8ff03109006e519f48a51ef196ba29ee816a268a) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Modal` with `start` and `end` positions now floats with an offset from the screen edges and rounds all its corners. The offset grows to the browser safe area insets when they're larger, and more space is left for the overlay on the side far from the screen edge. All modals except `full-screen` now render a neutral faded border, `bottom` only renders it on the top side

- [#701](https://github.com/reshaped-ui/reshaped/pull/701) [`10b7cbd`](https://github.com/reshaped-ui/reshaped/commit/10b7cbd7cbc334648156405bc624df4bcf9e707d) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Tooltip` no longer opens when its trigger is tapped on touch devices. Tapping usually runs the trigger action, so the tooltip stayed open behind it, for example behind the overlay of a `Modal` opened by the trigger. Tooltips still open on hover and keyboard focus, and you can show them on touch by controlling them with the `active` prop. Added a `disableTouchTrigger` prop to `Flyout` to ignore touch interactions with hover triggers.

### Patch Changes

- [#694](https://github.com/reshaped-ui/reshaped/pull/694) [`55cda7f`](https://github.com/reshaped-ui/reshaped/commit/55cda7f740566892a329d06b3b129f187d406ba7) Thanks [@shkomg](https://github.com/shkomg)! - `Button` with `icon` and `endIcon` and no children now keeps `--rs-button-gap` between the two icons

- [#682](https://github.com/reshaped-ui/reshaped/pull/682) [`c12f6a7`](https://github.com/reshaped-ui/reshaped/commit/c12f6a7d39d67d7498622fae3ea06c482b4c8fbc) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Switch: Added `role="switch"` to the input element so it's announced as a switch instead of a checkbox. Checkbox, Radio, HiddenInput: `onChange` is now called when the component is used without a `name`, and `disabled` from a group or the component itself can no longer be overridden by `FormControl disabled={false}`.

- [#699](https://github.com/reshaped-ui/reshaped/pull/699) [`1bc5e32`](https://github.com/reshaped-ui/reshaped/commit/1bc5e3210a5dad01bfbd94a29d94ec0ee1a4ea38) Thanks [@blvdmitry](https://github.com/blvdmitry)! - ContextMenu: Disabled the hide animation by default to match the native context menu behavior, the menu now closes instantly. Pass `disableHideAnimation={false}` to bring the animation back.

- [#680](https://github.com/reshaped-ui/reshaped/pull/680) [`de2c249`](https://github.com/reshaped-ui/reshaped/commit/de2c249321fd61be453caf5325532064633053e7) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Expandable` now uses an accelerating easing when closing, so the content collapses over the whole duration instead of disappearing in the first frames

- [#684](https://github.com/reshaped-ui/reshaped/pull/684) [`6e02315`](https://github.com/reshaped-ui/reshaped/commit/6e0231597e47530244202f463f08c77ddd8e0e09) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Flyout: Fixed the content role for hover flyouts with an explicit `trapFocusMode`, so `DropdownMenu` submenus now use the `menu` role and hover `Popover` content is no longer announced as a tooltip. Pressing Escape now closes nested hover and focus flyouts one by one, starting from the latest opened one, instead of closing all of them at once. `Popover.Dismissible` now passes the `close-button` reason to `onClose`. Autocomplete: the highlighted option is scrolled into view when navigating with the keyboard. MenuItem: hovering a menu item removes the highlight from the focused one, so only one item is highlighted at a time.

- [#695](https://github.com/reshaped-ui/reshaped/pull/695) [`5f567cb`](https://github.com/reshaped-ui/reshaped/commit/5f567cbbb09bf7190575e9bf5bac6e6a0ce9cbfb) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Fixed other `Flyout` triggers staying unclickable after a hover flyout, for example a `Tooltip`, was unmounted while open. Opening a hover flyout disables pointer events on the other open triggers while the mouse moves to its content, and they were only restored when the flyout closed through its own close handler. They are now also restored when the flyout unmounts while open or gets hidden with the `active` or `disabled` props, so a `Popover` or `DropdownMenu` trigger no longer stops responding after clicking a button with a tooltip that removes itself.

- [#681](https://github.com/reshaped-ui/reshaped/pull/681) [`f1bd3d7`](https://github.com/reshaped-ui/reshaped/commit/f1bd3d7b33aebe785febaf933752311cd509bb3b) Thanks [@blvdmitry](https://github.com/blvdmitry)! - FormControl: Fixed the accessibility wiring between `FormControl` and the form fields. `FormControl.Helper` is no longer announced as an alert and `FormControl.Error` is announced politely. `aria-describedby` is updated when the captions unmount and isn't rendered when there are no captions. `useFormControl` attributes now include `aria-invalid` and `aria-required` based on `hasError` and `required`. With `group`, the attributes are empty and the captions describe the fieldset instead, so every field inside the group can spread them safely. `Checkbox`, `Radio` and `Slider` are now linked to `FormControl.Label` and the captions when used without a group, `Slider` inputs are no longer labelled by their thumb value, `TextField` icons focus the field when used inside `FormControl`, and `PinField` now supports the `FormControl` `disabled` and `hasError` states and hides its visual characters from assistive technologies.

- [#696](https://github.com/reshaped-ui/reshaped/pull/696) [`d64a630`](https://github.com/reshaped-ui/reshaped/commit/d64a630a471891c24e8becba47b327bbb0615a77) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Fixed `Image` with `outline` and `aspectRatio` growing to the image's natural height in Safari, which made an `Avatar` with a large `src` render as a tall pill inside a centered `Modal`. The outline wrapper now lays out the image as a flex item instead of relying on `height: 100%`, which WebKit doesn't resolve against an `aspect-ratio` height. Root `attributes` and sizing styles are also no longer duplicated on the image element inside the outline wrapper, so `id`, `ref` and event handlers passed in `attributes` only apply to the root element.

- [#704](https://github.com/reshaped-ui/reshaped/pull/704) [`8ff0310`](https://github.com/reshaped-ui/reshaped/commit/8ff03109006e519f48a51ef196ba29ee816a268a) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Modal` with `bottom` position now renders a strip with its background fixed to the bottom edge of the screen while it's open. iOS Safari doesn't render the modal under its floating toolbar and fills the toolbar area with the color of the fixed elements attached to the screen edge instead, so the modal now visually continues under the toolbar instead of showing the page behind it

- [#703](https://github.com/reshaped-ui/reshaped/pull/703) [`2715250`](https://github.com/reshaped-ui/reshaped/commit/271525060625800d495f9be56b6a4065698b6a8e) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `Modal` with `start` and `end` positions now supports swipe-to-close when its content is scrolled vertically, and horizontally scrollable areas inside it take priority over the swipe only while they can still scroll in the swipe direction. The gesture direction is resolved after the first few pixels, so vertical scrolling never moves the modal and swiping never scrolls the content, for all positions

- [#683](https://github.com/reshaped-ui/reshaped/pull/683) [`6f4019f`](https://github.com/reshaped-ui/reshaped/commit/6f4019f869eebb80783f3e2c45fbc195761bec59) Thanks [@blvdmitry](https://github.com/blvdmitry)! - NumberField: Fixed the increase and decrease controls not being disabled when the value, `min` or `max` is `0`, typed text being replaced while typing values like `-0.5`, and press-and-hold controls continuing to change the value after the pointer is cancelled or the component unmounts. The input now uses the decimal mobile keyboard when `step` is fractional or `min` is negative. ProgressBar: Fixed the progress value calculation when `min` is not `0`. Slider: Keyboard navigation no longer moves a range thumb past the other one. PinField: Pasted values containing whitespace are no longer rejected.

- [#690](https://github.com/reshaped-ui/reshaped/pull/690) [`0756cbf`](https://github.com/reshaped-ui/reshaped/commit/0756cbff12f5f510dd8d75ffc8c3de5bb722e5ae) Thanks [@blvdmitry](https://github.com/blvdmitry)! - `useOnClickOutside` no longer adds document listeners while disabled, which speeds up mounting many components using it, like editable items in long lists

- [#686](https://github.com/reshaped-ui/reshaped/pull/686) [`33532fe`](https://github.com/reshaped-ui/reshaped/commit/33532fecb00251f1959296f2d77c55122a18cdd9) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Overlay: Replaced the `button` role of the root element with `presentation`, since clicking outside the content is a pointer shortcut and keyboard users close it with Escape. Modal: Fixed the swipe to close gesture direction for `start` and `end` positions in RTL. Portal: Fixed the content rendered inside a shadow root moving to `document.body` after re-rendering.

- [#685](https://github.com/reshaped-ui/reshaped/pull/685) [`5cc5e96`](https://github.com/reshaped-ui/reshaped/commit/5cc5e9656817419a1e1fb7f7956debbf34dee9f0) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Select: Fixed the custom Select accessibility semantics. The content now uses the `listbox` role with `aria-multiselectable` for multiple selection, and the trigger uses `aria-haspopup="listbox"`. When used inside `FormControl`, the trigger is labelled by `FormControl.Label` and described by its captions. Selecting an option with `multiple` no longer closes the content.

- [#689](https://github.com/reshaped-ui/reshaped/pull/689) [`21e0bc7`](https://github.com/reshaped-ui/reshaped/commit/21e0bc7703503f757b72f900f3444af090a8c006) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Fixed `useRTL` creating its own RTL state for every component that calls it. It now reads the `Reshaped` provider state, so only the provider observes and updates the `dir` attribute and `setRTL` changes the direction for the whole app.

- Updated dependencies [[`8ff0310`](https://github.com/reshaped-ui/reshaped/commit/8ff03109006e519f48a51ef196ba29ee816a268a), [`8ff0310`](https://github.com/reshaped-ui/reshaped/commit/8ff03109006e519f48a51ef196ba29ee816a268a)]:
  - @reshaped/theming@4.3.0-canary.1
  - @reshaped/utilities@4.3.0-canary.1

## 4.3.0-canary.0

### Minor Changes

- [#675](https://github.com/reshaped-ui/reshaped/pull/675) [`d9770c5`](https://github.com/reshaped-ui/reshaped/commit/d9770c54651b915f82a14a431dc8e995c24f8656) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Restored the `Flyout` hide animation by default for `Select`, `DropdownMenu` and `Autocomplete`. Flyout content is now frozen while animating out, so it keeps its last rendered state even when the component updates on close, for example when `Select` changes its selected value. `disableHideAnimation` is still supported to opt out of the animation. Content that's animating out no longer reacts to pointer events, content closed right after opening no longer stays mounted, and focus now returns to the trigger when the content is closed without an animation, for example with reduced motion enabled.

- [#670](https://github.com/reshaped-ui/reshaped/pull/670) [`cf7ac31`](https://github.com/reshaped-ui/reshaped/commit/cf7ac31a5aa91ea50ae2c5fd3bb3b420329adaf1) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Improved the `Modal` swipe gesture physics. On release, the closing or returning animation now continues from the current velocity of the gesture using a critically damped spring, so a quick flick closes the modal right away while a slow release settles smoothly, instead of restarting a fixed-duration transition from zero. Returning to the open position is animated as well, where previously it snapped back, and starting a new swipe while the modal is still animating picks it up from its current position instead of snapping to the position the animation was heading to.

### Patch Changes

- [#678](https://github.com/reshaped-ui/reshaped/pull/678) [`4d8b937`](https://github.com/reshaped-ui/reshaped/commit/4d8b937f933f2c4a720ed7814b4cccd4df00f8cb) Thanks [@blvdmitry](https://github.com/blvdmitry)! - ContextMenu: Fixed the open menu staying on the screen when right clicking another ContextMenu trigger, only the new menu is shown now. Right clicking the trigger of the open menu again moves the menu to the new position.

- [#676](https://github.com/reshaped-ui/reshaped/pull/676) [`6150f4f`](https://github.com/reshaped-ui/reshaped/commit/6150f4fc37306e8d27b28eb8df56dd4cfe1f8ae9) Thanks [@mahirhir](https://github.com/mahirhir)! - Fixed `useHotkeys` reacting to keys that belong to an IME composition. With a Japanese, Chinese or Korean input method, the Enter that confirms a conversion no longer triggers hotkeys, so `Autocomplete` no longer selects the highlighted option or calls `onEnter` with unfinished text.

- [#669](https://github.com/reshaped-ui/reshaped/pull/669) [`9c58807`](https://github.com/reshaped-ui/reshaped/commit/9c5880724416c9dea4b2186524262704d796e6d5) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Improved the `Modal` swipe-to-close performance on mobile. The drag offset custom property is now registered as non-inherited, so updating it on every frame of the gesture only recalculates the style of the modal root instead of every element of the modal content.

- [#667](https://github.com/reshaped-ui/reshaped/pull/667) [`3d94de2`](https://github.com/reshaped-ui/reshaped/commit/3d94de232da541d4c6ee513cdc308e744c7c35e5) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Improved the `Overlay` animation performance by rendering its backdrop as a separate layer with a static color and transitioning only its `opacity`. Previously the full-viewport root transitioned `background-color` on open and close and during the `Modal` drag-to-close gesture, which forced the browser to repaint the whole viewport on every frame on the main thread. The transition now runs entirely on the compositor thread while keeping the same visual result.

- [#668](https://github.com/reshaped-ui/reshaped/pull/668) [`3c21d21`](https://github.com/reshaped-ui/reshaped/commit/3c21d21e6c5c63572c791d93382acc686a74e624) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Improved the `ScrollArea` scrolling performance. The custom scrollbar thumb now follows the scroll position with a `transform` instead of `inset`, so the scroll-linked updates run on the compositor thread without triggering layout and paint, and the scroll position is written directly to a css variable instead of re-rendering the component on every scroll event. This also fixes the horizontal thumb moving outside of the scrollbar track when scrolling in RTL.

- Updated dependencies []:
  - @reshaped/utilities@4.3.0-canary.0
  - @reshaped/theming@4.3.0-canary.0

## 4.2.0

### Minor Changes

- [`438da4a`](https://github.com/reshaped-ui/reshaped/commit/438da4a96aaea72a9b330b53e8542ff9e4383d7e) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Added the `ContentToggle` component for swapping between any content with an animated transition. It takes an `id` property identifying the currently rendered content and a `direction` property (`start` or `end`) controlling which way the content moves: whenever the `id` changes, the previous content cross-fades out towards that side while the new one comes in from the opposite one, and both are rendered in the same grid cell so the surrounding layout doesn't shift.

- [`fc2ddff`](https://github.com/reshaped-ui/reshaped/commit/fc2ddff37f012b77e4928084b2ea61560e67c3ae) Thanks [@blvdmitry](https://github.com/blvdmitry)! - DropdownMenu: Added the `size` property which is used by all menu items and nested submenus by default. ContextMenu inherits the same property, and individual `DropdownMenu.Item` components can still override it.

- [`add32b0`](https://github.com/reshaped-ui/reshaped/commit/add32b0b9965471387bd10a9ec1ab800d2fe0ab4) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Added the `Expandable` component for animating content in and out by expanding the space it takes. It was previously used internally by `Accordion` and is now available publicly, with an `active` property controlling the visibility, an `orientation` property (`"vertical"` or `"horizontal"`) picking the axis the content expands along and defaulting to `"vertical"`, and an `onAfterClose` callback resolving once the closing transition is finished. The root element is only rendered as a `region` landmark when it's labelled with `aria-label` or `aria-labelledby`.

- [`df25023`](https://github.com/reshaped-ui/reshaped/commit/df250235f581956397b7246360604cc56b3a880b) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Flyout: Added the `active` flyout state as a second argument of the trigger render prop, so components like DropdownMenu, Popover and Tooltip can render their trigger based on whether the flyout is open

- [`6d08a3e`](https://github.com/reshaped-ui/reshaped/commit/6d08a3e6870e1d7b3390c0389708b80941d82f54) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Added the `IconToggle` component for swapping between icons with an animated transition. It takes the same properties as `Icon`, with an extra `id` property identifying the currently rendered icon: whenever it changes, the previous icon animates out while the new one animates in, and both are rendered in the same grid cell so the surrounding layout doesn't shift.

- [`abd9635`](https://github.com/reshaped-ui/reshaped/commit/abd9635c8397d39ca59e5677ff48bbb8171552d6) Thanks [@blvdmitry](https://github.com/blvdmitry)! - ScrollArea: Added an `orientation` property (`"vertical" | "horizontal" | "both"`) that limits scrolling to the passed direction and constrains the content size in the other direction, defaulting to `"both"`

- [`c99149d`](https://github.com/reshaped-ui/reshaped/commit/c99149d7ce694e3b8d4675e2b5f9bd8d61005e4c) Thanks [@blvdmitry](https://github.com/blvdmitry)! - ScrollArea: Added `scrollbarDisplay="scroll"` to show the scrollbar only while the area is being scrolled

- [#655](https://github.com/reshaped-ui/reshaped/pull/655) [`00954ae`](https://github.com/reshaped-ui/reshaped/commit/00954aea869b03b7afc6959a1659dd11655163a6) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Select: Added a renderTrigger prop for rendering a custom trigger element, it receives the flyout attributes as the first argument and the selection state as the second one

### Patch Changes

- [`4280a15`](https://github.com/reshaped-ui/reshaped/commit/4280a15ad9cad903047520465634e851a36e1b40) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Checkbox, Radio: Added outline shadow to the decorator to match TextField and other form controls, error state no longer applies critical border when selected

- [`fd8b831`](https://github.com/reshaped-ui/reshaped/commit/fd8b831c9a5881e79a510c89054d7e4d76b450bf) Thanks [@blvdmitry](https://github.com/blvdmitry)! - ContextMenu: Added a `ContextMenuInstance` type export for typing the `instanceRef` property value

- [`1060733`](https://github.com/reshaped-ui/reshaped/commit/1060733b5b0acd3921f2c8609ab716e369446d3d) Thanks [@blvdmitry](https://github.com/blvdmitry)! - ContextMenu: Added a `triggerRef` property for using an element rendered outside of the ContextMenu as the trigger. The menu opens on right click on that element and the scroll is locked based on its position in the DOM, instead of the element wrapping the ContextMenu children.

- [#661](https://github.com/reshaped-ui/reshaped/pull/661) [`69b7413`](https://github.com/reshaped-ui/reshaped/commit/69b74133890476956c37af9d23b45afe717b29bb) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Accordion: Fixed the expand animation replaying when React re-attaches the effects of a mounted accordion without changing its state, for example when it's moved between its siblings or hidden and shown by a Suspense boundary. Toggling the accordion while it's still animating now continues from the current height instead of jumping, and transitions bubbling up from the content no longer end the animation early.

- [#662](https://github.com/reshaped-ui/reshaped/pull/662) [`469a1b2`](https://github.com/reshaped-ui/reshaped/commit/469a1b2727a0056fd8c4a8f482f7505183226946) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Badge: Fixed dismiss button following the link when the badge is rendered with the href prop

- [#662](https://github.com/reshaped-ui/reshaped/pull/662) [`469a1b2`](https://github.com/reshaped-ui/reshaped/commit/469a1b2727a0056fd8c4a8f482f7505183226946) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Badge: Limited the width to 100% of the parent element and truncated the long text with an ellipsis

- [#666](https://github.com/reshaped-ui/reshaped/pull/666) [`924b742`](https://github.com/reshaped-ui/reshaped/commit/924b7424173665fdce393c313b3aa4387b32ea0a) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Image: Rendered the fallback when a server rendered image fails to load before React hydrates the page

- [#654](https://github.com/reshaped-ui/reshaped/pull/654) [`b919629`](https://github.com/reshaped-ui/reshaped/commit/b9196293670463545f2fed1e0a08cb0b1cdbcac9) Thanks [@blvdmitry](https://github.com/blvdmitry)! - PostCSS config: Added `reshaped/config/postcss.js` and `reshaped/config/postcss.cjs` to the package exports, so importing the config with a file extension no longer fails with `ERR_PACKAGE_PATH_NOT_EXPORTED`

- [`6bda313`](https://github.com/reshaped-ui/reshaped/commit/6bda31387b48a1c2581b193de2bc9d67737aa572) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Link: Added fullWidth support

- [`d34c062`](https://github.com/reshaped-ui/reshaped/commit/d34c0620219d3e86a96de9365ab4ca73368d5349) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Keyboard mode: Typing text inside inputs, textareas and contenteditable elements no longer activates the keyboard mode, so the focus rings don't appear on the focused field while entering the content with the mouse. Navigation keys like Tab and arrows still activate it as before

- [`3dfda4c`](https://github.com/reshaped-ui/reshaped/commit/3dfda4cf3b94e219e6bd4f8aa16f99b3f6db277c) Thanks [@blvdmitry](https://github.com/blvdmitry)! - MenuItem: Updated the `color="critical"` styling so the item renders in neutral colors by default and switches the text and icon to the critical color only on hover, keyboard highlight, and selected states, keeping the neutral background instead of the critical one

- [`e5ff765`](https://github.com/reshaped-ui/reshaped/commit/e5ff76558e2ec27c219607133b3cca99e0a9f424) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Motion: Increased the `duration-medium` token to 250ms and `duration-slow` to 400ms, switched Checkbox, Radio and Switch selection transitions to `easing-decelerate`, and made the MenuItem hover/highlighted background appear instantly and only fade out on leave for a more responsive feel

- [`28d4edb`](https://github.com/reshaped-ui/reshaped/commit/28d4edbd4e4e733ff5d6deec0d0e4813c189e742) Thanks [@blvdmitry](https://github.com/blvdmitry)! - ScrollArea: Added a vertical/horizontal padding to the scrollbars so the thumb doesn't overlap rounded corners of the parent element, and kept the thumb visible while dragging it with `scrollbarDisplay="hover"` even when the pointer leaves the component

- [`c2554bb`](https://github.com/reshaped-ui/reshaped/commit/c2554bbb5a50cdf623f713de5fbe8040f06f6319) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Slider: Rendered the thumb keyboard focus ring as an offset outline instead of an inset box shadow, keeping the thumb halo visible on focus and making the ring show up in forced-colors mode

- [#656](https://github.com/reshaped-ui/reshaped/pull/656) [`792c575`](https://github.com/reshaped-ui/reshaped/commit/792c57562ef77d72b865bcd4400a4fb5962831d2) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Button, MenuItem, Tabs, TextField, Select and PinField: Small size now renders caption-1 text, their vertical padding grows by the line height difference so the component size stays the same

- [`36abcea`](https://github.com/reshaped-ui/reshaped/commit/36abcea90ae86687fe41a42717ef97b944e17413) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Button, MenuItem, Tabs, TextField and Select: small size now renders a smaller icon with a tighter gap to match its caption-1 text. MenuItem horizontal padding is adjusted across all sizes, and Tabs now matches Button's padding, gap and icon alignment, with icons hanging into the padding of its pill variants.

- [`fa0d227`](https://github.com/reshaped-ui/reshaped/commit/fa0d227d8210cd99ea6ad3c91b4a4fe5967580b3) Thanks [@blvdmitry](https://github.com/blvdmitry)! - useOnClickOutside: contextmenu event support

- [#657](https://github.com/reshaped-ui/reshaped/pull/657) [`7561531`](https://github.com/reshaped-ui/reshaped/commit/7561531ea8429fca930ec4dea450ca6ba5e81be2) Thanks [@blvdmitry](https://github.com/blvdmitry)! - useHotkeys: Fixed hotkeys not triggering when switching between different keys while holding Meta on macOS, since the keyup events for regular keys are not emitted while Meta is pressed. Also fixed the pressed keys tracking for quick key sequences, the `mod` key support in `checkHotkeyState`, duplicate hotkey calls when multiple Reshaped providers are rendered on the same page and hotkeys removal when the same callback is used by multiple components

- Updated dependencies [[`531f4af`](https://github.com/reshaped-ui/reshaped/commit/531f4af72fdc0c5c60aacc7feafa810a02a2dcef)]:
  - @reshaped/utilities@4.2.0
  - @reshaped/theming@4.2.0

## 4.2.0-canary.1

### Patch Changes

- [#657](https://github.com/reshaped-ui/reshaped/pull/657) [`7561531`](https://github.com/reshaped-ui/reshaped/commit/7561531ea8429fca930ec4dea450ca6ba5e81be2) Thanks [@blvdmitry](https://github.com/blvdmitry)! - useHotkeys: Fixed hotkeys not triggering when switching between different keys while holding Meta on macOS, since the keyup events for regular keys are not emitted while Meta is pressed. Also fixed the pressed keys tracking for quick key sequences, the `mod` key support in `checkHotkeyState`, duplicate hotkey calls when multiple Reshaped providers are rendered on the same page and hotkeys removal when the same callback is used by multiple components

- Updated dependencies []:
  - @reshaped/utilities@4.2.0-canary.1
  - @reshaped/theming@4.2.0-canary.1

## 4.2.0-canary.0

### Minor Changes

- [`df25023`](https://github.com/reshaped-ui/reshaped/commit/df250235f581956397b7246360604cc56b3a880b) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Flyout: Added the `active` flyout state as a second argument of the trigger render prop, so components like DropdownMenu, Popover and Tooltip can render their trigger based on whether the flyout is open

- [`abd9635`](https://github.com/reshaped-ui/reshaped/commit/abd9635c8397d39ca59e5677ff48bbb8171552d6) Thanks [@blvdmitry](https://github.com/blvdmitry)! - ScrollArea: Added an `orientation` property (`"vertical" | "horizontal" | "both"`) that limits scrolling to the passed direction and constrains the content size in the other direction, defaulting to `"both"`

- [`c99149d`](https://github.com/reshaped-ui/reshaped/commit/c99149d7ce694e3b8d4675e2b5f9bd8d61005e4c) Thanks [@blvdmitry](https://github.com/blvdmitry)! - ScrollArea: Added `scrollbarDisplay="scroll"` to show the scrollbar only while the area is being scrolled

- [#655](https://github.com/reshaped-ui/reshaped/pull/655) [`00954ae`](https://github.com/reshaped-ui/reshaped/commit/00954aea869b03b7afc6959a1659dd11655163a6) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Select: Added a renderTrigger prop for rendering a custom trigger element, it receives the flyout attributes as the first argument and the selection state as the second one

### Patch Changes

- [`4280a15`](https://github.com/reshaped-ui/reshaped/commit/4280a15ad9cad903047520465634e851a36e1b40) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Checkbox, Radio: Added outline shadow to the decorator to match TextField and other form controls, error state no longer applies critical border when selected

- [`fd8b831`](https://github.com/reshaped-ui/reshaped/commit/fd8b831c9a5881e79a510c89054d7e4d76b450bf) Thanks [@blvdmitry](https://github.com/blvdmitry)! - ContextMenu: Added a `ContextMenuInstance` type export for typing the `instanceRef` property value

- [#654](https://github.com/reshaped-ui/reshaped/pull/654) [`b919629`](https://github.com/reshaped-ui/reshaped/commit/b9196293670463545f2fed1e0a08cb0b1cdbcac9) Thanks [@blvdmitry](https://github.com/blvdmitry)! - PostCSS config: Added `reshaped/config/postcss.js` and `reshaped/config/postcss.cjs` to the package exports, so importing the config with a file extension no longer fails with `ERR_PACKAGE_PATH_NOT_EXPORTED`

- [`3dfda4c`](https://github.com/reshaped-ui/reshaped/commit/3dfda4cf3b94e219e6bd4f8aa16f99b3f6db277c) Thanks [@blvdmitry](https://github.com/blvdmitry)! - MenuItem: Updated the `color="critical"` styling so the item renders in neutral colors by default and switches the text and icon to the critical color only on hover, keyboard highlight, and selected states, keeping the neutral background instead of the critical one

- [`e5ff765`](https://github.com/reshaped-ui/reshaped/commit/e5ff76558e2ec27c219607133b3cca99e0a9f424) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Motion: Increased the `duration-medium` token to 250ms and `duration-slow` to 400ms, switched Checkbox, Radio and Switch selection transitions to `easing-decelerate`, and made the MenuItem hover/highlighted background appear instantly and only fade out on leave for a more responsive feel

- [`28d4edb`](https://github.com/reshaped-ui/reshaped/commit/28d4edbd4e4e733ff5d6deec0d0e4813c189e742) Thanks [@blvdmitry](https://github.com/blvdmitry)! - ScrollArea: Added a vertical/horizontal padding to the scrollbars so the thumb doesn't overlap rounded corners of the parent element, and kept the thumb visible while dragging it with `scrollbarDisplay="hover"` even when the pointer leaves the component

- [`c2554bb`](https://github.com/reshaped-ui/reshaped/commit/c2554bbb5a50cdf623f713de5fbe8040f06f6319) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Slider: Rendered the thumb keyboard focus ring as an offset outline instead of an inset box shadow, keeping the thumb halo visible on focus and making the ring show up in forced-colors mode

- [#656](https://github.com/reshaped-ui/reshaped/pull/656) [`792c575`](https://github.com/reshaped-ui/reshaped/commit/792c57562ef77d72b865bcd4400a4fb5962831d2) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Button, MenuItem, Tabs, TextField, Select and PinField: Small size now renders caption-1 text, their vertical padding grows by the line height difference so the component size stays the same

- Updated dependencies []:
  - @reshaped/utilities@4.2.0-canary.0
  - @reshaped/theming@4.2.0-canary.0

## 4.1.0

### Minor Changes

- [`c04a1b5`](https://github.com/reshaped-ui/reshaped/commit/c04a1b54055a77b1cf8345d8a09c98cf0ccaa5d1) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Added LoaderText component

- [#648](https://github.com/reshaped-ui/reshaped/pull/648) [`144bbda`](https://github.com/reshaped-ui/reshaped/commit/144bbdabb06e91df48f848c75df1d9bef5575884) Thanks [@blvdmitry](https://github.com/blvdmitry)! - ScrollArea: Added fade prop that displays a fade mask on the sides of the area that can be scrolled towards

- [#650](https://github.com/reshaped-ui/reshaped/pull/650) [`c2ec999`](https://github.com/reshaped-ui/reshaped/commit/c2ec99934537d646fe9cc6d931c300bd6bbafdd7) Thanks [@blvdmitry](https://github.com/blvdmitry)! - View: Added insetInline and insetBlock props with support for the "center" keyword value for centering absolutely positioned elements

### Patch Changes

- [`b79f40c`](https://github.com/reshaped-ui/reshaped/commit/b79f40c4721714fa3749517524da641b993bf173) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Skeleton: Updated opacity animation

- [#651](https://github.com/reshaped-ui/reshaped/pull/651) [`db93fa8`](https://github.com/reshaped-ui/reshaped/commit/db93fa8db32d55458d90a28fe1a51d1123bc3b4e) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Button.Group: Fixed the outline group border being masked by a highlighted button when the highlight color is fully opaque, by rendering the group border above highlighted buttons in the stacking context

- [#629](https://github.com/reshaped-ui/reshaped/pull/629) [`c702867`](https://github.com/reshaped-ui/reshaped/commit/c702867c7ea331f6391066926fe717f91a685a6f) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Calendar: Fixed day cell placement being misaligned for firstWeekDay values of 2 or more

- [#627](https://github.com/reshaped-ui/reshaped/pull/627) [`d93d512`](https://github.com/reshaped-ui/reshaped/commit/d93d51295680b24217f511b86a549a4d29d87ea1) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Calendar: Fixed month navigation skipping months when the anchor date is on a high day-of-month (e.g. the 31st)

- [#635](https://github.com/reshaped-ui/reshaped/pull/635) [`de3c452`](https://github.com/reshaped-ui/reshaped/commit/de3c4529dc61af3a993e1a44bdd6d61a2df33293) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Carousel: Fixed controls stealing focus to the opposite arrow when scrolling to an edge

- [#636](https://github.com/reshaped-ui/reshaped/pull/636) [`84790ef`](https://github.com/reshaped-ui/reshaped/commit/84790ef9d1f6f3ea7618be21a2de8f2f5597ad3b) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Select: Fixed listbox accessibility by giving the custom dropdown a listbox role and exposing selection state with aria-selected and aria-multiselectable

- [#634](https://github.com/reshaped-ui/reshaped/pull/634) [`1ccfb6f`](https://github.com/reshaped-ui/reshaped/commit/1ccfb6f4db7bad91dd539c180b825c2f37491fab) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Slider: Fixed an uncontrolled default value of 0 being ignored and falling back to min/max

- [#633](https://github.com/reshaped-ui/reshaped/pull/633) [`72eb897`](https://github.com/reshaped-ui/reshaped/commit/72eb8972dbbd4020017deb3864c594843add983e) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Slider: Fixed the range max thumb not swapping with the min thumb when the min thumb is at 0

- [#632](https://github.com/reshaped-ui/reshaped/pull/632) [`7bad3b6`](https://github.com/reshaped-ui/reshaped/commit/7bad3b676cbd70fb9748c49cb6f15e3c0ac83885) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Toast: Fixed the focus trap leaking on unmount, which could leave focus trapped after the toast was gone

- [#630](https://github.com/reshaped-ui/reshaped/pull/630) [`2b4d1fc`](https://github.com/reshaped-ui/reshaped/commit/2b4d1fceb146c826b7aed4c3a98e1a717d98680c) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Toast: Fixed a stray "0" being rendered when the toast has no actions

- [#631](https://github.com/reshaped-ui/reshaped/pull/631) [`7e5d376`](https://github.com/reshaped-ui/reshaped/commit/7e5d3764bb6d8bb9c0db247c65d86aea735317e9) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Toast: Fixed the auto-dismiss timer not being cleared on unmount, which could fire hide/remove for an already-removed toast

- [`4de5654`](https://github.com/reshaped-ui/reshaped/commit/4de5654d57ee6675d0ce8d1d0e773b34ad609a82) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Accordion: Added position relative to the content

- [`6ff6216`](https://github.com/reshaped-ui/reshaped/commit/6ff62161d3641a23184a3a3242d1d9015850b30a) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Popover: Change default borderRadius to medium

- [`6f84fc5`](https://github.com/reshaped-ui/reshaped/commit/6f84fc56ed963286eaa1418148045b49da1b39b4) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Updated dark mode color values for better contrast

- [`f37c8e2`](https://github.com/reshaped-ui/reshaped/commit/f37c8e2fae617f856d6ee397d1bb22b3e274dbc2) Thanks [@blvdmitry](https://github.com/blvdmitry)! - ScrollArea: fixed stretching of the ScrollArea direct children to 100% of its height

- [`1bb445b`](https://github.com/reshaped-ui/reshaped/commit/1bb445b6f442071694f7aae5e1d3f0bb8eda2feb) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Updated animation variables

- [#648](https://github.com/reshaped-ui/reshaped/pull/648) [`144bbda`](https://github.com/reshaped-ui/reshaped/commit/144bbdabb06e91df48f848c75df1d9bef5575884) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Table: Fade mask for the horizontally scrollable content is now rendered with CSS scroll-driven animations instead of JS scroll tracking

- [`2805140`](https://github.com/reshaped-ui/reshaped/commit/280514002534780b54ee6705dc51198b7152d4cd) Thanks [@blvdmitry](https://github.com/blvdmitry)! - View: `zIndex` prop now accepts the z-index token names (`relative`, `absolute`, `fixed`) in addition to numeric values

- Updated dependencies [[`4aaa491`](https://github.com/reshaped-ui/reshaped/commit/4aaa49116b642ffa354491b3a2132930229e83d0), [`0b67118`](https://github.com/reshaped-ui/reshaped/commit/0b6711823ba22b493fee2ac6135bbafe18cd5305), [`64b1574`](https://github.com/reshaped-ui/reshaped/commit/64b1574c3c34c87a8550ef11ab7aa99753cd9751), [`193948e`](https://github.com/reshaped-ui/reshaped/commit/193948ec044e4123a241492a4054d96708d13c22), [`52cb0a4`](https://github.com/reshaped-ui/reshaped/commit/52cb0a4e6a6cc5032b027eee3ced95efe7089c8b), [`8acb35b`](https://github.com/reshaped-ui/reshaped/commit/8acb35bde9a062b1148beced5f372764b16cbb27), [`6f84fc5`](https://github.com/reshaped-ui/reshaped/commit/6f84fc56ed963286eaa1418148045b49da1b39b4)]:
  - @reshaped/utilities@4.1.0
  - @reshaped/theming@4.1.0

## 4.1.0-canary.0

### Minor Changes

- [`c04a1b5`](https://github.com/reshaped-ui/reshaped/commit/c04a1b54055a77b1cf8345d8a09c98cf0ccaa5d1) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Added LoaderText component

- [#648](https://github.com/reshaped-ui/reshaped/pull/648) [`144bbda`](https://github.com/reshaped-ui/reshaped/commit/144bbdabb06e91df48f848c75df1d9bef5575884) Thanks [@blvdmitry](https://github.com/blvdmitry)! - ScrollArea: Added fade prop that displays a fade mask on the sides of the area that can be scrolled towards

- [#650](https://github.com/reshaped-ui/reshaped/pull/650) [`c2ec999`](https://github.com/reshaped-ui/reshaped/commit/c2ec99934537d646fe9cc6d931c300bd6bbafdd7) Thanks [@blvdmitry](https://github.com/blvdmitry)! - View: Added insetInline and insetBlock props with support for the "center" keyword value for centering absolutely positioned elements

### Patch Changes

- [`b79f40c`](https://github.com/reshaped-ui/reshaped/commit/b79f40c4721714fa3749517524da641b993bf173) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Skeleton: Updated opacity animation

- [#651](https://github.com/reshaped-ui/reshaped/pull/651) [`db93fa8`](https://github.com/reshaped-ui/reshaped/commit/db93fa8db32d55458d90a28fe1a51d1123bc3b4e) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Button.Group: Fixed the outline group border being masked by a highlighted button when the highlight color is fully opaque, by rendering the group border above highlighted buttons in the stacking context

- [#629](https://github.com/reshaped-ui/reshaped/pull/629) [`c702867`](https://github.com/reshaped-ui/reshaped/commit/c702867c7ea331f6391066926fe717f91a685a6f) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Calendar: Fixed day cell placement being misaligned for firstWeekDay values of 2 or more

- [#627](https://github.com/reshaped-ui/reshaped/pull/627) [`d93d512`](https://github.com/reshaped-ui/reshaped/commit/d93d51295680b24217f511b86a549a4d29d87ea1) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Calendar: Fixed month navigation skipping months when the anchor date is on a high day-of-month (e.g. the 31st)

- [#635](https://github.com/reshaped-ui/reshaped/pull/635) [`de3c452`](https://github.com/reshaped-ui/reshaped/commit/de3c4529dc61af3a993e1a44bdd6d61a2df33293) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Carousel: Fixed controls stealing focus to the opposite arrow when scrolling to an edge

- [#636](https://github.com/reshaped-ui/reshaped/pull/636) [`84790ef`](https://github.com/reshaped-ui/reshaped/commit/84790ef9d1f6f3ea7618be21a2de8f2f5597ad3b) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Select: Fixed listbox accessibility by giving the custom dropdown a listbox role and exposing selection state with aria-selected and aria-multiselectable

- [#634](https://github.com/reshaped-ui/reshaped/pull/634) [`1ccfb6f`](https://github.com/reshaped-ui/reshaped/commit/1ccfb6f4db7bad91dd539c180b825c2f37491fab) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Slider: Fixed an uncontrolled default value of 0 being ignored and falling back to min/max

- [#633](https://github.com/reshaped-ui/reshaped/pull/633) [`72eb897`](https://github.com/reshaped-ui/reshaped/commit/72eb8972dbbd4020017deb3864c594843add983e) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Slider: Fixed the range max thumb not swapping with the min thumb when the min thumb is at 0

- [#632](https://github.com/reshaped-ui/reshaped/pull/632) [`7bad3b6`](https://github.com/reshaped-ui/reshaped/commit/7bad3b676cbd70fb9748c49cb6f15e3c0ac83885) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Toast: Fixed the focus trap leaking on unmount, which could leave focus trapped after the toast was gone

- [#630](https://github.com/reshaped-ui/reshaped/pull/630) [`2b4d1fc`](https://github.com/reshaped-ui/reshaped/commit/2b4d1fceb146c826b7aed4c3a98e1a717d98680c) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Toast: Fixed a stray "0" being rendered when the toast has no actions

- [#631](https://github.com/reshaped-ui/reshaped/pull/631) [`7e5d376`](https://github.com/reshaped-ui/reshaped/commit/7e5d3764bb6d8bb9c0db247c65d86aea735317e9) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Toast: Fixed the auto-dismiss timer not being cleared on unmount, which could fire hide/remove for an already-removed toast

- [`4de5654`](https://github.com/reshaped-ui/reshaped/commit/4de5654d57ee6675d0ce8d1d0e773b34ad609a82) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Accordion: Added position relative to the content

- [`6ff6216`](https://github.com/reshaped-ui/reshaped/commit/6ff62161d3641a23184a3a3242d1d9015850b30a) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Popover: Change default borderRadius to medium

- [`6f84fc5`](https://github.com/reshaped-ui/reshaped/commit/6f84fc56ed963286eaa1418148045b49da1b39b4) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Updated dark mode color values for better contrast

- [`f37c8e2`](https://github.com/reshaped-ui/reshaped/commit/f37c8e2fae617f856d6ee397d1bb22b3e274dbc2) Thanks [@blvdmitry](https://github.com/blvdmitry)! - ScrollArea: fixed stretching of the ScrollArea direct children to 100% of its height

- [`1bb445b`](https://github.com/reshaped-ui/reshaped/commit/1bb445b6f442071694f7aae5e1d3f0bb8eda2feb) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Updated animation variables

- [#648](https://github.com/reshaped-ui/reshaped/pull/648) [`144bbda`](https://github.com/reshaped-ui/reshaped/commit/144bbdabb06e91df48f848c75df1d9bef5575884) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Table: Fade mask for the horizontally scrollable content is now rendered with CSS scroll-driven animations instead of JS scroll tracking

- [`2805140`](https://github.com/reshaped-ui/reshaped/commit/280514002534780b54ee6705dc51198b7152d4cd) Thanks [@blvdmitry](https://github.com/blvdmitry)! - View: `zIndex` prop now accepts the z-index token names (`relative`, `absolute`, `fixed`) in addition to numeric values

- Updated dependencies [[`4aaa491`](https://github.com/reshaped-ui/reshaped/commit/4aaa49116b642ffa354491b3a2132930229e83d0), [`0b67118`](https://github.com/reshaped-ui/reshaped/commit/0b6711823ba22b493fee2ac6135bbafe18cd5305), [`64b1574`](https://github.com/reshaped-ui/reshaped/commit/64b1574c3c34c87a8550ef11ab7aa99753cd9751), [`193948e`](https://github.com/reshaped-ui/reshaped/commit/193948ec044e4123a241492a4054d96708d13c22), [`52cb0a4`](https://github.com/reshaped-ui/reshaped/commit/52cb0a4e6a6cc5032b027eee3ced95efe7089c8b), [`8acb35b`](https://github.com/reshaped-ui/reshaped/commit/8acb35bde9a062b1148beced5f372764b16cbb27), [`6f84fc5`](https://github.com/reshaped-ui/reshaped/commit/6f84fc56ed963286eaa1418148045b49da1b39b4)]:
  - @reshaped/utilities@4.1.0-canary.0
  - @reshaped/theming@4.1.0-canary.0

## 4.0.3

### Patch Changes

- [`c3584c4`](https://github.com/reshaped-ui/reshaped/commit/c3584c4032b567489e3cea2667c3681fc9c454c8) Thanks [@blvdmitry](https://github.com/blvdmitry)! - ScrollArea: Added overscrollBehavior prop

- [`c3584c4`](https://github.com/reshaped-ui/reshaped/commit/c3584c4032b567489e3cea2667c3681fc9c454c8) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Flyout: Set overscroll behavior to contain

- [`c3584c4`](https://github.com/reshaped-ui/reshaped/commit/c3584c4032b567489e3cea2667c3681fc9c454c8) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Select: Remove adjustFallbackLayout for touch devices

- Updated dependencies [[`c3584c4`](https://github.com/reshaped-ui/reshaped/commit/c3584c4032b567489e3cea2667c3681fc9c454c8), [`c3584c4`](https://github.com/reshaped-ui/reshaped/commit/c3584c4032b567489e3cea2667c3681fc9c454c8), [`c3584c4`](https://github.com/reshaped-ui/reshaped/commit/c3584c4032b567489e3cea2667c3681fc9c454c8)]:
  - @reshaped/utilities@4.0.3
  - @reshaped/theming@4.0.3

## 4.0.2

### Patch Changes

- [`a947bb2`](https://github.com/reshaped-ui/reshaped/commit/a947bb26c3398bc8a81a217a13883463f4e150e4) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Sync all package versions

- Updated dependencies [[`a947bb2`](https://github.com/reshaped-ui/reshaped/commit/a947bb26c3398bc8a81a217a13883463f4e150e4)]:
  - @reshaped/theming@4.0.2
  - @reshaped/utilities@4.0.2

## 4.0.1

### Patch Changes

- [`07d276e`](https://github.com/reshaped-ui/reshaped/commit/07d276ec4e26adb1bd9a9dcd7a0e722ee8d59426) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Flyout: Added ScrollArea instead of the native scroll

- [`07d276e`](https://github.com/reshaped-ui/reshaped/commit/07d276ec4e26adb1bd9a9dcd7a0e722ee8d59426) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Badge: Fixed spacing in icon only badge with onClick

- Updated dependencies []:
  - @reshaped/utilities@4.0.1

## 4.0.0

### Major Changes

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`0964160`](https://github.com/reshaped-ui/reshaped/commit/0964160549b98cb3d3b6ddd7c5cc85de033f9ef9) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Overlay: Removed number support from transparency

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`0964160`](https://github.com/reshaped-ui/reshaped/commit/0964160549b98cb3d3b6ddd7c5cc85de033f9ef9) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Tabs: Renamed pills-elevated to pills-raised and updated its design

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`0964160`](https://github.com/reshaped-ui/reshaped/commit/0964160549b98cb3d3b6ddd7c5cc85de033f9ef9) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Select: renderValue is required for multiselection

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`0964160`](https://github.com/reshaped-ui/reshaped/commit/0964160549b98cb3d3b6ddd7c5cc85de033f9ef9) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Card: renamed elevated to elevation prop with base, raised and overlay values

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`0964160`](https://github.com/reshaped-ui/reshaped/commit/0964160549b98cb3d3b6ddd7c5cc85de033f9ef9) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Select: Moved to explicit trigger rendering with SelectTrigger instead of scanning for children

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`0964160`](https://github.com/reshaped-ui/reshaped/commit/0964160549b98cb3d3b6ddd7c5cc85de033f9ef9) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Button: Removed deprecated position property in aligner

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`0964160`](https://github.com/reshaped-ui/reshaped/commit/0964160549b98cb3d3b6ddd7c5cc85de033f9ef9) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Stepper: Deleted component

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`0964160`](https://github.com/reshaped-ui/reshaped/commit/0964160549b98cb3d3b6ddd7c5cc85de033f9ef9) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Toast: Removed provider-level `toastOptions` and moved width control to per-toast `show()` calls.
  Added `width` support to toast options with `short` and `long` presets (as well as custom CSS width values), where collapsed stacks use the latest toast width and expanded stacks restore each toast's original width.
  Updated toast API by replacing `size` with `orientation` and removing `inverted` color.

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`0964160`](https://github.com/reshaped-ui/reshaped/commit/0964160549b98cb3d3b6ddd7c5cc85de033f9ef9) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Button: Removed faded variant

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`0964160`](https://github.com/reshaped-ui/reshaped/commit/0964160549b98cb3d3b6ddd7c5cc85de033f9ef9) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Select: Removed Select.Custom and made custom rendering as default

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`0964160`](https://github.com/reshaped-ui/reshaped/commit/0964160549b98cb3d3b6ddd7c5cc85de033f9ef9) Thanks [@blvdmitry](https://github.com/blvdmitry)! - ActionBar: Removed from the library in favor of View

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`0964160`](https://github.com/reshaped-ui/reshaped/commit/0964160549b98cb3d3b6ddd7c5cc85de033f9ef9) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Select: inputAttributes now correctly always apply to the input/select element, SelectTrigger got a new triggerAttributes prop for linking it with the flyout

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`0964160`](https://github.com/reshaped-ui/reshaped/commit/0964160549b98cb3d3b6ddd7c5cc85de033f9ef9) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Flyout: Removed deprecated forcePosition and fallbackMinWidth props

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`0964160`](https://github.com/reshaped-ui/reshaped/commit/0964160549b98cb3d3b6ddd7c5cc85de033f9ef9) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Carousel: Dropped CarouselInstanceRef in favor of CarouselInstance type

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`0964160`](https://github.com/reshaped-ui/reshaped/commit/0964160549b98cb3d3b6ddd7c5cc85de033f9ef9) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Select: Automatically match the select size and options size

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`0964160`](https://github.com/reshaped-ui/reshaped/commit/0964160549b98cb3d3b6ddd7c5cc85de033f9ef9) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Timeline: Deleted component

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`0964160`](https://github.com/reshaped-ui/reshaped/commit/0964160549b98cb3d3b6ddd7c5cc85de033f9ef9) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Divider: renamed offset to inset and updated it to use unit tokens instead of string px values

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`0964160`](https://github.com/reshaped-ui/reshaped/commit/0964160549b98cb3d3b6ddd7c5cc85de033f9ef9) Thanks [@blvdmitry](https://github.com/blvdmitry)! - MenuItem: Removed roundedCorners property

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`0964160`](https://github.com/reshaped-ui/reshaped/commit/0964160549b98cb3d3b6ddd7c5cc85de033f9ef9) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Overlay: Removed onOpen handler

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`0964160`](https://github.com/reshaped-ui/reshaped/commit/0964160549b98cb3d3b6ddd7c5cc85de033f9ef9) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Scrim: Deleted component

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`0964160`](https://github.com/reshaped-ui/reshaped/commit/0964160549b98cb3d3b6ddd7c5cc85de033f9ef9) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Hokey: Deleted component in favor of using Badge

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`0964160`](https://github.com/reshaped-ui/reshaped/commit/0964160549b98cb3d3b6ddd7c5cc85de033f9ef9) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Reshaped: Updated default theme to slate

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`0964160`](https://github.com/reshaped-ui/reshaped/commit/0964160549b98cb3d3b6ddd7c5cc85de033f9ef9) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Autocomplete, Checkbox, HiddenInput, Radio, Select, Switch, TextArea, TextField: Dropped onFocus and onBlur in favor of attributes

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`0964160`](https://github.com/reshaped-ui/reshaped/commit/0964160549b98cb3d3b6ddd7c5cc85de033f9ef9) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Flyout, Popover: added scrollable element with its own className and attributes, padding moved to it insted of .inner

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`0964160`](https://github.com/reshaped-ui/reshaped/commit/0964160549b98cb3d3b6ddd7c5cc85de033f9ef9) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Badge: Removed outline variant, update icon sizes/gaps/paddings

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`0964160`](https://github.com/reshaped-ui/reshaped/commit/0964160549b98cb3d3b6ddd7c5cc85de033f9ef9) Thanks [@blvdmitry](https://github.com/blvdmitry)! - ProgressBar: renamed Progress to ProgressBar

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`0964160`](https://github.com/reshaped-ui/reshaped/commit/0964160549b98cb3d3b6ddd7c5cc85de033f9ef9) Thanks [@blvdmitry](https://github.com/blvdmitry)! - TextField: Updated default endSlotPadding to 2, layout improvements

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`0964160`](https://github.com/reshaped-ui/reshaped/commit/0964160549b98cb3d3b6ddd7c5cc85de033f9ef9) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Button: Renamed elevated to raised

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`0964160`](https://github.com/reshaped-ui/reshaped/commit/0964160549b98cb3d3b6ddd7c5cc85de033f9ef9) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Text: Updated the variant names to match the new typography tokens

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`0964160`](https://github.com/reshaped-ui/reshaped/commit/0964160549b98cb3d3b6ddd7c5cc85de033f9ef9) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Tabs: Removed automatic defaultValue detection in favor of manually passing it

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`0964160`](https://github.com/reshaped-ui/reshaped/commit/0964160549b98cb3d3b6ddd7c5cc85de033f9ef9) Thanks [@blvdmitry](https://github.com/blvdmitry)! - View: aspectRatio no longer overrides children ratio and only changes the dimensions of the view itself

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`0964160`](https://github.com/reshaped-ui/reshaped/commit/0964160549b98cb3d3b6ddd7c5cc85de033f9ef9) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Resizable: Added support for wrapping items and handles into re-usable components

### Minor Changes

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`0964160`](https://github.com/reshaped-ui/reshaped/commit/0964160549b98cb3d3b6ddd7c5cc85de033f9ef9) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Card: Added gap, direction, align, justify props

- [#602](https://github.com/reshaped-ui/reshaped/pull/602) [`1cf5e37`](https://github.com/reshaped-ui/reshaped/commit/1cf5e376df29e2ca8543349718450432808346c3) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Calendar: Added `renderDateValue` support

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`0964160`](https://github.com/reshaped-ui/reshaped/commit/0964160549b98cb3d3b6ddd7c5cc85de033f9ef9) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Alert: Updated the icon size and neutral alert icon color

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`0964160`](https://github.com/reshaped-ui/reshaped/commit/0964160549b98cb3d3b6ddd7c5cc85de033f9ef9) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Select: selectedIconPosition

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`0964160`](https://github.com/reshaped-ui/reshaped/commit/0964160549b98cb3d3b6ddd7c5cc85de033f9ef9) Thanks [@blvdmitry](https://github.com/blvdmitry)! - FormControl: added gap property and improved default gaps

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`0964160`](https://github.com/reshaped-ui/reshaped/commit/0964160549b98cb3d3b6ddd7c5cc85de033f9ef9) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Card: Added borderRadius property

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`0964160`](https://github.com/reshaped-ui/reshaped/commit/0964160549b98cb3d3b6ddd7c5cc85de033f9ef9) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Flyout: Added onAfterOpen / onAfterClose handlers

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`0964160`](https://github.com/reshaped-ui/reshaped/commit/0964160549b98cb3d3b6ddd7c5cc85de033f9ef9) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Tabs: Added small variant

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`0964160`](https://github.com/reshaped-ui/reshaped/commit/0964160549b98cb3d3b6ddd7c5cc85de033f9ef9) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Button: Updated colors for the outline button, improved spacing and button group styles

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`0964160`](https://github.com/reshaped-ui/reshaped/commit/0964160549b98cb3d3b6ddd7c5cc85de033f9ef9) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Select: Updated styles to use latest tokens

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`0964160`](https://github.com/reshaped-ui/reshaped/commit/0964160549b98cb3d3b6ddd7c5cc85de033f9ef9) Thanks [@blvdmitry](https://github.com/blvdmitry)! - TextArea: Updated styles and fixed min-height when resizing to a single row

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`0964160`](https://github.com/reshaped-ui/reshaped/commit/0964160549b98cb3d3b6ddd7c5cc85de033f9ef9) Thanks [@blvdmitry](https://github.com/blvdmitry)! - ProgressBar: Added neutral color

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`0964160`](https://github.com/reshaped-ui/reshaped/commit/0964160549b98cb3d3b6ddd7c5cc85de033f9ef9) Thanks [@blvdmitry](https://github.com/blvdmitry)! - ScrollArea: Updated design and fixed resize bug

- [`7afb98c`](https://github.com/reshaped-ui/reshaped/commit/7afb98c3e146918fc50cd6ddd02d9229f1d74e97) Thanks [@blvdmitry](https://github.com/blvdmitry)! - useIsDismissible: exported hook for advanced use cases

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`0964160`](https://github.com/reshaped-ui/reshaped/commit/0964160549b98cb3d3b6ddd7c5cc85de033f9ef9) Thanks [@blvdmitry](https://github.com/blvdmitry)! - View: Updated shadow prop to use new shadow tokens

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`0964160`](https://github.com/reshaped-ui/reshaped/commit/0964160549b98cb3d3b6ddd7c5cc85de033f9ef9) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Modal: Optimized swipe behavior

### Patch Changes

- [`3bd3aa2`](https://github.com/reshaped-ui/reshaped/commit/3bd3aa27ed0a18572115dfa383e9f0abbc56524d) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Flyout: Added timeout cleanup on unmount

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`0964160`](https://github.com/reshaped-ui/reshaped/commit/0964160549b98cb3d3b6ddd7c5cc85de033f9ef9) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Radio: Disabled transition on keyboard mode

- [`a08ce8e`](https://github.com/reshaped-ui/reshaped/commit/a08ce8eb28681a2f88296feabd1e332abc9f8c06) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Badge: Support rendering 0 integer as children

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`0964160`](https://github.com/reshaped-ui/reshaped/commit/0964160549b98cb3d3b6ddd7c5cc85de033f9ef9) Thanks [@blvdmitry](https://github.com/blvdmitry)! - NumberField: Clamp values to min and max on blur by default

- [`9ecdada`](https://github.com/reshaped-ui/reshaped/commit/9ecdadad859f26a5899f8586d02ec5ba1957d68c) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Autocomplete: Added mutationObserver to update the focused item on filtering

- [`b93437a`](https://github.com/reshaped-ui/reshaped/commit/b93437a9ba63b8d5008a8a3eaa9da17e3491826f) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Flyout: Added automatic position updated for containerRef resizing

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`0964160`](https://github.com/reshaped-ui/reshaped/commit/0964160549b98cb3d3b6ddd7c5cc85de033f9ef9) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Switch: Updated styles

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`0964160`](https://github.com/reshaped-ui/reshaped/commit/0964160549b98cb3d3b6ddd7c5cc85de033f9ef9) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Popover: Applied new shadow/border mixins

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`0964160`](https://github.com/reshaped-ui/reshaped/commit/0964160549b98cb3d3b6ddd7c5cc85de033f9ef9) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Breadcrumbs: Implemented gap rounding between the text and the icon

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`0964160`](https://github.com/reshaped-ui/reshaped/commit/0964160549b98cb3d3b6ddd7c5cc85de033f9ef9) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Overlay: Increased animation speed

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`0964160`](https://github.com/reshaped-ui/reshaped/commit/0964160549b98cb3d3b6ddd7c5cc85de033f9ef9) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Loader: Improved animation timing

- [`a904f6a`](https://github.com/reshaped-ui/reshaped/commit/a904f6a14d1fcaec645cd65ae625bbf1f3e8c5c7) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Canary release

- [`abe3012`](https://github.com/reshaped-ui/reshaped/commit/abe3012d03e3b69240b8161bbcb764df0781b83c) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Flyout: enabled dismissible queue for hover flyouts

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`0964160`](https://github.com/reshaped-ui/reshaped/commit/0964160549b98cb3d3b6ddd7c5cc85de033f9ef9) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Checkbox: Increase small checkbox gap

- [`e1a857d`](https://github.com/reshaped-ui/reshaped/commit/e1a857df0388529ddd1f4e241d4e3b28e858e499) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Badge: Updated text color to use on-background for neutral badges

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`0964160`](https://github.com/reshaped-ui/reshaped/commit/0964160549b98cb3d3b6ddd7c5cc85de033f9ef9) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Tooltip: Added border

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`0964160`](https://github.com/reshaped-ui/reshaped/commit/0964160549b98cb3d3b6ddd7c5cc85de033f9ef9) Thanks [@blvdmitry](https://github.com/blvdmitry)! - View: improved keys handling

- [`dc6ba78`](https://github.com/reshaped-ui/reshaped/commit/dc6ba78fd02526d83b995b55d7478c21a4ff08c8) Thanks [@blvdmitry](https://github.com/blvdmitry)! - useElementId: exported from headless

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`0964160`](https://github.com/reshaped-ui/reshaped/commit/0964160549b98cb3d3b6ddd7c5cc85de033f9ef9) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Pagination: Updated button variants used for selected state

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`0964160`](https://github.com/reshaped-ui/reshaped/commit/0964160549b98cb3d3b6ddd7c5cc85de033f9ef9) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Card: Updated styling to use new shadow and border mixins

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`0964160`](https://github.com/reshaped-ui/reshaped/commit/0964160549b98cb3d3b6ddd7c5cc85de033f9ef9) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Calendar: Improved styles and fixed hover events / selection states

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`0964160`](https://github.com/reshaped-ui/reshaped/commit/0964160549b98cb3d3b6ddd7c5cc85de033f9ef9) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Updated generated theme colors

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`0964160`](https://github.com/reshaped-ui/reshaped/commit/0964160549b98cb3d3b6ddd7c5cc85de033f9ef9) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Actionable: Moved focus state from using box-shadow to outline

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`0964160`](https://github.com/reshaped-ui/reshaped/commit/0964160549b98cb3d3b6ddd7c5cc85de033f9ef9) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Skeleton: Updated background color

- [#610](https://github.com/reshaped-ui/reshaped/pull/610) [`117ec29`](https://github.com/reshaped-ui/reshaped/commit/117ec29b7b48e2f26785626e457ebc6004231338) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Flyout: Fixed shadow dom and nested modal positioning

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`0964160`](https://github.com/reshaped-ui/reshaped/commit/0964160549b98cb3d3b6ddd7c5cc85de033f9ef9) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Avatar: Added outline to faded variant

- Updated dependencies [[`0964160`](https://github.com/reshaped-ui/reshaped/commit/0964160549b98cb3d3b6ddd7c5cc85de033f9ef9), [`0964160`](https://github.com/reshaped-ui/reshaped/commit/0964160549b98cb3d3b6ddd7c5cc85de033f9ef9), [`0964160`](https://github.com/reshaped-ui/reshaped/commit/0964160549b98cb3d3b6ddd7c5cc85de033f9ef9), [`0964160`](https://github.com/reshaped-ui/reshaped/commit/0964160549b98cb3d3b6ddd7c5cc85de033f9ef9)]:
  - @reshaped/theming@4.0.0
  - @reshaped/utilities@4.0.0

## 4.0.0-canary.7

### Patch Changes

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`d364ef6`](https://github.com/reshaped-ui/reshaped/commit/d364ef6e4338ddd83ee11b8d5d5de194e0c1d1d4) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Updated generated theme colors

- Updated dependencies []:
  - @reshaped/utilities@4.0.0-canary.7

## 4.0.0-canary.6

### Major Changes

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`7b1f71d`](https://github.com/reshaped-ui/reshaped/commit/7b1f71d9bbee1b0287575347bf68ef48d14ec89a) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Select: Automatically match the select size and options size

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`7b1f71d`](https://github.com/reshaped-ui/reshaped/commit/7b1f71d9bbee1b0287575347bf68ef48d14ec89a) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Resizable: Added support for wrapping items and handles into re-usable components

### Minor Changes

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`7218d29`](https://github.com/reshaped-ui/reshaped/commit/7218d294bb480153ff7a18aacb37e34093e6e8ad) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Card: Added borderRadius property

### Patch Changes

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`a4a7838`](https://github.com/reshaped-ui/reshaped/commit/a4a78380b2be90a82f9da9c05f4ee77c264708c8) Thanks [@blvdmitry](https://github.com/blvdmitry)! - View: improved keys handling

- Updated dependencies []:
  - @reshaped/utilities@4.0.0-canary.6

## 4.0.0-canary.5

### Major Changes

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`ae503dd`](https://github.com/reshaped-ui/reshaped/commit/ae503dd47b67c54151b14294e6f088bd0d54c4fe) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Overlay: Removed number support from transparency

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`be03657`](https://github.com/reshaped-ui/reshaped/commit/be0365790c5b462d8d267758456f6fbe7412788e) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Tabs: Renamed pills-elevated to pills-raised and updated its design

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`32f5122`](https://github.com/reshaped-ui/reshaped/commit/32f5122e7b198b457ffda9584a805dc5b845f3ac) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Select: renderValue is required for multiselection

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`ceee808`](https://github.com/reshaped-ui/reshaped/commit/ceee8082348b8b8e2fb40f0168c19378e763e0df) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Card: renamed elevated to elevation prop with base, raised and overlay values

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`34884a2`](https://github.com/reshaped-ui/reshaped/commit/34884a2ee8f992f6da4dab4b500bf36e69194f40) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Select: Moved to explicit trigger rendering with SelectTrigger instead of scanning for children

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`dffd2b6`](https://github.com/reshaped-ui/reshaped/commit/dffd2b6b49c98f6b8f5bdc379b8418ca4e79be89) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Button: Removed deprecated position property in aligner

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`f75412c`](https://github.com/reshaped-ui/reshaped/commit/f75412ce4322370a57a40f0e9e7c66332925b367) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Stepper: Deleted component

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`05f81ff`](https://github.com/reshaped-ui/reshaped/commit/05f81ffc24f8a0b712837b339e41ac21ab7112f1) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Toast: Removed provider-level `toastOptions` and moved width control to per-toast `show()` calls.
  Added `width` support to toast options with `short` and `long` presets (as well as custom CSS width values), where collapsed stacks use the latest toast width and expanded stacks restore each toast's original width.
  Updated toast API by replacing `size` with `orientation` and removing `inverted` color.

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`1fce403`](https://github.com/reshaped-ui/reshaped/commit/1fce40361727311a01b22ff70f10434ab30f16d0) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Button: Removed faded variant

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`34884a2`](https://github.com/reshaped-ui/reshaped/commit/34884a2ee8f992f6da4dab4b500bf36e69194f40) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Select: Removed Select.Custom and made custom rendering as default

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`162197f`](https://github.com/reshaped-ui/reshaped/commit/162197fee30082e0a821ec23115984f100f3c82a) Thanks [@blvdmitry](https://github.com/blvdmitry)! - ActionBar: Removed from the library in favor of View

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`5231fdf`](https://github.com/reshaped-ui/reshaped/commit/5231fdf500a2a543232713f7fba701d471b0a5b5) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Select: inputAttributes now correctly always apply to the input/select element, SelectTrigger got a new triggerAttributes prop for linking it with the flyout

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`8d5904f`](https://github.com/reshaped-ui/reshaped/commit/8d5904f2c70a1706455581bbfb47645efc2271e4) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Flyout: Removed deprecated forcePosition and fallbackMinWidth props

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`67389cb`](https://github.com/reshaped-ui/reshaped/commit/67389cb0e724dba167c98c0c0fb7f94a6c1a8cb3) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Carousel: Dropped CarouselInstanceRef in favor of CarouselInstance type

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`f75412c`](https://github.com/reshaped-ui/reshaped/commit/f75412ce4322370a57a40f0e9e7c66332925b367) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Timeline: Deleted component

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`8fdb766`](https://github.com/reshaped-ui/reshaped/commit/8fdb76698c5621adbc31d20a8f990d584d79ef8f) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Divider: renamed offset to inset and updated it to use unit tokens instead of string px values

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`0db8f41`](https://github.com/reshaped-ui/reshaped/commit/0db8f4111196229625b21b0fb96fa0a24288e7c3) Thanks [@blvdmitry](https://github.com/blvdmitry)! - MenuItem: Removed roundedCorners property

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`a65faee`](https://github.com/reshaped-ui/reshaped/commit/a65faee0cbb973582ea2ed199254f94cd2ed48aa) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Scrim: Deleted component

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`1fce403`](https://github.com/reshaped-ui/reshaped/commit/1fce40361727311a01b22ff70f10434ab30f16d0) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Hokey: Deleted component in favor of using Badge

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`a492935`](https://github.com/reshaped-ui/reshaped/commit/a4929359c177962e39cb73ccbe9252ae5953dedb) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Reshaped: Updated default theme to slate

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`aba50d0`](https://github.com/reshaped-ui/reshaped/commit/aba50d012fbbe721a8eb73c55491ac4141e4c4d8) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Autocomplete, Checkbox, HiddenInput, Radio, Select, Switch, TextArea, TextField: Dropped onFocus and onBlur in favor of attributes

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`d2eb744`](https://github.com/reshaped-ui/reshaped/commit/d2eb744494a14bfe7abec4ef68534734a2815409) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Flyout, Popover: added scrollable element with its own className and attributes, padding moved to it insted of .inner

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`553ca6e`](https://github.com/reshaped-ui/reshaped/commit/553ca6e40b85e81a907b9c84438583c63bfd4ae2) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Badge: Removed outline variant, update icon sizes/gaps/paddings

- [#604](https://github.com/reshaped-ui/reshaped/pull/604) [`9d06cf9`](https://github.com/reshaped-ui/reshaped/commit/9d06cf9855dd829e4a8a41b0f61433c3a233245e) Thanks [@blvdmitry](https://github.com/blvdmitry)! - ProgressBar: renamed Progress to ProgressBar

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`bd2c0f2`](https://github.com/reshaped-ui/reshaped/commit/bd2c0f234961c201323b5be228a5e2506c85339f) Thanks [@blvdmitry](https://github.com/blvdmitry)! - TextField: Updated default endSlotPadding to 2, layout improvements

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`1fce403`](https://github.com/reshaped-ui/reshaped/commit/1fce40361727311a01b22ff70f10434ab30f16d0) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Button: Renamed elevated to raised

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`553ca6e`](https://github.com/reshaped-ui/reshaped/commit/553ca6e40b85e81a907b9c84438583c63bfd4ae2) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Text: Updated the variant names to match the new typography tokens

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`be03657`](https://github.com/reshaped-ui/reshaped/commit/be0365790c5b462d8d267758456f6fbe7412788e) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Tabs: Removed automatic defaultValue detection in favor of manually passing it

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`08c6441`](https://github.com/reshaped-ui/reshaped/commit/08c6441cad01cc2e8d01daa356041927a28a36aa) Thanks [@blvdmitry](https://github.com/blvdmitry)! - View: aspectRatio no longer overrides children ratio and only changes the dimensions of the view itself

### Minor Changes

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`9790582`](https://github.com/reshaped-ui/reshaped/commit/97905828fe45e363597d183f9d8b85e26beee177) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Card: Added gap, direction, align, justify props

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`553ca6e`](https://github.com/reshaped-ui/reshaped/commit/553ca6e40b85e81a907b9c84438583c63bfd4ae2) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Alert: Updated the icon size and neutral alert icon color

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`425383e`](https://github.com/reshaped-ui/reshaped/commit/425383e0a0d4ab965a8e6ede6fb0ad1b78a77fa2) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Select: selectedIconPosition

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`49ccef3`](https://github.com/reshaped-ui/reshaped/commit/49ccef36c3c21c63597864165d8f59336fa3cb2e) Thanks [@blvdmitry](https://github.com/blvdmitry)! - FormControl: added gap property and improved default gaps

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`afa6b7a`](https://github.com/reshaped-ui/reshaped/commit/afa6b7a72bd65e5e2c7837bbb60176e66f23d415) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Tabs: Added small variant

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`1fce403`](https://github.com/reshaped-ui/reshaped/commit/1fce40361727311a01b22ff70f10434ab30f16d0) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Button: Updated colors for the outline button, improved spacing and button group styles

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`34884a2`](https://github.com/reshaped-ui/reshaped/commit/34884a2ee8f992f6da4dab4b500bf36e69194f40) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Select: Updated styles to use latest tokens

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`c342a90`](https://github.com/reshaped-ui/reshaped/commit/c342a90c344468b6020d96f491acf7e9276e5190) Thanks [@blvdmitry](https://github.com/blvdmitry)! - TextArea: Updated styles and fixed min-height when resizing to a single row

- [#604](https://github.com/reshaped-ui/reshaped/pull/604) [`9d06cf9`](https://github.com/reshaped-ui/reshaped/commit/9d06cf9855dd829e4a8a41b0f61433c3a233245e) Thanks [@blvdmitry](https://github.com/blvdmitry)! - ProgressBar: Added neutral color

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`1238b40`](https://github.com/reshaped-ui/reshaped/commit/1238b40af063dd1eac09a19247cfffec99a0cdfd) Thanks [@blvdmitry](https://github.com/blvdmitry)! - ScrollArea: Updated design and fixed resize bug

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`bd2c0f2`](https://github.com/reshaped-ui/reshaped/commit/bd2c0f234961c201323b5be228a5e2506c85339f) Thanks [@blvdmitry](https://github.com/blvdmitry)! - View: Updated shadow prop to use new shadow tokens

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`ae503dd`](https://github.com/reshaped-ui/reshaped/commit/ae503dd47b67c54151b14294e6f088bd0d54c4fe) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Modal: Optimized swipe behavior

### Patch Changes

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`d2eb744`](https://github.com/reshaped-ui/reshaped/commit/d2eb744494a14bfe7abec4ef68534734a2815409) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Radio: Disabled transition on keyboard mode

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`c02d7c7`](https://github.com/reshaped-ui/reshaped/commit/c02d7c722ccbe2106a1d23793b9431bb5e7afdc6) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Switch: Updated styles

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`d2eb744`](https://github.com/reshaped-ui/reshaped/commit/d2eb744494a14bfe7abec4ef68534734a2815409) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Popover: Applied new shadow/border mixins

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`553ca6e`](https://github.com/reshaped-ui/reshaped/commit/553ca6e40b85e81a907b9c84438583c63bfd4ae2) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Breadcrumbs: Implemented gap rounding between the text and the icon

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`c3dd2b5`](https://github.com/reshaped-ui/reshaped/commit/c3dd2b5109dc1cbb065700a18f8e3cdc9111545e) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Overlay: Increased animation speed

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`162197f`](https://github.com/reshaped-ui/reshaped/commit/162197fee30082e0a821ec23115984f100f3c82a) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Loader: Improved animation timing

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`8fdb766`](https://github.com/reshaped-ui/reshaped/commit/8fdb76698c5621adbc31d20a8f990d584d79ef8f) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Checkbox: Increase small checkbox gap

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`c3f395d`](https://github.com/reshaped-ui/reshaped/commit/c3f395dba6f69639a23c3b9121305ae4b7e82ca1) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Tooltip: Added border

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`0db8f41`](https://github.com/reshaped-ui/reshaped/commit/0db8f4111196229625b21b0fb96fa0a24288e7c3) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Pagination: Updated button variants used for selected state

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`ceee808`](https://github.com/reshaped-ui/reshaped/commit/ceee8082348b8b8e2fb40f0168c19378e763e0df) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Card: Updated styling to use new shadow and border mixins

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`1eb9abd`](https://github.com/reshaped-ui/reshaped/commit/1eb9abd55de953066cc843506a2b605d9563e964) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Calendar: Improved styles and fixed hover events / selection states

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`162197f`](https://github.com/reshaped-ui/reshaped/commit/162197fee30082e0a821ec23115984f100f3c82a) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Actionable: Moved focus state from using box-shadow to outline

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`0db8f41`](https://github.com/reshaped-ui/reshaped/commit/0db8f4111196229625b21b0fb96fa0a24288e7c3) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Skeleton: Updated background color

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`9790582`](https://github.com/reshaped-ui/reshaped/commit/97905828fe45e363597d183f9d8b85e26beee177) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Avatar: Added outline to faded variant

- Updated dependencies [[`ceee808`](https://github.com/reshaped-ui/reshaped/commit/ceee8082348b8b8e2fb40f0168c19378e763e0df), [`a5a26fe`](https://github.com/reshaped-ui/reshaped/commit/a5a26fe68842f4ccfb73f8a67efe1de814f8f668), [`ee64b76`](https://github.com/reshaped-ui/reshaped/commit/ee64b76e3e9490aa2e58534575669bd17289f1b1), [`88d890b`](https://github.com/reshaped-ui/reshaped/commit/88d890beff8b4a48f9744174a71ae83250e9c9a1)]:
  - @reshaped/theming@4.0.0-canary.17
  - @reshaped/utilities@4.0.0-canary.5

## 3.11.0-canary.5

### Patch Changes

- [`3bd3aa2`](https://github.com/reshaped-ui/reshaped/commit/3bd3aa27ed0a18572115dfa383e9f0abbc56524d) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Flyout: Added timeout cleanup on unmount

- [`a08ce8e`](https://github.com/reshaped-ui/reshaped/commit/a08ce8eb28681a2f88296feabd1e332abc9f8c06) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Badge: Support rendering 0 integer as children

- [`9ecdada`](https://github.com/reshaped-ui/reshaped/commit/9ecdadad859f26a5899f8586d02ec5ba1957d68c) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Autocomplete: Added mutationObserver to update the focused item on filtering

- [`b93437a`](https://github.com/reshaped-ui/reshaped/commit/b93437a9ba63b8d5008a8a3eaa9da17e3491826f) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Flyout: Added automatic position updated for containerRef resizing

- Updated dependencies []:
  - @reshaped/headless@3.11.0-canary.5

## 3.11.0-canary.4

### Patch Changes

- [`abe3012`](https://github.com/reshaped-ui/reshaped/commit/abe3012d03e3b69240b8161bbcb764df0781b83c) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Flyout: enabled dismissible queue for hover flyouts

- [#610](https://github.com/reshaped-ui/reshaped/pull/610) [`117ec29`](https://github.com/reshaped-ui/reshaped/commit/117ec29b7b48e2f26785626e457ebc6004231338) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Flyout: Fixed shadow dom and nested modal positioning

- Updated dependencies []:
  - @reshaped/headless@3.11.0-canary.4

## 3.11.0-canary.3

### Patch Changes

- [`a904f6a`](https://github.com/reshaped-ui/reshaped/commit/a904f6a14d1fcaec645cd65ae625bbf1f3e8c5c7) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Canary release

- Updated dependencies []:
  - @reshaped/headless@3.11.0-canary.3

## 3.11.0-canary.2

### Minor Changes

- [#602](https://github.com/reshaped-ui/reshaped/pull/602) [`1cf5e37`](https://github.com/reshaped-ui/reshaped/commit/1cf5e376df29e2ca8543349718450432808346c3) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Calendar: Added `renderDateValue` support

### Patch Changes

- Updated dependencies []:
  - @reshaped/headless@3.11.0-canary.2

## 3.11.0-canary.1

### Patch Changes

- [`dc6ba78`](https://github.com/reshaped-ui/reshaped/commit/dc6ba78fd02526d83b995b55d7478c21a4ff08c8) Thanks [@blvdmitry](https://github.com/blvdmitry)! - useElementId: exported from headless

- Updated dependencies []:
  - @reshaped/headless@3.11.0-canary.1

## 3.11.0-canary.0

### Minor Changes

- [`7afb98c`](https://github.com/reshaped-ui/reshaped/commit/7afb98c3e146918fc50cd6ddd02d9229f1d74e97) Thanks [@blvdmitry](https://github.com/blvdmitry)! - useIsDismissible: exported hook for advanced use cases

### Patch Changes

- [`e1a857d`](https://github.com/reshaped-ui/reshaped/commit/e1a857df0388529ddd1f4e241d4e3b28e858e499) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Badge: Updated text color to use on-background for neutral badges

- Updated dependencies [[`7afb98c`](https://github.com/reshaped-ui/reshaped/commit/7afb98c3e146918fc50cd6ddd02d9229f1d74e97)]:
  - @reshaped/headless@3.11.0-canary.0

## 3.10.2

### Patch Changes

- [`a945557`](https://github.com/reshaped-ui/reshaped/commit/a945557e217d3c02c932dc0aac3e308f1fd4087b) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Flyout: Fixed safeArea timeout edge case causing the timer to stop without restarting

- Updated dependencies []:
  - @reshaped/headless@3.10.2

## 3.10.1

### Patch Changes

- [`52221cc`](https://github.com/reshaped-ui/reshaped/commit/52221cc6da56a03e8c2c8fc8e24ecdf644333362) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Fixed postcss-custom-media import

- Updated dependencies []:
  - @reshaped/headless@3.10.1

## 3.10.0

### Minor Changes

- [`b1381a3`](https://github.com/reshaped-ui/reshaped/commit/b1381a3636bf6bc5df2f9e9132c8bbcdd83904a5) Thanks [@blvdmitry](https://github.com/blvdmitry)! - useKeyboardArrowNavigation: extracted to @reshaped/headless

- [`63836d6`](https://github.com/reshaped-ui/reshaped/commit/63836d6676d4ef1cfea94363639bbc316b580cb4) Thanks [@blvdmitry](https://github.com/blvdmitry)! - useOnClickOutside: extracted to @reshaped/headless

- [#572](https://github.com/reshaped-ui/reshaped/pull/572) [`e69c177`](https://github.com/reshaped-ui/reshaped/commit/e69c177c2bd2478670aed9b13d0ecef86f5ee740) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Extracted Reshaped provider and all of its dependencies into @reshaped/headless

- [`cdb1094`](https://github.com/reshaped-ui/reshaped/commit/cdb1094808d6666cdf145cd33c060ea57788f74c) Thanks [@blvdmitry](https://github.com/blvdmitry)! - useHandlerRef: Exracted to @reshaped/headless

- [`c3fe7b1`](https://github.com/reshaped-ui/reshaped/commit/c3fe7b1492ddf19e704165e8edb4759a1cd3c38e) Thanks [@blvdmitry](https://github.com/blvdmitry)! - useScrollLock: extracted to @reshaped/headless

- [`076b649`](https://github.com/reshaped-ui/reshaped/commit/076b649193de9253c52a969624289493eb8d96ab) Thanks [@blvdmitry](https://github.com/blvdmitry)! - useToggle: extracted to @reshaped/headless

- [`8f210fa`](https://github.com/reshaped-ui/reshaped/commit/8f210fab4674770fe4f2b6f7be0277bf32a2a6aa) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Actionable: Extracted to @reshaped/headless

- [#571](https://github.com/reshaped-ui/reshaped/pull/571) [`48dbffb`](https://github.com/reshaped-ui/reshaped/commit/48dbffb6e5a4c38783305a537bd6d7a3316a5513) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Flyout, Popover, DropdownMenu, Tooltip, ContextMenu, Autocomplete: Added contentZIndex property

- [#569](https://github.com/reshaped-ui/reshaped/pull/569) [`cb5a628`](https://github.com/reshaped-ui/reshaped/commit/cb5a628c0a4f76aaadcf327a22fde7b4c8551b90) Thanks [@erickcelio](https://github.com/erickcelio)! - Modal/Overlay: Adding the contained prop to control whether the component should be contained within the container element.

### Patch Changes

- [#565](https://github.com/reshaped-ui/reshaped/pull/565) [`f84659d`](https://github.com/reshaped-ui/reshaped/commit/f84659d7b75441dcc61a4908c5d09109a83117dd) Thanks [@blvdmitry](https://github.com/blvdmitry)! - classNames: moved to @reshaped/utilities and re-exported from reshaped

- [#561](https://github.com/reshaped-ui/reshaped/pull/561) [`9d50a3e`](https://github.com/reshaped-ui/reshaped/commit/9d50a3edd1fe67b5246e9e3a65e101c9f72104f3) Thanks [@petewins](https://github.com/petewins)! - Fix Select component to support native optgroup elements. The component now correctly recognizes `<optgroup>` elements as valid containers for options, allowing native select dropdowns to render with grouped options.

- [#584](https://github.com/reshaped-ui/reshaped/pull/584) [`6d716e4`](https://github.com/reshaped-ui/reshaped/commit/6d716e4173088aef04b9b77bc46df372d0bd923a) Thanks [@blvdmitry](https://github.com/blvdmitry)! - ButtonGroup: Fixed separator color in the disabled button group

- [`ab5a698`](https://github.com/reshaped-ui/reshaped/commit/ab5a698f3066110d2e1a70e194b193a3bcca4340) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Added outline tokens support in the tailwind integration

- [`aa26010`](https://github.com/reshaped-ui/reshaped/commit/aa26010c974e4636113559aa6a2eaa845fcd37b9) Thanks [@blvdmitry](https://github.com/blvdmitry)! - PinField: Fixed container scroll on focus

- [`875c365`](https://github.com/reshaped-ui/reshaped/commit/875c3658f53aacf65dbf43812decc1e65d7631b0) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Badge: Fixed touch hitbox styles

- [`1896c60`](https://github.com/reshaped-ui/reshaped/commit/1896c6056b6632d86f008cd46e3d2304cd920d3d) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Modal: fix incorrect max-height value for the bottom position

- [#562](https://github.com/reshaped-ui/reshaped/pull/562) [`b81637f`](https://github.com/reshaped-ui/reshaped/commit/b81637ff2139dedcaf4350c35b80ab2d0777c777) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Actionable: Updated render prop attributes types to better match router libraries types

- [`e67ea70`](https://github.com/reshaped-ui/reshaped/commit/e67ea708c4f7d01e8b2ebcd7a117cba4526c2151) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Flyout: Removed the safe area buffer

- [`1811785`](https://github.com/reshaped-ui/reshaped/commit/18117859d8e14650f32724462f8ca7158dfb2ef9) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Updated build order

- [`1c65f9b`](https://github.com/reshaped-ui/reshaped/commit/1c65f9bf98329445f472ff904335388c4daf8826) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Updated slate theme neutral colors reducing their chroma

- [`9b815e6`](https://github.com/reshaped-ui/reshaped/commit/9b815e6f8e2c7498ba09b1d102b1092a6b4fc65b) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Added stories to the build output

- [#582](https://github.com/reshaped-ui/reshaped/pull/582) [`0064c14`](https://github.com/reshaped-ui/reshaped/commit/0064c1420a20d1a0e218b59d1251382a1b90db6e) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Text: Added semibold and extrabold weight support

- [`c5cc8c5`](https://github.com/reshaped-ui/reshaped/commit/c5cc8c595ac1e788c79a18ee1545424e82f0df5e) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Modal: Fixed scroll locking when using together with swipe gestures

- [#592](https://github.com/reshaped-ui/reshaped/pull/592) [`7295d3e`](https://github.com/reshaped-ui/reshaped/commit/7295d3e884c63e17ef4f5e535bbbcf2228d0c707) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Overlay: Added support for rendering other portals inside the overlay without triggering onClose when clicking inside them

- [#566](https://github.com/reshaped-ui/reshaped/pull/566) [`290dab3`](https://github.com/reshaped-ui/reshaped/commit/290dab39155d5b1ceb1a85c4f9006ba64af4fa90) Thanks [@its-monotype](https://github.com/its-monotype)! - Fix Slider to trigger `onChangeCommit` when changing values via keyboard interactions.

- [#583](https://github.com/reshaped-ui/reshaped/pull/583) [`20be540`](https://github.com/reshaped-ui/reshaped/commit/20be540f7002a8194a90dcaab030f0eb146ad65c) Thanks [@pascalduez](https://github.com/pascalduez)! - Add `@types/culori` to `reshaped` package `dependencies`.
  Fix a Typescript error surfacing on projects without the `skipLibCheck` option set.

- [`763b71b`](https://github.com/reshaped-ui/reshaped/commit/763b71b8b6f03aa72001d3ed20ff8e288cbeb6a9) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Updated tailwind theme definitions

- [#593](https://github.com/reshaped-ui/reshaped/pull/593) [`b6b62b3`](https://github.com/reshaped-ui/reshaped/commit/b6b62b3f6555c556cd21aad3e1f44a78fce9c259) Thanks [@blvdmitry](https://github.com/blvdmitry)! - ToggleButton, ToggleButtonGroup: Added selectedVariant property

- [`ccb87a5`](https://github.com/reshaped-ui/reshaped/commit/ccb87a565d70c49e89cf8cffb281e6b9a0af74a7) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Flyout: Addded additional edge cases handling for flyout closing

- [`872434b`](https://github.com/reshaped-ui/reshaped/commit/872434b6198008e1f9cc2ea478f6f0ec800a1540) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Text: Updated reset to use inherit instead of unset

- [#570](https://github.com/reshaped-ui/reshaped/pull/570) [`a23c79d`](https://github.com/reshaped-ui/reshaped/commit/a23c79d4508f6d16a44e0d2372385b14c9d26691) Thanks [@blvdmitry](https://github.com/blvdmitry)! - lockScroll: moved to @reshaped/utilities and re-exported from reshaped

- [`296d9eb`](https://github.com/reshaped-ui/reshaped/commit/296d9ebe3645d088650123275e17130be00acaf7) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Added baseline browser compatility for stylelint

- Updated dependencies [[`b1381a3`](https://github.com/reshaped-ui/reshaped/commit/b1381a3636bf6bc5df2f9e9132c8bbcdd83904a5), [`63836d6`](https://github.com/reshaped-ui/reshaped/commit/63836d6676d4ef1cfea94363639bbc316b580cb4), [`e69c177`](https://github.com/reshaped-ui/reshaped/commit/e69c177c2bd2478670aed9b13d0ecef86f5ee740), [`cdb1094`](https://github.com/reshaped-ui/reshaped/commit/cdb1094808d6666cdf145cd33c060ea57788f74c), [`c3fe7b1`](https://github.com/reshaped-ui/reshaped/commit/c3fe7b1492ddf19e704165e8edb4759a1cd3c38e), [`076b649`](https://github.com/reshaped-ui/reshaped/commit/076b649193de9253c52a969624289493eb8d96ab), [`8f210fa`](https://github.com/reshaped-ui/reshaped/commit/8f210fab4674770fe4f2b6f7be0277bf32a2a6aa), [`6d9283f`](https://github.com/reshaped-ui/reshaped/commit/6d9283f3a235e470df521f01793efb456619a5b0)]:
  - @reshaped/headless@3.10.0

## 3.10.0-canary.16

### Patch Changes

- [`1811785`](https://github.com/reshaped-ui/reshaped/commit/18117859d8e14650f32724462f8ca7158dfb2ef9) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Updated build order

- Updated dependencies []:
  - @reshaped/headless@3.10.0-canary.16

## 3.10.0-canary.15

### Patch Changes

- [`c5cc8c5`](https://github.com/reshaped-ui/reshaped/commit/c5cc8c595ac1e788c79a18ee1545424e82f0df5e) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Modal: Fixed scroll locking when using together with swipe gestures

- Updated dependencies []:
  - @reshaped/headless@3.10.0-canary.15

## 3.10.0-canary.14

### Patch Changes

- [`ccb87a5`](https://github.com/reshaped-ui/reshaped/commit/ccb87a565d70c49e89cf8cffb281e6b9a0af74a7) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Flyout: Addded additional edge cases handling for flyout closing

- Updated dependencies []:
  - @reshaped/headless@3.10.0-canary.14

## 3.10.0-canary.13

### Patch Changes

- [`9b815e6`](https://github.com/reshaped-ui/reshaped/commit/9b815e6f8e2c7498ba09b1d102b1092a6b4fc65b) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Added stories to the build output

- Updated dependencies []:
  - @reshaped/headless@3.10.0-canary.13

## 3.10.0-canary.12

### Patch Changes

- [#584](https://github.com/reshaped-ui/reshaped/pull/584) [`6d716e4`](https://github.com/reshaped-ui/reshaped/commit/6d716e4173088aef04b9b77bc46df372d0bd923a) Thanks [@blvdmitry](https://github.com/blvdmitry)! - ButtonGroup: Fixed separator color in the disabled button group

- [`1896c60`](https://github.com/reshaped-ui/reshaped/commit/1896c6056b6632d86f008cd46e3d2304cd920d3d) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Modal: fix incorrect max-height value for the bottom position

- Updated dependencies []:
  - @reshaped/headless@3.10.0-canary.12

## 3.10.0-canary.11

### Patch Changes

- [`aa26010`](https://github.com/reshaped-ui/reshaped/commit/aa26010c974e4636113559aa6a2eaa845fcd37b9) Thanks [@blvdmitry](https://github.com/blvdmitry)! - PinField: Fixed container scroll on focus

- [#582](https://github.com/reshaped-ui/reshaped/pull/582) [`0064c14`](https://github.com/reshaped-ui/reshaped/commit/0064c1420a20d1a0e218b59d1251382a1b90db6e) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Text: Added semibold and extrabold weight support

- [`872434b`](https://github.com/reshaped-ui/reshaped/commit/872434b6198008e1f9cc2ea478f6f0ec800a1540) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Text: Updated reset to use inherit instead of unset

- [`296d9eb`](https://github.com/reshaped-ui/reshaped/commit/296d9ebe3645d088650123275e17130be00acaf7) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Added baseline browser compatility for stylelint

- Updated dependencies []:
  - @reshaped/headless@3.10.0-canary.11

## 3.10.0-canary.10

### Patch Changes

- [`763b71b`](https://github.com/reshaped-ui/reshaped/commit/763b71b8b6f03aa72001d3ed20ff8e288cbeb6a9) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Updated tailwind theme definitions

- Updated dependencies []:
  - @reshaped/headless@3.10.0-canary.10

## 3.10.0-canary.9

### Patch Changes

- [`ab5a698`](https://github.com/reshaped-ui/reshaped/commit/ab5a698f3066110d2e1a70e194b193a3bcca4340) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Added outline tokens support in the tailwind integration

- Updated dependencies []:
  - @reshaped/headless@3.10.0-canary.9

## 3.10.0-canary.8

### Patch Changes

- [`e67ea70`](https://github.com/reshaped-ui/reshaped/commit/e67ea708c4f7d01e8b2ebcd7a117cba4526c2151) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Flyout: Removed the safe area buffer

- Updated dependencies []:
  - @reshaped/headless@3.10.0-canary.8

## 3.10.0-canary.7

### Minor Changes

- [`b1381a3`](https://github.com/reshaped-ui/reshaped/commit/b1381a3636bf6bc5df2f9e9132c8bbcdd83904a5) Thanks [@blvdmitry](https://github.com/blvdmitry)! - useKeyboardArrowNavigation: extracted to @reshaped/headless

- [`63836d6`](https://github.com/reshaped-ui/reshaped/commit/63836d6676d4ef1cfea94363639bbc316b580cb4) Thanks [@blvdmitry](https://github.com/blvdmitry)! - useOnClickOutside: extracted to @reshaped/headless

- [#572](https://github.com/reshaped-ui/reshaped/pull/572) [`e69c177`](https://github.com/reshaped-ui/reshaped/commit/e69c177c2bd2478670aed9b13d0ecef86f5ee740) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Extracted Reshaped provider and all of its dependencies into @reshaped/headless

- [`cdb1094`](https://github.com/reshaped-ui/reshaped/commit/cdb1094808d6666cdf145cd33c060ea57788f74c) Thanks [@blvdmitry](https://github.com/blvdmitry)! - useHandlerRef: Exracted to @reshaped/headless

- [`c3fe7b1`](https://github.com/reshaped-ui/reshaped/commit/c3fe7b1492ddf19e704165e8edb4759a1cd3c38e) Thanks [@blvdmitry](https://github.com/blvdmitry)! - useScrollLock: extracted to @reshaped/headless

- [`076b649`](https://github.com/reshaped-ui/reshaped/commit/076b649193de9253c52a969624289493eb8d96ab) Thanks [@blvdmitry](https://github.com/blvdmitry)! - useToggle: extracted to @reshaped/headless

- [`8f210fa`](https://github.com/reshaped-ui/reshaped/commit/8f210fab4674770fe4f2b6f7be0277bf32a2a6aa) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Actionable: Extracted to @reshaped/headless

### Patch Changes

- Updated dependencies [[`b1381a3`](https://github.com/reshaped-ui/reshaped/commit/b1381a3636bf6bc5df2f9e9132c8bbcdd83904a5), [`63836d6`](https://github.com/reshaped-ui/reshaped/commit/63836d6676d4ef1cfea94363639bbc316b580cb4), [`e69c177`](https://github.com/reshaped-ui/reshaped/commit/e69c177c2bd2478670aed9b13d0ecef86f5ee740), [`cdb1094`](https://github.com/reshaped-ui/reshaped/commit/cdb1094808d6666cdf145cd33c060ea57788f74c), [`c3fe7b1`](https://github.com/reshaped-ui/reshaped/commit/c3fe7b1492ddf19e704165e8edb4759a1cd3c38e), [`076b649`](https://github.com/reshaped-ui/reshaped/commit/076b649193de9253c52a969624289493eb8d96ab), [`8f210fa`](https://github.com/reshaped-ui/reshaped/commit/8f210fab4674770fe4f2b6f7be0277bf32a2a6aa)]:
  - @reshaped/headless@3.10.0-canary.7

## 3.10.0-canary.6

### Minor Changes

- [#571](https://github.com/reshaped-ui/reshaped/pull/571) [`48dbffb`](https://github.com/reshaped-ui/reshaped/commit/48dbffb6e5a4c38783305a537bd6d7a3316a5513) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Flyout, Popover, DropdownMenu, Tooltip, ContextMenu, Autocomplete: Added contentZIndex property

- [#569](https://github.com/reshaped-ui/reshaped/pull/569) [`cb5a628`](https://github.com/reshaped-ui/reshaped/commit/cb5a628c0a4f76aaadcf327a22fde7b4c8551b90) Thanks [@erickcelio](https://github.com/erickcelio)! - Modal/Overlay: Adding the contained prop to control whether the component should be contained within the container element.

### Patch Changes

- Updated dependencies [[`69d77c8`](https://github.com/reshaped-ui/reshaped/commit/69d77c83a005fbea596f31499b32ca0aa98b8feb)]:
  - @reshaped/utilities@3.10.0-canary.6

## 3.10.0-canary.5

### Patch Changes

- Updated dependencies [[`54c43ee`](https://github.com/reshaped-ui/reshaped/commit/54c43ee5c55dd4427b2261ce52e742d5094b41f4)]:
  - @reshaped/utilities@3.10.0-canary.5

## 3.10.0-canary.4

### Patch Changes

- [#565](https://github.com/reshaped-ui/reshaped/pull/565) [`f84659d`](https://github.com/reshaped-ui/reshaped/commit/f84659d7b75441dcc61a4908c5d09109a83117dd) Thanks [@blvdmitry](https://github.com/blvdmitry)! - classNames: moved to @reshaped/utilities and re-exported from reshaped

- [#566](https://github.com/reshaped-ui/reshaped/pull/566) [`290dab3`](https://github.com/reshaped-ui/reshaped/commit/290dab39155d5b1ceb1a85c4f9006ba64af4fa90) Thanks [@its-monotype](https://github.com/its-monotype)! - Fix Slider to trigger `onChangeCommit` when changing values via keyboard interactions.

- [#570](https://github.com/reshaped-ui/reshaped/pull/570) [`a23c79d`](https://github.com/reshaped-ui/reshaped/commit/a23c79d4508f6d16a44e0d2372385b14c9d26691) Thanks [@blvdmitry](https://github.com/blvdmitry)! - lockScroll: moved to @reshaped/utilities and re-exported from reshaped

- Updated dependencies [[`f84659d`](https://github.com/reshaped-ui/reshaped/commit/f84659d7b75441dcc61a4908c5d09109a83117dd), [`b5ea590`](https://github.com/reshaped-ui/reshaped/commit/b5ea590927b1f70ffa4e5522531c3fe2fc0ae40a), [`a23c79d`](https://github.com/reshaped-ui/reshaped/commit/a23c79d4508f6d16a44e0d2372385b14c9d26691)]:
  - @reshaped/utilities@3.10.0-canary.4

## 3.9.1-canary.3

### Patch Changes

- [`875c365`](https://github.com/reshaped-ui/reshaped/commit/875c3658f53aacf65dbf43812decc1e65d7631b0) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Badge: Fixed touch hitbox styles

- Updated dependencies [[`ed23b45`](https://github.com/reshaped-ui/reshaped/commit/ed23b4575f401954ff137d9d510f384c5fa6df1b), [`5d83fff`](https://github.com/reshaped-ui/reshaped/commit/5d83fff1dc4b964fcf867aea062434d52d395a22), [`f2b61ed`](https://github.com/reshaped-ui/reshaped/commit/f2b61ed8365da5a9bc5c7fef034c980a9af91122)]:
  - @reshaped/utilities@3.9.1-canary.3

## 3.9.1-canary.2

### Patch Changes

- Updated dependencies [[`4629116`](https://github.com/reshaped-ui/reshaped/commit/4629116fc1ae48f7b704271ca2ba7474b8b49f00)]:
  - @reshaped/utilities@3.9.1-canary.2

## 3.9.1-canary.1

### Patch Changes

- [#561](https://github.com/reshaped-ui/reshaped/pull/561) [`9d50a3e`](https://github.com/reshaped-ui/reshaped/commit/9d50a3edd1fe67b5246e9e3a65e101c9f72104f3) Thanks [@petewins](https://github.com/petewins)! - Fix Select component to support native optgroup elements. The component now correctly recognizes `<optgroup>` elements as valid containers for options, allowing native select dropdowns to render with grouped options.

## 3.9.1-canary.0

### Patch Changes

- [#562](https://github.com/reshaped-ui/reshaped/pull/562) [`b81637f`](https://github.com/reshaped-ui/reshaped/commit/b81637ff2139dedcaf4350c35b80ab2d0777c777) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Actionable: Updated render prop attributes types to better match router libraries types

- Updated dependencies [[`4742502`](https://github.com/reshaped-ui/reshaped/commit/474250201d1ea8dc8e5f6086ac4e1e8af20b5404)]:
  - @reshaped/utilities@3.9.1-canary.0

## 3.9.0

### Minor Changes

- [#530](https://github.com/reshaped-ui/reshaped/pull/530) [`aa2872c`](https://github.com/reshaped-ui/reshaped/commit/aa2872c3b8b7d8b941dcef1e8a7b411efa8b1040) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Tabs: Added disableSelectionAnimation flag

- [#509](https://github.com/reshaped-ui/reshaped/pull/509) [`fcb5d91`](https://github.com/reshaped-ui/reshaped/commit/fcb5d91b0fa52d61579578299fefa516ffe3b9a2) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Calendar: added monthsToRender support

- [`7423b9a`](https://github.com/reshaped-ui/reshaped/commit/7423b9ac289280187a85bd1dc6a27ec3f7ee135d) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Calendar: renderDateSlot support
  Text: Fixed text alignment reset

- [`dbb1476`](https://github.com/reshaped-ui/reshaped/commit/dbb14761c602b9aaa33c8ff5b53d7dca97d8b0f5) Thanks [@blvdmitry](https://github.com/blvdmitry)! - - Avatar: Added semi transparent outline for better visual contrast between the image and the page background
  - Badge: Added support for clickable badges
  - FileUpload: Added support for non-trigger buttons inside the dropzone

- [#477](https://github.com/reshaped-ui/reshaped/pull/477) [`6d73d64`](https://github.com/reshaped-ui/reshaped/commit/6d73d6448297fee5b580e12797a1c76db31697c2) Thanks [@blvdmitry](https://github.com/blvdmitry)! - - Select: renamed OptionGroup to Group, old naming is still available for backwards compatibility
  - Select: made Group label optional
  - Select: added support for custom children components in Select.Custom

- [`1aa5ae3`](https://github.com/reshaped-ui/reshaped/commit/1aa5ae335a2078e226bb89d7c9a02bdfc3f8a76b) Thanks [@blvdmitry](https://github.com/blvdmitry)! - HiddenInput: converted private to a public utility exported from the library

- [`1b6c05d`](https://github.com/reshaped-ui/reshaped/commit/1b6c05d06a79b451809aed179e68b6185c7e9207) Thanks [@blvdmitry](https://github.com/blvdmitry)! - - Text: Added numeric flag
  - FileUpload: Added transition for the inline variant with outline
  - FileUpload: Added support for rendering links inside the dropzone

- [#519](https://github.com/reshaped-ui/reshaped/pull/519) [`2d54ccc`](https://github.com/reshaped-ui/reshaped/commit/2d54ccc7e98816f96f6119e72703cb74d389b555) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Calendar: Added support for an array of disabled dates

- [`bbf07a8`](https://github.com/reshaped-ui/reshaped/commit/bbf07a87443838b7c6b4a7fbbc2f0686e161da43) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Scrim: Added padding, paddingInline, paddingBlock, borderRadius support

- [#511](https://github.com/reshaped-ui/reshaped/pull/511) [`bd82c0e`](https://github.com/reshaped-ui/reshaped/commit/bd82c0ebe34a72b4be613abe3c41d589d5559f70) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Calendar: Added `month` and `onMonthChange` support

- [`55d5a07`](https://github.com/reshaped-ui/reshaped/commit/55d5a071e924c3eddb791e002a4ce71e5a4d0aa0) Thanks [@blvdmitry](https://github.com/blvdmitry)! - - Image: added outline property
  - Avatar: migrated to Image component internally

- [#520](https://github.com/reshaped-ui/reshaped/pull/520) [`e1f551d`](https://github.com/reshaped-ui/reshaped/commit/e1f551d96f7b7deb7c47ce25b04006b630dbb876) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Flyout: Switched flyout position calculation to style.setProperty

- [#481](https://github.com/reshaped-ui/reshaped/pull/481) [`62441ec`](https://github.com/reshaped-ui/reshaped/commit/62441ecab868b8060e755f45dd37cb41204a6458) Thanks [@blvdmitry](https://github.com/blvdmitry)! - - Divider: Added offset property
  - Divider: Added color property
  - Select, DropdownMenu, Popover, Tooltip, Flyout: Added positionRef prop to calculate the position of the content relative to a different element

- [`4763825`](https://github.com/reshaped-ui/reshaped/commit/4763825931c7c854c94ab27c0c10caa45ed6c7aa) Thanks [@blvdmitry](https://github.com/blvdmitry)! - FileUpload: disabled property support

- [#476](https://github.com/reshaped-ui/reshaped/pull/476) [`d8eb69b`](https://github.com/reshaped-ui/reshaped/commit/d8eb69b9f6ba85b395fb86f2970deb86da83d695) Thanks [@blvdmitry](https://github.com/blvdmitry)! - - Select: Fixed react node rendering of the selected value
  - Select: Support passing null as startSlot to hide the default checkmark icon
  - Select: Added `renderValue` prop to customize the value rendering in custom select

- [`5246549`](https://github.com/reshaped-ui/reshaped/commit/5246549aa49a91596257c195d66a5ba7053a4f1f) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Flyout, Popover, DropdownMenu, ContextMenu, Autocomplete: Added contentMaxHeight support

### Patch Changes

- [`bca3487`](https://github.com/reshaped-ui/reshaped/commit/bca34879d5590f18d91cc2d2784f363bdaad73e6) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Fixed incorrect color compilation

- [`6c210f4`](https://github.com/reshaped-ui/reshaped/commit/6c210f4e418c330d13a84b6d74cf5bb669dad798) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Updated reduced motion reset to use correct 0s animation duration

- [#521](https://github.com/reshaped-ui/reshaped/pull/521) [`b4fffb8`](https://github.com/reshaped-ui/reshaped/commit/b4fffb873b40b970d81fa5fe30defe44743f352d) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Flyout: fixed handleMouseLeave for triggerType hover after the timeout removal

- [#534](https://github.com/reshaped-ui/reshaped/pull/534) [`1eb06cb`](https://github.com/reshaped-ui/reshaped/commit/1eb06cbeff9f8ccf4437085330cb8d4004ded0f4) Thanks [@blvdmitry](https://github.com/blvdmitry)! - - Tooltip, Flyout: Added contentMaxWidth support
  - Flyout: Added small screen position fallbacks

- [`f5183cb`](https://github.com/reshaped-ui/reshaped/commit/f5183cb59d9ea5f4130a8df9d7270accccbd59d7) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Updated publish scripts

- [`2c58151`](https://github.com/reshaped-ui/reshaped/commit/2c58151cde796628d2080f0ba9df794ed5dd2967) Thanks [@blvdmitry](https://github.com/blvdmitry)! - ButtonGroup, ToggleButtonGroup: added support for fullWidth buttons

- [`aee5a55`](https://github.com/reshaped-ui/reshaped/commit/aee5a55a3901bd0b089287d498b4ce5d84a82ec1) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Actionable: Only show focus ring for labels when keyboard mode is enabled

- [`6db15b6`](https://github.com/reshaped-ui/reshaped/commit/6db15b6153742490dabaf7d81993fecf0a6c1b05) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Updated release process

- [#542](https://github.com/reshaped-ui/reshaped/pull/542) [`0b2008a`](https://github.com/reshaped-ui/reshaped/commit/0b2008a5c6837a7cf810a0e4481b1d547b16fcb6) Thanks [@blvdmitry](https://github.com/blvdmitry)! - fix(Flyout): added a timeout for hover type submenus

- [#531](https://github.com/reshaped-ui/reshaped/pull/531) [`a7ea5e7`](https://github.com/reshaped-ui/reshaped/commit/a7ea5e7924889229dfcfd130e4c18e3a3f5047e6) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Tabs: Fixed scrolling detection inside small-sized View children

- [`987df81`](https://github.com/reshaped-ui/reshaped/commit/987df81ac6ce2bbec2cbceaf54b377e0c4cfc86c) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Slider: Added support for keyboard navigation after changing the value with mouse

- [#540](https://github.com/reshaped-ui/reshaped/pull/540) [`59b23f3`](https://github.com/reshaped-ui/reshaped/commit/59b23f36578962d2f8b10d55d12b7184d920c374) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Switched project to a monorepo

- [#535](https://github.com/reshaped-ui/reshaped/pull/535) [`2bc837a`](https://github.com/reshaped-ui/reshaped/commit/2bc837a22382956bd8388f8a549c8955f30e788a) Thanks [@blvdmitry](https://github.com/blvdmitry)! - - Flyout: Correctly calculate fallbackMinHeight and fallbackMinWidth when rendered in document.body
  - Flyout: Fixed trigger type hover mouseLeave handler edge cases

- [`a0f2bba`](https://github.com/reshaped-ui/reshaped/commit/a0f2bba6c21f0ab3f8351b269fc2fd01a5673dfe) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Tabs: Fixed shadow clipping in equal width tabs with pills-elevated variant

- [`70086f7`](https://github.com/reshaped-ui/reshaped/commit/70086f788f5a289e26fee22864404f5d66663109) Thanks [@blvdmitry](https://github.com/blvdmitry)! - FileUpload: Synced focus ring border radius

- [`effa062`](https://github.com/reshaped-ui/reshaped/commit/effa062004075d73de17b4a1b690edd188f2c77a) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Popover: Aligned the border styling approach with Card

- [`877f557`](https://github.com/reshaped-ui/reshaped/commit/877f557d18b74083bd336163afdbc217a9beffb4) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Calendar: Fixed end date selection for timezone edge cases

- [`7387577`](https://github.com/reshaped-ui/reshaped/commit/7387577c1330237684912e72b0e18e15f510629f) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Button: Fixed horizontal aligner padding value for icon only buttons

- [`d2ba0a4`](https://github.com/reshaped-ui/reshaped/commit/d2ba0a4e5cb63e73ea0bc1f1a05897503499f6ab) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Flyout: Updated content z-index

- [`7a85600`](https://github.com/reshaped-ui/reshaped/commit/7a856002ff03ae83cf68ad4b0730b6b3c2f1de99) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Flyout: Updated content z-index

- [#527](https://github.com/reshaped-ui/reshaped/pull/527) [`6209265`](https://github.com/reshaped-ui/reshaped/commit/6209265961919c07d8a8abcae003f96b2f2c548d) Thanks [@blvdmitry](https://github.com/blvdmitry)! - ScrollArea: Fixed horizontall scrolling ratio on thumb dragging

- [`c5f162f`](https://github.com/reshaped-ui/reshaped/commit/c5f162fc9186a89e57fdf54bc26f5f48e2f672f5) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Select: Handler keydown when input is focused

- [`0707a48`](https://github.com/reshaped-ui/reshaped/commit/0707a484a1997ed3614e5bd180dc03ef1a3fe7cd) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Updated ignored files

- [`a5b7cd0`](https://github.com/reshaped-ui/reshaped/commit/a5b7cd0d17c5aa92f0dd2808bdbceb41fe2289f7) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Actionable: Automatically add focus ring for labels with hidden inputs inside

- [`d8fec9f`](https://github.com/reshaped-ui/reshaped/commit/d8fec9f6677aadc032e382c951795e0ee14017a3) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Updated dependencies

- [#536](https://github.com/reshaped-ui/reshaped/pull/536) [`f4862c7`](https://github.com/reshaped-ui/reshaped/commit/f4862c767285622b9d478e6ad789c21d96268f70) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Simplified generic types for components supporting a combination of as and attributes, helps with easier implementation of wrapper components inheriting the types

- [`65fc994`](https://github.com/reshaped-ui/reshaped/commit/65fc9940853cca340da66ba420ebc51824f5d6fc) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Badge: Added transitions for switching between colors and ariants

- [`bd54b79`](https://github.com/reshaped-ui/reshaped/commit/bd54b79c6fef5a5ef1e374b1767ede81610dfd99) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Tooltip: Disable group timeouts for controlled tooltips

- [`11a667a`](https://github.com/reshaped-ui/reshaped/commit/11a667a77153e0ae8a8573e978bf7e98f917b4c9) Thanks [@blvdmitry](https://github.com/blvdmitry)! - DropdownMenu, Select: Enable circular navigation

- [`7387577`](https://github.com/reshaped-ui/reshaped/commit/7387577c1330237684912e72b0e18e15f510629f) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Icon: Added color transition to align with Text

- [`19a9a3c`](https://github.com/reshaped-ui/reshaped/commit/19a9a3c6fec8768a3add9e1a83fa14d6d64f9e65) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Updated global body min-heigh reset to use dvh

- [#522](https://github.com/reshaped-ui/reshaped/pull/522) [`5d7240a`](https://github.com/reshaped-ui/reshaped/commit/5d7240a7a8aee2b3458e4a3f4c3ec9261392e331) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Flyout: Relaxed reducer conditions to avoid transition edge cases

- [`5d94cee`](https://github.com/reshaped-ui/reshaped/commit/5d94cee36d9d4e3d04711a052cb3e5d64f469433) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Badge: `as` support

- [`7725506`](https://github.com/reshaped-ui/reshaped/commit/7725506755dca32720d6c22b82fada02977d9afd) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Flyout: Fixed close handler for dropdown menus with mutltiple levels of nesting

- [`d8c7c6c`](https://github.com/reshaped-ui/reshaped/commit/d8c7c6caded3940b8049ab01c690e0246d47deee) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Updated release process

- [`d7745fb`](https://github.com/reshaped-ui/reshaped/commit/d7745fb80bb5f2538e32cfdd9e3f3680653003e3) Thanks [@blvdmitry](https://github.com/blvdmitry)! - - Flyout: Improved the speed of switching between within a tooltip group
  - DropdownMenu: Kept the hide animation when triggerType is hover

- [`5ed9e4b`](https://github.com/reshaped-ui/reshaped/commit/5ed9e4bcaf4709f9ed7109e7ed1a8ceddb978d68) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Updated externals for the vite bundle

- [`cd68d7d`](https://github.com/reshaped-ui/reshaped/commit/cd68d7d93ae5790529ac406aa6a97fcd75b4467b) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Forcing a release after updating npm tokens

- [`532135e`](https://github.com/reshaped-ui/reshaped/commit/532135eb770738c5b1a42674aae6ecde4f59a1a6) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Popover: Moved border radius styles to the root element

- [`f59b30a`](https://github.com/reshaped-ui/reshaped/commit/f59b30a90d0cc491e918b7e7bc1bdc5df4e07cae) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Image: Added missing fallback image attributes

- [`8a54d20`](https://github.com/reshaped-ui/reshaped/commit/8a54d20b767053ea208dca9702b77bd8c0ec95c8) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Reshaped: Moved font theme reset to the reset layer

- [`0374264`](https://github.com/reshaped-ui/reshaped/commit/037426409fafec2f0c04a59de854010cbb843add) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Updated release process

- [`ec6bcbd`](https://github.com/reshaped-ui/reshaped/commit/ec6bcbd17775f45a27646ae002bbfec375ea02f4) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Flyout: Fixed content resizing during children mutations with fallbackAdjustLayout used

- [#533](https://github.com/reshaped-ui/reshaped/pull/533) [`95e634d`](https://github.com/reshaped-ui/reshaped/commit/95e634d95e51731e5d9cb470bda4de47d48e1208) Thanks [@blvdmitry](https://github.com/blvdmitry)! - - Tooltip: Added instanceRef support
  - Flyout: Added automatic position updates on content resize

- [`63747fb`](https://github.com/reshaped-ui/reshaped/commit/63747fb9c42ca3a21a889ac9a13c5c130882da56) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Flyout: Removed horizontal scrolling from the fallbackAdjustLayout

- [#528](https://github.com/reshaped-ui/reshaped/pull/528) [`8e35bbc`](https://github.com/reshaped-ui/reshaped/commit/8e35bbcd215f73ca3a5f3d8d0a9c4cab4565e193) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Modal: Fixed large modal scrolling when using responsive position

- [`a0f2bba`](https://github.com/reshaped-ui/reshaped/commit/a0f2bba6c21f0ab3f8351b269fc2fd01a5673dfe) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Slider: Prevent page scrolling when dragging the thumb on touch devices

- [`bb34749`](https://github.com/reshaped-ui/reshaped/commit/bb347494a7010db103bf575784976d970724c262) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Flyout: fixed passed width

## 3.9.0-canary.31

### Patch Changes

- [`6db15b6`](https://github.com/reshaped-ui/reshaped/commit/6db15b6153742490dabaf7d81993fecf0a6c1b05) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Updated release process

## 3.9.0-canary.30

### Patch Changes

- [`0374264`](https://github.com/reshaped-ui/reshaped/commit/037426409fafec2f0c04a59de854010cbb843add) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Updated release process

## 3.9.0-canary.29

### Patch Changes

- [`d8c7c6c`](https://github.com/reshaped-ui/reshaped/commit/d8c7c6caded3940b8049ab01c690e0246d47deee) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Updated release process

## 3.9.0-canary.28

### Patch Changes

- [`6c210f4`](https://github.com/reshaped-ui/reshaped/commit/6c210f4e418c330d13a84b6d74cf5bb669dad798) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Updated reduced motion reset to use correct 0s animation duration

- [`987df81`](https://github.com/reshaped-ui/reshaped/commit/987df81ac6ce2bbec2cbceaf54b377e0c4cfc86c) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Slider: Added support for keyboard navigation after changing the value with mouse

- [`f59b30a`](https://github.com/reshaped-ui/reshaped/commit/f59b30a90d0cc491e918b7e7bc1bdc5df4e07cae) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Image: Added missing fallback image attributes

- [`8a54d20`](https://github.com/reshaped-ui/reshaped/commit/8a54d20b767053ea208dca9702b77bd8c0ec95c8) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Reshaped: Moved font theme reset to the reset layer

## 3.9.0-canary.27

### Patch Changes

- [`d2ba0a4`](https://github.com/reshaped-ui/reshaped/commit/d2ba0a4e5cb63e73ea0bc1f1a05897503499f6ab) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Flyout: Updated content z-index

## 3.9.0-canary.26

### Patch Changes

- [`7a85600`](https://github.com/reshaped-ui/reshaped/commit/7a856002ff03ae83cf68ad4b0730b6b3c2f1de99) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Flyout: Updated content z-index

## 3.9.0-canary.25

### Patch Changes

- [`aee5a55`](https://github.com/reshaped-ui/reshaped/commit/aee5a55a3901bd0b089287d498b4ce5d84a82ec1) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Actionable: Only show focus ring for labels when keyboard mode is enabled

- [`532135e`](https://github.com/reshaped-ui/reshaped/commit/532135eb770738c5b1a42674aae6ecde4f59a1a6) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Popover: Moved border radius styles to the root element

## 3.9.0-canary.24

### Patch Changes

- [`0707a48`](https://github.com/reshaped-ui/reshaped/commit/0707a484a1997ed3614e5bd180dc03ef1a3fe7cd) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Updated ignored files

## 3.9.0-canary.23

### Patch Changes

- [`f5183cb`](https://github.com/reshaped-ui/reshaped/commit/f5183cb59d9ea5f4130a8df9d7270accccbd59d7) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Updated publish scripts

## 3.9.0-canary.22

### Patch Changes

- [`cd68d7d`](https://github.com/reshaped-ui/reshaped/commit/cd68d7d93ae5790529ac406aa6a97fcd75b4467b) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Forcing a release after updating npm tokens

## 3.9.0-canary.21

### Patch Changes

- [`a0f2bba`](https://github.com/reshaped-ui/reshaped/commit/a0f2bba6c21f0ab3f8351b269fc2fd01a5673dfe) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Tabs: Fixed shadow clipping in equal width tabs with pills-elevated variant

- [`a5b7cd0`](https://github.com/reshaped-ui/reshaped/commit/a5b7cd0d17c5aa92f0dd2808bdbceb41fe2289f7) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Actionable: Automatically add focus ring for labels with hidden inputs inside

- [`65fc994`](https://github.com/reshaped-ui/reshaped/commit/65fc9940853cca340da66ba420ebc51824f5d6fc) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Badge: Added transitions for switching between colors and ariants

- [`5d94cee`](https://github.com/reshaped-ui/reshaped/commit/5d94cee36d9d4e3d04711a052cb3e5d64f469433) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Badge: `as` support

- [`a0f2bba`](https://github.com/reshaped-ui/reshaped/commit/a0f2bba6c21f0ab3f8351b269fc2fd01a5673dfe) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Slider: Prevent page scrolling when dragging the thumb on touch devices

## 3.9.0-canary.20

### Patch Changes

- [`bb34749`](https://github.com/reshaped-ui/reshaped/commit/bb347494a7010db103bf575784976d970724c262) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Flyout: fixed passed width

## 3.9.0-canary.19

### Patch Changes

- [`19a9a3c`](https://github.com/reshaped-ui/reshaped/commit/19a9a3c6fec8768a3add9e1a83fa14d6d64f9e65) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Updated global body min-heigh reset to use dvh

## 3.9.0-canary.18

### Patch Changes

- [`bca3487`](https://github.com/reshaped-ui/reshaped/commit/bca34879d5590f18d91cc2d2784f363bdaad73e6) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Fixed incorrect color compilation

## 3.9.0-canary.17

### Patch Changes

- [#542](https://github.com/reshaped-ui/reshaped/pull/542) [`0b2008a`](https://github.com/reshaped-ui/reshaped/commit/0b2008a5c6837a7cf810a0e4481b1d547b16fcb6) Thanks [@blvdmitry](https://github.com/blvdmitry)! - fix(Flyout): added a timeout for hover type submenus

- [#540](https://github.com/reshaped-ui/reshaped/pull/540) [`59b23f3`](https://github.com/reshaped-ui/reshaped/commit/59b23f36578962d2f8b10d55d12b7184d920c374) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Switched project to a monorepo

- [#536](https://github.com/reshaped-ui/reshaped/pull/536) [`f4862c7`](https://github.com/reshaped-ui/reshaped/commit/f4862c767285622b9d478e6ad789c21d96268f70) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Simplified generic types for components supporting a combination of as and attributes, helps with easier implementation of wrapper components inheriting the types

- [`7725506`](https://github.com/reshaped-ui/reshaped/commit/7725506755dca32720d6c22b82fada02977d9afd) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Flyout: Fixed close handler for dropdown menus with mutltiple levels of nesting

## 3.9.0-canary.16

### Patch Changes

- [`63747fb`](https://github.com/reshaped-ui/reshaped/commit/63747fb9c42ca3a21a889ac9a13c5c130882da56) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Flyout: Removed horizontal scrolling from the fallbackAdjustLayout

## 3.9.0-canary.15

### Patch Changes

- [#535](https://github.com/reshaped-ui/reshaped/pull/535) [`2bc837a`](https://github.com/reshaped-ui/reshaped/commit/2bc837a22382956bd8388f8a549c8955f30e788a) Thanks [@blvdmitry](https://github.com/blvdmitry)! - - Flyout: Correctly calculate fallbackMinHeight and fallbackMinWidth when rendered in document.body
  - Flyout: Fixed trigger type hover mouseLeave handler edge cases

## 3.9.0-canary.14

### Patch Changes

- [#534](https://github.com/reshaped-ui/reshaped/pull/534) [`1eb06cb`](https://github.com/reshaped-ui/reshaped/commit/1eb06cbeff9f8ccf4437085330cb8d4004ded0f4) Thanks [@blvdmitry](https://github.com/blvdmitry)! - - Tooltip, Flyout: Added contentMaxWidth support
  - Flyout: Added small screen position fallbacks

## 3.9.0-canary.13

### Patch Changes

- [#533](https://github.com/reshaped-ui/reshaped/pull/533) [`95e634d`](https://github.com/reshaped-ui/reshaped/commit/95e634d95e51731e5d9cb470bda4de47d48e1208) Thanks [@blvdmitry](https://github.com/blvdmitry)! - - Tooltip: Added instanceRef support
  - Flyout: Added automatic position updates on content resize

## 3.9.0-canary.12

### Patch Changes

- [`2c58151`](https://github.com/reshaped-ui/reshaped/commit/2c58151cde796628d2080f0ba9df794ed5dd2967) Thanks [@blvdmitry](https://github.com/blvdmitry)! - ButtonGroup, ToggleButtonGroup: added support for fullWidth buttons

## 3.9.0-canary.11

### Patch Changes

- [#531](https://github.com/reshaped-ui/reshaped/pull/531) [`a7ea5e7`](https://github.com/reshaped-ui/reshaped/commit/a7ea5e7924889229dfcfd130e4c18e3a3f5047e6) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Tabs: Fixed scrolling detection inside small-sized View children

## 3.9.0-canary.10

### Minor Changes

- [#530](https://github.com/reshaped-ui/reshaped/pull/530) [`aa2872c`](https://github.com/reshaped-ui/reshaped/commit/aa2872c3b8b7d8b941dcef1e8a7b411efa8b1040) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Tabs: Added disableSelectionAnimation flag

## 3.9.0-canary.9

### Minor Changes

- [`1aa5ae3`](https://github.com/reshaped-ui/reshaped/commit/1aa5ae335a2078e226bb89d7c9a02bdfc3f8a76b) Thanks [@blvdmitry](https://github.com/blvdmitry)! - HiddenInput: converted private to a public utility exported from the library

- [`1b6c05d`](https://github.com/reshaped-ui/reshaped/commit/1b6c05d06a79b451809aed179e68b6185c7e9207) Thanks [@blvdmitry](https://github.com/blvdmitry)! - - Text: Added numeric flag
  - FileUpload: Added transition for the inline variant with outline
  - FileUpload: Added support for rendering links inside the dropzone

- [`bbf07a8`](https://github.com/reshaped-ui/reshaped/commit/bbf07a87443838b7c6b4a7fbbc2f0686e161da43) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Scrim: Added padding, paddingInline, paddingBlock, borderRadius support

- [`55d5a07`](https://github.com/reshaped-ui/reshaped/commit/55d5a071e924c3eddb791e002a4ce71e5a4d0aa0) Thanks [@blvdmitry](https://github.com/blvdmitry)! - - Image: added outline property
  - Avatar: migrated to Image component internally

- [`4763825`](https://github.com/reshaped-ui/reshaped/commit/4763825931c7c854c94ab27c0c10caa45ed6c7aa) Thanks [@blvdmitry](https://github.com/blvdmitry)! - FileUpload: disabled property support

### Patch Changes

- [#528](https://github.com/reshaped-ui/reshaped/pull/528) [`8e35bbc`](https://github.com/reshaped-ui/reshaped/commit/8e35bbcd215f73ca3a5f3d8d0a9c4cab4565e193) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Modal: Fixed large modal scrolling when using responsive position

## 3.9.0-canary.8

### Patch Changes

- [#527](https://github.com/reshaped-ui/reshaped/pull/527) [`6209265`](https://github.com/reshaped-ui/reshaped/commit/6209265961919c07d8a8abcae003f96b2f2c548d) Thanks [@blvdmitry](https://github.com/blvdmitry)! - ScrollArea: Fixed horizontall scrolling ratio on thumb dragging

## 3.9.0-canary.7

### Minor Changes

- [`dbb1476`](https://github.com/reshaped-ui/reshaped/commit/dbb14761c602b9aaa33c8ff5b53d7dca97d8b0f5) Thanks [@blvdmitry](https://github.com/blvdmitry)! - - Avatar: Added semi transparent outline for better visual contrast between the image and the page background
  - Badge: Added support for clickable badges
  - FileUpload: Added support for non-trigger buttons inside the dropzone

### Patch Changes

- [`70086f7`](https://github.com/reshaped-ui/reshaped/commit/70086f788f5a289e26fee22864404f5d66663109) Thanks [@blvdmitry](https://github.com/blvdmitry)! - FileUpload: Synced focus ring border radius

- [`ec6bcbd`](https://github.com/reshaped-ui/reshaped/commit/ec6bcbd17775f45a27646ae002bbfec375ea02f4) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Flyout: Fixed content resizing during children mutations with fallbackAdjustLayout used

## 3.9.0-canary.6

### Patch Changes

- [#522](https://github.com/reshaped-ui/reshaped/pull/522) [`5d7240a`](https://github.com/reshaped-ui/reshaped/commit/5d7240a7a8aee2b3458e4a3f4c3ec9261392e331) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Flyout: Relaxed reducer conditions to avoid transition edge cases

## 3.9.0-canary.5

### Minor Changes

- [#520](https://github.com/reshaped-ui/reshaped/pull/520) [`e1f551d`](https://github.com/reshaped-ui/reshaped/commit/e1f551d96f7b7deb7c47ce25b04006b630dbb876) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Flyout: Switched flyout position calculation to style.setProperty

### Patch Changes

- [#521](https://github.com/reshaped-ui/reshaped/pull/521) [`b4fffb8`](https://github.com/reshaped-ui/reshaped/commit/b4fffb873b40b970d81fa5fe30defe44743f352d) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Flyout: fixed handleMouseLeave for triggerType hover after the timeout removal

## 3.9.0-canary.4

### Minor Changes

- [#519](https://github.com/reshaped-ui/reshaped/pull/519) [`2d54ccc`](https://github.com/reshaped-ui/reshaped/commit/2d54ccc7e98816f96f6119e72703cb74d389b555) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Calendar: Added support for an array of disabled dates

### Patch Changes

- [`877f557`](https://github.com/reshaped-ui/reshaped/commit/877f557d18b74083bd336163afdbc217a9beffb4) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Calendar: Fixed end date selection for timezone edge cases

## 3.9.0-canary.3

### Minor Changes

- [#509](https://github.com/reshaped-ui/reshaped/pull/509) [`fcb5d91`](https://github.com/reshaped-ui/reshaped/commit/fcb5d91b0fa52d61579578299fefa516ffe3b9a2) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Calendar: added monthsToRender support

- [#511](https://github.com/reshaped-ui/reshaped/pull/511) [`bd82c0e`](https://github.com/reshaped-ui/reshaped/commit/bd82c0ebe34a72b4be613abe3c41d589d5559f70) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Calendar: Added `month` and `onMonthChange` support

- [`5246549`](https://github.com/reshaped-ui/reshaped/commit/5246549aa49a91596257c195d66a5ba7053a4f1f) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Flyout, Popover, DropdownMenu, ContextMenu, Autocomplete: Added contentMaxHeight support

### Patch Changes

- [`effa062`](https://github.com/reshaped-ui/reshaped/commit/effa062004075d73de17b4a1b690edd188f2c77a) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Popover: Aligned the border styling approach with Card

- [`5ed9e4b`](https://github.com/reshaped-ui/reshaped/commit/5ed9e4bcaf4709f9ed7109e7ed1a8ceddb978d68) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Updated externals for the vite bundle

## 3.9.0-canary.2

### Minor Changes

- [`7423b9a`](https://github.com/reshaped-ui/reshaped/commit/7423b9ac289280187a85bd1dc6a27ec3f7ee135d) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Calendar: renderDateSlot support
  Text: Fixed text alignment reset

### Patch Changes

- [`c5f162f`](https://github.com/reshaped-ui/reshaped/commit/c5f162fc9186a89e57fdf54bc26f5f48e2f672f5) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Select: Handler keydown when input is focused

- [`bd54b79`](https://github.com/reshaped-ui/reshaped/commit/bd54b79c6fef5a5ef1e374b1767ede81610dfd99) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Tooltip: Disable group timeouts for controlled tooltips

- [`11a667a`](https://github.com/reshaped-ui/reshaped/commit/11a667a77153e0ae8a8573e978bf7e98f917b4c9) Thanks [@blvdmitry](https://github.com/blvdmitry)! - DropdownMenu, Select: Enable circular navigation

## 3.9.0-canary.1

### Patch Changes

- [`7387577`](https://github.com/reshaped-ui/reshaped/commit/7387577c1330237684912e72b0e18e15f510629f) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Button: Fixed horizontal aligner padding value for icon only buttons

- [`d8fec9f`](https://github.com/reshaped-ui/reshaped/commit/d8fec9f6677aadc032e382c951795e0ee14017a3) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Updated dependencies

- [`7387577`](https://github.com/reshaped-ui/reshaped/commit/7387577c1330237684912e72b0e18e15f510629f) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Icon: Added color transition to align with Text

- [`d7745fb`](https://github.com/reshaped-ui/reshaped/commit/d7745fb80bb5f2538e32cfdd9e3f3680653003e3) Thanks [@blvdmitry](https://github.com/blvdmitry)! - - Flyout: Improved the speed of switching between within a tooltip group
  - DropdownMenu: Kept the hide animation when triggerType is hover

- [`1ec5ad2`](https://github.com/reshaped-ui/reshaped/commit/1ec5ad23353d9fe2b2d1c1d17f5008747f1a4f18) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Theme: Moved global css variables definition to data-rs-theme elements

## 3.9.0-canary.0

### Minor Changes

- [#477](https://github.com/reshaped-ui/reshaped/pull/477) [`6d73d64`](https://github.com/reshaped-ui/reshaped/commit/6d73d6448297fee5b580e12797a1c76db31697c2) Thanks [@blvdmitry](https://github.com/blvdmitry)! - - Select: renamed OptionGroup to Group, old naming is still available for backwards compatibility
  - Select: made Group label optional
  - Select: added support for custom children components in Select.Custom

- [#481](https://github.com/reshaped-ui/reshaped/pull/481) [`62441ec`](https://github.com/reshaped-ui/reshaped/commit/62441ecab868b8060e755f45dd37cb41204a6458) Thanks [@blvdmitry](https://github.com/blvdmitry)! - - Divider: Added offset property
  - Divider: Added color property
  - Select, DropdownMenu, Popover, Tooltip, Flyout: Added positionRef prop to calculate the position of the content relative to a different element

- [#476](https://github.com/reshaped-ui/reshaped/pull/476) [`d8eb69b`](https://github.com/reshaped-ui/reshaped/commit/d8eb69b9f6ba85b395fb86f2970deb86da83d695) Thanks [@blvdmitry](https://github.com/blvdmitry)! - - Select: Fixed react node rendering of the selected value
  - Select: Support passing null as startSlot to hide the default checkmark icon
  - Select: Added `renderValue` prop to customize the value rendering in custom select

## 3.8.7

### Patch Changes

- [`6dd6376`](https://github.com/reshaped-ui/reshaped/commit/6dd6376cb2e714e7690f3e5f4caf6f1ad37126b8) Thanks [@blvdmitry](https://github.com/blvdmitry)! - DropdownMenu: fixed onClick handlers in submenu not firing

- [`f5eec64`](https://github.com/reshaped-ui/reshaped/commit/f5eec64fc8b55637fe4e120bbefcca4b75428379) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Card: Fixed content overlaying the card border

## 3.8.6

### Patch Changes

- [`a9226d2`](https://github.com/reshaped-ui/reshaped/commit/a9226d283f95b6dcc4cde90f1b6bdbbc2e1198e6) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Added default entrypoints in package.json

- [`47abe60`](https://github.com/reshaped-ui/reshaped/commit/47abe60ad3c1d126c9cd8e84f927a1dba046b3d8) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Button: Fixed rounded ghost button radius

- [#486](https://github.com/reshaped-ui/reshaped/pull/486) [`9c75b5b`](https://github.com/reshaped-ui/reshaped/commit/9c75b5bb0ca288f31950e7d7cf3b1c7cb21f4fc3) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Updated theme css selector to ~=

- [`47abe60`](https://github.com/reshaped-ui/reshaped/commit/47abe60ad3c1d126c9cd8e84f927a1dba046b3d8) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Text: Added correct font-weight for body, caption and featured variants

## 3.8.5

### Patch Changes

- [`e73eede`](https://github.com/reshaped-ui/reshaped/commit/e73eede89aee9160cc3245499a036a7b85121b39) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Updated cjs postcss config exports

## 3.8.4

### Patch Changes

- [#474](https://github.com/reshaped-ui/reshaped/pull/474) [`14c4091`](https://github.com/reshaped-ui/reshaped/commit/14c409126f8c9150379d80b3c3f56520eef9e381) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Fixed compound component imports from within RSC in Next

- [#473](https://github.com/reshaped-ui/reshaped/pull/473) [`633e436`](https://github.com/reshaped-ui/reshaped/commit/633e436dc3d2cae17f090e84890f75348f5f82c4) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Fixed esm node imports of configuration files

- [#473](https://github.com/reshaped-ui/reshaped/pull/473) [`633e436`](https://github.com/reshaped-ui/reshaped/commit/633e436dc3d2cae17f090e84890f75348f5f82c4) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Removed the outdated cjs build

- [`bf47ce9`](https://github.com/reshaped-ui/reshaped/commit/bf47ce935196b92921314a83f11a5c2c2dfc4129) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Added separate cjs build for the postcss config

- [`bf47ce9`](https://github.com/reshaped-ui/reshaped/commit/bf47ce935196b92921314a83f11a5c2c2dfc4129) Thanks [@blvdmitry](https://github.com/blvdmitry)! - useOnClickOutside: fixed keyboard onClose interaction

- [#474](https://github.com/reshaped-ui/reshaped/pull/474) [`14c4091`](https://github.com/reshaped-ui/reshaped/commit/14c409126f8c9150379d80b3c3f56520eef9e381) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Actionable: Fixed incorrect ActionableRef types

- [`bdc9194`](https://github.com/reshaped-ui/reshaped/commit/bdc9194878facb37c203aae0419945cea600c9ed) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Button: Preserver content box styles to support custom css overrides

## 3.8.4-canary.1

### Patch Changes

- [`bf47ce9`](https://github.com/reshaped-ui/reshaped/commit/bf47ce935196b92921314a83f11a5c2c2dfc4129) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Added separate cjs build for the postcss config

- [`bf47ce9`](https://github.com/reshaped-ui/reshaped/commit/bf47ce935196b92921314a83f11a5c2c2dfc4129) Thanks [@blvdmitry](https://github.com/blvdmitry)! - useOnClickOutside: fixed keyboard onClose interaction

## 3.8.4-canary.0

### Patch Changes

- [#474](https://github.com/reshaped-ui/reshaped/pull/474) [`14c4091`](https://github.com/reshaped-ui/reshaped/commit/14c409126f8c9150379d80b3c3f56520eef9e381) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Fixed compound component imports from within RSC in Next

- [#473](https://github.com/reshaped-ui/reshaped/pull/473) [`633e436`](https://github.com/reshaped-ui/reshaped/commit/633e436dc3d2cae17f090e84890f75348f5f82c4) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Fixed esm node imports of configuration files

- [#473](https://github.com/reshaped-ui/reshaped/pull/473) [`633e436`](https://github.com/reshaped-ui/reshaped/commit/633e436dc3d2cae17f090e84890f75348f5f82c4) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Removed the outdated cjs build

- [#474](https://github.com/reshaped-ui/reshaped/pull/474) [`14c4091`](https://github.com/reshaped-ui/reshaped/commit/14c409126f8c9150379d80b3c3f56520eef9e381) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Actionable: Fixed incorrect ActionableRef types

- [`bdc9194`](https://github.com/reshaped-ui/reshaped/commit/bdc9194878facb37c203aae0419945cea600c9ed) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Button: Preserver content box styles to support custom css overrides

## 3.8.3

### Patch Changes

- [`a5441de`](https://github.com/reshaped-ui/reshaped/commit/a5441de5c14fca4bb02d4d34fdc68c76b4976451) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Button: Fixed the content shifting by 1px in highlight buttons in groups with min width

## 3.8.2

### Patch Changes

- [`3b00c4b`](https://github.com/reshaped-ui/reshaped/commit/3b00c4bd4c506cf519109e7bf31301abc3740649) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Button: Fixed button group highlighted borders

## 3.8.1

### Patch Changes

- [`302091c`](https://github.com/reshaped-ui/reshaped/commit/302091cae7fec4d7faa4efe02c95ca725412e657) Thanks [@blvdmitry](https://github.com/blvdmitry)! - - ButtonGroup: Fixed divider regression in the solid variant
  - NumberField: Fixed arrow controls position
  - Card: Fixed the color of the applied border

## 3.8.0

### Minor Changes

- [`5f00d0a`](https://github.com/reshaped-ui/reshaped/commit/5f00d0a66c78fac8d52e67f181e8b5cc16b60dbf) Thanks [@blvdmitry](https://github.com/blvdmitry)! - - Badge: Added highlighted property
  - DropdownMenu: Added a story with multiple themes

### Patch Changes

- [`ff3c392`](https://github.com/reshaped-ui/reshaped/commit/ff3c3925c1b0e78cf830d3f9a3657a5e57e6e995) Thanks [@blvdmitry](https://github.com/blvdmitry)! - updated release process

- [`d4a95e8`](https://github.com/reshaped-ui/reshaped/commit/d4a95e8e966982c71d65b3a9fe2e7fb54c735ee7) Thanks [@blvdmitry](https://github.com/blvdmitry)! - test

- [`0fbcc35`](https://github.com/reshaped-ui/reshaped/commit/0fbcc3541b62b96259aaa983c9b18cf90eba4fb3) Thanks [@blvdmitry](https://github.com/blvdmitry)! - NumberField: Fixed end slot padding for the field controls

- [`f728853`](https://github.com/reshaped-ui/reshaped/commit/f7288530056f3343c51a12c0d5b36e7e88c711f7) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Select: Added RSC support for the custom select

- [`1dcbf57`](https://github.com/reshaped-ui/reshaped/commit/1dcbf576e0d657de92bd206321e84f48e4d6c720) Thanks [@blvdmitry](https://github.com/blvdmitry)! - updated github releases notes

- [`65af058`](https://github.com/reshaped-ui/reshaped/commit/65af0583372cfa27786a15a59d64ba8b36b99a68) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Text: Applied correct text overflow when using equal width items

## 3.8.0-canary.24

### Patch Changes

- [`f728853`](https://github.com/reshaped-ui/reshaped/commit/f7288530056f3343c51a12c0d5b36e7e88c711f7) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Select: Added RSC support for the custom select

## 3.8.0-canary.23

### Patch Changes

- [`0fbcc35`](https://github.com/reshaped-ui/reshaped/commit/0fbcc3541b62b96259aaa983c9b18cf90eba4fb3) Thanks [@blvdmitry](https://github.com/blvdmitry)! - NumberField: Fixed end slot padding for the field controls

## 3.8.0-canary.22

### Minor Changes

- [`5f00d0a`](https://github.com/reshaped-ui/reshaped/commit/5f00d0a66c78fac8d52e67f181e8b5cc16b60dbf) Thanks [@blvdmitry](https://github.com/blvdmitry)! - - Badge: Added highlighted property
  - DropdownMenu: Added a story with multiple themes

### Patch Changes

- [`65af058`](https://github.com/reshaped-ui/reshaped/commit/65af0583372cfa27786a15a59d64ba8b36b99a68) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Text: Applied correct text overflow when using equal width items

## 3.8.0-canary.21

### Patch Changes

- [`ff3c392`](https://github.com/reshaped-ui/reshaped/commit/ff3c3925c1b0e78cf830d3f9a3657a5e57e6e995) Thanks [@blvdmitry](https://github.com/blvdmitry)! - updated release process

## 3.8.0-canary.20

### Patch Changes

- [`1dcbf57`](https://github.com/reshaped-ui/reshaped/commit/1dcbf576e0d657de92bd206321e84f48e4d6c720) Thanks [@blvdmitry](https://github.com/blvdmitry)! - updated github releases notes

## 3.8.0-canary.19

### Patch Changes

- [`d4a95e8`](https://github.com/reshaped-ui/reshaped/commit/d4a95e8e966982c71d65b3a9fe2e7fb54c735ee7) Thanks [@blvdmitry](https://github.com/blvdmitry)! - test

## 3.8.0-canary.17

### Patch Changes

- edab409: updated changelog version title
- fc82110: Added a comment to Aligner

## 3.8.0-canary.16

### Patch Changes

- 0d6e04c: updated changelog version order

## 3.8.0-canary.15

### Patch Changes

- aa75e22: github releases

## 3.8.0-canary.14

### Patch Changes

- 8fb8f3e: switched changelog generation to use changesets cli

## 3.8.0-canary.13

### Features

- **ToggleButton,ToggleButtonGroup:** added selectedColor ([#466](https://github.com/reshaped-ui/reshaped/issues/466)) ([e5987e4](https://github.com/reshaped-ui/reshaped/commit/e5987e454dc8cb2b93c45089b68c07a82ed6ac93))
- **useKeyboardArrowNavigation:** added new hook ([#465](https://github.com/reshaped-ui/reshaped/issues/465)) ([104947f](https://github.com/reshaped-ui/reshaped/commit/104947f4bd000b1c62964b1b5ebad764e9bc4c7c))

## 3.8.0-canary.12

### Bug Fixes

- **Text:** fixed text css reset ([f6526ef](https://github.com/reshaped-ui/reshaped/commit/f6526ef1865280c93688deacbb2b50f7ecf8b459))

### Features

- **TextField:** startSlotPadding and endSlotPadding support ([#464](https://github.com/reshaped-ui/reshaped/issues/464)) ([2f33180](https://github.com/reshaped-ui/reshaped/commit/2f33180630773ebd119fa65575b2ff6c437d7970))

## 3.8.0-canary.11

### Bug Fixes

- **useOnClickOutside:** removed pointerType check blocking ios17 execution ([2f4ec1d](https://github.com/reshaped-ui/reshaped/commit/2f4ec1d8e3aa53fb7107050950c6895559c41e1e))
- **useScrollLock:** fixed reset conflict when using container on ios ([#459](https://github.com/reshaped-ui/reshaped/issues/459)) ([d13c364](https://github.com/reshaped-ui/reshaped/commit/d13c364ee719e6a8b78d4f38167d802220b3e9a6))

### Features

- **Flyout:** exposed TriggerAttributes types ([#458](https://github.com/reshaped-ui/reshaped/issues/458)) ([b5230ed](https://github.com/reshaped-ui/reshaped/commit/b5230edecc7aac21a8a866b7f7101e1f87f4a213))
- **Text:** added low priority css reset for global styles ([#460](https://github.com/reshaped-ui/reshaped/issues/460)) ([04090ec](https://github.com/reshaped-ui/reshaped/commit/04090ec23285e05975a24e0f2e6789d25aa96de1))

## 3.8.0-canary.10

### Bug Fixes

- **useScrollLock:** fixed reset conflict when using container on ios ([#459](https://github.com/reshaped-ui/reshaped/issues/459)) ([d13c364](https://github.com/reshaped-ui/reshaped/commit/d13c364ee719e6a8b78d4f38167d802220b3e9a6))

### Features

- **Flyout:** exposed TriggerAttributes types ([#458](https://github.com/reshaped-ui/reshaped/issues/458)) ([b5230ed](https://github.com/reshaped-ui/reshaped/commit/b5230edecc7aac21a8a866b7f7101e1f87f4a213))

## 3.8.0-canary.9

### Bug Fixes

- updated selector for variable based css utilities ([54174aa](https://github.com/reshaped-ui/reshaped/commit/54174aa522fb0a208f5df60add7c8681274bba18))

## 3.8.0-canary.8

### Bug Fixes

- **Modal, Select, TextField, TextArea:** fixed mobile scrolling and border dimensions ([#457](https://github.com/reshaped-ui/reshaped/issues/457)) ([9b422c9](https://github.com/reshaped-ui/reshaped/commit/9b422c98b6ccaeb5687c7dc961540c459a1b5fab))

### Features

- **Select:** added multiple support ([#453](https://github.com/reshaped-ui/reshaped/issues/453)) ([01eea4a](https://github.com/reshaped-ui/reshaped/commit/01eea4a6b72fc8269f9e7af034a44842267f8119))

## 3.8.0-canary.7

### Bug Fixes

- added child id to all components used in React.Children.map ([179bc06](https://github.com/reshaped-ui/reshaped/commit/179bc06b0c016753de0a92221b711d604101140f))

### Features

- **DropdownMenu:** pass through more menu props to submenu ([9a46c7e](https://github.com/reshaped-ui/reshaped/commit/9a46c7e3a260c560aec795afa73a87b31fc1dd29))
- **Select:** added custom select support ([d9fa60f](https://github.com/reshaped-ui/reshaped/commit/d9fa60f810abefe18735d23346cb22ba0353e57b))
- **Select:** added keyboard selection ([3734ba0](https://github.com/reshaped-ui/reshaped/commit/3734ba0b0bb59096b70c63b2ecf16f9ece498f2d))
- **Stepper:** make gap property configurable ([6a391e4](https://github.com/reshaped-ui/reshaped/commit/6a391e464db6f78e82a08da2afcbd854baf9aefa))

## 3.8.0-canary.6

### Features

- **Flyout, Popover, DropdownMenu, Autocomplete:** added size calculations for fallbackAdjustLayout, added fallbackMinWidth and fallbackMinHeight ([16cbbd0](https://github.com/reshaped-ui/reshaped/commit/16cbbd0a2ee4c081ac836fec821d686af0305a2f))
- **Flyout, Popover, DropdownMenu, Autocomplete:** added size for fallbackAdjustLayout, fallbackMinWidth and fallbackMinHeight ([a3ef7d0](https://github.com/reshaped-ui/reshaped/commit/a3ef7d0c2b5a258f53c28d764b471db91a5288b6))
- **Icon:** blank icon support ([40dec33](https://github.com/reshaped-ui/reshaped/commit/40dec336607cae9b6ec3d1acad0458e37f552807))

## 3.8.0-canary.5

### Bug Fixes

- **Modal:** additional fix for the nested closing modals ([9da48ba](https://github.com/reshaped-ui/reshaped/commit/9da48ba42c41af914af9da6748997b7c229f8083))

## 3.8.0-canary.4

### Bug Fixes

- **Modal:** fixed nested modals not closing one by one ([e8af4ed](https://github.com/reshaped-ui/reshaped/commit/e8af4ed80b8eabd1b7e5466fd0be6adb90a9d70f))

## 3.8.0-canary.3

### Features

- **Actionable, Link, Button, MenuItem:** added render prop ([104e594](https://github.com/reshaped-ui/reshaped/commit/104e594dcb086fd9f6a38c8085ebceda8a2ec9cf))

## 3.8.0-canary.2

### Features

- **ToggleButton:** relaxed variant types ([416ddaa](https://github.com/reshaped-ui/reshaped/commit/416ddaa3ebbeed9e12acfdc7e0fb3027943dfbbf))

## 3.8.0-canary.1

### Bug Fixes

- **Flyout:** fixed fallbackAdjustLayout positioning ([eaa9739](https://github.com/reshaped-ui/reshaped/commit/eaa9739bd340a60e942e3689fef46fa3ccd94f31))
- **PinField:** fixed incorrect overwrite behavior edge case when default value is provided ([8a3d269](https://github.com/reshaped-ui/reshaped/commit/8a3d269fbffad5530669445f2f0c9e107ac93eb0))

### Features

- **flyout:** add shiftIntoView fallback for constrained containers ([7547e9a](https://github.com/reshaped-ui/reshaped/commit/7547e9ad7bd445a49463b60f87d87fcd8eed430b)), closes [#423](https://github.com/reshaped-ui/reshaped/issues/423)
- **Flyout:** added fallbackAdjustLayout ([88255e4](https://github.com/reshaped-ui/reshaped/commit/88255e47b71e9166db31a5f54239be2ea59c2fb0))

## 3.8.0-canary.0

### Bug Fixes

- **Flyout:** added support for attributes.style ([24a414f](https://github.com/formaat-design/reshaped-source/commit/24a414fa050bd3f6f91d0d0dae37030dd1677aba))
- **Theme:** added additional check when used without name and there is no parent theme ([3cca4d1](https://github.com/formaat-design/reshaped-source/commit/3cca4d1ea0bb1a33f706bdc74f28f8f955a6a841))

### Features

- **Grid:** added columnGap and rowGap properties ([3aaaea6](https://github.com/formaat-design/reshaped-source/commit/3aaaea66e497636638397b2672e57e5d0a8be9ee))
- **ProgressIndicator:** updated the dots design and simplified the implementation ([e881361](https://github.com/formaat-design/reshaped-source/commit/e881361880b8d6381f56431078b253a78cec293b))
- remove chromatic token ([18685a7](https://github.com/formaat-design/reshaped-source/commit/18685a7b100c85094cc64d34a47f605bbb41c580))
- **Tabs:** removed hover effect from the active tabs ([5708280](https://github.com/formaat-design/reshaped-source/commit/5708280515f164b1b21c8ab5ea84eaadaa7f5379))
- **themes:** added transform helper to the exports ([ca8dd87](https://github.com/formaat-design/reshaped-source/commit/ca8dd870974920da01b93dfcff16e918080b0125))

## 3.7.4

### Bug Fixes

- **Autocomplete:** correct backspace handling ([c6eb011](https://github.com/formaat-design/reshaped-source/commit/c6eb011f4c8a64aca15997d9194d0b1d12ad2709))

## 3.7.3

### Bug Fixes

- **Tabs:** item equal scroll ([d1ce792](https://github.com/formaat-design/reshaped-source/commit/d1ce792de460092a9381fa61276db30209faf324))

## 3.7.2

### Bug Fixes

- padding fallbacks ([250fa5b](https://github.com/formaat-design/reshaped-source/commit/250fa5be907c81699ff8a9c2e9646c70194183b6))

## 3.8.0

- Added tsdoc for all components

- DropdownMenu: Added support for attributes.style on the content
