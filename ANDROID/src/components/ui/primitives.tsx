import React, { useState } from "react";
import { Ionicons, type IoniconsProps } from "@expo/vector-icons";
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Arctic, Colors, Radius, Shadow, Spacing, Typography } from "@/constants/theme";
import { APP_META } from "@/config/env";
import { useResponsive } from "@/hooks/use-responsive";
import { CampusConnectMark } from "@/components/brand/CampusConnectMark";

type Edge = "top" | "bottom";

/** Safe-area aware page container with responsive horizontal margins. */
export function Screen({
  children,
  style,
  edges = ["top", "bottom"],
  padded = true,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  edges?: Edge[];
  padded?: boolean;
}) {
  const insets = useSafeAreaInsets();
  const { margin } = useResponsive();
  return (
    <View
      style={[
        styles.screen,
        {
          backgroundColor: Arctic.pearl,
          paddingTop: edges.includes("top") ? insets.top : 0,
          paddingBottom: edges.includes("bottom") ? insets.bottom : 0,
          paddingHorizontal: padded ? margin : 0,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

export function Card({
  children,
  style,
  variant = "white",
  elevation = "soft",
  padding = "standard",
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  variant?: "white" | "frosted" | "pearl";
  elevation?: "flat" | "soft" | "raised";
  padding?: "compact" | "standard" | "feature";
}) {
  const bg =
    variant === "frosted" ? Arctic.frost : variant === "pearl" ? Arctic.pearl : Arctic.white;
  const border = variant === "frosted" ? "rgba(127,166,184,0.28)" : Arctic.mist;
  const pad =
    padding === "compact"
      ? Spacing.sm
      : padding === "feature"
        ? Spacing.lg
        : Spacing.md;
  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: bg,
          borderColor: border,
          padding: pad,
          ...(elevation === "flat" ? Shadow.none : elevation === "raised" ? Shadow.raised : Shadow.soft),
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

export function PressableCard({
  children,
  onPress,
  style,
  variant = "white",
  accessibilityLabel,
  disabled,
}: {
  children: React.ReactNode;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
  variant?: "white" | "frosted";
  accessibilityLabel?: string;
  disabled?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: variant === "frosted" ? Arctic.frost : Arctic.white,
          borderColor: pressed ? Arctic.steel : Arctic.mist,
          ...Shadow.soft,
          opacity: pressed ? 0.94 : 1,
          transform: [{ scale: pressed ? 0.99 : 1 }],
        },
        style,
      ]}
    >
      {children}
    </Pressable>
  );
}

export function SectionHeader({
  title,
  subtitle,
  action,
  style,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[styles.sectionHeader, style]}>
      <View style={{ flex: 1, minWidth: 0, gap: Spacing.xxs }}>
        <Text style={[Typography.heading, styles.ocean]}>{title}</Text>
        {subtitle ? <Text style={[Typography.supporting, styles.slate]}>{subtitle}</Text> : null}
      </View>
      {action}
    </View>
  );
}

export function AppButton({
  label,
  onPress,
  variant = "primary",
  loading,
  disabled,
  icon,
  compact = false,
}: {
  label: string;
  onPress: () => void;
  variant?: "primary" | "secondary" | "accent" | "ghost";
  loading?: boolean;
  disabled?: boolean;
  icon?: React.ReactNode;
  compact?: boolean;
}) {
  const isDisabled = disabled || loading;
  const stylesByVariant: Record<typeof variant, ViewStyle> = {
    primary: { backgroundColor: Arctic.ocean, borderColor: Arctic.ocean },
    secondary: { backgroundColor: Arctic.frost, borderColor: "rgba(127,166,184,0.3)" },
    accent: { backgroundColor: Arctic.steel, borderColor: Arctic.steel },
    ghost: { backgroundColor: "transparent", borderColor: Arctic.mist },
  };
  const textColor =
    variant === "primary" ? Arctic.white : variant === "accent" ? Arctic.ocean : Arctic.ocean;

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.button,
        compact ? styles.buttonCompact : styles.buttonDefault,
        stylesByVariant[variant],
        {
          opacity: isDisabled ? 0.55 : pressed ? 0.88 : 1,
          transform: [{ scale: pressed && !isDisabled ? 0.99 : 1 }],
        },
      ]}
    >
      {loading ? (
        <ActivityIndicator color={textColor} />
      ) : (
        <>
          {icon}
          <Text style={[Typography.button, { color: textColor }]}>{label}</Text>
        </>
      )}
    </Pressable>
  );
}

