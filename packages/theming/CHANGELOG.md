# @reshaped/theming

## 4.5.0-canary.5

## 4.5.0-canary.4

## 4.5.0-canary.3

## 4.5.0-canary.2

## 4.5.0-canary.1

## 4.5.0-canary.0

## 4.4.0

### Patch Changes

- [#742](https://github.com/reshaped-ui/reshaped/pull/742) [`3312b35`](https://github.com/reshaped-ui/reshaped/commit/3312b35b0e34197da5c156cdd0b39a67a9055629) Thanks [@blvdmitry](https://github.com/blvdmitry)! - The default slate theme now uses the semibold font weight instead of bold for the headline typography tokens (`headline-1`, `headline-2`, `headline-3`), matching the featured tokens. To keep the previous look, set `fontWeightToken: "bold"` for these tokens in a custom theme definition.

## 4.4.0-canary.13

## 4.4.0-canary.12

## 4.4.0-canary.11

## 4.4.0-canary.10

## 4.4.0-canary.9

## 4.4.0-canary.8

### Patch Changes

- [#742](https://github.com/reshaped-ui/reshaped/pull/742) [`3312b35`](https://github.com/reshaped-ui/reshaped/commit/3312b35b0e34197da5c156cdd0b39a67a9055629) Thanks [@blvdmitry](https://github.com/blvdmitry)! - The default slate theme now uses the semibold font weight instead of bold for the headline typography tokens (`headline-1`, `headline-2`, `headline-3`), matching the featured tokens. To keep the previous look, set `fontWeightToken: "bold"` for these tokens in a custom theme definition.

## 4.4.0-canary.7

## 4.4.0-canary.6

## 4.4.0-canary.5

## 4.4.0-canary.4

## 4.4.0-canary.3

## 4.4.0-canary.2

## 4.4.0-canary.1

## 4.3.1-canary.0

## 4.3.0

### Minor Changes

- [#704](https://github.com/reshaped-ui/reshaped/pull/704) [`8ff0310`](https://github.com/reshaped-ui/reshaped/commit/8ff03109006e519f48a51ef196ba29ee816a268a) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Moved the dark mode `elevation-raised` and `elevation-overlay` background colors closer to `elevation-base`, so overlay components like `Modal` and `Popover` no longer look washed out on top of the page. Regenerate custom themes to pick up the new values

## 4.3.0-canary.2

## 4.3.0-canary.1

### Minor Changes

- [#704](https://github.com/reshaped-ui/reshaped/pull/704) [`8ff0310`](https://github.com/reshaped-ui/reshaped/commit/8ff03109006e519f48a51ef196ba29ee816a268a) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Moved the dark mode `elevation-raised` and `elevation-overlay` background colors closer to `elevation-base`, so overlay components like `Modal` and `Popover` no longer look washed out on top of the page. Regenerate custom themes to pick up the new values

## 4.3.0-canary.0

## 4.2.0

## 4.2.0-canary.1

## 4.2.0-canary.0

## 4.1.0

### Patch Changes

- [#645](https://github.com/reshaped-ui/reshaped/pull/645) [`8acb35b`](https://github.com/reshaped-ui/reshaped/commit/8acb35bde9a062b1148beced5f372764b16cbb27) Thanks [@pascalduez](https://github.com/pascalduez)! - Fixed cli/run undefined CJS require call in an ES module context.

- [`6f84fc5`](https://github.com/reshaped-ui/reshaped/commit/6f84fc56ed963286eaa1418148045b49da1b39b4) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Updated dark mode color values for better contrast

## 4.1.0-canary.0

### Patch Changes

- [#645](https://github.com/reshaped-ui/reshaped/pull/645) [`8acb35b`](https://github.com/reshaped-ui/reshaped/commit/8acb35bde9a062b1148beced5f372764b16cbb27) Thanks [@pascalduez](https://github.com/pascalduez)! - Fixed cli/run undefined CJS require call in an ES module context.

- [`6f84fc5`](https://github.com/reshaped-ui/reshaped/commit/6f84fc56ed963286eaa1418148045b49da1b39b4) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Updated dark mode color values for better contrast

## 4.0.3

## 4.0.2

### Patch Changes

- [`a947bb2`](https://github.com/reshaped-ui/reshaped/commit/a947bb26c3398bc8a81a217a13883463f4e150e4) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Sync all package versions

## 4.0.0

### Major Changes

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`0964160`](https://github.com/reshaped-ui/reshaped/commit/0964160549b98cb3d3b6ddd7c5cc85de033f9ef9) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Updated shadow tokens structure to base/raised/overlay and intense variant

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`0964160`](https://github.com/reshaped-ui/reshaped/commit/0964160549b98cb3d3b6ddd7c5cc85de033f9ef9) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Removed rgb color variables

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`0964160`](https://github.com/reshaped-ui/reshaped/commit/0964160549b98cb3d3b6ddd7c5cc85de033f9ef9) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Updated theming structure and values
  - Added x0-5 and x1-5 units
  - Updated medium radius to 6px by default
  - Added new shadow tokens for simulating borders mixed with shadows: `border`, `borderFaded`, `borderRaised`, `borderFadedRaised`, `borderOverlay`, `borderFadedOverlay`
  - Updated typography structure. Title 1-6 moved to headline 1-3 for marketing use cases, featured 1-3 are now title 1-6. Body 2 and body 3 are now body 1 and body 2 with body 2 being the default body text style.
  - Updated easing and duration values
  - Added new backgroundHighlightedFaded color tokens for custom hover effects

### Patch Changes

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`0964160`](https://github.com/reshaped-ui/reshaped/commit/0964160549b98cb3d3b6ddd7c5cc85de033f9ef9) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Added highlighted faded background colors to theme config

## 4.0.0-canary.17

### Major Changes

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`ceee808`](https://github.com/reshaped-ui/reshaped/commit/ceee8082348b8b8e2fb40f0168c19378e763e0df) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Updated shadow tokens structure to base/raised/overlay and intense variant

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`ee64b76`](https://github.com/reshaped-ui/reshaped/commit/ee64b76e3e9490aa2e58534575669bd17289f1b1) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Removed rgb color variables

- [#595](https://github.com/reshaped-ui/reshaped/pull/595) [`88d890b`](https://github.com/reshaped-ui/reshaped/commit/88d890beff8b4a48f9744174a71ae83250e9c9a1) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Updated theming structure and values
  - Added x0-5 and x1-5 units
  - Updated medium radius to 6px by default
  - Added new shadow tokens for simulating borders mixed with shadows: `border`, `borderFaded`, `borderRaised`, `borderFadedRaised`, `borderOverlay`, `borderFadedOverlay`
  - Updated typography structure. Title 1-6 moved to headline 1-3 for marketing use cases, featured 1-3 are now title 1-6. Body 2 and body 3 are now body 1 and body 2 with body 2 being the default body text style.
  - Updated easing and duration values
  - Added new backgroundHighlightedFaded color tokens for custom hover effects

### Patch Changes

- [#608](https://github.com/reshaped-ui/reshaped/pull/608) [`a5a26fe`](https://github.com/reshaped-ui/reshaped/commit/a5a26fe68842f4ccfb73f8a67efe1de814f8f668) Thanks [@blvdmitry](https://github.com/blvdmitry)! - Added highlighted faded background colors to theme config
