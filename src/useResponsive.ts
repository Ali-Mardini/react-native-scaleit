import { useMemo } from 'react';
import { PixelRatio, Platform, useWindowDimensions } from 'react-native';
import { getDeviceType, getScalingFactor } from './core/scaleLogic';

export const useResponsive = () => {
  const { width, height, scale: pixelRatio, fontScale: systemFontScale } = useWindowDimensions();
  const isTV = Platform.isTV;

  return useMemo(() => {
    const deviceType = getDeviceType(width, height, isTV);
    const scalingFactor = getScalingFactor(deviceType);
    const scale = (size: number) => ((width / 375) * size) * scalingFactor;
    const verticalScale = (size: number) => ((height / 812) * size) * scalingFactor;
    const moderateScale = (size: number, factor = 0.5) => size + (scale(size) - size) * factor;
    const fontScale = (size: number) => PixelRatio.roundToNearestPixel(moderateScale(size));
    const platformSelect = <T,>(ios: T, android: T): T =>
      Platform.OS === 'ios' ? ios : android;

    return {
      scale,
      verticalScale,
      moderateScale,
      fontScale,
      screen: { width, height },
      platformSelect,
      deviceType,
      isLandscape: width > height,
      pixelRatio,
      systemFontScale,
    };
  }, [width, height, pixelRatio, systemFontScale, isTV]);
};
