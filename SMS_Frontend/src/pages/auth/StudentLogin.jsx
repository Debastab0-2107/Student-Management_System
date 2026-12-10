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
import { useState } from "react";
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

export default function StudentLogin() {
  const navigate = useNavigate();

  const [studentId, setStudentId] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  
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
    <main className="sl-page">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Manrope:wght@400;500;600;700;800&family=Inter:wght@400..900&display=swap');

       
.sl-page {
  --sl-navy: #101b35;
  --sl-navy-deep: #0a1226;
  --sl-gold: #d8b46a;
  --sl-gold-light: #f0dba8;
  --sl-ink: #17223b;
  --sl-muted: #778197;
  --sl-border: #e6e9ef;

  min-height: 100vh;
  padding: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  position: relative;

  background:
    radial-gradient(circle at 8% 14%,
      rgba(216, 180, 106, 0.22) 0,
      rgba(216, 180, 106, 0.08) 12%,
      transparent 27%),
    radial-gradient(circle at 91% 82%,
      rgba(72, 99, 155, 0.15) 0,
      rgba(72, 99, 155, 0.06) 15%,
      transparent 30%),
    radial-gradient(circle at 52% 48%,
      #ffffff 0,
      #f8f9fc 48%,
      #eef1f7 100%);

  color: var(--sl-ink);
  font-family: 'DM Sans', sans-serif;
  box-sizing: border-box;
}

        
/* Soft gold and navy ambient circles */
.sl-page::before,
.sl-page::after {
  content: "";
  position: absolute;
  z-index: 0;
  pointer-events: none;
  border-radius: 50%;
}

.sl-page::before {
  width: 390px;
  height: 390px;
  top: -190px;
  left: -145px;
  border: 1px solid rgba(190, 151, 75, 0.24);
  box-shadow:
    0 0 0 28px rgba(190, 151, 75, 0.045),
    0 0 0 58px rgba(190, 151, 75, 0.035),
    0 0 0 92px rgba(190, 151, 75, 0.025);
}

.sl-page::after {
  width: 460px;
  height: 460px;
  right: -230px;
  bottom: -250px;
  border: 1px solid rgba(37, 57, 94, 0.15);
  box-shadow:
    0 0 0 30px rgba(37, 57, 94, 0.035),
    0 0 0 65px rgba(37, 57, 94, 0.025),
    0 0 0 100px rgba(37, 57, 94, 0.018);
}

/* Fine, understated dot pattern */
.sl-page .sl-shell {
  position: relative;
  z-index: 1;
}

.sl-page .sl-form-panel {
  background-image:
    radial-gradient(rgba(16, 27, 53, 0.055) 0.8px, transparent 0.8px);
  background-size: 19px 19px;
  background-position: right top;
}

/* Keep the form area readable */
.sl-page .sl-form-content {
  position: relative;
  z-index: 1;
}

/* Respect smaller screens */
@media (max-width: 720px) {
  .sl-page::before {
    width: 270px;
    height: 270px;
    top: -145px;
    left: -125px;
  }

  .sl-page::after {
    width: 300px;
    height: 300px;
    right: -175px;
    bottom: -175px;
  }
}

        .sl-page *,
        .sl-page *::before,
        .sl-page *::after {
          box-sizing: border-box;
        }

        .sl-page a {
          text-decoration: none;
        }

        .sl-shell {
          width: 100%;
          max-width: 1160px;
          min-height: 690px;
          display: grid;
          grid-template-columns: .93fr 1.07fr;
          overflow: hidden;
          border-radius: 27px;
          background: #fff;
          box-shadow: 0 30px 90px rgba(16, 27, 53, .13),
                      0 5px 20px rgba(16, 27, 53, .04);
          border: 1px solid rgba(255,255,255,.9);
          animation: sl-enter .7s ease both;
        }

        @keyframes sl-enter {
          from { opacity: 0; transform: translateY(16px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .sl-form-panel {
          padding: 35px 48px 26px;
          display: flex;
          flex-direction: column;
          min-width: 0;
          background: #fff;
        }

        .sl-back {
          width: fit-content;
          display: inline-flex;
          align-items: center;
          gap: 9px;
          color: #68738a;
          font-size: 13px;
          font-weight: 600;
          transition: color .2s, transform .2s;
        }

        .sl-back:hover {
          color: var(--sl-navy);
          transform: translateX(-3px);
        }

        .sl-mobile-brand {
          display: none;
          align-items: center;
          gap: 10px;
          margin: 24px 0 0;
          color: var(--sl-navy);
          font-family: 'Manrope', sans-serif;
          font-weight: 800;
          font-size: 13px;
        }

        .sl-brand-icon {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          width: 43px;
          height: 43px;
          color: var(--sl-gold-light);
          background: var(--sl-navy);
          border-radius: 13px;
          box-shadow: 0 6px 15px rgba(16,27,53,.16);
        }

        .sl-form-content {
          width: 100%;
          max-width: 390px;
          margin: auto;
          padding: 40px 0 30px;
        }

        .sl-kicker {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          margin: 0 0 15px;
          color: #a47c32;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 2.1px;
        }

        .sl-kicker::before {
          content: "";
          width: 23px;
          height: 2px;
          border-radius: 4px;
          background: var(--sl-gold);
        }

        .sl-heading {
          margin: 0;
          color: var(--sl-navy);
          font-family: 'Manrope', sans-serif;
          font-size: clamp(31px, 3vw, 40px);
          line-height: 1.18;
          font-weight: 800;
          letter-spacing: -1.8px;
        }

        .sl-heading span {
          color: #b48b42;
        }

        .sl-subtitle {
          margin: 14px 0 31px;
          max-width: 350px;
          color: var(--sl-muted);
          font-size: 13.5px;
          line-height: 1.85;
        }

        .sl-form {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .sl-label {
          display: block;
          margin: 7px 0 0;
          color: #303b52;
          font-size: 12px;
          font-weight: 700;
        }

        .sl-input-wrap {
          width: 100%;
          min-height: 53px;
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 0 15px;
          color: #929bb0;
          border: 1px solid #e2e6ed;
          border-radius: 12px;
          background: #fbfcfe;
          transition: border-color .2s, box-shadow .2s, background .2s;
        }

        .sl-input-wrap:focus-within {
          border-color: #c4a15b;
          background: #fff;
          box-shadow: 0 0 0 4px rgba(216,180,106,.14);
        }

        .sl-input-wrap input {
          width: 100%;
          min-width: 0;
          height: 51px;
          padding: 0;
          border: none;
          outline: none;
          color: var(--sl-ink);
          background: transparent;
          font-family: inherit;
          font-size: 13px;
        }

        .sl-input-wrap input::placeholder {
          color: #a5adbc;
        }

        .sl-input-wrap input:disabled {
          opacity: .65;
        }

        .sl-password-toggle {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          width: 32px;
          height: 32px;
          padding: 0;
          border: none;
          border-radius: 8px;
          color: #8993a7;
          background: transparent;
          cursor: pointer;
          transition: color .2s, background .2s;
        }

        .sl-password-toggle:hover:not(:disabled) {
          color: var(--sl-navy);
          background: #eef1f6;
        }

        .sl-password-toggle:disabled {
          cursor: not-allowed;
          opacity: .5;
        }

        .sl-error {
          display: flex;
          align-items: flex-start;
          gap: 9px;
          margin-top: 5px;
          padding: 12px 13px;
          color: #a22e36;
          background: #fff3f3;
          border: 1px solid #f4d3d5;
          border-radius: 10px;
          font-size: 12px;
          line-height: 1.6;
        }

        .sl-submit {
          width: 100%;
          min-height: 54px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          margin-top: 14px;
          padding: 13px 20px;
          border: 1px solid var(--sl-navy);
          border-radius: 12px;
          color: #fff;
          background: var(--sl-navy);
          box-shadow: 0 8px 18px rgba(16,27,53,.15);
          font-family: inherit;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
          transition: transform .2s, box-shadow .2s, background .2s;
        }

        .sl-submit:hover:not(:disabled) {
          transform: translateY(-2px);
          background: #1b2a4b;
          box-shadow: 0 12px 24px rgba(16,27,53,.21);
        }

        .sl-submit:active:not(:disabled) {
          transform: translateY(0);
        }

        .sl-submit:disabled {
          cursor: wait;
          opacity: .78;
        }

        .sl-submit-arrow {
          display: inline-flex;
          transition: transform .2s;
        }

        .sl-submit:hover:not(:disabled) .sl-submit-arrow {
          transform: translateX(4px);
        }

        .sl-spinner {
          width: 17px;
          height: 17px;
          border: 2px solid rgba(255,255,255,.35);
          border-top-color: #fff;
          border-radius: 50%;
          animation: sl-spin .7s linear infinite;
        }

        @keyframes sl-spin {
          to { transform: rotate(360deg); }
        }

        .sl-security {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-top: 23px;
          padding: 13px 14px;
          border: 1px solid #e8edf1;
          border-radius: 11px;
          background: #f8fafb;
          color: #69758a;
          font-size: 11px;
          line-height: 1.6;
        }

        .sl-security-icon {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          width: 30px;
          height: 30px;
          color: #8b6b2f;
          background: #f6ecd5;
          border-radius: 9px;
        }

        .sl-help {
          margin: 21px 0 0;
          color: #8992a3;
          font-size: 11px;
          line-height: 1.8;
          text-align: center;
        }

        .sl-help a {
          color: #8c6b32;
          font-weight: 700;
        }

        .sl-help a:hover {
          text-decoration: underline;
        }

        .sl-copyright {
          margin: 0;
          padding-top: 20px;
          color: #a0a7b5;
          font-size: 10px;
          text-align: center;
        }

        .sl-visual-panel {
          min-width: 0;
          position: relative;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          overflow: hidden;
          padding: 40px 43px 32px;
          color: #fff;
          background: var(--sl-navy-deep);
          isolation: isolate;
        }

        .sl-visual-panel::before {
          content: "";
          position: absolute;
          z-index: -2;
          inset: 0;
          background:
            linear-gradient(155deg, rgba(16,27,53,.96) 4%, rgba(12,22,43,.83) 43%, rgba(9,17,33,.97) 100%),
            url("https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1400&q=85") center / cover;
        }

        .sl-visual-panel::after {
          content: "";
          position: absolute;
          z-index: -1;
          inset: 0;
          background:
            radial-gradient(circle at 85% 14%, rgba(216,180,106,.18), transparent 29%),
            linear-gradient(135deg, transparent 48%, rgba(216,180,106,.05) 48.2%, transparent 48.6%);
          pointer-events: none;
        }

        .sl-visual-top {
          position: relative;
          z-index: 1;
        }

        .sl-visual-brand {
          display: flex;
          align-items: center;
          gap: 12px;
          color: rgba(255,255,255,.9);
          font-family: 'Manrope', sans-serif;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 1.55px;
          line-height: 1.6;
        }

        .sl-visual-brand .sl-brand-icon {
          width: 46px;
          height: 46px;
          color: var(--sl-gold-light);
          border: 1px solid rgba(216,180,106,.35);
          background: rgba(255,255,255,.07);
          box-shadow: none;
        }

        .sl-visual-copy {
          margin-top: 72px;
          max-width: 420px;
        }

        .sl-visual-eyebrow {
          display: flex;
          align-items: center;
          gap: 9px;
          margin: 0 0 18px;
          color: var(--sl-gold-light);
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 2.3px;
        }

        .sl-visual-eyebrow svg {
          color: var(--sl-gold);
        }

        .sl-visual-title {
          margin: 0;
          color: #fff;
          font-family: 'Manrope', sans-serif;
          font-size: clamp(35px, 4vw, 52px);
          line-height: 1.13;
          font-weight: 800;
          letter-spacing: -2.1px;
        }

        .sl-visual-title span {
          color: var(--sl-gold-light);
        }

        .sl-visual-description {
          max-width: 360px;
          margin: 20px 0 0;
          color: rgba(255,255,255,.68);
          font-size: 13px;
          line-height: 1.95;
        }

        .sl-photo-card {
          position: relative;
          min-height: 190px;
          margin-top: 40px;
          overflow: hidden;
          border: 1px solid rgba(255,255,255,.22);
          border-radius: 17px;
          background: rgba(255,255,255,.06);
          box-shadow: 0 20px 45px rgba(0,0,0,.18);
        }

        .sl-photo-card img {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center 42%;
          opacity: .72;
        }

        .sl-photo-overlay {
          position: absolute;
          inset: 0;
          display: flex;
          align-items: flex-end;
          padding: 20px;
          background: linear-gradient(0deg, rgba(7,14,28,.94), rgba(7,14,28,.05) 90%);
        }

        .sl-photo-caption {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .sl-photo-caption-icon {
          width: 42px;
          height: 42px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          color: var(--sl-gold-light);
          border: 1px solid rgba(216,180,106,.4);
          border-radius: 12px;
          background: rgba(216,180,106,.13);
        }

        .sl-photo-caption strong {
          display: block;
          color: #fff;
          font-family: 'Manrope', sans-serif;
          font-size: 13px;
          font-weight: 800;
        }

        .sl-photo-caption span {
          display: block;
          margin-top: 5px;
          color: rgba(255,255,255,.65);
          font-size: 11px;
        }

        .sl-visual-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 14px;
          margin-top: 26px;
          color: rgba(255,255,255,.48);
          font-size: 10px;
        }

        .sl-visual-footer span {
          display: inline-flex;
          align-items: center;
          gap: 7px;
        }

        .sl-visual-footer svg {
          color: var(--sl-gold);
        }

        .sl-decoration {
          position: absolute;
          pointer-events: none;
          border: 1px solid rgba(216,180,106,.13);
          border-radius: 50%;
        }

        .sl-decoration-one {
          width: 260px;
          height: 260px;
          top: -135px;
          right: -110px;
        }

        .sl-decoration-two {
          width: 340px;
          height: 340px;
          bottom: -235px;
          left: -210px;
        }

        @media (max-width: 980px) {
          .sl-page {
            padding: 18px;
          }

          .sl-shell {
            max-width: 760px;
            grid-template-columns: 1fr .85fr;
            min-height: 650px;
          }

          .sl-form-panel {
            padding: 30px 30px 22px;
          }

          .sl-visual-panel {
            padding: 32px 27px 26px;
          }

          .sl-visual-copy {
            margin-top: 55px;
          }

          .sl-visual-title {
            font-size: 39px;
          }

          .sl-photo-card {
            min-height: 165px;
            margin-top: 30px;
          }
        }

        @media (max-width: 720px) {
          .sl-page {
            min-height: 100vh;
            padding: 0;
            align-items: stretch;
            background: #fff;
          }

          .sl-shell {
            min-height: 100vh;
            grid-template-columns: 1fr;
            border: none;
            border-radius: 0;
            box-shadow: none;
          }

          .sl-form-panel {
            min-height: 100vh;
            padding: 24px clamp(22px, 7vw, 46px) 22px;
          }

          .sl-mobile-brand {
            display: flex;
          }

          .sl-form-content {
            max-width: 440px;
            padding: 42px 0 35px;
          }

          .sl-heading {
            font-size: 37px;
          }

          .sl-subtitle {
            margin-bottom: 27px;
          }

          .sl-visual-panel {
            display: none;
          }

          .sl-copyright {
            margin-top: auto;
          }
        }

        @media (max-width: 380px) {
          .sl-form-panel {
            padding-right: 19px;
            padding-left: 19px;
          }

          .sl-heading {
            font-size: 33px;
          }

          .sl-input-wrap {
            padding: 0 12px;
            gap: 9px;
          }

          .sl-security {
            align-items: flex-start;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .sl-page *,
          .sl-page *::before,
          .sl-page *::after {
            animation-duration: .01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: .01ms !important;
          }
        }

        /* ============================================================
           UI UPGRADE  (brighter colours, sharper text, 150% desktop scale)
           Everything below overrides the rules above. Delete this block
           to get back to the original look.
           ============================================================ */
        .sl-page {
          --ui-navy:#202945;
          --ui-navy-lift:#2b3a66;
          --ui-gold:#c19a52;
          --ui-gold-ink:#8a6218;
          --ui-gold-pale:#f0dba8;
          --ui-head:#141d38;
          --ui-body:#44506a;
          --ui-line:#cfc09b;
          --ui-cream:#f8f2e4;
          --ui-paper:#fffdf8;
          --ui-red:#a3151f;
          --ui-green:#17683a;
          color:var(--ui-body);
        }
        .sl-page,
        .sl-page *,
        .sl-page *::before,
        .sl-page *::after {
          font-family:'Inter','Segoe UI',Roboto,Arial,sans-serif !important;
        }
        .sl-page button, .sl-page input, .sl-page select, .sl-page textarea {
          font-family:'Inter','Segoe UI',Roboto,Arial,sans-serif !important;
        }
        /* gold focus ring on every link / button / input wrapper */
        .sl-page a:focus-visible,
        .sl-page button:focus-visible {
          outline:3px solid var(--ui-gold);
          outline-offset:3px;
          box-shadow:0 0 0 7px rgba(193,154,82,.25);
        }
        .sl-page input:focus-visible { outline:none; }

        /* ---- colours, weights, borders (all screen sizes) ---- */
        .sl-page .sl-shell { background:var(--ui-paper); }
        .sl-page .sl-form-panel {
          background-color:var(--ui-paper);
          background-image:radial-gradient(rgba(32,41,69,.07) 1px, transparent 1px);
        }
        .sl-page .sl-back { color:var(--ui-navy); font-weight:800; }
        .sl-page .sl-back:hover { color:var(--ui-head); }
        .sl-page .sl-mobile-brand { color:var(--ui-head); font-weight:850; }
        .sl-page .sl-brand-icon { background:var(--ui-navy); color:var(--ui-gold-pale); }
        .sl-page .sl-kicker { color:var(--ui-gold-ink); font-weight:900; }
        .sl-page .sl-kicker::before { background:var(--ui-gold); }
        .sl-page .sl-heading { color:var(--ui-head); font-weight:850; }
        .sl-page .sl-heading span { color:var(--ui-gold-ink); }
        .sl-page .sl-subtitle { color:var(--ui-body); font-weight:500; }
        .sl-page .sl-label { color:var(--ui-head); font-weight:800; }
        .sl-page .sl-input-wrap { border:2px solid var(--ui-gold); background:#fff; color:var(--ui-body); }
        .sl-page .sl-input-wrap:focus-within {
          border-color:var(--ui-gold); background:#fff;
          outline:3px solid var(--ui-gold); outline-offset:2px;
          box-shadow:0 0 0 7px rgba(193,154,82,.25);
        }
        .sl-page .sl-input-wrap input { color:var(--ui-head); font-weight:600; }
        .sl-page .sl-input-wrap input::placeholder { color:#5f6b85; font-weight:500; opacity:1; }
        .sl-page .sl-password-toggle { color:var(--ui-body); }
        .sl-page .sl-password-toggle:hover:not(:disabled) { background:#f3ead3; color:var(--ui-head); }
        .sl-page .sl-error { border:2px solid #7d0f17; background:var(--ui-red); color:#fff; font-weight:700; }
        .sl-page .sl-submit { background:var(--ui-navy); border:2px solid var(--ui-navy); color:#fff; font-weight:800; box-shadow:0 8px 20px rgba(32,41,69,.22); }
        .sl-page .sl-submit:hover:not(:disabled) { background:var(--ui-navy-lift); box-shadow:0 14px 28px rgba(32,41,69,.3); }
        .sl-page .sl-submit:disabled { opacity:.75; }
        .sl-page .sl-security { border:1.5px solid #d9c28c; background:#fff6df; color:var(--ui-body); font-weight:500; }
        .sl-page .sl-security strong { color:var(--ui-head); font-weight:800; }
        .sl-page .sl-security-icon { background:#f3e2b4; color:var(--ui-gold-ink); }
        .sl-page .sl-help { color:var(--ui-body); font-weight:600; }
        .sl-page .sl-help a { color:var(--ui-gold-ink); font-weight:800; text-decoration:underline; text-underline-offset:3px; }
        .sl-page .sl-copyright { color:var(--ui-body); font-weight:600; }

        .sl-page .sl-visual-panel { background:#26335f; }
        .sl-page .sl-visual-panel::before {
          background:
            linear-gradient(155deg, rgba(46,62,110,.88) 4%, rgba(38,51,95,.82) 43%, rgba(32,41,69,.94) 100%),
            url("https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1400&q=85") center / cover;
        }
        .sl-page .sl-visual-brand { color:#fff; font-weight:800; }
        .sl-page .sl-visual-brand .sl-brand-icon { border:1.5px solid rgba(240,219,168,.7); background:rgba(240,219,168,.18); color:var(--ui-gold-pale); }
        .sl-page .sl-visual-eyebrow { color:var(--ui-gold-pale); font-weight:900; }
        .sl-page .sl-visual-eyebrow svg { color:var(--ui-gold-pale); }
        .sl-page .sl-visual-title { color:#fff; font-weight:850; }
        .sl-page .sl-visual-title span { color:var(--ui-gold-pale); }
        .sl-page .sl-visual-description { color:#e8edf8; font-weight:500; }
        .sl-page .sl-photo-card { border:1.5px solid rgba(240,219,168,.55); box-shadow:0 20px 45px rgba(10,18,38,.3); }
        .sl-page .sl-photo-card img { opacity:.85; }
        .sl-page .sl-photo-caption strong { color:#fff; font-weight:800; }
        .sl-page .sl-photo-caption span { color:#e1e7f5; font-weight:500; }
        .sl-page .sl-photo-caption-icon { border:1.5px solid rgba(240,219,168,.6); background:rgba(240,219,168,.2); color:var(--ui-gold-pale); }
        .sl-page .sl-visual-footer { color:#e1e7f5; font-weight:600; }
        .sl-page .sl-visual-footer svg { color:var(--ui-gold-pale); }
        .sl-page .sl-decoration { border-color:rgba(240,219,168,.3); }

        /* ---- tablet and up: visible page background, shell border, stronger shadow ---- */
        @media (min-width:721px) {
          .sl-page {
            background:
              radial-gradient(circle at 8% 14%, rgba(193,154,82,.3), transparent 28%),
              radial-gradient(circle at 91% 82%, rgba(43,58,102,.18), transparent 30%),
              var(--ui-cream);
          }
          .sl-page .sl-shell {
            border:2px solid var(--ui-line);
            box-shadow:0 34px 90px rgba(32,41,69,.26), 0 8px 24px rgba(32,41,69,.14);
          }
        }

        /* ---- 150% SCALE: desktop only ---- */
        @media (min-width:901px) {
          .sl-page { padding:36px; font-size:16px; }
          /* 30% / 70% split, image panel on the left, only the right (form) side scrolls.
             To put the image back on the right, delete the "order:-1" line and swap the two column sizes. */
          .sl-page .sl-shell {
            max-width:1740px; height:calc(100vh - 72px); min-height:520px;
            border-radius:40px;
            grid-template-columns:minmax(400px,3fr) minmax(0,7fr);
          }
          .sl-page .sl-visual-panel { order:-1; padding:54px 45px 42px; overflow-x:hidden; overflow-y:auto; scrollbar-width:thin; }
          .sl-page .sl-form-panel { padding:54px clamp(40px,5vw,96px) 38px; overflow-x:hidden; overflow-y:auto; }

          .sl-page .sl-back {
            gap:12px; padding:12px 22px; font-size:18px;
            border:1.5px solid var(--ui-line); border-radius:15px; background:#fff;
          }
          .sl-page .sl-back svg { width:24px; height:24px; }
          .sl-page .sl-brand-icon { width:65px; height:65px; border-radius:20px; }
          .sl-page .sl-brand-icon svg { width:33px; height:33px; }
          .sl-page .sl-form-content { max-width:620px; padding:60px 0 45px; }
          .sl-page .sl-kicker { gap:12px; margin-bottom:22px; font-size:16px; letter-spacing:2.4px; }
          .sl-page .sl-kicker::before { width:35px; height:3px; }
          .sl-page .sl-heading { font-size:clamp(44px,3.4vw,60px); line-height:1.18; letter-spacing:-1.8px; }
          .sl-page .sl-subtitle { max-width:none; margin:21px 0 42px; font-size:20px; line-height:1.75; }
          .sl-page .sl-form { gap:15px; }
          .sl-page .sl-label { margin-top:10px; font-size:18px; }
          .sl-page .sl-input-wrap { min-height:80px; gap:18px; padding:0 22px; border-radius:18px; }
          .sl-page .sl-input-wrap svg { width:27px; height:27px; }
          .sl-page .sl-input-wrap input { height:76px; font-size:20px; }
          .sl-page .sl-password-toggle { width:48px; height:48px; border-radius:12px; }
          .sl-page .sl-error { gap:14px; margin-top:8px; padding:18px 21px; border-radius:15px; font-size:17px; line-height:1.6; }
          .sl-page .sl-error svg { width:26px; height:26px; }
          .sl-page .sl-submit { min-height:81px; margin-top:21px; padding:20px 30px; gap:18px; border-radius:18px; font-size:20px; }
          .sl-page .sl-submit svg { width:27px; height:27px; }
          .sl-page .sl-spinner { width:26px; height:26px; border-width:3px; }
          .sl-page .sl-security { gap:15px; margin-top:35px; padding:20px 21px; border-radius:17px; font-size:17px; line-height:1.6; }
          .sl-page .sl-security-icon { width:45px; height:45px; border-radius:14px; }
          .sl-page .sl-security-icon svg { width:26px; height:26px; }
          .sl-page .sl-help { margin-top:32px; font-size:17px; line-height:1.8; }
          .sl-page .sl-copyright { padding-top:30px; font-size:16px; }

          .sl-page .sl-visual-top { display:flex; flex-direction:column; flex:1 1 auto; min-height:0; }
          .sl-page .sl-visual-brand { gap:18px; font-size:16px; letter-spacing:1.2px; }
          .sl-page .sl-visual-brand .sl-brand-icon { width:69px; height:69px; }
          .sl-page .sl-visual-brand .sl-brand-icon svg { width:36px; height:36px; }
          .sl-page .sl-visual-copy { max-width:none; margin-top:48px; }
          .sl-page .sl-visual-eyebrow { gap:14px; margin-bottom:27px; font-size:16px; letter-spacing:2.4px; }
          .sl-page .sl-visual-eyebrow svg { width:23px; height:23px; }
          .sl-page .sl-visual-title { font-size:clamp(40px,3.4vw,64px); line-height:1.13; letter-spacing:-2px; }
          .sl-page .sl-visual-description { max-width:none; margin-top:27px; font-size:20px; line-height:1.75; }
          .sl-page .sl-photo-card { flex:1 1 150px; min-height:150px; max-height:420px; margin-top:39px; border-radius:25px; }
          .sl-page .sl-photo-overlay { padding:27px; }
          .sl-page .sl-photo-caption { gap:18px; }
          .sl-page .sl-photo-caption-icon { width:63px; height:63px; border-radius:18px; }
          .sl-page .sl-photo-caption-icon svg { width:32px; height:32px; }
          .sl-page .sl-photo-caption strong { font-size:20px; }
          .sl-page .sl-photo-caption span { margin-top:6px; font-size:16px; }
          .sl-page .sl-visual-footer { gap:18px; flex-wrap:wrap; margin-top:30px; font-size:16px; }
          .sl-page .sl-visual-footer span { gap:10px; }
          .sl-page .sl-visual-footer svg { width:22px; height:22px; }
          .sl-page .sl-decoration-one { width:390px; height:390px; }
          .sl-page .sl-decoration-two { width:510px; height:510px; }
        }

        /* ---- desktop but short screen (e.g. 1366x768 laptop): tighten the image panel ---- */
        @media (min-width:901px) and (max-height:860px) {
          .sl-page .sl-visual-panel { padding:36px 40px 30px; }
          .sl-page .sl-visual-copy { margin-top:28px; }
          .sl-page .sl-visual-title { font-size:clamp(36px,3vw,50px); }
          .sl-page .sl-visual-description { margin-top:16px; font-size:17px; line-height:1.65; }
          .sl-page .sl-photo-card { margin-top:22px; min-height:120px; }
          .sl-page .sl-visual-footer { margin-top:18px; }
          .sl-page .sl-form-content { padding:36px 0 30px; }
        }
      `}</style>

      <section className="sl-shell">
        <div className="sl-form-panel">
          <Link className="sl-back" to="/">
            <ArrowLeft size={16} />
            <span>Back to home</span>
          </Link>

          <div className="sl-mobile-brand">
            <span className="sl-brand-icon">
              <GraduationCap size={22} />
            </span>
            <span>DPP Institute of Technology</span>
          </div>

          <div className="sl-form-content">
            <p className="sl-kicker">STUDENT PORTAL</p>

            <h1 className="sl-heading">
              Welcome <span>back.</span>
            </h1>

            <p className="sl-subtitle">
              Your academic journey, all in one place. Sign in to access your
              student profile, academic information, and campus services.
            </p>

            <form onSubmit={handleSubmit} className="sl-form">
              <label className="sl-label" htmlFor="studentId">
                Student ID
              </label>

              <div className="sl-input-wrap">
                <UserRound size={18} aria-hidden="true" />

                <input
                  id="studentId"
                  name="studentId"
                  type="text"
                  placeholder="Enter your student ID"
                  value={studentId}
                  onChange={(event) => setStudentId(event.target.value)}
                  autoComplete="username"
                  autoCapitalize="none"
                  required
                  disabled={loading}
                />
              </div>

              <label className="sl-label" htmlFor="studentPassword">
                Password
              </label>

              <div className="sl-input-wrap">
                <LockKeyhole size={18} aria-hidden="true" />

                <input
                  id="studentPassword"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete="current-password"
                  required
                  disabled={loading}
                />

                <button
                  className="sl-password-toggle"
                  type="button"
                  onClick={() => setShowPassword((current) => !current)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  disabled={loading}
                >
                  {showPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>

              {error && (
                <div className="sl-error" role="alert">
                  <ShieldCheck size={17} />
                  <span>{error}</span>
                </div>
              )}

              <button
                className="sl-submit"
                type="submit"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="sl-spinner" />
                    <span>Signing you in...</span>
                  </>
                ) : (
                  <>
                    <span>Sign in to your account</span>
                    <span className="sl-submit-arrow">
                      <ArrowRight size={18} />
                    </span>
                  </>
                )}
              </button>
            </form>

            <div className="sl-security">
              <span className="sl-security-icon">
                <ShieldCheck size={17} />
              </span>
              <span>
                <strong>Secure student access</strong>
                <br />
                Your account is protected by secure authentication.
              </span>
            </div>

            <p className="sl-help">
              Having trouble signing in? Contact your institute administrator.
            </p>
          </div>

          <p className="sl-copyright">
            © {new Date().getFullYear()} DPP Institute of Technology. All rights
            reserved.
          </p>
        </div>

        <aside className="sl-visual-panel">
          <div className="sl-decoration sl-decoration-one" />
          <div className="sl-decoration sl-decoration-two" />

          <div className="sl-visual-top">
            <div className="sl-visual-brand">
              <span className="sl-brand-icon">
                <GraduationCap size={24} />
              </span>
              <span>DPP INSTITUTE OF TECHNOLOGY</span>
            </div>

            <div className="sl-visual-copy">
              <p className="sl-visual-eyebrow">
                <Sparkles size={15} />
                YOUR ACADEMIC JOURNEY
              </p>

              <h2 className="sl-visual-title">
                Your future
                <br />
                starts <span>here.</span>
              </h2>

              <p className="sl-visual-description">
                Every achievement begins with a step forward. Access your
                academic world and keep moving toward your goals.
              </p>
            </div>

            <div className="sl-photo-card">
              <img
                src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&q=85"
                alt="Students learning and collaborating together"
              />

              <div className="sl-photo-overlay">
                <div className="sl-photo-caption">
                  <div className="sl-photo-caption-icon">
                    <BookOpen size={21} />
                  </div>

                  <div>
                    <strong>Learn. Grow. Achieve.</strong>
                    <span>Your academic journey, connected.</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="sl-visual-footer">
            <span>
              <Award size={15} />
              Built for your success
            </span>

            <span>
              <CheckCircle2 size={15} />
              Student portal
            </span>
          </div>
        </aside>
      </section>
    </main>
  );
}