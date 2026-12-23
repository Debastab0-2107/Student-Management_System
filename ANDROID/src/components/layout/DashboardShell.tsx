import React, { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AppButton, Badge, Card, IconTile, InfoRow, ModalSheet, Screen, SectionHeader, StatusBanner } from "@/components/ui/primitives";
import { APP_META } from "@/config/env";
import { dashboardConfig } from "@/config/dashboard";
import { Arctic, Shadow, Spacing, Typography } from "@/constants/theme";
import { useAuth } from "@/context/AuthContext";
import { useResponsive } from "@/hooks/use-responsive";

type RoleKey = keyof typeof dashboardConfig;

export function DashboardShell({ role }: { role: RoleKey }) {
  const cfg = dashboardConfig[role];
  const { session, signOut } = useAuth();
  const { width, margin, isCompact } = useResponsive();
  const insets = useSafeAreaInsets();
  const [accountOpen, setAccountOpen] = useState(false);
  const twoColumns = width >= 400 && !isCompact;

  const displayName = session?.displayName?.trim();
  const facultyType = session?.facultyType && session.facultyType !== "UNKNOWN" ? session.facultyType : undefined;

  return (
    <Screen edges={["bottom"]}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: Math.max(insets.bottom, Spacing.lg) + Spacing.lg }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={[Typography.label, styles.slate]}>{APP_META.institution}</Text>
          <Text style={[Typography.display, styles.ocean]}>{cfg.title}</Text>
          <Text style={[Typography.body, styles.slate]}>{cfg.subtitle}</Text>
          <Badge label={cfg.roleLabel} tone="frosted" />
        </View>

        <Card variant="frosted" elevation="flat" padding="feature" style={styles.profileCard}>
          <View style={styles.profileRow}>
            <IconTile tone="white" size="lg">
              <Ionicons name="person-outline" size={26} color={Arctic.ocean} />
            </IconTile>
            <View style={styles.profileCopy}>
              <Text style={[Typography.label, styles.slate]}>{cfg.greeting}</Text>
              <Text style={[Typography.title, styles.ocean]} numberOfLines={2}>
                {displayName || session?.userId || cfg.roleLabel}
              </Text>
              <Text style={[Typography.supporting, styles.slate]}>
                {session?.role === "TEACHER" ? "Faculty member" : session?.role === "ADMIN" ? "Administrator" : "Student"}
                {facultyType ? ` · ${facultyType === "VISITING" ? "Visiting" : "Permanent"}` : ""}
              </Text>
            </View>
          </View>

          <View style={styles.profileDetails}>
            <InfoRow label="User ID" value={session?.userId ?? "—"} />
            {displayName ? <InfoRow label="Name" value={displayName} /> : null}
            <InfoRow label="Role" value={session?.role ?? "—"} last />
          </View>

          {session?.mustChangePassword ? (
            <StatusBanner tone="warning" message="Your account requires a password change. Please update it through your campus account settings." />
          ) : null}

          <View style={styles.actions}>
            <AppButton
              label="Account details"
              variant="secondary"
              compact
              onPress={() => setAccountOpen(true)}
              icon={<Ionicons name="information-circle-outline" size={17} color={Arctic.ocean} />}
            />
            <AppButton
              label="Sign out"
              variant="primary"
              compact
              onPress={() => void signOut()}
              icon={<Ionicons name="log-out-outline" size={17} color={Arctic.white} />}
            />
          </View>
        </Card>

        <StatusBanner
          tone="info"
          message="Workspace overview. Live records appear here as the corresponding mobile endpoints are connected to the campus server."
        />

        {cfg.sections.map((section) => (
          <View key={section.title} style={styles.section}>
            <SectionHeader title={section.title} subtitle={section.subtitle} />
            <View style={styles.grid}>
              {section.modules.map((mod) => (
                <Card
                  key={mod.title}
                  padding="standard"
                  elevation="soft"
                  style={[styles.moduleCard, { width: twoColumns ? `${50 - 1.5}%` : "100%" }]}
                >
                  <IconTile tone="frosted" size="sm">
                    <Ionicons name={mod.icon} size={19} color={Arctic.ocean} />
                  </IconTile>
                  <Text style={[Typography.title, styles.ocean]} numberOfLines={2}>
                    {mod.title}
                  </Text>
                  <Text style={[Typography.supporting, styles.slate]}>{mod.description}</Text>
                </Card>
              ))}
            </View>
          </View>
        ))}

        <View style={styles.footer}>
          <Text style={[Typography.label, styles.slate]}>{APP_META.name} · {APP_META.institution}</Text>
          <Text style={[Typography.supporting, styles.muted]}>{APP_META.tagline}</Text>
        </View>
      </ScrollView>

      <ModalSheet
        visible={accountOpen}
        onClose={() => setAccountOpen(false)}
        title="Account details"
        subtitle="Verified campus session"
      >
        <Card variant="pearl" elevation="flat" padding="compact">
          <InfoRow label="Institution" value={APP_META.institution} />
          <InfoRow label="Role" value={session?.role ?? "—"} />
          {facultyType ? <InfoRow label="Faculty type" value={facultyType === "VISITING" ? "Visiting" : "Permanent"} /> : null}
          <InfoRow label="User ID" value={session?.userId ?? "—"} last />
        </Card>
        <Text style={[Typography.supporting, styles.slate]}>
          Your credentials and session token are stored securely on this device and are never displayed.
        </Text>
        <AppButton
          label="Sign out"
          variant="primary"
          onPress={() => {
            setAccountOpen(false);
            void signOut();
          }}
        />
      </ModalSheet>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { gap: Spacing.lg, paddingTop: Spacing.sm },
  header: { gap: Spacing.xxs, alignItems: "flex-start" },
  profileCard: { borderColor: "rgba(127,166,184,0.3)", gap: Spacing.md },
  profileRow: { flexDirection: "row", alignItems: "center", gap: Spacing.sm },
  profileCopy: { flex: 1, minWidth: 0, gap: 2 },
  profileDetails: { marginTop: Spacing.xxs },
  actions: { flexDirection: "row", gap: Spacing.sm, flexWrap: "wrap" },
  section: { gap: Spacing.xs },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: Spacing.sm, justifyContent: "space-between" },
  moduleCard: { gap: Spacing.xs, alignItems: "flex-start", ...Shadow.soft },
  footer: { alignItems: "center", gap: Spacing.xxs, paddingTop: Spacing.sm },
  ocean: { color: Arctic.ocean },
  slate: { color: Arctic.slateGrey },
  muted: { color: Arctic.softGrey },
});
