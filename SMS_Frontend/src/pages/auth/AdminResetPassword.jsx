import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  Fingerprint,
  KeyRound,
  LockKeyhole,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";
import { resetAdminPassword } from "../../services/auth";
import { authPortalCss } from "./authPortalStyles";

const ADMIN_BG =
  "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1800&q=85";

const PASSWORD_RULES = [
  { label: "At least 8 characters", test: (value) => value.length >= 8 },
  { label: "At least one uppercase letter (A–Z)", test: (value) => /[A-Z]/.test(value) },
  { label: "At least one lowercase letter (a–z)", test: (value) => /[a-z]/.test(value) },
  { label: "At least one number (0–9)", test: (value) => /[0-9]/.test(value) },
  { label: "At least one special character from @ . - _", test: (value) => /[@._-]/.test(value) },
];

const INVALID_LINK_MESSAGE =
  "This password reset link is invalid or has expired. Please request a new reset link.";

function describeResetError(error) {
  if (!error.response) {
    return "Cannot connect to the server. Please check that the backend is running.";
  }

  if (error.response.status === 400 || error.response.status === 404) {
    return error.response.data?.message || INVALID_LINK_MESSAGE;
  }

  if (error.response.status === 403) {
    return "Security token expired. Please refresh this page and try again.";
  }

  if (error.response.status === 429) {
    return (
      error.response.data?.message ||
      "Too many attempts. Please wait and try again."
    );
  }

  return "Unable to reset your password right now. Please try again later.";
}

