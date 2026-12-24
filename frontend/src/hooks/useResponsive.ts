import { useWindowDimensions } from 'react-native';

export function useResponsive() {
  const { width } = useWindowDimensions();

  const isTablet = width >= 640 && width < 1024;
  const isDesktop = width >= 1024;
  const columns = isDesktop ? 3 : isTablet ? 2 : 1;
  const horizontalPadding = isDesktop ? 32 : isTablet ? 24 : 16;

  return {
    width,
    isMobile: width < 640,
    isTablet,
    isDesktop,
    columns,
    horizontalPadding,
  };
}
