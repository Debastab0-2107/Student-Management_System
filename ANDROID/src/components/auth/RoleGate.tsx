import React from "react";
import { Redirect, Stack } from "expo-router";
import { ActivityIndicator, View } from "react-native";
import { useAuth } from "@/context/AuthContext";
import { Arctic, Typography } from "@/constants/theme";
import { ROUTES } from "@/config/routes";

export function RoleGate({ allow, children }: { allow: (role: string, facultyType?: string) => boolean; children: React.ReactNode }) {
  const { session, isHydrating } = useAuth();
  if (isHydrating) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: Arctic.pearl }}>
        <ActivityIndicator color={Arctic.ocean} />
      </View>
    );
  }
  if (!session) return <Redirect href={ROUTES.welcome} />;
  if (!allow(session.role, session.facultyType)) return <Redirect href="/" />;
  return <>{children}</>;
}

export function RoleStack({ title }: { title: string }) {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: Arctic.white, borderBottomWidth: 1, borderBottomColor: Arctic.mist },
        headerTintColor: Arctic.ocean,
        headerTitleStyle: { ...Typography.title, color: Arctic.ocean },
        headerShadowVisible: false,
        contentStyle: { backgroundColor: Arctic.pearl },
        title,
      }}
    />
  );
}
