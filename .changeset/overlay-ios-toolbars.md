---
"reshaped": patch
---

On iOS 26 and later, the dimmed page shows under Safari's toolbars while an `Overlay` or `Modal` is open, instead of the toolbars turning into solid bars. Safari fills its toolbars with a solid color when a fixed element is attached to the screen edges, so the overlay root is now positioned absolutely and aligned with the viewport on iOS, the same way as its backdrop. Bottom modals still fill the toolbar area below them with their own background. Transparent overlays, which don't lock the page scroll, stay fixed
