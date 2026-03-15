/**
 * Finance app theme. Blue palette with modern styling.
 */

import { Platform } from 'react-native';

const primaryLight = '#2563eb';
const primaryDark = '#60a5fa';

export const Colors = {
  light: {
    text: '#1a1a1a',
    background: '#fafafa',
    tint: primaryLight,
    icon: '#6b6b6b',
    tabIconDefault: '#9ca3af',
    tabIconSelected: primaryLight,
    primary: primaryLight,
    secondary: '#1d4ed8',
    card: '#ffffff',
    border: '#f0f0f0',
    success: '#166534',
    warning: '#b45309',
  },
  dark: {
    text: '#fafafa',
    background: '#0d0d0d',
    tint: primaryDark,
    icon: '#a3a3a3',
    tabIconDefault: '#737373',
    tabIconSelected: primaryDark,
    primary: primaryDark,
    secondary: '#93c5fd',
    card: '#1a1a1a',
    border: '#262626',
    success: '#22c55e',
    warning: '#f59e0b',
  },
};

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
