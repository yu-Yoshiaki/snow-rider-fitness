/**
 * Snow Rider Fitness - Theme Configuration
 * スノーボーダー向け筋トレアプリのカラーテーマ
 */

import { Platform } from "react-native";

// Primary brand colors
const iceBlue = "#00D4FF";
const deepBlue = "#0099CC";

export const Colors = {
  light: {
    text: "#1A1A2E",
    textSecondary: "#5A6B7D",
    background: "#F8FAFC",
    surface: "#FFFFFF",
    surfaceElevated: "#E8EEF2",
    tint: iceBlue,
    tintDark: deepBlue,
    icon: "#5A6B7D",
    tabIconDefault: "#8B9CAF",
    tabIconSelected: iceBlue,
    border: "#E0E7EE",
    success: "#00C853",
    warning: "#FF9500",
    error: "#FF3B30",
    cardBackground: "#FFFFFF",
  },
  dark: {
    text: "#FFFFFF",
    textSecondary: "#8B9CAF",
    background: "#0D1B2A",
    surface: "#1B2838",
    surfaceElevated: "#243447",
    tint: iceBlue,
    tintDark: deepBlue,
    icon: "#8B9CAF",
    tabIconDefault: "#5A6B7D",
    tabIconSelected: iceBlue,
    border: "#2D3E50",
    success: "#00C853",
    warning: "#FF9500",
    error: "#FF3B30",
    cardBackground: "#1B2838",
  },
};

// Category colors for workouts
export const CategoryColors = {
  core: "#00D4FF",    // Ice Blue - 体幹
  hip: "#FF6B35",     // Orange - 腰
  legs: "#00C853",    // Green - 足
};

// Difficulty colors
export const DifficultyColors = {
  easy: "#00C853",
  medium: "#FF9500",
  hard: "#FF3B30",
};

export const Fonts = Platform.select({
  ios: {
    sans: "system-ui",
    serif: "ui-serif",
    rounded: "ui-rounded",
    mono: "ui-monospace",
  },
  default: {
    sans: "normal",
    serif: "serif",
    rounded: "normal",
    mono: "monospace",
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});

// Spacing constants
export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

// Border radius constants
export const BorderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
};
