import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  Fingerprint,
  KeyRound,
  Mail,
  RotateCcw,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { requestAdminPasswordReset } from "../../services/auth";
import { authPortalCss } from "./authPortalStyles";

const ADMIN_BG =
  "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1800&q=85";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const SUCCESS_MESSAGE =
  "If the details are valid, a reset email will be sent. Please check your inbox for the reset link (valid for 15 minutes).";

function describeRequestError(error) {
  if (!error.response) {
    return "Cannot connect to the server. Please check that the backend is running.";
  }

  if (error.response.status === 403) {
    return "Security token expired. Please refresh this page and try again.";
  }

  if (error.response.status === 400) {
    return (
      error.response.data?.message ||
      "Admin username and email are required."
    );
  }

  if (error.response.status === 429) {
    return (
      error.response.data?.message ||
      "Too many attempts. Please wait and try again."
    );
  }

  return "Unable to send the reset link right now. Please try again later.";
}

export default function AdminForgotPassword() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    if (loading) return;

    setError("");

    const cleanUsername = username.trim();
    const cleanEmail = email.trim();

    if (!cleanUsername) {
      setError("Please enter your administrator username.");
      return;
    }

    if (!cleanEmail) {
      setError("Please enter your registered admin email address.");
      return;
    }

    if (!EMAIL_PATTERN.test(cleanEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    setLoading(true);

    try {
      await requestAdminPasswordReset({
        username: cleanUsername,
        email: cleanEmail,
      });

      setSubmitted(true);
    } catch (requestError) {
      setError(describeRequestError(requestError));
    } finally {
      setLoading(false);
    }
  }

  function handleSendAnother() {
    setUsername("");
    setEmail("");
    setError("");
    setSubmitted(false);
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
        .ap-success-box {
          margin-top: 8px;
          padding: 20px;
          border-radius: 18px;
          background: var(--ap-soft-bg);
          border: 1px solid var(--ap-line);
          color: var(--ap-ink);
        }
        .ap-success-head {
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 18px;
          font-weight: 800;
          color: var(--ap-primary);
          margin-bottom: 8px;
        }
        .ap-success-head svg {
          color: var(--ap-accent-dark);
          flex-shrink: 0;
        }
        .ap-success-box p {
          margin: 0;
          font-size: 15.5px;
          line-height: 1.68;
          color: var(--ap-muted);
        }
        .ap-secondary-btn {
          margin-top: 16px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          min-height: 48px;
          padding: 0 20px;
          border-radius: 13px;
          border: 1.5px solid var(--ap-line);
          background: #fff;
          color: var(--ap-primary);
          font-family: inherit;
          font-size: 14.5px;
          font-weight: 700;
          cursor: pointer;
          transition: border-color 0.2s, background 0.2s;
        }
        .ap-secondary-btn:hover:not(:disabled) {
          border-color: var(--ap-accent);
          background: var(--ap-soft-bg);
        }
        .ap-secondary-btn:disabled {
          opacity: 0.68;
          cursor: not-allowed;
        }
        @media (max-width: 860px) {
          .ap-success-box {
            background: rgba(255, 255, 255, 0.12);
            border-color: rgba(255, 255, 255, 0.26);
          }
          .ap-success-head, .ap-success-head svg {
            color: var(--ap-accent-light);
          }
          .ap-success-box p {
            color: rgba(238, 242, 248, 0.9);
          }
          .ap-secondary-btn {
            background: rgba(255, 255, 255, 0.12);
            border-color: rgba(255, 255, 255, 0.34);
            color: #fff;
            width: 100%;
          }
        }
      `}</style>

      <section className="ap-shell">
        <aside className="ap-visual" aria-label="Administrator password recovery visual">
          <div className="ap-brand-row">
            <div className="ap-brand">
              <span className="ap-brand-icon"><Building2 size={24} /></span>
              <span>DPP Institute of Technology</span>
            </div>
            <span className="ap-status-pill">
              <span className="ap-status-dot" />
              Admin Recovery
            </span>
          </div>

          <div className="ap-visual-copy">
            <p className="ap-kicker">Administrator Recovery</p>
            <h1>Restore your <span>access.</span></h1>
            <p>Verify your administrator username and registered email address. If both match, a single-use reset link will be sent to your inbox.</p>
            <div className="ap-points">
              <div className="ap-point">
                <span className="ap-point-icon"><UserRound size={18} /></span>
                <span>Enter both your admin username and registered email.</span>
              </div>
              <div className="ap-point">
                <span className="ap-point-icon"><Mail size={18} /></span>
                <span>Open the emailed reset link within 15 minutes.</span>
              </div>
              <div className="ap-point">
                <span className="ap-point-icon"><KeyRound size={18} /></span>
                <span>Set a new password and sign in again. No OTP needed.</span>
              </div>
            </div>
          </div>

          <div className="ap-visual-foot">
            <span><ShieldCheck size={16} /> Single-use link</span>
            <span><Fingerprint size={16} /> Admin portal</span>
          </div>
        </aside>

        <div className="ap-form-panel">
          <div className="ap-form-top">
            <Link className="ap-back" to="/login/admin"><ArrowLeft size={16} /> Back to Admin Login</Link>
          </div>

          <div className="ap-mobile-brand">
            <span className="ap-brand-icon"><Building2 size={22} /></span>
            <span>DPP Institute of Technology</span>
          </div>

          <div className="ap-form-wrap">
            <p className="ap-form-kicker">Administrator Password Help</p>
            <h2 className="ap-heading">Forgot <span>password?</span></h2>
            <p className="ap-subtitle">Provide both details below. For security, the response is the same whether or not the details match.</p>

            {!submitted ? (
              <form className="ap-form" onSubmit={handleSubmit} autoComplete="off">
                <label className="ap-label" htmlFor="adminFpUsername">Administrator Username</label>
                <div className="ap-input-wrap">
                  <UserRound size={18} aria-hidden="true" />
                  <input
                    id="adminFpUsername"
                    name="username"
                    type="text"
                    value={username}
                    onChange={(event) => { setUsername(event.target.value); setError(""); }}
                    placeholder="Enter your admin username"
                    autoComplete="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    required
                    disabled={loading}
                  />
                </div>

                <label className="ap-label" htmlFor="adminFpEmail">Registered Email Address</label>
                <div className="ap-input-wrap">
                  <Mail size={18} aria-hidden="true" />
                  <input
                    id="adminFpEmail"
                    name="email"
                    type="email"
                    value={email}
                    onChange={(event) => { setEmail(event.target.value); setError(""); }}
                    placeholder="Enter your registered admin email"
                    autoComplete="email"
                    spellCheck={false}
                    required
                    disabled={loading}
                  />
                </div>

                {error && (
                  <div className="ap-error" role="alert">
                    <ShieldCheck size={17} />
                    <span>{error}</span>
                  </div>
                )}

                <button className="ap-submit" type="submit" disabled={loading}>
                  {loading ? (
                    <><span className="ap-spinner" /><span>Sending reset link...</span></>
                  ) : (
                    <><span>Send Reset Link</span><ArrowRight size={17} /></>
                  )}
                </button>
              </form>
            ) : (
              <div className="ap-success-box" role="status">
                <div className="ap-success-head">
                  <CheckCircle2 size={20} />
                  <span>Check your inbox</span>
                </div>
                <p>{SUCCESS_MESSAGE}</p>
                <button
                  className="ap-secondary-btn"
                  type="button"
                  onClick={handleSendAnother}
                  disabled={loading}
                >
                  <RotateCcw size={15} />
                  <span>Send another link</span>
                </button>
              </div>
            )}

            <div className="ap-security">
              <ShieldCheck size={18} />
              <span>
                <strong>Privacy &amp; security</strong><br />
                Reset links expire after 15 minutes and can only be used once.
              </span>
            </div>

            <div className="ap-switch" aria-label="Other recovery options">
              <span>Quick links</span>
              <div className="ap-switch-links">
                <Link to="/login/admin">Admin Login</Link>
                <Link to="/student/forgot-password">Student Reset</Link>
              </div>
            </div>
          </div>

          <p className="ap-copyright">© {new Date().getFullYear()} DPP Institute of Technology</p>
        </div>
      </section>
    </main>
  );
}
