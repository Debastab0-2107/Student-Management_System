/**
 * Central CampusConnect design tokens — Arctic Pearl.
 * Every screen and shared component imports spacing, radii, typography,
 * shadows and colours from here.
 */
import { Platform } from "react-native";
import { Arctic, Colors } from "@/constants/colors";

export { Arctic, Colors };
export type { ThemeColor, ThemeName } from "@/constants/colors";

export const Fonts = Platform.select({
  ios: {
    sans: "System",
    serif: "Georgia",
    rounded: "System",
    mono: "Menlo",
  },
  default: {
    sans: "sans-serif",
    serif: "serif",
    rounded: "sans-serif-medium",
    mono: "monospace",
  },
  web: {
    sans: "Inter, ui-sans-serif, system-ui, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "ui-rounded, system-ui, sans-serif",
    mono: "ui-monospace, SFMono-Regular, Menlo, monospace",
  },
});

/** Consistent 4/8/12/16/20/24/32 dp spacing scale. */
export const Spacing = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  // compatibility aliases
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const Radius = {
  control: 11,
  card: 16,
  panel: 22,
  sheet: 24,
  sm: 10,
  md: 14,
  lg: 20,
  pill: 999,
} as const;

export const Typography = {
  display: { fontSize: 28, lineHeight: 35, fontWeight: "700" as const },
  heading: { fontSize: 22, lineHeight: 29, fontWeight: "700" as const },
  title: { fontSize: 17, lineHeight: 24, fontWeight: "600" as const },
  body: { fontSize: 15, lineHeight: 22, fontWeight: "400" as const },
  supporting: { fontSize: 13, lineHeight: 19, fontWeight: "400" as const },
  label: { fontSize: 12, lineHeight: 17, fontWeight: "600" as const },
  button: { fontSize: 15, lineHeight: 21, fontWeight: "600" as const },
} as const;

export const Shadow = {
  soft: {
    shadowColor: Arctic.ocean,
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  raised: {
    shadowColor: Arctic.ocean,
    shadowOpacity: 0.09,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  none: {
    shadowColor: "transparent",
    shadowOpacity: 0,
    shadowRadius: 0,
    shadowOffset: { width: 0, height: 0 },
    elevation: 0,
  },
} as const;

export const Layout = {
  marginSmall: 16,
  marginStandard: 18,
  marginLarge: 22,
  maxContentWidth: 720,
  minTouchTarget: 44,
} as const;

export const BottomTabInset = Platform.select({ ios: 34, android: 24 }) ?? 0;
export const MaxContentWidth = Layout.maxContentWidth;
