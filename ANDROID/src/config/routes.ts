import type { Href } from "expo-router";

export const ROUTES = {
  welcome: "/(auth)/welcome" as Href,
  loginStudent: "/(auth)/login/student" as Href,
  loginAdmin: "/(auth)/login/admin" as Href,
  loginFaculty: "/(auth)/login/faculty" as Href,
  forgotStudent: "/(auth)/forgot-password/student" as Href,
  forgotFaculty: "/(auth)/forgot-password/faculty" as Href,
  student: "/(student)" as Href,
  admin: "/(admin)" as Href,
  permanent: "/(permanent)" as Href,
  visiting: "/(visiting)" as Href,
} as const;
