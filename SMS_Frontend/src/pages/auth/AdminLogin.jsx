import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../../services/api";
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  ShieldCheck,
  LockKeyhole,
  Mail,
  Building2,
  Fingerprint,
} from "lucide-react";
import { authPortalCss } from "./authPortalStyles";

const ADMIN_BG =
  "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1800&q=85";

export default function AdminLogin() {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [notice, setNotice] = useState("");
  const navigate = useNavigate();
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

  async function handleSubmit(event) {
    event.preventDefault();
    setNotice("");

    const cleanIdentifier = identifier.trim();

    if (!cleanIdentifier || !password) {
      setNotice("Enter your administrator username and password.");
      return;
    }

    if (password.length < 8) {
      setNotice("Password must be at least 8 characters.");
      return;
    }

    setLoading(true);

    try {
      const response = await api.post("/auth/login", {
        username: cleanIdentifier,
        password: password,
      });

      const data = response.data;
      const role = data?.role;

      if (role !== "ADMIN") {
        setNotice(data?.message || "This portal is only for administrators.");
        return;
      }

      // Store only non-sensitive role metadata (JWT is in HttpOnly cookie).
      localStorage.clear();
      sessionStorage.clear();
      localStorage.setItem("sms_role", role);

      navigate("/admin/dashboard", { replace: true });
    } catch (err) {
      console.error("Login failed", err);

      const status = err?.response?.status;
      const backendMessage = err?.response?.data?.message;

      if (status === 400) {
        setNotice(backendMessage || "Please enter username and password.");
      } else if (status === 401) {
        setNotice(backendMessage || "Invalid credentials. Please try again.");
      } else if (status === 403) {
        setNotice(backendMessage || "You do not have access to this portal.");
      } else if (status === 429) {
        setNotice(backendMessage || "Too many attempts. Please wait and try again.");
      } else {
        setNotice(backendMessage || "Server error. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="ap-page ap-admin">
      <style>{`
        ${authPortalCss}
        .ap-admin {
          --ap-primary: #211116;
          --ap-deep: #13090c;
          --ap-accent: #c89b7b;
          --ap-accent-light: #ead2bf;
          --ap-accent-dark: #8c5a3e;
          --ap-panel-bg: linear-gradient(180deg, #fcf9f7 0%, #f4ebe5 100%);
          --ap-soft-bg: #f5ece6;
          --ap-line: #e2d3ca;
          --ap-ink: #221418;
          --ap-muted: #624d53;
          --ap-border-gold: rgba(234, 210, 191, 0.32);
          --ap-focus-ring: rgba(200, 155, 123, 0.22);
          --ap-glow: rgba(234, 210, 191, 0.2);
          --ap-glow-soft: rgba(56, 31, 39, 0.36);
          --ap-scrim-a: rgba(19, 9, 12, 0.8);
          --ap-scrim-b: rgba(14, 6, 9, 0.92);
          --ap-visual-a: rgba(19, 9, 12, 0.92);
          --ap-visual-b: rgba(33, 17, 22, 0.8);
          --ap-visual-c: rgba(14, 6, 9, 0.94);
          --ap-mobile-glass: rgba(26, 12, 17, 0.72);
          --ap-bg-image: url("${ADMIN_BG}");
        }
      `}</style>

      <section className="ap-shell">
        <aside className="ap-visual" aria-label="Administrator portal visual">
          <div className="ap-brand-row">
            <div className="ap-brand">
              <span className="ap-brand-icon"><Building2 size={24} /></span>
              <span>DPP Institute of Technology</span>
            </div>
            <span className="ap-status-pill">
              <span className="ap-status-dot" />
              Admin Console
            </span>
          </div>

          <div className="ap-visual-copy">
            <p className="ap-kicker">Administrator Portal</p>
            <h1>Manage with <span>clarity.</span></h1>
            <p>Oversee academic operations, records, and campus workflows from one secure administrative workspace.</p>
            <div className="ap-quote">
              <p>&ldquo;Good administration creates the structure where students and faculty can do their best work.&rdquo;</p>
              <span>DPP Institute of Technology</span>
            </div>
          </div>

          <div className="ap-visual-foot">
            <span><ShieldCheck size={16} /> Secure access</span>
            <span><Fingerprint size={16} /> Role-based portal</span>
          </div>
        </aside>

        <div className="ap-form-panel">
          <div className="ap-form-top">
            <Link className="ap-back" to="/"><ArrowLeft size={16} /> Back to home</Link>
          </div>

          <div className="ap-mobile-brand">
            <span className="ap-brand-icon"><Building2 size={22} /></span>
            <span>DPP Institute of Technology</span>
          </div>

          <div className="ap-form-wrap">
            <p className="ap-form-kicker">Administrator Portal</p>
            <h2 className="ap-heading">Welcome <span>Admin.</span></h2>
            <p className="ap-subtitle">Sign in to continue to the administration workspace.</p>

            <form className="ap-form" onSubmit={handleSubmit} autoComplete="off">
              <label className="ap-label" htmlFor="adminIdentifier">Administrator Username</label>
              <div className="ap-input-wrap">
                <Mail size={18} />
                <input
                  id="adminIdentifier"
                  type="text"
                  value={identifier}
                  onChange={(event) => { setIdentifier(event.target.value); setNotice(""); }}
                  placeholder="Enter your admin username"
                  autoComplete="off" spellCheck={false}
                  required
                />
              </div>

              <label className="ap-label" htmlFor="adminPassword">Password</label>
              <div className="ap-input-wrap">
                <LockKeyhole size={18} />
                <input
                  id="adminPassword"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(event) => { setPassword(event.target.value); setNotice(""); }}
                  placeholder="Enter your password"
                  autoComplete="new-password" spellCheck={false}
                  required
                />
                <button className="ap-eye" type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "Hide password" : "Show password"}>
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              <div className="ap-forgot-row">
                <Link to="/admin/forgot-password" className="ap-forgot">Forgot password?</Link>
              </div>

              {notice && <div className="ap-error" role="status"><ShieldCheck size={17} /><span>{notice}</span></div>}

              <button className="ap-submit" type="submit" disabled={loading}>
                {loading ? (<><span className="ap-spinner" /><span>Signing in...</span></>) : (<><span>Continue to admin portal</span><ArrowRight size={17} /></>)}
              </button>
            </form>

            <div className="ap-security">
              <ShieldCheck size={18} />
              <span><strong>Administrator access</strong><br /> Protected by backend authentication and JWT.</span>
            </div>

            <div className="ap-switch" aria-label="Switch portal">
              <span>Other portals</span>
              <div className="ap-switch-links">
                <Link to="/login/student">Student</Link>
                <Link to="/login/faculty">Faculty</Link>
                <Link to="/login/admin" className="is-current">Admin</Link>
              </div>
            </div>
          </div>

          <p className="ap-copyright">© {new Date().getFullYear()} DPP Institute of Technology</p>
        </div>
      </section>
    </main>
  );
}
