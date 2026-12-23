import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { CampusConnectMark } from "@/components/brand/CampusConnectMark";
import { Badge, Card, IconTile, ModalSheet, PressableCard, Screen, SectionHeader } from "@/components/ui/primitives";
import { APP_META } from "@/config/env";
import { Arctic, Radius, Shadow, Spacing, Typography } from "@/constants/theme";
import { useResponsive } from "@/hooks/use-responsive";
import { useState } from "react";

type RoleItem = {
  href: "/(auth)/login/student" | "/(auth)/login/admin" | "/(auth)/login/faculty?type=permanent" | "/(auth)/login/faculty?type=visiting";
  label: string;
  note: string;
  icon: React.ReactNode;
};

const roles: RoleItem[] = [
  {
    href: "/(auth)/login/student",
    label: "Student Portal",
    note: "Profile, attendance, CA marks, university marks and routine",
    icon: <Ionicons name="school-outline" size={23} color={Arctic.ocean} />,
  },
  {
    href: "/(auth)/login/admin",
    label: "Admin Console",
    note: "Students, faculty, subjects, schedules and campus operations",
    icon: <Ionicons name="shield-checkmark-outline" size={23} color={Arctic.ocean} />,
  },
  {
    href: "/(auth)/login/faculty?type=permanent",
    label: "Permanent Faculty",
    note: "Assigned subjects, CA marks, student records and routine",
    icon: <MaterialCommunityIcons name="book-open-page-variant-outline" size={23} color={Arctic.ocean} />,
  },
  {
    href: "/(auth)/login/faculty?type=visiting",
    label: "Visiting Faculty",
    note: "Assigned classes, attendance and teaching schedule",
    icon: <MaterialCommunityIcons name="briefcase-account-outline" size={23} color={Arctic.ocean} />,
  },
];