export default function AdminResetPassword() {
  const [searchParams] = useSearchParams();
  const [token] = useState(() => (searchParams.get("token") || "").trim());

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    if (loading || !token) return;

    setError("");

    if (!newPassword || !confirmPassword) {
      setError("Please enter and confirm your new password.");
      return;
    }

    const failedRule = PASSWORD_RULES.find((rule) => !rule.test(newPassword));

    if (failedRule) {
      setError(`Password must satisfy: ${failedRule.label}.`);
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("New password and confirmation do not match.");
      return;
    }

    setLoading(true);

    try {
      await resetAdminPassword({ token, newPassword });
      setSuccess(true);
      setNewPassword("");
      setConfirmPassword("");
    } catch (requestError) {
      setError(describeResetError(requestError));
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
        .ap-rules {
          margin-top: 6px;
          padding: 14px 16px;
          border-radius: 15px;
          background: var(--ap-soft-bg);
          border: 1px solid var(--ap-line);
        }
        .ap-rules-title {
          margin: 0 0 8px;
          color: var(--ap-primary);
          font-size: 12.5px;
          font-weight: 800;
          letter-spacing: 0.08em;
          text-transform: uppercase;
        }
        .ap-rules-list {
          margin: 0;
          padding: 0;
          list-style: none;
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 8px 12px;
        }
        .ap-rule {
          display: flex;
          align-items: flex-start;
          gap: 8px;
          color: var(--ap-muted);
          font-size: 13px;
          line-height: 1.45;
        }
        .ap-rule-dot {
          width: 14px;
          height: 14px;
          margin-top: 2px;
          border-radius: 50%;
          border: 1.5px solid var(--ap-accent-dark);
          flex-shrink: 0;
          transition: background 0.2s, border-color 0.2s;
        }
        .ap-rule.met {
          color: #215e3f;
          font-weight: 700;
        }
        .ap-rule.met .ap-rule-dot {
          border-color: #215e3f;
          background: #215e3f;
          box-shadow: inset 0 0 0 3px var(--ap-soft-bg);
        }
        .ap-success-card {
          margin-top: 8px;
          padding: 24px 22px;
          border-radius: 18px;
          background: var(--ap-soft-bg);
          border: 1px solid var(--ap-line);
          text-align: center;
        }
        .ap-success-icon {
          width: 62px;
          height: 62px;
          margin: 0 auto 14px;
          border-radius: 50%;
          display: grid;
          place-items: center;
          background: linear-gradient(145deg, var(--ap-accent-light), var(--ap-accent));
          color: var(--ap-deep);
        }
        .ap-success-card h3 {
          margin: 0 0 8px;
          font-size: 22px;
          color: var(--ap-primary);
        }
        .ap-success-card p {
          margin: 0 0 18px;
          font-size: 15.5px;
          line-height: 1.65;
          color: var(--ap-muted);
        }
        .ap-action-link {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          min-height: 50px;
          padding: 0 22px;
          border-radius: 14px;
          background: linear-gradient(135deg, var(--ap-primary) 0%, var(--ap-deep) 100%);
          color: #fff;
          font-size: 15px;
          font-weight: 700;
          text-decoration: none;
        }
        @media (max-width: 680px) {
          .ap-rules-list { grid-template-columns: 1fr; }
        }
        @media (max-width: 860px) {
          .ap-rules, .ap-success-card {
            background: rgba(255, 255, 255, 0.12);
            border-color: rgba(255, 255, 255, 0.26);
          }
          .ap-rules-title, .ap-success-card h3 { color: #fff; }
          .ap-rule, .ap-success-card p { color: rgba(238, 242, 248, 0.88); }
          .ap-rule-dot { border-color: var(--ap-accent-light); }
          .ap-rule.met { color: #b7f0cf; }
          .ap-rule.met .ap-rule-dot {
            border-color: #7ee2ab;
            background: #7ee2ab;
            box-shadow: none;
          }
          .ap-action-link {
            background: linear-gradient(180deg, var(--ap-accent-light), var(--ap-accent));
            color: var(--ap-deep);
            width: 100%;
          }
        }
      `}</style>

      <section className="ap-shell">
        <aside className="ap-visual" aria-label="Administrator password reset visual">
          <div className="ap-brand-row">
            <div className="ap-brand">
              <span className="ap-brand-icon"><Building2 size={24} /></span>
              <span>DPP Institute of Technology</span>
            </div>
            <span className="ap-status-pill">
              <span className="ap-status-dot" />
              Secure Reset
            </span>
          </div>

          <div className="ap-visual-copy">
            <p className="ap-kicker">Administrator Password Reset</p>
            <h1>Choose a <span>new password.</span></h1>
            <p>This reset link is single-use and valid for 15 minutes. After updating your password, sign in again with your new credentials.</p>
            <div className="ap-points">
              <div className="ap-point">
                <span className="ap-point-icon"><LockKeyhole size={18} /></span>
                <span>Use a strong password that you have not used elsewhere.</span>
              </div>
              <div className="ap-point">
                <span className="ap-point-icon"><KeyRound size={18} /></span>
                <span>Confirm your new password before submitting.</span>
              </div>
              <div className="ap-point">
                <span className="ap-point-icon"><ShieldCheck size={18} /></span>
                <span>You will not be signed in automatically after resetting.</span>
              </div>
            </div>
          </div>

          <div className="ap-visual-foot">
            <span><ShieldCheck size={16} /> One-time token</span>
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
            <p className="ap-form-kicker">Administrator Password Reset</p>

            {success ? (
              <div className="ap-success-card" role="status">
                <div className="ap-success-icon"><CheckCircle2 size={30} /></div>
                <h3>Password reset complete</h3>
                <p>Your administrator password has been updated. Please sign in with your new password.</p>
                <Link className="ap-action-link" to="/login/admin">
                  <span>Back to Admin Login</span>
                  <ArrowRight size={16} />
                </Link>
              </div>
            ) : !token ? (
              <>
                <h2 className="ap-heading">Link <span>unavailable.</span></h2>
                <p className="ap-subtitle">This reset link is missing its security token.</p>
                <div className="ap-error" role="alert">
                  <ShieldCheck size={17} />
                  <span>{INVALID_LINK_MESSAGE}</span>
                </div>
              </>
            ) : (
              <>
                <h2 className="ap-heading">Set a <span>new password.</span></h2>
                <p className="ap-subtitle">Enter and confirm your new administrator password below.</p>

                <form className="ap-form" onSubmit={handleSubmit} autoComplete="off">
                  <label className="ap-label" htmlFor="adminNewPassword">New Password</label>
                  <div className="ap-input-wrap">
                    <LockKeyhole size={18} aria-hidden="true" />
                    <input
                      id="adminNewPassword"
                      name="newPassword"
                      type={showNewPassword ? "text" : "password"}
                      value={newPassword}
                      onChange={(event) => { setNewPassword(event.target.value); setError(""); }}
                      placeholder="Enter new password"
                      autoComplete="new-password"
                      spellCheck={false}
                      required
                      disabled={loading}
                    />
                    <button
                      className="ap-eye"
                      type="button"
                      onClick={() => setShowNewPassword((current) => !current)}
                      aria-label={showNewPassword ? "Hide new password" : "Show new password"}
                      disabled={loading}
                    >
                      {showNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>

                  <label className="ap-label" htmlFor="adminConfirmPassword">Confirm New Password</label>
                  <div className="ap-input-wrap">
                    <LockKeyhole size={18} aria-hidden="true" />
                    <input
                      id="adminConfirmPassword"
                      name="confirmPassword"
                      type={showConfirmPassword ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(event) => { setConfirmPassword(event.target.value); setError(""); }}
                      placeholder="Re-enter new password"
                      autoComplete="new-password"
                      spellCheck={false}
                      required
                      disabled={loading}
                    />
                    <button
                      className="ap-eye"
                      type="button"
                      onClick={() => setShowConfirmPassword((current) => !current)}
                      aria-label={showConfirmPassword ? "Hide confirmation password" : "Show confirmation password"}
                      disabled={loading}
                    >
                      {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>

                  <div className="ap-rules" aria-live="polite">
                    <p className="ap-rules-title">Password requirements</p>
                    <ul className="ap-rules-list">
                      {PASSWORD_RULES.map((rule) => {
                        const met = rule.test(newPassword);
                        return (
                          <li className={`ap-rule ${met ? "met" : ""}`} key={rule.label}>
                            <span className="ap-rule-dot" aria-hidden="true" />
                            <span>{rule.label}</span>
                          </li>
                        );
                      })}
                    </ul>
                  </div>

                  {error && (
                    <div className="ap-error" role="alert">
                      <ShieldCheck size={17} />
                      <span>{error}</span>
                    </div>
                  )}

                  <button className="ap-submit" type="submit" disabled={loading}>
                    {loading ? (
                      <><span className="ap-spinner" /><span>Resetting password...</span></>
                    ) : (
                      <><span>Reset Password</span><ArrowRight size={17} /></>
                    )}
                  </button>
                </form>
              </>
            )}

            <div className="ap-security">
              <ShieldCheck size={18} />
              <span>
                <strong>Account safety</strong><br />
                Never share your reset link or administrator password with anyone.
              </span>
            </div>

            <div className="ap-switch" aria-label="Reset links">
              <span>Quick links</span>
              <div className="ap-switch-links">
                <Link to="/admin/forgot-password">
                  <RotateCcw size={13} style={{ marginRight: 6, verticalAlign: "-2px" }} />
                  Request new link
                </Link>
                <Link to="/login/admin">Admin Login</Link>
              </div>
            </div>
          </div>

          <p className="ap-copyright">© {new Date().getFullYear()} DPP Institute of Technology</p>
        </div>
      </section>
    </main>
  );
}
