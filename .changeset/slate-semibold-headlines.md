---
"reshaped": patch
"@reshaped/theming": patch
---

The default slate theme now uses the semibold font weight instead of bold for the headline typography tokens (`headline-1`, `headline-2`, `headline-3`), matching the featured tokens. To keep the previous look, set `fontWeightToken: "bold"` for these tokens in a custom theme definition.
