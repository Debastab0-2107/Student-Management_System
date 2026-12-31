/*
 * AFTER DOING THE CSRF THING:
 * STUDENT LOGIN — COOKIE-BASED AUTHENTICATION
 *
 * 1. api.js automatically obtains the CSRF token before this login request.
 * 2. Backend verifies the Student ID and password.
 * 3. Backend stores the JWT in the HttpOnly "sms_token" cookie.
 * 4. Frontend stores only the student's role and ID, never the JWT.
 * 5. Browser automatically sends the cookie with subsequent API requests.
 */
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  GraduationCap,
  LockKeyhole,
  ShieldCheck,
  UserRound,
  Sparkles,
  BookOpen,
  Award,
  CheckCircle2,
} from "lucide-react";
import api from "../../services/api";
import { authPortalCss } from "./authPortalStyles";

const STUDENT_BG =
  "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=1800&q=85";

export default function StudentLogin() {
  const navigate = useNavigate();

  const [studentId, setStudentId] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const handlePageShow = (event) => {
      if (event.persisted) {
        setStudentId("");
        setPassword("");
        setError("");
        setShowPassword(false);
      }
    };
    window.addEventListener("pageshow", handlePageShow);
    return () => window.removeEventListener("pageshow", handlePageShow);
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    const cleanStudentId = studentId.trim();

    if (!cleanStudentId || !password) {
      setError("Please enter your student ID and password.");
      return;
    }

    setLoading(true);

    try {
      const response = await api.post("/auth/student/login", {
        studentId: cleanStudentId,
        password,
      });

      // JWT is now stored in the backend's HttpOnly cookie.
      // The response body contains role metadata, not the JWT.
      const { role } = response.data;

      if (role !== "STUDENT") {
        throw new Error("The server returned an unexpected login response.");
      }

      // Store only non-sensitive student session metadata.
      localStorage.setItem("sms_role", role);
      localStorage.setItem("sms_student_id", cleanStudentId);

      await new Promise((resolve) => setTimeout(resolve, 650));

      navigate("/student/dashboard", { replace: true });
    } catch (requestError) {
      const status = requestError.response?.status;
      const serverMessage = requestError.response?.data?.message;

      if (!requestError.response) {
        setError(
          "Cannot connect to the server. Please check that the backend is running."
        );
      } else if (status === 401) {
        setError(serverMessage || "Invalid student ID or password.");
      } else if (status === 400) {
        setError(serverMessage || "Please check the details you entered.");
      } else {
        setError(serverMessage || "Login failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="ap-page ap-student">
      <style>{`
        ${authPortalCss}
        .ap-student {
          --ap-primary: #12161f;
          --ap-deep: #080a0f;
          --ap-accent: #c5a46d;
          --ap-accent-light: #e5d3b0;
          --ap-accent-dark: #8c6d3b;
          --ap-panel-bg: linear-gradient(180deg, #fcfbf9 0%, #f2ede4 100%);
          --ap-soft-bg: #f3eee5;
          --ap-line: #ddd6c9;
          --ap-ink: #12161f;
          --ap-muted: #5a6170;
          --ap-border-gold: rgba(229, 211, 176, 0.34);
          --ap-focus-ring: rgba(197, 164, 109, 0.22);
          --ap-glow: rgba(229, 211, 176, 0.2);
          --ap-glow-soft: rgba(27, 42, 74, 0.34);
          --ap-scrim-a: rgba(8, 10, 15, 0.78);
          --ap-scrim-b: rgba(12, 15, 20, 0.9);
          --ap-visual-a: rgba(10, 13, 18, 0.92);
          --ap-visual-b: rgba(18, 22, 31, 0.78);
          --ap-visual-c: rgba(8, 10, 15, 0.94);
          --ap-mobile-glass: rgba(12, 15, 20, 0.72);
          --ap-bg-image: url("${STUDENT_BG}");
        }
      `}</style>

      <section className="ap-shell">
        <aside className="ap-visual" aria-label="Student portal visual">
          <div className="ap-brand-row">
            <div className="ap-brand">
              <span className="ap-brand-icon"><GraduationCap size={24} /></span>
              <span>DPP Institute of Technology</span>
            </div>
            <span className="ap-status-pill">
              <span className="ap-status-dot" />
              Student Access
            </span>
          </div>

          <div className="ap-visual-copy">
            <p className="ap-kicker"><Sparkles size={14} /> Your Academic Journey</p>
            <h2>Your future<br />starts <span>here.</span></h2>
            <p>Every achievement begins with a step forward. Access your academic world and keep moving toward your goals.</p>
            <div className="ap-points">
              <div className="ap-point"><span className="ap-point-icon"><BookOpen size={16} /></span><span>Access courses, routines, and academic resources in one place.</span></div>
              <div className="ap-point"><span className="ap-point-icon"><Award size={16} /></span><span>Track results, attendance, and progress with confidence.</span></div>
              <div className="ap-point"><span className="ap-point-icon"><CheckCircle2 size={16} /></span><span>Stay connected with notices and campus updates.</span></div>
            </div>
          </div>

          <div className="ap-visual-foot">
            <span><ShieldCheck size={16} /> Secure access</span>
            <span><GraduationCap size={16} /> Student portal</span>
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
            <p className="ap-form-kicker">Student Portal</p>
            <h1 className="ap-heading">Welcome <span>back.</span></h1>
            <p className="ap-subtitle">Your academic journey, all in one place. Sign in to access your student profile, academic information, and campus services.</p>

            <form onSubmit={handleSubmit} className="ap-form" autoComplete="off">
              <label className="ap-label" htmlFor="studentId">Student ID</label>
              <div className="ap-input-wrap">
                <UserRound size={18} aria-hidden="true" />
                <input id="studentId" name="studentId" type="text" placeholder="Enter your student ID" value={studentId} onChange={(event) => setStudentId(event.target.value)} autoComplete="off" autoCapitalize="none" spellCheck={false} required disabled={loading} />
              </div>

              <label className="ap-label" htmlFor="studentPassword">Password</label>
              <div className="ap-input-wrap">
                <LockKeyhole size={18} aria-hidden="true" />
                <input id="studentPassword" name="password" type={showPassword ? "text" : "password"} placeholder="Enter your password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="new-password" spellCheck={false} required disabled={loading} />
                <button className="ap-eye" type="button" onClick={() => setShowPassword((current) => !current)} aria-label={showPassword ? "Hide password" : "Show password"} disabled={loading}>
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              <div className="ap-forgot-row">
                <Link to="/student/forgot-password" className="ap-forgot">Forgot password?</Link>
              </div>

              {error && (<div className="ap-error" role="alert"><ShieldCheck size={17} /><span>{error}</span></div>)}

              <button className="ap-submit" type="submit" disabled={loading}>
                {loading ? (<><span className="ap-spinner" /><span>Signing you in...</span></>) : (<><span>Sign in to your account</span><ArrowRight size={18} /></>)}
              </button>
            </form>

            <div className="ap-security">
              <ShieldCheck size={17} />
              <span><strong>Secure student access</strong><br />Your account is protected by secure authentication.</span>
            </div>

            <div className="ap-switch" aria-label="Switch portal">
              <span>Other portals</span>
              <div className="ap-switch-links">
                <Link to="/login/student" className="is-current">Student</Link>
                <Link to="/login/faculty">Faculty</Link>
                <Link to="/login/admin">Admin</Link>
              </div>
            </div>
          </div>

          <p className="ap-copyright">© {new Date().getFullYear()} DPP Institute of Technology. All rights reserved.</p>
        </div>
      </section>
    </main>
  );
}
