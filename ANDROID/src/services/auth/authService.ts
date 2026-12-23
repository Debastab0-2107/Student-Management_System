import { api } from "@/services/api/client";
import { clearSessionJson, loadSessionJson, saveSessionJson } from "@/services/auth/secureStore";
import type { AuthSession, FacultyType, UserRole } from "@/types/auth";

type AdminLoginResponse = { role?: string; message?: string; accessToken?: string; token?: string };
type StudentLoginResponse = { studentId?: string | number; role?: string; message?: string; accessToken?: string; token?: string };
type TeacherLoginResponse = { teacherId?: string | number; role?: string; mustChangePassword?: boolean; message?: string; accessToken?: string; token?: string };
type FacultyProfile = { facultyType?: string; name?: string };

function normalizeFacultyType(value: unknown): FacultyType {
  const v = String(value ?? "").trim().toUpperCase();
  if (["REGULAR", "PERMANENT", "PERMANENT FACULTY"].includes(v)) return "PERMANENT";
  if (["VISITING", "VISITING FACULTY"].includes(v)) return "VISITING";
  return "UNKNOWN";
}

function pickToken(payload: any): string | undefined {
  const token = payload?.accessToken ?? payload?.token;
  return typeof token === "string" && token.trim() ? token : undefined;
}

function requireMobileToken(token: string | undefined, roleLabel: string) {
  if (token) return token;
  throw new Error(
    `${roleLabel} login reached the server, but this backend is not returning a mobile access token yet. Mobile login needs the approved backend mobile-auth compatibility update (bearer token support). Web cookie login remains unchanged.`
  );
}

export async function getStoredSession() {
  return loadSessionJson<AuthSession>();
}

export async function clearStoredSession() {
  await clearSessionJson();
}

export async function loginAdmin(payload: { adminId: string; password: string }): Promise<AuthSession> {
  const res = await api.post<AdminLoginResponse>(
    "/auth/login",
    { username: payload.adminId.trim(), password: payload.password },
    { auth: false }
  );
  const accessToken = requireMobileToken(pickToken(res), "Admin");
  const session: AuthSession = {
    role: "ADMIN",
    userId: String(payload.adminId).trim(),
    accessToken,
  };
  await saveSessionJson(session);
  return session;
}

export async function loginStudent(payload: { studentId: string; password: string }): Promise<AuthSession> {
  const res = await api.post<StudentLoginResponse>(
    "/auth/student/login",
    { studentId: payload.studentId.trim(), password: payload.password },
    { auth: false }
  );
  const accessToken = requireMobileToken(pickToken(res), "Student");
  const session: AuthSession = {
    role: "STUDENT",
    userId: String(res.studentId ?? payload.studentId).trim(),
    accessToken,
  };
  await saveSessionJson(session);
  return session;
}

export async function loginFaculty(payload: { teacherId: string; password: string }): Promise<AuthSession> {
  const res = await api.post<TeacherLoginResponse>(
    "/auth/teacher/login",
    { teacherId: payload.teacherId.trim(), password: payload.password },
    { auth: false }
  );
  const accessToken = requireMobileToken(pickToken(res), "Faculty");
  const base: AuthSession = {
    role: "TEACHER",
    userId: String(res.teacherId ?? payload.teacherId).trim(),
    mustChangePassword: Boolean(res.mustChangePassword),
    accessToken,
  };
  // Persist provisional session so profile request can use bearer token when backend supports it.
  await saveSessionJson(base);

  // Backend-authoritative faculty type.
  const profile = await api.get<FacultyProfile>("/faculty/profile");
  const session: AuthSession = {
    ...base,
    facultyType: normalizeFacultyType(profile?.facultyType),
    displayName: typeof profile?.name === "string" ? profile.name : undefined,
  };
  await saveSessionJson(session);
  return session;
}

export async function fetchFacultyProfile() {
  return api.get<FacultyProfile>("/faculty/profile");
}

export function roleHomePath(role: UserRole, facultyType?: FacultyType) {
  if (role === "ADMIN") return "/(admin)";
  if (role === "STUDENT") return "/(student)";
  if (facultyType === "VISITING") return "/(visiting)";
  return "/(permanent)";
}
