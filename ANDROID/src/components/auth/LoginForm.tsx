import React, { useMemo, useState } from "react";
import { Link, router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import {
  ActivityIndicator,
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
import { RoleIllustration } from "@/components/brand/RoleIllustration";
import { Field, StatusBanner } from "@/components/ui/primitives";
import { APP_META } from "@/config/env";
import { ROUTES } from "@/config/routes";
import { Arctic, Radius, Shadow, Spacing, Typography } from "@/constants/theme";
import { useAuth } from "@/context/AuthContext";
import { useResponsive } from "@/hooks/use-responsive";
import { ApiError } from "@/services/api/client";
import { loginAdmin, loginFaculty, loginStudent } from "@/services/auth/authService";

type Mode = "student" | "admin" | "faculty";
type FacultyKind = "permanent" | "visiting";
type FieldErrors = { id?: string; password?: string; form?: string };

const config = {
  student: {
    title: "Student Login",
    idLabel: "Student ID",
    idPlaceholder: "Enter your student ID",
    submit: "Sign in",
    forgot: ROUTES.forgotStudent,
    idIcon: "card-outline" as const,
    requiredId: "Please enter your Student ID.",
    welcome: "Welcome back, scholar",
    subtitle: "Sign in to access your attendance, marks, schedule, and campus updates.",
  },
  admin: {
    title: "Admin Login",
    idLabel: "Username",
    idPlaceholder: "Enter your username",
    submit: "Sign in",
    forgot: null,
    idIcon: "person-outline" as const,
    requiredId: "Please enter your username.",
    welcome: "Welcome back, administrator",
    subtitle: "Sign in to manage students, faculty, subjects, and campus operations.",
  },
  faculty: {
    title: "Faculty Login",
    idLabel: "Teacher ID",
    idPlaceholder: "Enter your teacher ID",
    submit: "Sign in",
    forgot: ROUTES.forgotFaculty,
    idIcon: "id-card-outline" as const,
    requiredId: "Please enter your Teacher ID.",
    welcome: "Welcome back, faculty",
    subtitle: "Sign in to manage classes, attendance, and academic records.",
  },
} as const;

function isValidId(value: string) {
  // Backend defines identifier formats; only reject empty/whitespace values locally.
  return value.trim().length > 0;
}

function humanizeAuthError(error: unknown, mode: Mode): { fieldErrors: FieldErrors } {
  const fallback = "Unable to sign in right now. Please try again.";
  if (!(error instanceof ApiError)) {
    const msg = error instanceof Error ? error.message : fallback;
    if (/mobile access token|mobile-auth compatibility/i.test(msg)) return { fieldErrors: { form: msg } };
    return {
      fieldErrors: {
        form: /network|failed to fetch|timed? out|network request failed/i.test(msg)
          ? "Network connection failed. Check your internet or server connection and try again."
          : fallback,
      },
    };
  }

  const raw = (error.message || "").trim();
  const lower = raw.toLowerCase();
  const idLabel = mode === "student" ? "Student ID" : mode === "admin" ? "username" : "Teacher ID";

  if (
    error.status === 401 ||
    lower.includes("invalid credential") ||
    lower.includes("bad credential") ||
    lower.includes("incorrect password") ||
    lower.includes("wrong password")
  ) {
    return { fieldErrors: { form: `The ${idLabel} or password you entered is incorrect.` } };
  }
  if (error.status === 404 || lower.includes("not found") || lower.includes("no user") || lower.includes("does not exist")) {
    return { fieldErrors: { id: `No account found for this ${idLabel}.` } };
  }
  if (lower.includes("disabled") || lower.includes("inactive") || lower.includes("blocked")) {
    return { fieldErrors: { form: "This account is currently inactive. Please contact the administrator." } };
  }
  if (error.status === 429 || lower.includes("too many")) {
    return { fieldErrors: { form: "Too many sign-in attempts. Please wait a moment and try again." } };
  }
  if (error.status && error.status >= 500) {
    return { fieldErrors: { form: "The server is currently unavailable. Please try again in a moment." } };
  }
  if (lower.includes("network") || lower.includes("failed to fetch") || lower.includes("timeout")) {
    return { fieldErrors: { form: "Network connection failed. Check your internet or server connection and try again." } };
  }
  if (lower.includes("session") || lower.includes("token") || lower.includes("unauthorized")) {
    return { fieldErrors: { form: "Your sign-in session could not be verified. Please try again." } };
  }
  const safe = raw && raw.length < 160 && !raw.includes("<") && !raw.includes("\n") ? raw : fallback;
  return { fieldErrors: { form: safe } };
}

export function LoginForm({ mode, facultyType }: { mode: Mode; facultyType?: FacultyKind }) {
  const insets = useSafeAreaInsets();
  const { margin, isCompact } = useResponsive();
  const { setSession } = useAuth();
  const cfg = config[mode];
  const [id, setId] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [touched, setTouched] = useState<{ id: boolean; password: boolean }>({ id: false, password: false });
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});

  const title = useMemo(() => {
    if (mode !== "faculty") return cfg.title;
    if (facultyType === "permanent") return "Permanent Faculty Login";
    if (facultyType === "visiting") return "Visiting Faculty Login";
    return "Faculty Login";
  }, [cfg.title, facultyType, mode]);

  const welcome = useMemo(() => {
    if (mode !== "faculty") return cfg.welcome;
    if (facultyType === "visiting") return "Welcome back, visiting faculty";
    return "Welcome back, faculty";
  }, [cfg.welcome, facultyType, mode]);

  const subtitle = useMemo(() => {
    if (mode === "faculty") {
      if (facultyType === "visiting") return "Sign in to access your assigned classes, attendance, and schedule.";
      if (facultyType === "permanent") return "Sign in to manage classes, attendance, marks, and academic records.";
    }
    return cfg.subtitle;
  }, [cfg.subtitle, facultyType, mode]);

  const illustrationRole = mode === "faculty" ? (facultyType === "visiting" ? "visiting" : "permanent") : mode;

  function validate(nextId = id, nextPassword = password): FieldErrors {
    const next: FieldErrors = {};
    const trimmed = nextId.trim();
    if (!trimmed) next.id = cfg.requiredId;
    else if (!isValidId(trimmed)) next.id = "Please enter a valid ID.";
    if (!nextPassword) next.password = "Please enter your password.";
    return next;
  }

  function setFieldError(field: keyof FieldErrors, message?: string) {
    setErrors((prev) => ({ ...prev, [field]: message }));
  }

  async function onSubmit() {
    if (loading) return;
    setSubmitAttempted(true);
    setErrors((prev) => ({ ...prev, form: undefined }));
    const nextErrors = validate();
    setErrors(nextErrors);
    if (nextErrors.id || nextErrors.password) return;

    setLoading(true);
    try {
      const session =
        mode === "admin"
          ? await loginAdmin({ adminId: id.trim(), password })
          : mode === "student"
            ? await loginStudent({ studentId: id.trim(), password })
            : await loginFaculty({ teacherId: id.trim(), password });
      setSession(session);

      if (session.role === "ADMIN") router.replace(ROUTES.admin);
      else if (session.role === "STUDENT") router.replace(ROUTES.student);
      else if (session.facultyType === "VISITING") router.replace(ROUTES.visiting);
      else if (session.facultyType === "PERMANENT") router.replace(ROUTES.permanent);
      else setErrors({ form: "Your faculty role could not be verified. Please contact the administrator." });
    } catch (e) {
      setErrors(humanizeAuthError(e, mode).fieldErrors);
    } finally {
      setLoading(false);
    }
  }

  const idError = touched.id || submitAttempted ? errors.id : undefined;
  const passwordError = touched.password || submitAttempted ? errors.password : undefined;

  return (
    <View style={styles.root}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          <View
            style={[
              styles.hero,
              {
                paddingTop: Math.max(insets.top, Spacing.md) + Spacing.xs,
                paddingHorizontal: margin,
              },
            ]}
          >
            <View style={styles.heroDecorA} />
            <View style={styles.heroDecorB} />
            <View style={styles.heroDecorLine} />

            <View style={styles.heroTopRow}>
              <Pressable
                onPress={() => router.replace(ROUTES.welcome)}
                accessibilityRole="button"
                accessibilityLabel="Back to role selection"
                hitSlop={8}
                style={({ pressed }) => [styles.backBtn, { opacity: pressed ? 0.72 : 1 }]}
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

            <View style={styles.heroContent}>
              <View style={styles.heroCopy}>
                <Text style={[Typography.supporting, styles.heroEyebrow]}>{welcome}</Text>
                <Text style={[styles.heroTitle, isCompact && { fontSize: 26, lineHeight: 33 }]}>
                  {title.replace(" Login", "")}
                </Text>
                <Text style={[Typography.supporting, styles.heroSub]}>{subtitle}</Text>
              </View>
              {!isCompact ? (
                <View style={styles.illustrationWrap}>
                  <RoleIllustration role={illustrationRole} size={142} />
                </View>
              ) : null}
            </View>
          </View>

          <View
            style={[
              styles.panel,
              {
                paddingHorizontal: margin,
                paddingBottom: Math.max(insets.bottom, Spacing.lg) + Spacing.lg,
              },
            ]}
          >
            <View style={styles.panelHandle} />
            <Text style={[Typography.heading, styles.ocean]}>{title}</Text>
            <Text style={[Typography.supporting, styles.slate]}>
              Use your official campus credentials to continue.
            </Text>

            {errors.form ? <StatusBanner tone="error" message={errors.form} /> : null}

            <Field
              label={cfg.idLabel}
              iconName={cfg.idIcon}
              value={id}
              onChangeText={(v) => {
                setId(v);
                if (errors.form) setFieldError("form", undefined);
                if (touched.id || submitAttempted) setFieldError("id", validate(v, password).id);
              }}
              onBlur={() => {
                setTouched((t) => ({ ...t, id: true }));
                setFieldError("id", validate(id, password).id);
              }}
              autoCapitalize="none"
              autoCorrect={false}
              placeholder={cfg.idPlaceholder}
              returnKeyType="next"
              editable={!loading}
              error={idError}
            />

            <Field
              label="Password"
              iconName="lock-closed-outline"
              value={password}
              onChangeText={(v) => {
                setPassword(v);
                if (errors.form) setFieldError("form", undefined);
                if (touched.password || submitAttempted) setFieldError("password", validate(id, v).password);
              }}
              onBlur={() => {
                setTouched((t) => ({ ...t, password: true }));
                setFieldError("password", validate(id, password).password);
              }}
              secureTextEntry={!showPassword}
              placeholder="Enter your password"
              returnKeyType="done"
              onSubmitEditing={onSubmit}
              editable={!loading}
              error={passwordError}
              rightAccessory={
                <Pressable
                  onPress={() => setShowPassword((v) => !v)}
                  accessibilityRole="button"
                  accessibilityLabel={showPassword ? "Hide password" : "Show password"}
                  hitSlop={8}
                  style={styles.eyeBtn}
                >
                  <Ionicons
                    name={showPassword ? "eye-off-outline" : "eye-outline"}
                    size={20}
                    color={Arctic.slateGrey}
                  />
                </Pressable>
              }
            />

            <View style={styles.rowBetween}>
              <View />
              {cfg.forgot ? (
                <Link href={cfg.forgot} style={styles.forgotLink}>
                  Forgot password?
                </Link>
              ) : (
                <View />
              )}
            </View>

            <Pressable
              onPress={onSubmit}
              disabled={loading}
              accessibilityRole="button"
              accessibilityLabel={cfg.submit}
              style={({ pressed }) => [
                styles.submitBtn,
                { opacity: loading ? 0.7 : pressed ? 0.88 : 1, transform: [{ scale: pressed && !loading ? 0.99 : 1 }] },
              ]}
            >
              {loading ? (
                <ActivityIndicator color={Arctic.white} />
              ) : (
                <Text style={[Typography.button, styles.submitText]}>{cfg.submit}</Text>
              )}
            </Pressable>

            <Pressable
              onPress={() => router.replace(ROUTES.welcome)}
              accessibilityRole="button"
              style={styles.backLinkWrap}
            >
              <Ionicons name="chevron-back" size={15} color={Arctic.slateGrey} />
              <Text style={[Typography.supporting, styles.slate]}>Back to role selection</Text>
            </Pressable>

            <View style={styles.noteBox}>
              <Ionicons name="shield-checkmark-outline" size={15} color={Arctic.steel} />
              <Text style={[Typography.supporting, styles.note]}>
                Secure sign-in powered by the official campus server.
              </Text>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Arctic.pearl },
  scroll: { flexGrow: 1 },
  hero: { backgroundColor: Arctic.frost, borderBottomWidth: 1, borderBottomColor: "rgba(127,166,184,0.3)", paddingBottom: Spacing.lg, overflow: "hidden" },
  heroDecorA: { position: "absolute", width: 170, height: 170, borderRadius: 85, right: -60, top: -50, backgroundColor: Arctic.white, opacity: 0.45 },
  heroDecorB: { position: "absolute", width: 110, height: 110, borderRadius: 55, left: -50, bottom: -40, borderWidth: 1, borderColor: Arctic.steel, opacity: 0.35 },
  heroDecorLine: { position: "absolute", width: 56, height: 56, borderRadius: 18, right: 28, bottom: 12, borderWidth: 1.5, borderColor: Arctic.steel, opacity: 0.32, transform: [{ rotate: "18deg" }] },
  heroTopRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: Spacing.xs, marginBottom: Spacing.md },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: Radius.control,
    backgroundColor: Arctic.white,
    borderWidth: 1,
    borderColor: "rgba(127,166,184,0.28)",
    alignItems: "center",
    justifyContent: "center",
  },
  institutionHeader: { flexDirection: "row", alignItems: "center", gap: Spacing.xs, flex: 1, justifyContent: "center" },
  institutionText: { color: Arctic.ocean, fontWeight: "700", letterSpacing: 0.3, textAlign: "center" },
  heroContent: { flexDirection: "row", alignItems: "center", gap: Spacing.xs },
  heroCopy: { flex: 1, minWidth: 0, gap: Spacing.xs },
  heroEyebrow: { color: Arctic.slateGrey },
  heroTitle: { fontSize: 30, lineHeight: 37, fontWeight: "700", color: Arctic.ocean },
  heroSub: { color: Arctic.slateGrey, maxWidth: 260 },
  illustrationWrap: { width: 132, alignItems: "center", justifyContent: "center" },
  panel: {
    flex: 1,
    backgroundColor: Arctic.white,
    marginTop: -12,
    borderTopLeftRadius: Radius.sheet,
    borderTopRightRadius: Radius.sheet,
    borderWidth: 1,
    borderColor: Arctic.mist,
    paddingTop: Spacing.sm,
    gap: Spacing.sm,
    ...Shadow.raised,
  },
  panelHandle: { alignSelf: "center", width: 42, height: 4, borderRadius: 2, backgroundColor: Arctic.frost, marginBottom: Spacing.xxs },
  ocean: { color: Arctic.ocean },
  slate: { color: Arctic.slateGrey },
  rowBetween: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: -Spacing.xxs },
  forgotLink: { color: Arctic.ocean, fontSize: 14, fontWeight: "600" },
  eyeBtn: { width: 40, height: 40, alignItems: "center", justifyContent: "center", marginLeft: Spacing.xxs },
  submitBtn: {
    minHeight: 52,
    borderRadius: Radius.control,
    backgroundColor: Arctic.ocean,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: Spacing.md,
    marginTop: Spacing.xs,
  },
  submitText: { color: Arctic.white },
  backLinkWrap: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: Spacing.xxs, paddingVertical: Spacing.xxs },
  noteBox: { flexDirection: "row", alignItems: "flex-start", gap: Spacing.xs, paddingTop: Spacing.xxs },
  note: { flex: 1, color: Arctic.softGrey },
});
