import { useState } from "react";
import api from "../../services/api";
import {
  KeyRound,
  Eye,
  EyeOff,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  LockKeyhole,
  LoaderCircle,
} from "lucide-react";

/*
  IMPORTANT:
  PasswordField is outside AdminChangePassword.
  This prevents the input from remounting on every keystroke.
*/
function PasswordField({
  id,
  label,
  value,
  onChange,
  visible,
  toggle,
  placeholder,
  autoComplete,
}) {
  return (
    <div className="acp-field">
      <label htmlFor={id}>{label}</label>

      <div className="acp-input-wrap">
        <LockKeyhole size={16} />

        <input
          id={id}
          type={visible ? "text" : "password"}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          required
        />

        <button
          type="button"
          className="acp-eye"
          onClick={toggle}
          aria-label={visible ? "Hide password" : "Show password"}
        >
          {visible ? <EyeOff size={17} /> : <Eye size={17} />}
        </button>
      </div>
    </div>
  );
}


const PASSWORD_RULES = [
  {
    label: "At least 8 characters",
    test: (value) => value.length >= 8,
  },
  {
    label: "At least one uppercase letter (A–Z)",
    test: (value) => /[A-Z]/.test(value),
  },
  {
    label: "At least one lowercase letter (a–z)",
    test: (value) => /[a-z]/.test(value),
  },
  {
    label: "At least one number (0–9)",
    test: (value) => /[0-9]/.test(value),
  },
  {
    label: "At least one special character from @ . - _",
    test: (value) => /[@._-]/.test(value),
  },
];