export function IconTile({
  children,
  tone = "frosted",
  size = "md",
  style,
}: {
  children: React.ReactNode;
  tone?: "frosted" | "pearl" | "steel" | "white";
  size?: "sm" | "md" | "lg";
  style?: StyleProp<ViewStyle>;
}) {
  const dimension = size === "sm" ? 34 : size === "lg" ? 58 : 46;
  const bg =
    tone === "frosted"
      ? Arctic.frost
      : tone === "pearl"
        ? Arctic.pearl
        : tone === "steel"
          ? Arctic.steel
          : Arctic.white;
  return (
    <View
      style={[
        styles.iconTile,
        {
          width: dimension,
          height: dimension,
          borderRadius: Math.round(dimension * 0.32),
          backgroundColor: bg,
          borderColor: tone === "steel" ? Arctic.steel : "rgba(127,166,184,0.24)",
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

/** Form field with Arctic Pearl input surface, focus state and inline error. */
export function Field({
  label,
  iconName,
  error,
  rightAccessory,
  inputStyle,
  containerStyle,
  ...inputProps
}: Omit<TextInputProps, "style"> & {
  label: string;
  iconName?: IoniconsProps["name"];
  error?: string;
  rightAccessory?: React.ReactNode;
  inputStyle?: StyleProp<TextStyle>;
  containerStyle?: StyleProp<ViewStyle>;
}) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={[styles.field, containerStyle]}>
      <Text style={[Typography.label, styles.ocean]}>{label}</Text>
      <View
        style={[
          styles.fieldRow,
          {
            backgroundColor: Arctic.frost,
            borderColor: error
              ? Arctic.softRed
              : focused
                ? Arctic.steel
                : "rgba(127,166,184,0.32)",
            borderWidth: focused || error ? 1.5 : 1,
          },
        ]}
      >
        {iconName ? (
          <Ionicons
            name={iconName}
            size={19}
            color={error ? Arctic.softRed : focused ? Arctic.ocean : Arctic.slateGrey}
            style={styles.fieldIcon}
          />
        ) : null}
        <TextInput
          {...inputProps}
          onFocus={(e) => {
            setFocused(true);
            inputProps.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            inputProps.onBlur?.(e);
          }}
          placeholderTextColor={Arctic.softGrey}
          style={[styles.fieldInput, { color: Arctic.ocean }, inputStyle]}
        />
        {rightAccessory}
      </View>
      {error ? <FieldError message={error} /> : null}
    </View>
  );
}

export function FieldError({ message }: { message: string }) {
  return (
    <View style={styles.errorRow}>
      <Ionicons name="alert-circle-outline" size={14} color={Arctic.softRed} />
      <Text style={[Typography.supporting, { flex: 1, color: Arctic.softRed }]}>{message}</Text>
    </View>
  );
}

export function StatusBanner({
  tone = "info",
  message,
  style,
}: {
  tone?: "error" | "success" | "info" | "warning";
  message: string;
  style?: StyleProp<ViewStyle>;
}) {
  const cfg = {
    error: { bg: "#FDF0F1", border: "#F3CFD3", color: Arctic.softRed, icon: "alert-circle" as const },
    success: { bg: "#EDF7F3", border: "#C9E4D9", color: Arctic.emerald, icon: "checkmark-circle" as const },
    info: { bg: Arctic.frost, border: "rgba(127,166,184,0.35)", color: Arctic.ocean, icon: "information-circle" as const },
    warning: { bg: "#FCF5EA", border: "#EED8B8", color: Arctic.amber, icon: "warning-outline" as const },
  }[tone];
  return (
    <View style={[styles.banner, { backgroundColor: cfg.bg, borderColor: cfg.border }, style]}>
      <Ionicons name={cfg.icon} size={17} color={cfg.color} />
      <Text style={[Typography.supporting, { flex: 1, color: cfg.color }]}>{message}</Text>
    </View>
  );
}

export function Badge({
  label,
  tone = "frosted",
}: {
  label: string;
  tone?: "frosted" | "white" | "steel" | "ocean" | "success" | "warning";
}) {
  const cfg = {
    frosted: { bg: Arctic.frost, fg: Arctic.ocean },
    white: { bg: Arctic.white, fg: Arctic.ocean },
    steel: { bg: Arctic.steel, fg: Arctic.ocean },
    ocean: { bg: Arctic.ocean, fg: Arctic.white },
    success: { bg: "#EDF7F3", fg: Arctic.emerald },
    warning: { bg: "#FCF5EA", fg: Arctic.amber },
  }[tone];
  return (
    <View style={[styles.badge, { backgroundColor: cfg.bg }]}>
      <Text style={[Typography.label, { color: cfg.fg }]}>{label}</Text>
    </View>
  );
}

export function Divider({ style }: { style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.divider, style]} />;
}

export function InfoRow({
  label,
  value,
  last = false,
}: {
  label: string;
  value: string;
  last?: boolean;
}) {
  return (
    <View style={[styles.infoRow, !last && styles.infoRowBorder]}>
      <Text style={[Typography.supporting, styles.slate]}>{label}</Text>
      <Text style={[Typography.supporting, styles.ocean, { flexShrink: 1, textAlign: "right", fontWeight: "600" }]}>
        {value}
      </Text>
    </View>
  );
}

export function EmptyState({
  iconName = "folder-open-outline",
  title,
  description,
}: {
  iconName?: IoniconsProps["name"];
  title: string;
  description?: string;
}) {
  return (
    <View style={styles.emptyState}>
      <IconTile tone="frosted" size="lg">
        <Ionicons name={iconName} size={26} color={Arctic.ocean} />
      </IconTile>
      <Text style={[Typography.title, styles.ocean, { textAlign: "center" }]}>{title}</Text>
      {description ? (
        <Text style={[Typography.supporting, styles.slate, { textAlign: "center" }]}>
          {description}
        </Text>
      ) : null}
    </View>
  );
}

/** Consistent Arctic Pearl modal / bottom sheet for dialogs and popups. */
export function ModalSheet({
  visible,
  onClose,
  title,
  subtitle,
  children,
}: {
  visible: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  const insets = useSafeAreaInsets();
  const { width } = useResponsive();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.modalRoot}>
        <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="Close dialog" style={styles.backdrop} />
        <View
          style={[
            styles.sheet,
            {
              maxWidth: Math.min(width - 24, 520),
              paddingBottom: Math.max(insets.bottom, Spacing.md) + Spacing.md,
            },
          ]}
        >
          <View style={styles.sheetHandle} />
          <ScrollView bounces={false} keyboardShouldPersistTaps="handled" contentContainerStyle={styles.sheetContent}>
            <Text style={[Typography.heading, styles.ocean]}>{title}</Text>
            {subtitle ? <Text style={[Typography.supporting, styles.slate]}>{subtitle}</Text> : null}
            {children}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

export function BrandHeader({ subtitle }: { subtitle?: string }) {
  return (
    <View style={styles.brandHeader}>
      <CampusConnectMark size={92} showWordmark={false} animated={false} />
      <Text style={[styles.brandName, styles.ocean]}>{APP_META.name}</Text>
      <Text style={[Typography.label, styles.slate]}>{APP_META.institution}</Text>
      {subtitle ? <Text style={[Typography.supporting, styles.slate, { textAlign: "center" }]}>{subtitle}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  card: { borderWidth: 1, borderRadius: Radius.card },
  sectionHeader: { flexDirection: "row", alignItems: "center", gap: Spacing.sm, marginBottom: Spacing.xs },
  button: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.xs,
    borderWidth: 1,
    borderRadius: Radius.control,
  },
  buttonDefault: { minHeight: 52, paddingHorizontal: Spacing.md },
  buttonCompact: { minHeight: 44, paddingHorizontal: Spacing.sm },
  iconTile: { alignItems: "center", justifyContent: "center", borderWidth: 1 },
  field: { gap: Spacing.xxs },
  fieldRow: {
    minHeight: 52,
    borderRadius: Radius.control,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.sm,
  },
  fieldIcon: { marginRight: Spacing.xs },
  fieldInput: { flex: 1, fontSize: 16, paddingVertical: Spacing.sm, ...Typography.body },
  errorRow: { flexDirection: "row", alignItems: "flex-start", gap: Spacing.xxs, paddingHorizontal: 2, marginTop: 2 },
  banner: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: Spacing.xs,
    borderWidth: 1,
    borderRadius: Radius.control,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.sm,
  },
  badge: {
    alignSelf: "flex-start",
    paddingHorizontal: Spacing.sm,
    paddingVertical: 6,
    borderRadius: Radius.pill,
  },
  divider: { height: 1, backgroundColor: Arctic.mist },
  infoRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: Spacing.sm, paddingVertical: 10 },
  infoRowBorder: { borderBottomWidth: 1, borderBottomColor: Arctic.mist },
  emptyState: { alignItems: "center", justifyContent: "center", gap: Spacing.xs, paddingVertical: Spacing.xl, paddingHorizontal: Spacing.md },
  modalRoot: { flex: 1, justifyContent: "flex-end", alignItems: "center" },
  backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(42,62,75,0.36)" },
  sheet: {
    width: "100%",
    backgroundColor: Arctic.white,
    borderTopLeftRadius: Radius.sheet,
    borderTopRightRadius: Radius.sheet,
    borderWidth: 1,
    borderColor: Arctic.mist,
    ...Shadow.raised,
  },
  sheetHandle: { alignSelf: "center", width: 42, height: 4, borderRadius: 2, backgroundColor: Arctic.frost, marginTop: Spacing.xs },
  sheetContent: { paddingHorizontal: Spacing.lg, paddingTop: Spacing.md, gap: Spacing.sm, maxHeight: "78%" },
  brandHeader: { alignItems: "center", gap: Spacing.xs, paddingVertical: Spacing.md },
  brandName: { fontSize: 28, lineHeight: 34, fontWeight: "700", letterSpacing: 0.2 },
  ocean: { color: Colors.light.text },
  slate: { color: Colors.light.textSecondary },
});
