import React, { useEffect, useState } from "react";
import { Animated, Easing, StyleSheet, Text, View } from "react-native";
import Svg, { Circle, Defs, G, LinearGradient, Path, Rect, Stop } from "react-native-svg";
import { APP_META } from "@/config/env";
import { Arctic, Spacing } from "@/constants/theme";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

type Props = {
  size?: number;
  showWordmark?: boolean;
  subtitle?: string;
  animated?: boolean;
  tone?: "auto" | "light" | "dark" | "brand";
};

/** Arctic Pearl CampusConnect emblem and optional wordmark. */
export function CampusConnectMark({
  size = 132,
  showWordmark = true,
  subtitle,
  animated = true,
}: Props) {
  const reduceMotion = useReducedMotion();
  const shouldAnimate = animated && !reduceMotion;
  const [scale] = useState(() => new Animated.Value(shouldAnimate ? 0.94 : 1));
  const [opacity] = useState(() => new Animated.Value(shouldAnimate ? 0 : 1));
  const [glow] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (!shouldAnimate) return;
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 650,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.spring(scale, {
        toValue: 1,
        friction: 8,
        tension: 55,
        useNativeDriver: true,
      }),
      Animated.loop(
        Animated.sequence([
          Animated.timing(glow, { toValue: 1, duration: 1900, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
          Animated.timing(glow, { toValue: 0, duration: 1900, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        ])
      ),
    ]).start();
  }, [glow, opacity, scale, shouldAnimate]);

  const glowScale = glow.interpolate({ inputRange: [0, 1], outputRange: [1, 1.07] });
  const glowOpacity = glow.interpolate({ inputRange: [0, 1], outputRange: [0.18, 0.34] });

  return (
    <View style={styles.wrap}>
      <View style={[styles.emblemWrap, { width: size + 36, height: size + 36 }]}>
        {shouldAnimate ? (
          <Animated.View
            pointerEvents="none"
            style={[
              styles.glow,
              {
                width: size + 24,
                height: size + 24,
                borderRadius: (size + 24) / 2,
                backgroundColor: Arctic.frost,
                opacity: glowOpacity,
                transform: [{ scale: glowScale }],
              },
            ]}
          />
        ) : null}
        <Animated.View style={{ opacity, transform: [{ scale }] }}>
          <CampusConnectEmblem size={size} />
        </Animated.View>
      </View>

      {showWordmark ? (
        <Animated.View style={{ opacity, alignItems: "center", gap: Spacing.xxs }}>
          <Text style={styles.name}>{APP_META.name}</Text>
          <View style={styles.rule} />
          <Text style={styles.institution}>{APP_META.institution}</Text>
          {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        </Animated.View>
      ) : null}
    </View>
  );
}

export function CampusConnectEmblem({ size = 128 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 128 128" fill="none" accessibilityLabel="CampusConnect emblem">
      <Defs>
        <LinearGradient id="arcticShield" x1="64" y1="12" x2="64" y2="114" gradientUnits="userSpaceOnUse">
          <Stop stopColor="#3D5A6B" />
          <Stop offset="1" stopColor="#2A3E4B" />
        </LinearGradient>
        <LinearGradient id="arcticSteel" x1="26" y1="26" x2="102" y2="102" gradientUnits="userSpaceOnUse">
          <Stop stopColor="#D6E6EF" />
          <Stop offset="1" stopColor="#7FA6B8" />
        </LinearGradient>
      </Defs>
      <Path d="M64 10 L104 24 V58C104 82 87 100 64 114C41 100 24 82 24 58V24L64 10Z" fill="url(#arcticShield)" />
      <Path d="M64 10 L104 24 V58C104 82 87 100 64 114C41 100 24 82 24 58V24L64 10Z" stroke="url(#arcticSteel)" strokeWidth="2.2" />
      <Path d="M64 19 L96 30 V58C96 78 82 93 64 105C46 93 32 78 32 58V30L64 19Z" stroke="#D6E6EF" strokeOpacity="0.45" strokeWidth="1.2" />
      <G stroke="#7FA6B8" strokeWidth="1.3" strokeOpacity="0.8">
        <Path d="M48 38L64 31L80 38" />
        <Path d="M48 38L48 48" />
        <Path d="M80 38L80 48" />
        <Path d="M48 48L64 55L80 48" />
      </G>
      <Circle cx="64" cy="31" r="3" fill="#D6E6EF" />
      <Circle cx="48" cy="38" r="2.4" fill="#F7FBFD" />
      <Circle cx="80" cy="38" r="2.4" fill="#F7FBFD" />
      <Path d="M56 31L64 27L72 31L64 35L56 31Z" fill="#F7FBFD" />
      <Path d="M59 33V36C59 37.7 61.2 39 64 39C66.8 39 69 37.7 69 36V33" stroke="#D6E6EF" strokeWidth="1" />
      <Path d="M72 31V35.5" stroke="#7FA6B8" strokeWidth="1" strokeLinecap="round" />
      <Circle cx="72" cy="36.3" r="0.9" fill="#7FA6B8" />
      <Path d="M40 62H88" stroke="#D6E6EF" strokeWidth="1.8" strokeLinecap="round" />
      <Rect x="42" y="64" width="4" height="22" rx="1.2" fill="#D6E6EF" />
      <Rect x="62" y="64" width="4" height="22" rx="1.2" fill="#D6E6EF" />
      <Rect x="82" y="64" width="4" height="22" rx="1.2" fill="#D6E6EF" />
      <Path d="M40 86H88" stroke="#7FA6B8" strokeWidth="1.8" strokeLinecap="round" />
      <Path d="M46 58L64 50L82 58" stroke="#F7FBFD" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M64 57V79" stroke="#F7FBFD" strokeWidth="1.4" strokeLinecap="round" />
      <Path d="M64 58C59 54 52 53 45 54V76C52 75 59 76 64 80" fill="#D6E6EF" fillOpacity="0.2" stroke="#F7FBFD" strokeWidth="1.2" strokeLinejoin="round" />
      <Path d="M64 58C69 54 76 53 83 54V76C76 75 69 76 64 80" fill="#D6E6EF" fillOpacity="0.2" stroke="#F7FBFD" strokeWidth="1.2" strokeLinejoin="round" />
      <Path d="M64 92L66.2 96.5L71 97.2L67.5 100.5L68.4 105.2L64 102.8L59.6 105.2L60.5 100.5L57 97.2L61.8 96.5L64 92Z" fill="#D6E6EF" />
    </Svg>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: "center", gap: Spacing.xxs },
  emblemWrap: { alignItems: "center", justifyContent: "center" },
  glow: { position: "absolute" },
  name: { fontSize: 34, lineHeight: 41, fontWeight: "700", color: Arctic.ocean, letterSpacing: 0.2 },
  rule: { width: 42, height: 3, borderRadius: 2, backgroundColor: Arctic.steel, marginTop: Spacing.xxs },
  institution: {
    fontSize: 12,
    lineHeight: 17,
    fontWeight: "600",
    letterSpacing: 1.1,
    textTransform: "uppercase",
    textAlign: "center",
    color: Arctic.slateGrey,
    marginTop: Spacing.xxs,
  },
  subtitle: { fontSize: 13, lineHeight: 19, textAlign: "center", marginTop: Spacing.xs, maxWidth: 300, color: Arctic.slateGrey },
});
