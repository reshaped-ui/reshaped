---
"reshaped": patch
---

`Overlay` and `Modal` rendered with `active` from the start now mount hidden and animate in, the same as when they're opened later, and call `onAfterOpen` once the transition ends. When they're mounted together with the `Reshaped` provider, which pauses transitions for a couple of frames, they wait for transitions to resume and then animate in.
