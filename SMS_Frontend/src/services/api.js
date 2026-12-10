
import axios from "axios";

const baseURL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8080"
).replace(/\/+$/, "");

const api = axios.create({
  baseURL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

const csrfClient = axios.create({
  baseURL,
  withCredentials: true,
  headers: {
    Accept: "application/json",
  },
});

const UNSAFE_METHODS = new Set(["post", "put", "patch", "delete"]);

let csrfBootstrapPromise = null;

// Read the JavaScript-accessible XSRF-TOKEN cookie.
// Never attempt to read the HttpOnly sms_token cookie.
function readCookie(name) {
  if (typeof document === "undefined") return "";

  const prefix = `${name}=`;

  const cookie = document.cookie
    .split("; ")
    .find((item) => item.startsWith(prefix));

  if (!cookie) return "";

  const value = cookie.substring(prefix.length);

  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

// Fetch a CSRF token from the backend when it is not already available.
async function ensureCsrfToken() {
  let token = readCookie("XSRF-TOKEN");

  if (token) {
    return token;
  }

  // Prevent multiple simultaneous requests from bootstrapping CSRF repeatedly.
  if (!csrfBootstrapPromise) {
    csrfBootstrapPromise = csrfClient
      .get("/auth/csrf")
      .then(() => {
        const refreshedToken = readCookie("XSRF-TOKEN");

        if (!refreshedToken) {
          throw new Error(
            "CSRF token was not received. Check the backend /auth/csrf endpoint."
          );
        }

        return refreshedToken;
      })
      .finally(() => {
        csrfBootstrapPromise = null;
      });
  }

  return await csrfBootstrapPromise;
}

// Automatically configure cookie authentication and CSRF protection.
api.interceptors.request.use(
  async (config) => {
    config.withCredentials = true;
    config.headers = config.headers || {};

    // Remove the old JWT Bearer authentication mechanism.
    if (typeof config.headers.delete === "function") {
      config.headers.delete("Authorization");
    } else {
      delete config.headers.Authorization;
      delete config.headers.authorization;
    }

    const method = String(config.method || "get").toLowerCase();

    // CSRF protection is required for state-changing requests.
    if (UNSAFE_METHODS.has(method)) {
      const csrfToken = await ensureCsrfToken();

      config.headers["X-XSRF-TOKEN"] = csrfToken;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api;
