export type AppEnvironment = "development" | "production";

const PROD_API_BASE_URL = "https://api.example.edu"; // TODO: replace with deployed CampusConnect backend URL

function normalizeBaseUrl(url: string) {
  return url.trim().replace(/\/+$/, "");
}

export function getApiBaseUrl(options?: {
  platformOS?: string;
  deviceType?: string | null;
  env?: AppEnvironment;
  lanIp?: string;
}) {
  const env = options?.env ?? (__DEV__ ? "development" : "production");
  if (env === "production") {
    return normalizeBaseUrl(process.env.EXPO_PUBLIC_API_BASE_URL ?? PROD_API_BASE_URL);
  }

  // Physical Android device must use the PC's LAN IP (same Wi-Fi/network).
  // Set EXPO_PUBLIC_API_LAN_IP=192.168.x.x in ANDROID/.env for device testing.
  const lanIp = normalizeBaseUrl(options?.lanIp ?? process.env.EXPO_PUBLIC_API_LAN_IP ?? "");
  const isPhysicalDevice = options?.deviceType && options.deviceType !== "UNKNOWN";

  if (options?.platformOS === "android") {
    if (isPhysicalDevice && lanIp) return `http://${lanIp}:8080`;
    return "http://10.0.2.2:8080"; // Android emulator -> host machine localhost
  }

  if (isPhysicalDevice && lanIp) return `http://${lanIp}:8080`;
  return normalizeBaseUrl(process.env.EXPO_PUBLIC_API_BASE_URL ?? "http://localhost:8080");
}

export const API_BASE_URL = getApiBaseUrl();

export const APP_META = {
  name: "CampusConnect",
  fullName: "CampusConnect",
  tagline: "Your Campus. Your Community. One Connection.",

  institution: "DPP Institute of Technology",
  institutionShort: "DPP Institute of Technology",
} as const;