export default function AdminChangePassword() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState({ type: "", text: "" });

  async function handleSubmit(event) {
    event.preventDefault();
    setNotice({ type: "", text: "" });

    if (!currentPassword || !newPassword || !confirmPassword) {
      setNotice({
        type: "error",
        text: "Please fill in all three password fields.",
      });
      return;
    }

    const failedRule = PASSWORD_RULES.find(
      (rule) => !rule.test(newPassword)
    );

    if (failedRule) {
      setNotice({
        type: "error",
        text: `Password must satisfy: ${failedRule.label}.`,
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      setNotice({
        type: "error",
        text: "New password and confirmation do not match.",
      });
      return;
    }

    if (newPassword === currentPassword) {
      setNotice({
        type: "error",
        text: "Your new password must be different from your current password.",
      });
      return;
    }

    setLoading(true);

    try {
      const response = await api.put("/admin/password", {
        currentPassword,
        newPassword,
      });

      const successMessage =
        response.data?.message || "Admin password changed successfully.";

      setNotice({
        type: "success",
        text: successMessage,
      });

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");

      // Notify the shared Admin header.
      window.dispatchEvent(
        new CustomEvent("admin:notification", {
          detail: {
            type: "success",
            message: successMessage,
          },
        })
      );
    } catch (error) {
      const errorMessage =
        error.response?.data?.message ||
        "Unable to change password. Please verify your current password and try again.";

      setNotice({
        type: "error",
        text: errorMessage,
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="acp-page">
      <style>{`
        .acp-page {
          max-width: 1050px;
          margin: 0 auto;
          color: #202945;
          font-family: inherit;
        }

        .acp-page * {
          box-sizing: border-box;
        }

        .acp-heading {
          margin-bottom: 24px;
        }

        .acp-eyebrow {
          display: flex;
          align-items: center;
          gap: 8px;
          margin: 0 0 10px;
          color: #a27c37;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 1.5px;
        }

        .acp-heading h1 {
          margin: 0;
          font-size: clamp(25px, 4vw, 34px);
          letter-spacing: -1px;
        }

        .acp-heading p {
          margin: 8px 0 0;
          color: #858ba0;
          font-size: 12px;
          line-height: 1.7;
        }

        .acp-layout {
          display: grid;
          grid-template-columns: minmax(0, 1.3fr) minmax(230px, .7fr);
          gap: 18px;
          align-items: start;
        }

        .acp-card {
          padding: 25px;
          border: 1px solid #ffffffdc;
          border-radius: 17px;
          background: #ffffffd1;
          box-shadow: 0 12px 32px #2029450d;
        }

        .acp-card-title {
          display: flex;
          align-items: center;
          gap: 11px;
          margin-bottom: 22px;
        }

        .acp-card-icon {
          width: 43px;
          height: 43px;
          display: grid;
          place-items: center;
          border: 1px solid #e8d7b3;
          border-radius: 12px;
          color: #a27c37;
          background: #fbf4e7;
        }

        .acp-card-title h2 {
          margin: 0;
          font-size: 16px;
        }

        .acp-card-title p {
          margin: 5px 0 0;
          color: #858ba0;
          font-size: 10px;
        }

        .acp-form {
          display: grid;
          gap: 16px;
        }

        .acp-field {
          display: grid;
          gap: 7px;
        }

        .acp-field label {
          color: #59637a;
          font-size: 10px;
          font-weight: 800;
        }

        .acp-input-wrap {
          display: flex;
          align-items: center;
          gap: 10px;
          height: 46px;
          padding: 0 12px;
          border: 1px solid #dfe2e9;
          border-radius: 10px;
          color: #9098aa;
          background: white;
          transition: border-color .2s, box-shadow .2s;
        }

        .acp-input-wrap:focus-within {
          border-color: #c19a52;
          box-shadow: 0 0 0 3px #c19a521c;
        }

        .acp-input-wrap input {
          display: block;
          flex: 1;
          width: 100%;
          min-width: 0;
          height: 100%;
          padding: 0;
          border: 0;
          outline: none;
          color: #202945;
          background: transparent;
          font-family: inherit;
          font-size: 12px;
        }

        .acp-input-wrap input::placeholder {
          color: #a6acba;
        }

        .acp-eye {
          width: 30px;
          height: 32px;
          display: grid;
          place-items: center;
          flex-shrink: 0;
          border: 0;
          border-radius: 7px;
          color: #788198;
          background: transparent;
          cursor: pointer;
        }

        .acp-eye:hover {
          color: #a27c37;
          background: #fbf4e7;
        }

        .acp-password-rules {
          display: grid;
          gap: 8px;
          padding: 13px 14px;
          border: 1px solid #e5e8ef;
          border-radius: 10px;
          background: #f8f9fc;
        }

        .acp-password-rules-title {
          margin: 0 0 2px;
          color: #59637a;
          font-size: 10px;
          font-weight: 800;
        }

        .acp-password-rule {
          display: flex;
          align-items: center;
          gap: 8px;
          color: #858ba0;
          font-size: 10px;
          line-height: 1.5;
        }

        .acp-password-rule svg {
          flex-shrink: 0;
        }

        .acp-password-rule.passed {
          color: #236447;
        }

        .acp-submit {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          min-height: 45px;
          margin-top: 4px;
          border: 0;
          border-radius: 10px;
          color: white;
          background: linear-gradient(100deg, #202945, #394767);
          font-family: inherit;
          font-size: 11px;
          font-weight: 800;
          cursor: pointer;
          box-shadow: 0 7px 16px #20294520;
          transition: transform .2s, box-shadow .2s;
        }

        .acp-submit:hover {
          transform: translateY(-1px);
          box-shadow: 0 10px 20px #2029452b;
        }

        .acp-submit:disabled {
          opacity: .6;
          cursor: not-allowed;
          transform: none;
        }

        .acp-notice {
          display: flex;
          align-items: flex-start;
          gap: 9px;
          padding: 12px 13px;
          border-radius: 10px;
          font-size: 10px;
          line-height: 1.6;
        }

        .acp-notice.success {
          color: #236447;
          border: 1px solid #b8ddc9;
          background: #edf8f1;
        }

        .acp-notice.error {
          color: #9b3434;
          border: 1px solid #edc4c4;
          background: #fff1f1;
        }

        .acp-notice svg {
          flex-shrink: 0;
        }

        .acp-side {
          padding: 22px;
          border: 1px solid #ffffffb8;
          border-radius: 17px;
          color: white;
          background: linear-gradient(145deg, #202945, #354365);
          box-shadow: 0 12px 32px #20294516;
        }

        .acp-side-icon {
          width: 48px;
          height: 48px;
          display: grid;
          place-items: center;
          border: 1px solid #e6c47f55;
          border-radius: 14px;
          color: #e6c47f;
          background: #ffffff0c;
        }

        .acp-side h3 {
          margin: 19px 0 8px;
          font-size: 16px;
        }

        .acp-side > p {
          margin: 0;
          color: #c4cbda;
          font-size: 10px;
          line-height: 1.8;
        }

        .acp-tips {
          display: grid;
          gap: 13px;
          padding: 0;
          margin: 22px 0 0;
          list-style: none;
        }

        .acp-tips li {
          display: flex;
          align-items: flex-start;
          gap: 9px;
          color: #d9deea;
          font-size: 10px;
          line-height: 1.6;
        }

        .acp-tips svg {
          flex-shrink: 0;
          color: #e6c47f;
        }

        .acp-security-note {
          display: flex;
          gap: 9px;
          align-items: flex-start;
          margin-top: 16px;
          padding: 13px;
          border: 1px solid #ffffff20;
          border-radius: 10px;
          color: #d9deea;
          background: #ffffff09;
          font-size: 9px;
          line-height: 1.7;
        }

        .acp-security-note svg {
          flex-shrink: 0;
          color: #e6c47f;
        }

        /* LOADING POPUP */

        .acp-loading-overlay {
          position: fixed;
          inset: 0;
          z-index: 9999;
          display: grid;
          place-items: center;
          padding: 20px;
          background: #111a3080;
          backdrop-filter: blur(5px);
          animation: acp-fade-in .2s ease both;
        }

        .acp-loading-box {
          width: min(340px, 100%);
          padding: 30px 25px;
          border: 1px solid #ffffff;
          border-radius: 18px;
          background: white;
          box-shadow: 0 22px 65px #10182b35;
          text-align: center;
          animation: acp-popup-in .25s ease both;
        }

        .acp-loading-icon {
          width: 58px;
          height: 58px;
          display: grid;
          place-items: center;
          margin: 0 auto 17px;
          border-radius: 17px;
          color: #a27c37;
          background: #fbf4e7;
        }

        .acp-loading-icon svg {
          animation: acp-spin 1s linear infinite;
        }

        .acp-loading-box h3 {
          margin: 0 0 7px;
          color: #202945;
          font-size: 16px;
        }

        .acp-loading-box p {
          margin: 0;
          color: #858ba0;
          font-size: 11px;
          line-height: 1.7;
        }

        @keyframes acp-spin {
          to { transform: rotate(360deg); }
        }

        @keyframes acp-fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes acp-popup-in {
          from {
            opacity: 0;
            transform: translateY(10px) scale(.97);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @media(max-width: 760px) {
          .acp-layout {
            grid-template-columns: 1fr;
          }

          .acp-side {
            order: 2;
          }
        }

        @media(max-width: 430px) {
          .acp-card,
          .acp-side {
            padding: 18px;
          }
        }

        @media(prefers-reduced-motion: reduce) {
          .acp-loading-overlay,
          .acp-loading-box,
          .acp-loading-icon svg {
            animation: none !important;
          }
        }

        /* =====================================================
           UI UPGRADE
           Part 1: colour, clarity, fonts, borders (all widths)
           Part 2: 150% scale (only above 900px)
           ===================================================== */

        .acp-page,
        .acp-page input,
        .acp-page button {
          font-family: Inter, "Segoe UI", Roboto, Arial, sans-serif;
        }

        .acp-page {
          color: #141d38;
          font-weight: 500;
        }

        .acp-eyebrow {
          color: #7a5a14;
          font-weight: 900;
        }

        .acp-heading h1 {
          color: #141d38;
          font-weight: 850;
        }

        .acp-heading p {
          color: #44506a;
          font-weight: 600;
        }

        .acp-card {
          border: 2px solid #d8c397;
          background: #ffffff;
          box-shadow: 0 16px 40px #20294524;
        }

        .acp-card-icon {
          border: 2px solid #c19a52;
          color: #7a5a14;
          background: #fbf0d8;
        }

        .acp-card-title h2 {
          color: #141d38;
          font-weight: 850;
        }

        .acp-card-title p {
          color: #44506a;
          font-weight: 600;
        }

        .acp-field label {
          color: #141d38;
          font-weight: 900;
        }

        .acp-input-wrap {
          border: 2px solid #c19a52;
          color: #44506a;
          background: #ffffff;
        }

        .acp-input-wrap:focus-within {
          border-color: #a27c37;
          outline: 3px solid #c19a52;
          outline-offset: 2px;
          box-shadow: none;
        }

        .acp-input-wrap input {
          color: #141d38;
          font-weight: 600;
        }

        .acp-input-wrap input::placeholder {
          color: #5f6a85;
          font-weight: 500;
        }

        .acp-eye {
          color: #44506a;
        }

        .acp-eye:hover {
          color: #141d38;
          background: #fbf0d8;
        }

        .acp-eye:focus-visible,
        .acp-submit:focus-visible {
          outline: 3px solid #c19a52;
          outline-offset: 2px;
        }

        .acp-password-rules {
          border: 2px solid #d8c397;
          background: #fffaf0;
        }

        .acp-password-rules-title {
          color: #141d38;
          font-weight: 900;
        }

        .acp-password-rule {
          color: #44506a;
          font-weight: 600;
        }

        .acp-password-rule.passed {
          color: #17663f;
          font-weight: 800;
        }

        .acp-submit {
          background: linear-gradient(100deg, #2b3860, #3d4d7a);
          font-weight: 850;
          box-shadow: 0 9px 20px #2029453a;
        }

        .acp-notice {
          font-weight: 700;
        }

        .acp-notice.success {
          color: #ffffff;
          border: 2px solid #0f4d2e;
          background: #17663f;
        }

        .acp-notice.error {
          color: #ffffff;
          border: 2px solid #7d1212;
          background: #a61b1b;
        }

        .acp-side {
          border: 2px solid #c19a5266;
          background: linear-gradient(145deg, #2b3860, #3d4d7a);
          box-shadow: 0 16px 40px #20294530;
        }

        .acp-side-icon {
          border: 2px solid #e6c47f;
          background: #ffffff18;
        }

        .acp-side h3 {
          color: #ffffff;
          font-weight: 850;
        }

        .acp-side > p,
        .acp-tips li,
        .acp-security-note {
          color: #eef1f8;
          font-weight: 600;
        }

        .acp-security-note {
          border: 2px solid #ffffff30;
          background: #ffffff12;
        }

        .acp-loading-box {
          border: 2px solid #d8c397;
        }

        .acp-loading-icon {
          color: #7a5a14;
          background: #fbf0d8;
        }

        .acp-loading-box h3 {
          color: #141d38;
          font-weight: 850;
        }

        .acp-loading-box p {
          color: #44506a;
          font-weight: 600;
        }

        /* ---------- 150% SCALE: only above 900px ---------- */
        @media (min-width: 901px) {
          .acp-page { max-width: 1500px; }

          .acp-heading { margin-bottom: 36px; }
          .acp-eyebrow { gap: 12px; margin-bottom: 15px; font-size: 16px; letter-spacing: 2px; }
          .acp-eyebrow svg { width: 21px; height: 21px; }
          .acp-heading h1 { font-size: 50px; letter-spacing: -1.5px; }
          .acp-heading p { margin-top: 12px; font-size: 18px; }

          .acp-layout { gap: 27px; }

          .acp-card { padding: 38px; border-radius: 26px; }
          .acp-card-title { gap: 17px; margin-bottom: 33px; }
          .acp-card-icon { width: 65px; height: 65px; border-radius: 18px; }
          .acp-card-icon svg { width: 32px; height: 32px; }
          .acp-card-title h2 { font-size: 25px; }
          .acp-card-title p { margin-top: 8px; font-size: 16px; }

          .acp-form { gap: 24px; }
          .acp-field { gap: 11px; }
          .acp-field label { font-size: 16px; letter-spacing: .4px; }

          .acp-input-wrap { gap: 15px; height: 69px; padding: 0 18px; border-radius: 15px; }
          .acp-input-wrap > svg { width: 24px; height: 24px; }
          .acp-input-wrap input { font-size: 18px; }

          .acp-eye { width: 45px; height: 48px; border-radius: 11px; }
          .acp-eye svg { width: 26px; height: 26px; }

          .acp-password-rules { gap: 12px; padding: 20px 21px; border-radius: 15px; }
          .acp-password-rules-title { margin-bottom: 3px; font-size: 16px; }
          .acp-password-rule { gap: 12px; font-size: 16px; }
          .acp-password-rule svg { width: 21px; height: 21px; }

          .acp-submit { gap: 14px; min-height: 68px; margin-top: 6px; border-radius: 15px; font-size: 18px; }
          .acp-submit svg { width: 24px; height: 24px; }

          .acp-notice { gap: 14px; padding: 18px 20px; border-radius: 15px; font-size: 16px; }
          .acp-notice svg { width: 26px; height: 26px; }

          .acp-side { padding: 33px; border-radius: 26px; }
          .acp-side-icon { width: 72px; height: 72px; border-radius: 21px; }
          .acp-side-icon svg { width: 38px; height: 38px; }
          .acp-side h3 { margin: 28px 0 12px; font-size: 25px; }
          .acp-side > p { font-size: 16px; }
          .acp-tips { gap: 20px; margin-top: 33px; }
          .acp-tips li { gap: 14px; font-size: 16px; }
          .acp-tips svg { width: 22px; height: 22px; }
          .acp-security-note { gap: 14px; margin-top: 24px; padding: 20px; border-radius: 15px; font-size: 16px; }
          .acp-security-note svg { width: 22px; height: 22px; }

          .acp-loading-overlay { padding: 30px; }
          .acp-loading-box { width: min(510px, 100%); padding: 45px 38px; border-radius: 27px; }
          .acp-loading-icon { width: 87px; height: 87px; margin-bottom: 26px; border-radius: 26px; }
          .acp-loading-icon svg { width: 44px; height: 44px; }
          .acp-loading-box h3 { margin-bottom: 11px; font-size: 25px; }
          .acp-loading-box p { font-size: 17px; }
        }
      `}</style>

      <header className="acp-heading">
        <p className="acp-eyebrow">
          <KeyRound size={14} />
          ADMINISTRATION / SECURITY
        </p>

        <h1>Change Password</h1>
        <p>Update your administrator account password securely.</p>
      </header>

      <div className="acp-layout">
        <section className="acp-card">
          <div className="acp-card-title">
            <div className="acp-card-icon">
              <KeyRound size={21} />
            </div>

            <div>
              <h2>Update your password</h2>
              <p>
                Enter your current password before choosing a new one.
              </p>
            </div>
          </div>

          <form className="acp-form" onSubmit={handleSubmit}>
            <PasswordField
              id="acp-current"
              label="CURRENT PASSWORD"
              value={currentPassword}
              onChange={setCurrentPassword}
              visible={showCurrent}
              toggle={() => setShowCurrent((value) => !value)}
              placeholder="Enter current password"
              autoComplete="current-password"
            />

            <PasswordField
              id="acp-new"
              label="NEW PASSWORD"
              value={newPassword}
              onChange={setNewPassword}
              visible={showNew}
              toggle={() => setShowNew((value) => !value)}
              placeholder="Enter new password"
              autoComplete="new-password"
            />

            <div className="acp-password-rules" aria-live="polite">
              <p className="acp-password-rules-title">
                NEW PASSWORD MUST CONTAIN:
              </p>

              {PASSWORD_RULES.map((rule) => {
                const passed = rule.test(newPassword);

                return (
                  <div
                    className={`acp-password-rule ${passed ? "passed" : ""}`}
                    key={rule.label}
                  >
                    {passed ? (
                      <CheckCircle2 size={14} />
                    ) : (
                      <AlertCircle size={14} />
                    )}
                    <span>{rule.label}</span>
                  </div>
                );
              })}
            </div>

            <PasswordField
              id="acp-confirm"
              label="CONFIRM NEW PASSWORD"
              value={confirmPassword}
              onChange={setConfirmPassword}
              visible={showConfirm}
              toggle={() => setShowConfirm((value) => !value)}
              placeholder="Re-enter new password"
              autoComplete="new-password"
            />

            {notice.text && (
              <div className={`acp-notice ${notice.type}`} role="alert">
                {notice.type === "success" ? (
                  <CheckCircle2 size={17} />
                ) : (
                  <AlertCircle size={17} />
                )}
                <span>{notice.text}</span>
              </div>
            )}

            <button
              type="submit"
              className="acp-submit"
              disabled={loading}
            >
              <ShieldCheck size={16} />
              Update Password
            </button>
          </form>
        </section>

        <aside className="acp-side">
          <div className="acp-side-icon">
            <ShieldCheck size={25} />
          </div>

          <h3>Keep your account secure</h3>

          <p>
            A strong password helps protect your administrator account
            and the information managed through this portal.
          </p>

          <ul className="acp-tips">
            <li>
              <CheckCircle2 size={15} />
              Use a password that is difficult to guess.
            </li>
            <li>
              <CheckCircle2 size={15} />
              Avoid reusing your previous password.
            </li>
            <li>
              <CheckCircle2 size={15} />
              Do not share your password with anyone.
            </li>
          </ul>

          <div className="acp-security-note">
            <LockKeyhole size={15} />
            Your password update is submitted securely to the Admin
            authentication endpoint.
          </div>
        </aside>
      </div>

      {loading && (
        <div
          className="acp-loading-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Updating password"
        >
          <div className="acp-loading-box">
            <div className="acp-loading-icon">
              <LoaderCircle size={29} />
            </div>

            <h3>Updating Password</h3>
            <p>
              Please wait while we securely update your administrator
              password. Do not close this page.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}