---
"reshaped": minor
---

`MenuItem` supports `borderRadius` to switch between the small and medium radius, and the small size uses the small radius by default, like `Button`. `DropdownMenu` and `ContextMenu` support `borderRadius`, inherited by their submenus, and resolve the radius of their items from it: the large menu radius gives the items the medium radius and the medium one gives them the small radius
