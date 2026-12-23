/**
 * CampusConnect — Arctic Pearl design palette.
 *
 * Defining colours (exact HEX):
 * - Arctic Pearl White  #F7FBFD
 * - Frosted Ice Blue    #D6E6EF
 * - Arctic Steel Blue   #7FA6B8
 * - Deep Ocean Slate    #2A3E4B
 *
 * Supporting colours are used only for pure white surfaces, secondary/muted
 * text, borders, and semantic feedback.
 */
export const Arctic = {
  pearl: "#F7FBFD",
  frost: "#D6E6EF",
  steel: "#7FA6B8",
  ocean: "#2A3E4B",
  white: "#FFFFFF",
  slateGrey: "#71808A",
  softGrey: "#96A3AA",
  mist: "#DCE5E9",
  emerald: "#278568",
  softRed: "#D9535D",
  amber: "#C18A3A",
} as const;

export const palette = {
  pearl: Arctic.pearl,
  frost: Arctic.frost,
  steel: Arctic.steel,
  ocean: Arctic.ocean,
  white: Arctic.white,
  muted: Arctic.slateGrey,
  soft: Arctic.softGrey,
  line: Arctic.mist,
  danger: Arctic.softRed,
  success: Arctic.emerald,
  warning: Arctic.amber,
} as const;

const arcticTheme = {
  background: Arctic.pearl,
  surface: Arctic.white,
  surfaceAlt: Arctic.frost,
  surfaceMuted: Arctic.pearl,
  input: Arctic.frost,
  text: Arctic.ocean,
  textSecondary: Arctic.slateGrey,
  textMuted: Arctic.softGrey,
  primary: Arctic.ocean,
  primaryMuted: Arctic.steel,
  accent: Arctic.steel,
  border: Arctic.mist,
  danger: Arctic.softRed,
  success: Arctic.emerald,
  warning: Arctic.amber,
  tint: Arctic.steel,
  icon: Arctic.ocean,
  tabIconDefault: Arctic.slateGrey,
  tabIconSelected: Arctic.ocean,
  backgroundElement: Arctic.frost,
  backgroundSelected: Arctic.frost,
} as const;

/**
 * Arctic Pearl is the single visual identity of the application on both
 * light and dark system settings. Both entries are intentionally identical.
 */
export const smsLightTheme = arcticTheme;
export const smsDarkTheme = arcticTheme;

export const Colors = {
  light: arcticTheme,
  dark: arcticTheme,
} as const;

export type ThemeName = keyof typeof Colors;
export type AppTheme = typeof arcticTheme;
export type ThemeColor = keyof AppTheme;