export default function WelcomeScreen() {
  const [infoOpen, setInfoOpen] = useState(false);
  const { isCompact } = useResponsive();

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false} bounces={false}>
        <View style={styles.topRow}>
          <View style={styles.brandRow}>
            <CampusConnectMark size={44} showWordmark={false} animated={false} />
            <View style={styles.topText}>
              <Text style={styles.brand} numberOfLines={1}>{APP_META.name}</Text>
              <Text style={[Typography.label, styles.slate]} numberOfLines={2}>{APP_META.institution}</Text>
            </View>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="App information"
            hitSlop={8}
            onPress={() => setInfoOpen(true)}
            style={({ pressed }) => [
              styles.infoBtn,
              { opacity: pressed ? 0.82 : 1, transform: [{ scale: pressed ? 0.97 : 1 }] },
            ]}
          >
            <Ionicons name="information-circle-outline" size={21} color={Arctic.ocean} />
          </Pressable>
        </View>

        <View style={styles.hero}>
          <View style={styles.heroDecorCircle} />
          <View style={styles.heroDecorRing} />
          <View style={styles.heroTop}>
            <Badge label="Official campus access" tone="white" />
            <View style={styles.heroIcons}>
              <IconTile tone="white" size="sm">
                <Ionicons name="school-outline" size={17} color={Arctic.ocean} />
              </IconTile>
              <IconTile tone="steel" size="sm">
                <MaterialCommunityIcons name="book-education-outline" size={17} color={Arctic.ocean} />
              </IconTile>
            </View>
          </View>
          <Text style={[styles.heroTitle, isCompact && { fontSize: 26, lineHeight: 33 }]}>
            Welcome to your campus hub
          </Text>
          <Text style={[Typography.body, styles.heroBody]}>
            {APP_META.tagline} Sign in securely to manage attendance, academics, schedules, and campus operations.
          </Text>
          <View style={styles.heroFooter}>
            <View style={styles.heroDotRow}>
              <View style={styles.heroDot} />
              <Text style={styles.heroFootText}>Role-based access</Text>
            </View>
            <View style={styles.heroDotRow}>
              <View style={styles.heroDot} />
              <Text style={styles.heroFootText}>Verified by campus server</Text>
            </View>
          </View>
        </View>

        <SectionHeader
          title="Choose your portal"
          subtitle="Select the workspace that matches your role."
          style={styles.sectionHead}
        />

        <View style={styles.list}>
          {roles.map((role) => (
            <PressableCard
              key={role.label}
              onPress={() => router.push(role.href as any)}
              accessibilityLabel={`Open ${role.label}`}
              style={styles.roleCard}
            >
              <IconTile tone="frosted">{role.icon}</IconTile>
              <View style={styles.roleBody}>
                <Text style={[Typography.title, styles.ocean]}>{role.label}</Text>
                <Text style={[Typography.supporting, styles.slate]} numberOfLines={2}>
                  {role.note}
                </Text>
              </View>
              <View style={styles.chevron}>
                <Ionicons name="chevron-forward" size={18} color={Arctic.ocean} />
              </View>
            </PressableCard>
          ))}
        </View>

        <Card variant="frosted" elevation="flat" padding="compact" style={styles.trustCard}>
          <Ionicons name="lock-closed-outline" size={17} color={Arctic.ocean} style={styles.trustIcon} />
          <Text style={[Typography.supporting, styles.trustText]}>
            Connected to the official CampusConnect backend. Your role and permissions are verified by the server.
          </Text>
        </Card>
      </ScrollView>

      <ModalSheet
        visible={infoOpen}
        onClose={() => setInfoOpen(false)}
        title={APP_META.name}
        subtitle={APP_META.institution}
      >
        <Text style={[Typography.body, styles.slate]}>{APP_META.tagline}</Text>
        <Text style={[Typography.supporting, styles.slate]}>
          Choose your campus role to sign in with your official credentials. Access is verified securely by the CampusConnect server.
        </Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => setInfoOpen(false)}
          style={({ pressed }) => [styles.sheetBtn, { opacity: pressed ? 0.85 : 1 }]}
        >
          <Text style={[Typography.button, styles.ocean]}>Got it</Text>
        </Pressable>
      </ModalSheet>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { gap: Spacing.lg, paddingTop: Spacing.sm, paddingBottom: Spacing.xl },
  topRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: Spacing.sm },
  brandRow: { flexDirection: "row", alignItems: "center", gap: Spacing.xs, flex: 1, minWidth: 0 },
  topText: { gap: 2, flex: 1, minWidth: 0 },
  brand: { fontSize: 22, lineHeight: 28, fontWeight: "700", color: Arctic.ocean, letterSpacing: 0.1 },
  slate: { color: Arctic.slateGrey },
  ocean: { color: Arctic.ocean },
  infoBtn: {
    width: 44,
    height: 44,
    borderRadius: Radius.control,
    backgroundColor: Arctic.white,
    borderWidth: 1,
    borderColor: Arctic.mist,
    alignItems: "center",
    justifyContent: "center",
    ...Shadow.soft,
  },
  hero: {
    backgroundColor: Arctic.frost,
    borderRadius: Radius.panel,
    borderWidth: 1,
    borderColor: "rgba(127,166,184,0.28)",
    padding: Spacing.lg,
    gap: Spacing.sm,
    overflow: "hidden",
  },
  heroTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: Spacing.sm },
  heroIcons: { flexDirection: "row", gap: Spacing.xs },
  heroTitle: { fontSize: 28, lineHeight: 35, fontWeight: "700", color: Arctic.ocean },
  heroBody: { color: Arctic.slateGrey },
  heroFooter: { flexDirection: "row", flexWrap: "wrap", gap: Spacing.sm, marginTop: Spacing.xs },
  heroDotRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  heroDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: Arctic.steel },
  heroFootText: { fontSize: 12, lineHeight: 17, fontWeight: "600", color: Arctic.ocean },
  heroDecorCircle: { position: "absolute", width: 160, height: 160, borderRadius: 80, right: -54, top: -56, backgroundColor: Arctic.white, opacity: 0.5 },
  heroDecorRing: { position: "absolute", width: 100, height: 100, borderRadius: 50, left: -34, bottom: -40, borderWidth: 1, borderColor: Arctic.steel, opacity: 0.3 },
  sectionHead: { marginTop: Spacing.xs },
  list: { gap: Spacing.sm },
  roleCard: { flexDirection: "row", alignItems: "center", gap: Spacing.sm, padding: Spacing.md },
  roleBody: { flex: 1, minWidth: 0, gap: Spacing.xxs },
  chevron: {
    width: 34,
    height: 34,
    borderRadius: Radius.control,
    backgroundColor: Arctic.frost,
    alignItems: "center",
    justifyContent: "center",
  },
  trustCard: { flexDirection: "row", alignItems: "flex-start", gap: Spacing.xs },
  trustIcon: { marginTop: 1 },
  trustText: { flex: 1, color: Arctic.slateGrey },
  sheetBtn: {
    minHeight: 46,
    borderRadius: Radius.control,
    backgroundColor: Arctic.frost,
    alignItems: "center",
    justifyContent: "center",
    marginTop: Spacing.xs,
  },
});
