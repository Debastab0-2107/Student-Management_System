import { DefaultTheme, ThemeProvider } from "@react-navigation/native";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { Arctic, Colors } from "@/constants/theme";
import { AuthProvider } from "@/context/AuthContext";

void SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const c = Colors.light;
  const base = DefaultTheme;

  useEffect(() => {
    void SplashScreen.hideAsync();
  }, []);

  return (
    <AuthProvider>
      <ThemeProvider
        value={{
          ...base,
          colors: {
            ...base.colors,
            background: Arctic.pearl,
            card: Arctic.white,
            text: Arctic.ocean,
            border: Arctic.mist,
            primary: Arctic.ocean,
          },
        }}
      >
        <StatusBar style="dark" backgroundColor={Arctic.pearl} />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.background } }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="(auth)" />
          <Stack.Screen name="(student)" />
          <Stack.Screen name="(admin)" />
          <Stack.Screen name="(permanent)" />
          <Stack.Screen name="(visiting)" />
        </Stack>
      </ThemeProvider>
    </AuthProvider>
  );
}