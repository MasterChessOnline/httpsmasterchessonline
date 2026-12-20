import { DarkTheme, DefaultTheme, type Theme } from "expo-router";
import { colorScheme, useColorScheme } from "nativewind";
import { type ColorValue, DynamicColorIOS, Platform, StyleSheet } from "react-native";

export { innerRadius, radius } from "./radius";

// Spacing steps in pt; the same names as the Tailwind spacing tokens.
export const space = { inline: 4, stack: 8, item: 12, inset: 16, margin: 20, group: 32, pause: 48, hero: 96 } as const;

// The site's display face (Cormorant Garamond), loaded in app/_layout.tsx: headlines and the wordmark only.
export const display = { semibold: "CormorantGaramond_600SemiBold", bold: "CormorantGaramond_700Bold" } as const;

// One device pixel: the width of every separator line (`border-hairline`, `h-hairline` in classes).
export const hairline = StyleSheet.hairlineWidth;

// Idea: the board on a tournament table at night; the scoresheet under it, brass for whose move it is.
// Hex mirror of the RGB channels in global.css — change a token in both places.
export const palette = {
  light: {
    background: "#0d0b08",
    foreground: "#f5efe2",
    card: "#1a1712",
    cardForeground: "#f5efe2",
    primary: "#d9b25a",
    primaryForeground: "#1a1408",
    secondary: "#26221b",
    secondaryForeground: "#f5efe2",
    muted: "#26221b",
    mutedForeground: "#a89f8d",
    destructive: "#ff6b5e",
    destructiveForeground: "#1a0b08",
    border: "#2f2a22",
    input: "#26221b",
    // The board: maple and walnut squares, and the marks drawn on them.
    boardLight: "#ead9b3",
    boardDark: "#8b6a44",
    boardLast: "#d9b25a",
    boardMark: "#1a1408",
    boardCheck: "#c8402f",
  },
  dark: {
    background: "#0d0b08",
    foreground: "#f5efe2",
    card: "#1a1712",
    cardForeground: "#f5efe2",
    primary: "#d9b25a",
    primaryForeground: "#1a1408",
    secondary: "#26221b",
    secondaryForeground: "#f5efe2",
    muted: "#26221b",
    mutedForeground: "#a89f8d",
    destructive: "#ff6b5e",
    destructiveForeground: "#1a0b08",
    border: "#2f2a22",
    input: "#26221b",
    // The board: maple and walnut squares, and the marks drawn on them.
    boardLight: "#ead9b3",
    boardDark: "#8b6a44",
    boardLast: "#d9b25a",
    boardMark: "#1a1408",
    boardCheck: "#c8402f",
  },
} as const;

export type ColorScheme = keyof typeof palette;
export type ThemeColors = (typeof palette)[ColorScheme];

// NativeWind's store is what `dark:` utilities read, so hook colors and utilities cannot disagree.
export function useAppColorScheme(): ColorScheme {
  return useColorScheme().colorScheme === "dark" ? "dark" : "light";
}

export function useThemeColors(): ThemeColors {
  return palette[useAppColorScheme()];
}

/**
 * A color with a light and a dark value, for style props on every platform (`DynamicColorIOS` throws on Android).
 *
 * iOS swaps it natively when the appearance changes. Android and web return the value for the scheme at the time
 * of the call, so call it while rendering a component that re-renders on a scheme change (one using `useThemeColors`).
 */
export function dynamicColor(light: string, dark: string): ColorValue {
  if (Platform.OS === "ios") return DynamicColorIOS({ light, dark });
  return colorScheme.get() === "dark" ? dark : light;
}

function navigationTheme(scheme: ColorScheme, base: Theme): Theme {
  const colors = palette[scheme];
  return {
    ...base,
    colors: {
      primary: colors.primary,
      background: colors.background,
      card: colors.card,
      text: colors.foreground,
      border: colors.border,
      notification: colors.destructive,
    },
  };
}

export const navigationThemes: Record<ColorScheme, Theme> = {
  light: navigationTheme("light", DefaultTheme),
  dark: navigationTheme("dark", DarkTheme),
};
