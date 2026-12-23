import React, { useState } from "react";
import { Link, router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CampusConnectEmblem } from "@/components/brand/CampusConnectMark";
import { AppButton, Card, Field, Screen, StatusBanner } from "@/components/ui/primitives";
import { APP_META } from "@/config/env";
import { ROUTES } from "@/config/routes";
import { Arctic, Radius, Spacing, Typography } from "@/constants/theme";
import { ApiError, api } from "@/services/api/client";

export function ForgotPasswordForm({ mode }: { mode: "student" | "faculty" }) {
  const insets = useSafeAreaInsets();
  const [id, setId] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [errors, setErrors] = useState<{ id?: string; email?: string; form?: string }>({});
  const [touched, setTouched] = useState<{ id: boolean; email: boolean }>({ id: false, email: false });
  const [submitted, setSubmitted] = useState(false);

  const isStudent = mode === "student";
  const title = isStudent ? "Student Password Reset" : "Faculty Password Reset";
  const idLabel = isStudent ? "Student ID" : "Teacher ID";

  function validate(nextId = id, nextEmail = email) {
    const next: { id?: string; email?: string } = {};
    if (!nextId.trim()) next.id = isStudent ? "Please enter your Student ID." : "Please enter your Teacher ID.";
    if (!nextEmail.trim()) next.email = "Please enter your registered email address.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(nextEmail.trim())) next.email = "Please enter a valid email address.";
    return next;
  }

  async function onSubmit() {
    if (loading) return;
    setSubmitted(true);
    setMsg(null);
    setErrors((p) => ({ ...p, form: undefined }));
    const next = validate();
    setErrors(next);
    if (next.id || next.email) return;
    setLoading(true);
    try {
      const path = isStudent ? "/auth/student/forgot-password" : "/faculty/password/forgot";
      const body = isStudent ? { studentId: id.trim(), email: email.trim() } : { teacherId: id.trim(), email: email.trim() };
      const res = await api.post<{ message?: string }>(path, body, { auth: false });
      setMsg(res?.message || "If the account exists, a reset link has been sent to the registered email.");
    } catch (e) {
      const message = e instanceof ApiError ? e.message : "Could not request password reset. Please try again.";
      const lower = message.toLowerCase();
      if (lower.includes("not found")) setErrors({ id: `No account found for this ${idLabel.toLowerCase()}.` });
      else if (lower.includes("email")) setErrors({ email: "The email address does not match our records." });
      else setErrors({ form: /network|failed to fetch/i.test(lower) ? "Network connection failed. Please check your connection and try again." : message });
    } finally {
      setLoading(false);
    }
  }

  const idError = touched.id || submitted ? errors.id : undefined;
  const emailError = touched.email || submitted ? errors.email : undefined;

  return (
    <Screen>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
        <ScrollView
          contentContainerStyle={[styles.content, { paddingTop: Math.max(insets.top, Spacing.sm), paddingBottom: Math.max(insets.bottom, Spacing.lg) }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.topRow}>
            <Pressable
              onPress={() => router.back()}
              accessibilityRole="button"
              accessibilityLabel="Back"
              hitSlop={8}
              style={({ pressed }) => [styles.backBtn, { opacity: pressed ? 0.75 : 1 }]}
            >
              <Ionicons name="arrow-back" size={20} color={Arctic.ocean} />
            </Pressable>
            <View style={styles.institutionHeader}>
              <CampusConnectEmblem size={28} />
              <Text style={[Typography.label, styles.institutionText]} numberOfLines={2}>
                {APP_META.institution}
              </Text>
            </View>
            <View style={styles.backBtn} />
          </View>

          <View style={styles.intro}>
            <Text style={[Typography.display, styles.ocean]}>{title}</Text>
            <Text style={[Typography.body, styles.slate]}>
              Enter your ID and registered email to receive a password reset link.
            </Text>
          </View>

          <Card padding="feature" style={styles.formCard}>
            {errors.form ? <StatusBanner tone="error" message={errors.form} /> : null}
            {msg ? <StatusBanner tone="success" message={msg} /> : null}

            <Field
              label={idLabel}
              iconName={isStudent ? "card-outline" : "id-card-outline"}
              value={id}
              onChangeText={(v) => {
                setId(v);
                if (touched.id || submitted) setErrors((p) => ({ ...p, id: validate(v, email).id, form: undefined }));
              }}
              onBlur={() => {
                setTouched((p) => ({ ...p, id: true }));
                setErrors((p) => ({ ...p, id: validate(id, email).id }));
              }}
              autoCapitalize="none"
              placeholder={idLabel}
              editable={!loading}
              error={idError}
            />

            <Field
              label="Registered Email"
              iconName="mail-outline"
              value={email}
              onChangeText={(v) => {
                setEmail(v);
                if (touched.email || submitted) setErrors((p) => ({ ...p, email: validate(id, v).email, form: undefined }));
              }}
              onBlur={() => {
                setTouched((p) => ({ ...p, email: true }));
                setErrors((p) => ({ ...p, email: validate(id, email).email }));
              }}
              autoCapitalize="none"
              keyboardType="email-address"
              placeholder="name@example.com"
              editable={!loading}
              error={emailError}
            />

            <AppButton label="Send reset link" onPress={onSubmit} loading={loading} />
            <Link href={isStudent ? ROUTES.loginStudent : ROUTES.loginFaculty} style={styles.link}>
              Back to login
            </Link>
          </Card>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { gap: Spacing.md },
  topRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: Spacing.xs },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: Radius.control,
    backgroundColor: Arctic.white,
    borderWidth: 1,
    borderColor: Arctic.mist,
    alignItems: "center",
    justifyContent: "center",
  },
  institutionHeader: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: Spacing.xs, flex: 1 },
  institutionText: { color: Arctic.ocean, fontWeight: "700", letterSpacing: 0.3, textAlign: "center" },
  intro: { gap: Spacing.xs, paddingTop: Spacing.sm },
  formCard: { gap: Spacing.md },
  ocean: { color: Arctic.ocean },
  slate: { color: Arctic.slateGrey },
  link: { textAlign: "center", fontSize: 14, fontWeight: "600", color: Arctic.ocean, paddingVertical: Spacing.xs },
});
