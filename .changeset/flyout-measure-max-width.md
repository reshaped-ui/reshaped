---
"reshaped": patch
"@reshaped/utilities": patch
---

`Flyout` and `Tooltip` measure their content with the `contentMaxWidth` and `contentMaxHeight` it's rendered with. The content was measured without them, so on narrow screens content wider than the viewport without the max width, like a `Tooltip` with long text, couldn't fit next to its trigger and fell back to the full-width layout, rendering far from the trigger. The content is measured with all of its inline styles except the ones used for positioning, and changing them while the content is open measures it again
