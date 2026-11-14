# react-native-scaleit

Responsive sizing hooks for React Native and Expo. Scale dimensions, text, and
design tokens using the current app window, with updates when the window resizes,
rotates, folds, or unfolds.

The package exports two hooks: `useResponsive` for custom sizing and `useTokens`
for predefined spacing, radii, font sizes, and icon sizes. It has no additional
runtime dependencies beyond the app's React and React Native installations.

## Installation

For Expo projects:

```bash
npx expo install react-native-scaleit
```

For bare React Native projects:

```bash
npm install react-native-scaleit
```

No native module, config plugin, or provider setup is required.

### Compatibility

| Dependency | Declared peer range |
| --- | --- |
| React | `^18.0.0 || ^19.0.0` |
| React Native | `>=0.70.0` |
| Expo, when installed | `>=54.0.0` |

Expo is optional. Use the React and React Native versions required by your Expo
SDK rather than upgrading them independently for this package.

The [CI workflow](https://github.com/Ali-Mardini/react-native-scaleit/actions/workflows/expo-compatibility.yml)
checks dependency installation, unit tests, TypeScript compilation, and package
contents against Expo SDKs 54–58. The broader peer ranges are not a claim that
every older React Native version or future Expo release has been tested. CI does
not run native builds or device tests.

## Quick start

```tsx
import React from 'react';
import { Text, View } from 'react-native';
import { useTokens } from 'react-native-scaleit';

export function WelcomeCard() {
  const { spacing, radius, fontSize } = useTokens();

  return (
    <View style={{ padding: spacing.md, borderRadius: radius.md }}>
      <Text style={{ fontSize: fontSize.lg }}>Welcome</Text>
      <Text style={{ marginTop: spacing.sm, fontSize: fontSize.md }}>
        These values update when the app window changes size.
      </Text>
    </View>
  );
}
```

Call the hooks inside React components or custom hooks. Create responsive styles
during rendering so they use the latest values. The package does not export
standalone `scale` or `fontScale` functions for module-level theme creation.

## Custom sizing

Use `useResponsive()` when you have your own design values:

```tsx
import React from 'react';
import { Text, View } from 'react-native';
import { useResponsive } from 'react-native-scaleit';

export function ProfileCard() {
  const { moderateScale, fontScale, platformSelect } = useResponsive();

  return (
    <View
      style={{
        padding: moderateScale(16),
        borderRadius: moderateScale(12),
        marginTop: platformSelect(12, 8),
      }}
    >
      <Text style={{ fontSize: fontScale(18) }}>Your profile</Text>
    </View>
  );
}
```

Use `scale` for values that should track window width, `verticalScale` for values
that should track window height, and `moderateScale` for a smaller adjustment.
Use Flexbox for layout structure; scaling alone does not choose columns, wrap
content, or constrain large-screen layouts.

### Scaling an existing design system

Keep your base tokens static and calculate responsive tokens in a custom hook:

```ts
import { useResponsive } from 'react-native-scaleit';

const baseTokens = {
  spacing: { sm: 8, md: 16 },
  fontSize: { body: 14, title: 20 },
};

export function useAppTokens() {
  const { moderateScale, fontScale } = useResponsive();

  return {
    spacing: {
      sm: moderateScale(baseTokens.spacing.sm),
      md: moderateScale(baseTokens.spacing.md),
    },
    fontSize: {
      body: fontScale(baseTokens.fontSize.body),
      title: fontScale(baseTokens.fontSize.title),
    },
  };
}
```

For a shared theme, call this custom hook inside your theme provider and pass its
result through your context. Values returned by `useTokens()` are already scaled;
do not pass them through another scaling helper unless you intend to scale twice.

## API reference

### `useResponsive()`

Takes no arguments and returns:

| Member | Type | Behavior |
| --- | --- | --- |
| `scale(size)` | `(size: number) => number` | Scales by window width and layout multiplier. |
| `verticalScale(size)` | `(size: number) => number` | Scales by window height and layout multiplier. |
| `moderateScale(size, factor?)` | `(size: number, factor?: number) => number` | Interpolates between the input and `scale(size)`. Default factor: `0.5`. |
| `fontScale(size)` | `(size: number) => number` | Applies `moderateScale(size)` and rounds to the nearest physical pixel through React Native. |
| `screen` | `{ width: number; height: number }` | Current app window size in logical units, not physical display pixels. |
| `deviceType` | `'phone' \| 'tablet' \| 'tv'` | Layout category determined by the rules below. |
| `isLandscape` | `boolean` | `true` when window width exceeds height; `false` for a square window. |
| `pixelRatio` | `number` | Current display density from React Native. |
| `systemFontScale` | `number` | Current system accessibility font scale. |
| `platformSelect(ios, android)` | `<T>(ios: T, android: T) => T` | Returns the first value on iOS and the second on every other platform. |

Despite its name, `screen` contains the **app window** dimensions. A split-screen
window can be much smaller than the physical display.

### Layout classification

Rules are evaluated in this order:

1. If React Native reports `Platform.isTV`, the category is `tv`.
2. If the window's shortest side is at least 600 logical units, it is `tablet`.
3. Otherwise, it is `phone`.

`deviceType` describes the space available to the app, not the physical device
model. A narrow iPad window can be `phone`; a sufficiently large unfolded phone
window can be `tablet`. Rotating the same rectangular window does not change its
category. TV detection does not rely on resolution or aspect ratio.

### Scaling formulas

The reference window is **375 × 812 logical units**. Let `m` be the layout
multiplier: `1` for phone, `1.2` for tablet, or `1.5` for TV.

```text
scale(size) = (windowWidth / 375) × size × m
verticalScale(size) = (windowHeight / 812) × size × m
moderateScale(size, factor = 0.5) = size + (scale(size) - size) × factor
fontScale(size) = roundToNearestPixel(moderateScale(size))
```

For a 375 × 812 phone window, `scale(16)` and `verticalScale(16)` both return `16`.
For an 800 × 600 tablet window, `scale(16)` returns `40.96` and
`moderateScale(16)` returns `28.48`.

These helpers do not clamp their results. Rotation changes the width/height
ratios, and crossing the 600-unit threshold changes the layout multiplier. Use
moderate scaling or your own bounds when proportional scaling becomes too large.
The reference dimensions and layout multipliers are currently fixed.

### `useTokens()`

Takes no arguments and returns four groups of numeric values:

| Group | Base values before scaling |
| --- | --- |
| `spacing` | `xs: 4`, `sm: 8`, `md: 16`, `lg: 24`, `xl: 32` |
| `radius` | `sm: 4`, `md: 8`, `lg: 12`, `xl: 16`, `round: 999` |
| `fontSize` | `xs: 10`, `sm: 12`, `md: 14`, `lg: 18`, `xl: 24`, `xxl: 32` |
| `iconSize` | `sm: 16`, `md: 24`, `lg: 32` |

Token inputs receive an additional multiplier **before** the corresponding
`useResponsive` helper runs:

| Category | Spacing, radius, and icon calculation | Font calculation |
| --- | --- | --- |
| Phone | `scale(base)` | `fontScale(base)` |
| Tablet | `scale(base × 1.2)` | `fontScale(base × 1.2)` |
| TV | `scale(base × 1.5)` | `fontScale(base × 1.6)` |

These multipliers compound with the helper's layout multiplier. For example,
tablet spacing uses `base × (windowWidth / 375) × 1.2 × 1.2`.
`radius.round` is always `999` and is never scaled. Use custom tokens with
`useResponsive()` if this additional enlargement does not suit your design.

## Foldable devices and resizable windows

Both hooks use React Native's `useWindowDimensions` to update on app window
changes. This supports adapting layouts when iPhone Duo or another foldable
opens or closes, as well as rotation and split-screen resizing.

You can combine the live dimensions with your own layout breakpoint:

```tsx
import React from 'react';
import { Text, View } from 'react-native';
import { useResponsive, useTokens } from 'react-native-scaleit';

export function AdaptiveLayout() {
  const { screen } = useResponsive();
  const { spacing, fontSize } = useTokens();
  const showSideBySide = screen.width >= 700;

  return (
    <View style={{ flexDirection: showSideBySide ? 'row' : 'column' }}>
      <View style={{ flex: 1, padding: spacing.md }}>
        <Text style={{ fontSize: fontSize.md }}>Main content</Text>
      </View>
      <View style={{ flex: 1, padding: spacing.md }}>
        <Text style={{ fontSize: fontSize.md }}>Details</Text>
      </View>
    </View>
  );
}
```

Support is based on window changes, not model-specific screen sizes. The package
does not detect hinge position, folding posture, or the device model, manage safe
areas, or remove OS compatibility letterboxing. The host app must be configured
to receive the resized window from the operating system.

Tests simulate folding, unfolding, rotation, and resizing. Physical iPhone Duo
behavior has not been verified.

## Text and accessibility

`fontScale(size)` adjusts the design size for the window. It does not multiply the
result by `systemFontScale`. React Native's `Text` applies system font scaling by
default, so multiplying by it again can double the accessibility adjustment.

Use `systemFontScale` when you need to adapt surrounding layout for larger text.
Allow text to wrap and avoid fixed-height containers that can clip it. Test your
app with the device's larger-text settings as well as different window sizes.

## Troubleshooting

- **Values do not update after resizing:** call the hooks inside a component or
  custom hook. Do not save responsive values in module-level constants or an
  initial state value. If you memoize styles, include the values they depend on.
- **Sizes are too large on tablets or TVs:** built-in tokens apply an extra
  multiplier. Use `moderateScale` with your own tokens or apply your own limits.
- **An unfolded device still reports a narrow window:** check the host app's
  native configuration and whether the OS is presenting it in compatibility mode.
- **Importing `scale` fails:** import `useResponsive`, call it inside your
  component, and read `scale` from its result.

## Development

```bash
npm ci
npm test -- --runInBand
npm run build
npm pack --dry-run
```

`npm run build` emits JavaScript and TypeScript declarations into `dist`.
Packaging runs the build automatically through `prepack`.

Report issues in the [GitHub issue tracker](https://github.com/Ali-Mardini/react-native-scaleit/issues).
Include the package version, Expo SDK or React Native version, platform, window
dimensions, and a minimal reproduction when reporting sizing problems.

## License

[MIT](LICENSE)
