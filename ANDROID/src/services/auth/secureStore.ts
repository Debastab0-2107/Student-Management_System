import * as SecureStore from "expo-secure-store";

const KEYS = {
  session: "sms_session_v1",
} as const;

export async function setSecureItem(key: string, value: string) {
  await SecureStore.setItemAsync(key, value);
}

export async function getSecureItem(key: string) {
  return SecureStore.getItemAsync(key);
}

export async function deleteSecureItem(key: string) {
  await SecureStore.deleteItemAsync(key);
}

export async function saveSessionJson(value: unknown) {
  await setSecureItem(KEYS.session, JSON.stringify(value));
}

export async function loadSessionJson<T>() {
  const raw = await getSecureItem(KEYS.session);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    await deleteSecureItem(KEYS.session);
    return null;
  }
}

export async function clearSessionJson() {
  await deleteSecureItem(KEYS.session);
}

export { KEYS as SECURE_KEYS };
