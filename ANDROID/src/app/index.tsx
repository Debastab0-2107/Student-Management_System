import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Animated, Easing, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "@/context/AuthContext";
import { CampusConnectMark } from "@/components/brand/CampusConnectMark";
import { APP_META } from "@/config/env";
import { ROUTES } from "@/config/routes";
import { Arctic, Spacing } from "@/constants/theme";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

export default function Index() {
  const { session, isHydrating } = useAuth();
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion();
  const [fade] = useState(() => new Animated.Value(reduceMotion ? 1 : 0));
  const [rise] = useState(() => new Animated.Value(reduceMotion ? 0 : 16));
  const [line] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (reduceMotion) {
      line.setValue(1);
      return;
    }
    Animated.parallel([
      Animated.timing(fade, { toValue: 1, duration: 600, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.timing(rise, { toValue: 0, duration: 600, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.timing(line, { toValue: 1, duration: 1400, delay: 200, easing: Easing.inOut(Easing.quad), useNativeDriver: false }),
    ]).start();
  }, [fade, line, reduceMotion, rise]);

  useEffect(() => {
    if (isHydrating) return;
    const target = !session
      ? ROUTES.welcome
      : session.role === "ADMIN"
        ? ROUTES.admin
        : session.role === "STUDENT"
          ? ROUTES.student
          : session.facultyType === "VISITING"
            ? ROUTES.visiting
            : ROUTES.permanent;

    const timer = setTimeout(() => router.replace(target), reduceMotion ? 900 : 1700);
    return () => clearTimeout(timer);
  }, [isHydrating, reduceMotion, session]);

  const lineWidth = line.interpolate({ inputRange: [0, 1], outputRange: ["12%", "68%"] });

  return (
    <View style={[styles.root, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <View style={styles.arcLarge} />
      <View style={styles.arcRing} />
      <View style={styles.arcSmall} />

      <Animated.View style={[styles.center, { opacity: fade, transform: [{ translateY: rise }] }]}>
        <CampusConnectMark size={140} subtitle={APP_META.tagline} animated={!reduceMotion} />
      </Animated.View>

      <Animated.View style={[styles.footer, { opacity: fade }]}>
        <Text style={styles.footerLabel}>Secure campus access</Text>
        <View style={styles.track}>
          <Animated.View style={[styles.bar, { width: lineWidth }]} />
        </View>
        <Text style={styles.footerMeta}>{APP_META.institution}</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: Spacing.xl, overflow: "hidden", backgroundColor: Arctic.pearl },
  arcLarge: { position: "absolute", width: 300, height: 300, borderRadius: 150, right: -90, top: -90, backgroundColor: Arctic.frost, opacity: 0.52 },
  arcRing: { position: "absolute", width: 260, height: 260, borderRadius: 130, left: -110, bottom: -70, borderWidth: 1, borderColor: Arctic.steel, opacity: 0.35 },
  arcSmall: { position: "absolute", width: 120, height: 120, borderRadius: 60, right: 20, bottom: 130, backgroundColor: Arctic.frost, opacity: 0.42 },
  center: { alignItems: "center", justifyContent: "center" },
  footer: { position: "absolute", bottom: 48, left: 24, right: 24, alignItems: "center", gap: Spacing.xs },
  footerLabel: { color: Arctic.slateGrey, fontSize: 12, fontWeight: "600", letterSpacing: 1.2, textTransform: "uppercase" },
  track: { width: "100%", maxWidth: 240, height: 3, borderRadius: 3, backgroundColor: Arctic.frost, overflow: "hidden" },
  bar: { height: "100%", borderRadius: 3, backgroundColor: Arctic.steel },
  footerMeta: { color: Arctic.softGrey, fontSize: 12, lineHeight: 17, textAlign: "center" },
});
