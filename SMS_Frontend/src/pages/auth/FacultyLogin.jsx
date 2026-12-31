/*
 * AFTER ADDING THE CSTF THING:
 * FACULTY LOGIN — COOKIE-BASED AUTHENTICATION
 *
 * 1. api.js obtains the CSRF token before sending the login request.
 * 2. Backend verifies the Faculty ID and password.
 * 3. Backend stores the JWT in the HttpOnly "sms_token" cookie.
 * 4. Frontend stores only faculty ID, role and password-change metadata.
 * 5. Frontend fetches the faculty profile to identify the faculty type.
 * 6. Permanent and Visiting Faculty are redirected to their respective dashboards.
 */
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../../services/api";
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  BookOpen,
  LockKeyhole,
  Mail,
  GraduationCap,
  CalendarDays,
  Landmark,
  ShieldCheck,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";
import { authPortalCss } from "./authPortalStyles";

const FACULTY_BG =
  "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=1800&q=85";

export default function FacultyLogin() {
  const navigate = useNavigate();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const handlePageShow = (event) => {
      if (event.persisted) {
        setIdentifier("");
        setPassword("");
        setNotice("");
        setShowPassword(false);
      }
    };
    window.addEventListener("pageshow", handlePageShow);
    return () => window.removeEventListener("pageshow", handlePageShow);
  }, []);

  // Remove old JWT storage and clear only client-side session metadata.
  function clearFacultySession() {
    const keys = [
      "sms_token",
      "sms_role",
      "sms_teacher_id",
      "sms_must_change_password",
      "sms_faculty_type",
    ];

    keys.forEach((key) => {
      localStorage.removeItem(key);
      sessionStorage.removeItem(key);
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setNotice("");

    const cleanTeacherId = identifier.trim();

    if (!cleanTeacherId || !password) {
      setNotice("Please enter your Faculty ID and password.");
      return;
    }

    setLoading(true);

    // Clear old browser-side metadata before starting a new login.
    clearFacultySession();

    try {
      // STEP 1: Authenticate the faculty member.
      // api.js automatically adds the CSRF header.
      const response = await api.post("/auth/teacher/login", {
        teacherId: cleanTeacherId,
        password,
      });

      // JWT is stored in the backend's HttpOnly cookie.
      // Never expect or store a JWT from the response.
      const {
        teacherId,
        role,
        mustChangePassword,
      } = response.data;

      if (!teacherId || role !== "TEACHER") {
        throw new Error("Invalid faculty login response from server.");
      }

      // STEP 2: Store only non-secret session metadata.
      localStorage.setItem("sms_role", "TEACHER");
      localStorage.setItem("sms_teacher_id", teacherId);

      localStorage.setItem(
        "sms_must_change_password",
        String(Boolean(mustChangePassword))
      );

      // STEP 3: Fetch faculty profile using the HttpOnly cookie.
      const profileResponse = await api.get("/faculty/profile");
      const profile = profileResponse.data;

      if (!profile || !profile.facultyType) {
        throw new Error(
          "Your faculty type could not be identified. Please contact the administrator."
        );
      }

      // STEP 4: Identify faculty type from the backend profile.
      const facultyType = String(profile.facultyType)
        .trim()
        .toUpperCase();

      const isPermanent = [
        "REGULAR",
        "PERMANENT",
        "PERMANENT FACULTY",
      ].includes(facultyType);

      const isVisiting = [
        "VISITING",
        "VISITING FACULTY",
      ].includes(facultyType);

      if (!isPermanent && !isVisiting) {
        throw new Error(
          `Unsupported faculty type: ${profile.facultyType}. Please contact the administrator.`
        );
      }

      // STEP 5: Store the verified faculty type.
      localStorage.setItem("sms_faculty_type", facultyType);

      // STEP 6: Redirect to the correct faculty dashboard.
      navigate(
        isPermanent
          ? "/faculty/permanent/dashboard"
          : "/faculty/visiting/dashboard",
        { replace: true }
      );
    } catch (error) {
      clearFacultySession();

      const status = error.response?.status;
      const serverMessage = error.response?.data?.message;

      if (status === 401) {
        setNotice(
          serverMessage || "Invalid Faculty ID or password. Please try again."
        );
      } else if (status === 429) {
        setNotice(
          serverMessage || "Too many login attempts. Please try again later."
        );
      } else if (serverMessage) {
        setNotice(serverMessage);
      } else {
        setNotice(
          error.message ||
            "Login failed. Please check your connection and try again."
        );
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="ap-page ap-faculty">
      <style>{`
        ${authPortalCss}
        .ap-faculty {
          --ap-primary: #0d1e1b;
          --ap-deep: #071210;
          --ap-accent: #c5a46d;
          --ap-accent-light: #e8d9b8;
          --ap-accent-dark: #846838;
          --ap-panel-bg: linear-gradient(180deg, #fafbf9 0%, #eff2ee 100%);
          --ap-soft-bg: #edf1ec;
          --ap-line: #d4dcd6;
          --ap-ink: #12201d;
          --ap-muted: #50605b;
          --ap-border-gold: rgba(232, 217, 184, 0.32);
          --ap-focus-ring: rgba(197, 164, 109, 0.22);
          --ap-glow: rgba(232, 217, 184, 0.2);
          --ap-glow-soft: rgba(26, 52, 47, 0.36);
          --ap-scrim-a: rgba(7, 18, 16, 0.8);
          --ap-scrim-b: rgba(6, 14, 12, 0.92);
          --ap-visual-a: rgba(7, 18, 16, 0.92);
          --ap-visual-b: rgba(13, 30, 27, 0.8);
          --ap-visual-c: rgba(6, 14, 12, 0.94);
          --ap-mobile-glass: rgba(10, 24, 21, 0.72);
          --ap-bg-image: url("${FACULTY_BG}");
        }
      `}</style>

      <section className="ap-shell">
        <aside className="ap-visual" aria-label="Faculty portal visual">
          <div className="ap-brand-row">
            <div className="ap-brand">
              <span className="ap-brand-icon"><BookOpen size={22} /></span>
              <span>DPP Institute of Technology</span>
            </div>
            <span className="ap-status-pill">
              <span className="ap-status-dot" />
              Faculty Access
            </span>
          </div>

          <div className="ap-visual-copy">
            <p className="ap-kicker">The Art of Teaching</p>
            <h2>Inspire minds.<br />Shape <span>futures.</span></h2>
            <p>Great educators don&apos;t just teach lessons — they open doors. Step into your workspace and continue making a difference.</p>
            <div className="ap-quote">
              <p>&ldquo;Education is the most powerful weapon which you can use to change the world.&rdquo;</p>
              <span>— Nelson Mandela</span>
            </div>
          </div>

          <div className="ap-visual-foot">
            <span><CalendarDays size={16} /> Faculty workspace</span>
            <span><Landmark size={16} /> DPP Institute</span>
          </div>
        </aside>

        <div className="ap-form-panel">
          <div className="ap-form-top">
            <Link className="ap-back" to="/"><ArrowLeft size={16} /><span>Back to home</span></Link>
          </div>

          <div className="ap-mobile-brand">
            <span className="ap-brand-icon"><GraduationCap size={22} /></span>
            <span>DPP Institute of Technology</span>
          </div>

          <div className="ap-form-wrap">
            <p className="ap-form-kicker">Faculty Portal</p>
            <h1 className="ap-heading">Welcome, <span>educator.</span></h1>
            <p className="ap-subtitle">Sign in to access your faculty workspace and stay connected with your academic responsibilities.</p>

            <form onSubmit={handleSubmit} className="ap-form" autoComplete="off">
              <label className="ap-label" htmlFor="facultyId">Faculty ID</label>
              <div className="ap-input-wrap">
                <Mail size={18} aria-hidden="true" />
                <input id="facultyId" name="facultyId" type="text" placeholder="Enter your faculty ID" value={identifier} onChange={(event) => { setIdentifier(event.target.value); setNotice(""); }} autoComplete="off" autoCapitalize="none" spellCheck={false} required disabled={loading} />
              </div>

              <label className="ap-label" htmlFor="facultyPassword">Password</label>
              <div className="ap-input-wrap">
                <LockKeyhole size={18} aria-hidden="true" />
                <input id="facultyPassword" name="password" type={showPassword ? "text" : "password"} placeholder="Enter your password" value={password} onChange={(event) => { setPassword(event.target.value); setNotice(""); }} autoComplete="new-password" spellCheck={false} required disabled={loading} />
                <button className="ap-eye" type="button" onClick={() => setShowPassword((current) => !current)} aria-label={showPassword ? "Hide password" : "Show password"} disabled={loading}>
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              <div className="ap-forgot-row">
                <Link to="/forgot-password" className="ap-forgot">Forgot password?</Link>
              </div>

              {notice && (<div className="ap-error" role="alert"><AlertCircle size={17} /><span>{notice}</span></div>)}

              <button className="ap-submit" type="submit" disabled={loading}>
                {loading ? (<><LoaderCircle size={18} className="ap-spinner" style={{ border: "none" }} /><span>Verifying faculty...</span></>) : (<><span>Enter faculty portal</span><ArrowRight size={18} /></>)}
              </button>
            </form>

            <div className="ap-security">
              <ShieldCheck size={17} />
              <span><strong>Secure faculty access</strong><br />Your faculty account is protected by secure authentication.</span>
            </div>

            <div className="ap-switch" aria-label="Switch portal">
              <span>Other portals</span>
              <div className="ap-switch-links">
                <Link to="/login/student">Student</Link>
                <Link to="/login/faculty" className="is-current">Faculty</Link>
                <Link to="/login/admin">Admin</Link>
              </div>
            </div>
          </div>

          <p className="ap-copyright">© {new Date().getFullYear()} DPP Institute of Technology</p>
        </div>
      </section>
    </main>
  );
}
