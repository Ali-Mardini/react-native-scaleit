import { getDeviceType, getScalingFactor } from '../src/core/scaleLogic';

describe('getDeviceType()', () => {
  it('returns phone', () => {
    expect(getDeviceType(375, 812)).toBe('phone');
  });

  it('returns tablet', () => {
    expect(getDeviceType(800, 1200)).toBe('tablet');
  });

  it.each([[812, 375], [599, 900]])('keeps a compact window as phone (%i × %i)', (width, height) => {
    expect(getDeviceType(width, height)).toBe('phone');
  });

  it.each([[600, 900], [900, 600], [1080, 1920], [1920, 1080]])(
    'classifies large non-TV windows as tablet (%i × %i)', (width, height) => {
      expect(getDeviceType(width, height)).toBe('tablet');
    }
  );

  it('returns tv', () => {
    expect(getDeviceType(1080, 1920, true)).toBe('tv');
  });
});

describe('getScalingFactor()', () => {
  it('returns 1 for phone', () => {
    expect(getScalingFactor('phone')).toBe(1);
  });

  it('returns 1.2 for tablet', () => {
    expect(getScalingFactor('tablet')).toBe(1.2);
  });

  it('returns 1.5 for tv', () => {
    expect(getScalingFactor('tv')).toBe(1.5);
  });
});
