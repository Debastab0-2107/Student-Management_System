import { useWindowDimensions } from "react-native";
import { Layout } from "@/constants/theme";

export type ResponsiveMetrics = {
  width: number;
  height: number;
  /** Horizontal page margin tuned for small, standard and large phones. */
  margin: number;
  /** Compact phones (< 360 dp) or large system font scaling. */
  isCompact: boolean;
  /** Tablets / large phones (>= 460 dp). */
  isWide: boolean;
  /** System font scale, capped for layout decisions only (fonts are never shrunk). */
  fontScale: number;
};

export function useResponsive(): ResponsiveMetrics {
  const { width, height, fontScale } = useWindowDimensions();
  const isCompact = width < 360 || fontScale > 1.2;
  const isWide = width >= 460;
  const margin =
    width < 360
      ? Layout.marginSmall
      : width >= 460
        ? Layout.marginLarge
        : Layout.marginStandard;

  return { width, height, margin, isCompact, isWide, fontScale };
}
