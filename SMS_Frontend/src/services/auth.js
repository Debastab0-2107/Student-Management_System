import api from "./api";

/* NEWLY CREATED AFTER THE SCRF THING
 *
 * SHARED AUTHENTICATION HELPERS
 *
 * 1. The backend stores the JWT in the HttpOnly "sms_token" cookie.
 * 2. JavaScript must never read or store that JWT.
 * 3. The browser sends the cookie automatically through api.js.
 * 4. Local storage contains only non-secret session metadata.
 * 5. These helpers provide common role checks and client-side cleanup.
 */

const SESSION_KEYS = [
  "sms_role",
  "sms_student_id",
  "sms_teacher_id",
  "sms_must_change_password",
  "sms_faculty_type",
];

// Check the locally stored role metadata.
// This is a frontend navigation check, NOT proof of backend authentication.
export function hasRole(expectedRole) {
  return localStorage.getItem("sms_role") === expectedRole;
}

// Clear client-side session metadata and any legacy JWT storage.
// This does not clear the backend's HttpOnly cookie.
export function clearAuthSession() {
  SESSION_KEYS.forEach((key) => {
    localStorage.removeItem(key);
    sessionStorage.removeItem(key);
  });

  // Remove old JWT storage left by the previous authentication system.
  localStorage.removeItem("sms_token");
  sessionStorage.removeItem("sms_token");
}

/*
 * STUDENT PASSWORD RESET (EMAIL RESET LINK)
 *
 * Both Student ID and registered email are required. These helpers use the
 * shared Axios instance so the existing base URL, withCredentials setting,
 * JWT cookie handling and CSRF bootstrap remain unchanged.
 */
export async function requestStudentPasswordReset({ studentId, email }) {
  const response = await api.post("/auth/student/forgot-password", {
    studentId,
    email,
  });

  return response.data;
}

export async function resetStudentPassword({ token, newPassword }) {
  const response = await api.post("/auth/student/reset-password", {
    token,
    newPassword,
  });

  return response.data;
}

/*
 * ADMIN PASSWORD RESET (EMAIL RESET LINK)
 *
 * Both Admin username and configured admin email are required. Uses the shared
 * Axios instance so cookie handling and CSRF bootstrap match the backend setup.
 */
export async function requestAdminPasswordReset({ username, email }) {
  const response = await api.post("/auth/admin/forgot-password", {
    username,
    email,
  });

  return response.data;
}

export async function resetAdminPassword({ token, newPassword }) {
  const response = await api.post("/auth/admin/reset-password", {
    token,
    newPassword,
  });

  return response.data;
}