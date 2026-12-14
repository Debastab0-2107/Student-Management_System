/*
 * PROTECTED ROUTE — SHARED BY ALL USER ROLES
 *
 * 1. Checks the locally stored role before rendering a protected page.
 * 2. Redirects users to the correct login page if their role is missing or wrong.
 * 3. Checks faculty type so Permanent and Visiting Faculty cannot open
 *    each other's dashboard routes through normal frontend navigation.
 * 4. Uses replace navigation so an invalid protected route is not retained
 *    as the current browser-history entry.
 *
 * IMPORTANT:
 * These checks control frontend navigation only.
 * The backend must still validate the HttpOnly authentication cookie.
 */

import { useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";

function getSessionValue(key) {
  return (
    localStorage.getItem(key) ||
    sessionStorage.getItem(key) ||
    ""
  );
}

const LOGIN_PATHS = {
  STUDENT: "/login/student",
  ADMIN: "/login/admin",
  TEACHER: "/login/faculty",
};

const FACULTY_TYPES = {
  PERMANENT: [
    "REGULAR",
    "PERMANENT",
    "PERMANENT FACULTY",
  ],
  VISITING: [
    "VISITING",
    "VISITING FACULTY",
  ],
};

export default function ProtectedRoute({
  role,
  facultyType,
  children,
}) {
  const location = useLocation();
  const [, setAuthTick] = useState(0);

  // Re-check auth when a page is restored from browser back/forward cache.
  useEffect(() => {
    function recheck() {
      setAuthTick((value) => value + 1);
    }

    window.addEventListener("pageshow", recheck);
    window.addEventListener("popstate", recheck);
    return () => {
      window.removeEventListener("pageshow", recheck);
      window.removeEventListener("popstate", recheck);
    };
  }, []);

  const currentRole = getSessionValue("sms_role");

  // No valid role metadata: do not render the protected page.
  if (!role || currentRole !== role) {
    return (
      <Navigate
        to={LOGIN_PATHS[role] || "/"}
        replace
        state={{ from: location.pathname }}
      />
    );
  }

  // Additional restriction for Permanent and Visiting Faculty.
  if (role === "TEACHER" && facultyType) {
    const storedFacultyType = getSessionValue("sms_faculty_type")
      .trim()
      .toUpperCase();

    const allowedTypes = FACULTY_TYPES[facultyType];

    if (
      !allowedTypes ||
      !allowedTypes.includes(storedFacultyType)
    ) {
      return (
        <Navigate
          to="/login/faculty"
          replace
          state={{ from: location.pathname }}
        />
      );
    }
  }

  return children;
}