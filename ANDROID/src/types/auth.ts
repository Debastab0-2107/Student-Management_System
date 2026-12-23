export type UserRole = "STUDENT" | "ADMIN" | "TEACHER";
export type FacultyType = "PERMANENT" | "VISITING" | "UNKNOWN";

export interface AuthSession {
  role: UserRole;
  userId: string;
  facultyType?: FacultyType;
  mustChangePassword?: boolean;
  displayName?: string;
  /** Present only when backend mobile-auth mode is enabled. Never log/persist outside secure storage. */
  accessToken?: string;
}

export interface ApiErrorShape {
  message: string;
  status?: number;
  details?: unknown;
}
