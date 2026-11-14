import { createElement } from 'react';
import { act, create, ReactTestRenderer } from 'react-test-renderer';
import { Platform, useWindowDimensions } from 'react-native';
import { useResponsive, useTokens } from '../src';

jest.mock('react-native', () => ({
  useWindowDimensions: jest.fn(),
  PixelRatio: { roundToNearestPixel: (value: number) => Math.round(value * 2) / 2 },
  Platform: { OS: 'ios', isTV: false },
}));

(globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const dimensions = jest.mocked(useWindowDimensions);
let responsive: ReturnType<typeof useResponsive>;
let tokens: ReturnType<typeof useTokens>;
let renderer: ReactTestRenderer;

function Probe() {
  responsive = useResponsive();
  tokens = useTokens();
  return null;
}

async function resize(width: number, height: number, scale = 2, fontScale = 1) {
  dimensions.mockReturnValue({ width, height, scale, fontScale });
  await act(async () => {
    if (renderer) renderer.update(createElement(Probe));
    else renderer = create(createElement(Probe));
  });
}

afterEach(async () => {
  await act(async () => renderer?.unmount());
  renderer = undefined as unknown as ReactTestRenderer;
  Object.assign(Platform, { OS: 'ios', isTV: false });
});

test('updates all scaling helpers and tokens on fold, unfold, and refold', async () => {
  // Representative logical window sizes, not hard-coded device specifications.
  await resize(375, 812);
  expect(responsive.scale(10)).toBe(10);
  expect(responsive.verticalScale(10)).toBe(10);
  expect(tokens.spacing.md).toBe(16);
  const compactTokens = tokens;

  await resize(800, 600);
  expect(responsive.screen).toEqual({ width: 800, height: 600 });
  expect(responsive.deviceType).toBe('tablet');
  expect(responsive.isLandscape).toBe(true);
  expect(responsive.scale(10)).toBeCloseTo(25.6);
  expect(responsive.verticalScale(10)).toBeCloseTo(600 / 812 * 10 * 1.2);
  expect(responsive.moderateScale(10)).toBeCloseTo(17.8);
  expect(responsive.fontScale(10)).toBe(18);
  expect(tokens.spacing.md).toBeCloseTo(49.152);
  expect(tokens.fontSize.md).not.toBe(compactTokens.fontSize.md);
  expect(tokens.radius.md).not.toBe(compactTokens.radius.md);
  expect(tokens.iconSize.md).not.toBe(compactTokens.iconSize.md);
  expect(tokens.radius.round).toBe(999);

  await resize(375, 812);
  expect(responsive.deviceType).toBe('phone');
  expect(responsive.scale(10)).toBe(10);
  expect(tokens).toEqual(compactTokens);
});

test('handles rotation and narrow split-screen windows without treating phones as tablets', async () => {
  await resize(812, 375);
  expect(responsive.deviceType).toBe('phone');
  expect(responsive.isLandscape).toBe(true);
  await resize(600, 800);
  expect(responsive.deviceType).toBe('tablet');
  expect(responsive.isLandscape).toBe(false);
  await resize(400, 800);
  expect(responsive.deviceType).toBe('phone');
  expect(responsive.scale(10)).toBeCloseTo(400 / 375 * 10);
});

test('refreshes display metadata without applying accessibility font scaling twice', async () => {
  await resize(375, 812);
  const previous = responsive;
  await resize(375, 812, 3, 1.5);
  expect(responsive).not.toBe(previous);
  expect(responsive.pixelRatio).toBe(3);
  expect(responsive.systemFontScale).toBe(1.5);
  expect(responsive.fontScale(14)).toBe(14);
});

test('uses the platform TV flag and preserves platformSelect', async () => {
  Object.assign(Platform, { OS: 'android', isTV: true });
  await resize(960, 540);
  expect(responsive.deviceType).toBe('tv');
  expect(responsive.platformSelect('ios', 'android')).toBe('android');
  expect(responsive.scale(10)).toBeCloseTo(38.4);
});
