# Changelog

## 2.0.0

### Compatibility and migration

- Expo projects now require SDK 54 or later. Expo remains an optional peer for bare React Native projects.
- Layout classification uses the current window's shortest side: at least 600 logical units is `tablet`; smaller windows are `phone`. TVs use `Platform.isTV` instead of dimension heuristics. Review layouts that depend on `deviceType`, especially landscape phones and narrow tablet windows.
- Scaling values now update when the app window changes. Compute responsive styles inside components or custom hooks rather than retaining initial values.

### Improvements

- Reactive scaling and tokens for folding, unfolding, rotation, and split-screen resizing.
- Added `isLandscape`, `pixelRatio`, and `systemFontScale` metadata.
- Compatibility checks for Expo SDKs 54–58, including modern React Native type exports.
- Added hook rerender tests and rewrote installation, API, accessibility, and troubleshooting documentation.
- Build JavaScript and TypeScript declarations automatically before packaging.

Foldable transitions are covered by simulated window tests. Physical iPhone Duo testing has not been performed.
