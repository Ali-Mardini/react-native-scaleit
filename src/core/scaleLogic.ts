export type DeviceType = 'phone' | 'tablet' | 'tv';

// This is a window layout classification, not a hardware model detector.
export const getDeviceType = (width: number, height: number, isTV = false): DeviceType => {
  if (isTV) return 'tv';
  return Math.min(width, height) >= 600 ? 'tablet' : 'phone';
};

export const getScalingFactor = (deviceType: DeviceType): number => {
  if (deviceType === 'tv') return 1.5;
  if (deviceType === 'tablet') return 1.2;
  return 1;
};
