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
 */import { useState } from "react";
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

export default function FacultyLogin() {
  const navigate = useNavigate();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);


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
    <main className="pfl-page">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Manrope:wght@400;500;600;700;800&family=Inter:wght@400..900&display=swap');

        .pfl-page {
          --pfl-navy:#101b35;
          --pfl-gold:#c5a05a;
          min-height:100vh;
          padding:24px;
          display:grid;
          place-items:center;
          overflow:hidden;
          position:relative;
          background:
            radial-gradient(circle at 5% 10%,rgba(216,180,106,.19),transparent 26%),
            radial-gradient(circle at 92% 90%,rgba(48,71,113,.1),transparent 28%),
            #f7f5ef;
          color:#17223b;
          font-family:'DM Sans',sans-serif;
          box-sizing:border-box;
        }

        .pfl-page *, .pfl-page *::before, .pfl-page *::after {
          box-sizing:border-box;
        }

        .pfl-shell {
          width:100%;
          max-width:1160px;
          min-height:680px;
          display:grid;
          grid-template-columns:1fr 1fr;
          overflow:hidden;
          border:1px solid rgba(255,255,255,.9);
          border-radius:25px;
          background:#fff;
          box-shadow:0 28px 80px rgba(16,27,53,.12);
          animation:pfl-enter .65s ease both;
        }

        @keyframes pfl-enter {
          from { opacity:0; transform:translateY(14px); }
          to { opacity:1; transform:translateY(0); }
        }

        .pfl-form-panel {
          display:flex;
          flex-direction:column;
          min-width:0;
          padding:36px clamp(27px,4.2vw,52px) 25px;
          background:linear-gradient(145deg,#fff 0%,#fff 68%,#fcfaf4 100%);
        }

        .pfl-back {
          display:flex;
          align-items:center;
          gap:8px;
          width:fit-content;
          color:#707b90;
          font-size:12px;
          font-weight:600;
          text-decoration:none;
          transition:color .2s,transform .2s;
        }

        .pfl-back:hover {
          color:#101b35;
          transform:translateX(-3px);
        }

        .pfl-mobile-brand {
          display:none;
          align-items:center;
          gap:10px;
          margin-bottom:30px;
          color:#101b35;
          font:800 12px 'Manrope',sans-serif;
        }

        .pfl-brand-icon {
          width:44px;
          height:44px;
          display:grid;
          place-items:center;
          flex-shrink:0;
          border-radius:13px;
          background:#f3ead6;
          color:#8d6c2f;
        }

        .pfl-content {
          width:100%;
          max-width:385px;
          margin:auto;
          padding:42px 0;
        }

        .pfl-kicker {
          display:flex;
          align-items:center;
          gap:9px;
          margin:0 0 15px;
          color:#a27c37;
          font-size:10px;
          font-weight:800;
          letter-spacing:2.1px;
        }

        .pfl-kicker::before {
          content:"";
          width:23px;
          height:2px;
          border-radius:3px;
          background:#c5a05a;
        }

        .pfl-content h1 {
          margin:0;
          color:#101b35;
          font:800 clamp(31px,3.2vw,40px)/1.18 'Manrope',sans-serif;
          letter-spacing:-1.6px;
        }

        .pfl-content h1 span {
          color:#b18b45;
        }

        .pfl-subtitle {
          margin:14px 0 29px;
          color:#7a8498;
          font-size:13px;
          line-height:1.9;
        }

        .pfl-form {
          display:flex;
          flex-direction:column;
          gap:10px;
        }

        .pfl-form label {
          margin:6px 0 0;
          color:#303b52;
          font-size:12px;
          font-weight:700;
        }

        .pfl-input {
          min-height:53px;
          display:flex;
          align-items:center;
          gap:11px;
          padding:0 14px;
          border:1px solid #e3e6ec;
          border-radius:11px;
          background:#fcfcfd;
          color:#929bb0;
          transition:border-color .2s,box-shadow .2s,background .2s;
        }

        .pfl-input:focus-within {
          border-color:#c5a05a;
          box-shadow:0 0 0 4px rgba(197,160,90,.14);
          background:white;
        }

        .pfl-input input {
          width:100%;
          min-width:0;
          height:51px;
          padding:0;
          border:0;
          outline:0;
          background:transparent;
          color:#17223b;
          font:13px 'DM Sans',sans-serif;
        }

        .pfl-input input::placeholder {
          color:#a5adbc;
        }

        .pfl-eye {
          width:30px;
          height:30px;
          display:grid;
          place-items:center;
          flex-shrink:0;
          border:0;
          border-radius:7px;
          background:transparent;
          color:#8993a7;
          cursor:pointer;
        }

        .pfl-eye:hover {
          background:#f1eee6;
          color:#101b35;
        }

        .pfl-submit {
          min-height:53px;
          display:flex;
          align-items:center;
          justify-content:center;
          gap:12px;
          margin-top:14px;
          padding:13px 18px;
          border:1px solid #101b35;
          border-radius:11px;
          background:#101b35;
          color:white;
          font:700 13px 'DM Sans',sans-serif;
          cursor:pointer;
          transition:transform .2s,box-shadow .2s,background .2s;
        }

        .pfl-submit:hover:not(:disabled) {
          transform:translateY(-2px);
          background:#1a2a4b;
          box-shadow:0 10px 22px rgba(16,27,53,.17);
        }

        .pfl-submit:disabled {
          opacity:.65;
          cursor:not-allowed;
        }

        .pfl-spinner {
          animation:pfl-spin 1s linear infinite;
        }

        @keyframes pfl-spin {
          to { transform:rotate(360deg); }
        }

        .pfl-notice {
          display:flex;
          align-items:flex-start;
          gap:9px;
          margin-top:14px;
          padding:12px 13px;
          border:1px solid #ead9ae;
          border-radius:10px;
          background:#fff9eb;
          color:#765a26;
          font-size:11px;
          line-height:1.7;
        }

        .pfl-notice svg {
          flex-shrink:0;
          margin-top:1px;
        }

        .pfl-security {
          display:flex;
          align-items:flex-start;
          gap:10px;
          margin-top:22px;
          padding:13px;
          border:1px solid #eee8dc;
          border-radius:11px;
          background:#fbf9f4;
          color:#6f7a8d;
          font-size:11px;
          line-height:1.7;
        }

        .pfl-security svg {
          flex-shrink:0;
          color:#a27c37;
        }

        .pfl-help {
          margin:20px 0 0;
          text-align:center;
          color:#8a93a3;
          font-size:11px;
          line-height:1.8;
        }

        .pfl-help a {
          color:#8c6b32;
          font-weight:700;
          text-decoration:none;
        }

        .pfl-help a:hover {
          text-decoration:underline;
        }

        .pfl-copyright {
          margin:0;
          padding-top:18px;
          text-align:center;
          color:#a0a7b5;
          font-size:10px;
        }

        .pfl-visual {
          position:relative;
          isolation:isolate;
          display:flex;
          flex-direction:column;
          justify-content:space-between;
          min-width:0;
          overflow:hidden;
          padding:38px 40px 30px;
          color:white;
          background:#111d38;
        }

        .pfl-visual::before {
          content:"";
          position:absolute;
          z-index:-2;
          inset:0;
          background:
            linear-gradient(155deg,rgba(12,24,48,.28),rgba(10,19,39,.88)),
            url("https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=1400&q=85") center/cover;
          transform:scale(1.02);
          animation:pfl-image-enter 1.2s ease both;
        }

        @keyframes pfl-image-enter {
          from { transform:scale(1.09); }
          to { transform:scale(1.02); }
        }

        .pfl-visual::after {
          content:"";
          position:absolute;
          z-index:-1;
          inset:0;
          background:
            linear-gradient(180deg,rgba(10,19,39,.24),rgba(10,19,39,.15) 45%,rgba(10,19,39,.85)),
            radial-gradient(circle at 90% 15%,rgba(216,180,106,.24),transparent 30%);
        }

        .pfl-visual-brand {
          display:flex;
          align-items:center;
          gap:12px;
          font:800 10px/1.6 'Manrope',sans-serif;
          letter-spacing:1.4px;
        }

        .pfl-visual-brand .pfl-brand-icon {
          border:1px solid rgba(255,255,255,.28);
          background:rgba(255,255,255,.1);
          color:#f0dba8;
        }

        .pfl-visual-copy {
          max-width:420px;
          margin:auto 0;
          padding:65px 0 40px;
          animation:pfl-copy-enter .8s .15s ease both;
        }

        @keyframes pfl-copy-enter {
          from { opacity:0; transform:translateY(16px); }
          to { opacity:1; transform:translateY(0); }
        }

        .pfl-visual-kicker {
          margin:0 0 17px;
          color:#f0dba8;
          font-size:10px;
          font-weight:800;
          letter-spacing:2.1px;
        }

        .pfl-visual-copy h2 {
          margin:0;
          color:white;
          font:800 clamp(35px,4.2vw,51px)/1.13 'Manrope',sans-serif;
          letter-spacing:-2px;
        }

        .pfl-visual-copy h2 span {
          color:#f0dba8;
        }

        .pfl-visual-copy > p {
          max-width:350px;
          margin:20px 0 0;
          color:rgba(255,255,255,.75);
          font-size:13px;
          line-height:1.9;
        }

        .pfl-quote {
          margin-top:34px;
          padding:18px 20px;
          border:1px solid rgba(255,255,255,.24);
          border-left:3px solid #d8b46a;
          border-radius:0 12px 12px 0;
          background:rgba(12,22,43,.42);
          backdrop-filter:blur(8px);
        }

        .pfl-quote p {
          margin:0;
          color:#fff;
          font:600 13px/1.8 'Manrope',sans-serif;
        }

        .pfl-quote span {
          display:block;
          margin-top:10px;
          color:#f0dba8;
          font-size:10px;
          letter-spacing:1px;
        }

        .pfl-visual-foot {
          display:flex;
          justify-content:space-between;
          gap:12px;
          color:rgba(255,255,255,.62);
          font-size:10px;
        }

        .pfl-visual-foot span {
          display:flex;
          align-items:center;
          gap:7px;
        }

        .pfl-visual-foot svg {
          color:#f0dba8;
        }

        .pfl-ring {
          position:absolute;
          z-index:-1;
          border:1px solid rgba(240,219,168,.35);
          border-radius:50%;
          pointer-events:none;
          animation:pfl-ring-float 7s ease-in-out infinite alternate;
        }

        @keyframes pfl-ring-float {
          from { transform:translateY(-7px); }
          to { transform:translateY(7px); }
        }

        .pfl-ring-one {
          width:250px;
          height:250px;
          right:-145px;
          top:80px;
          box-shadow:
            0 0 0 22px rgba(240,219,168,.06),
            0 0 0 48px rgba(240,219,168,.04);
        }

        .pfl-ring-two {
          width:190px;
          height:190px;
          left:-115px;
          bottom:60px;
          box-shadow:0 0 0 20px rgba(240,219,168,.05);
          animation-delay:1s;
        }

        @media(max-width:850px) {
          .pfl-page { padding:16px; }
          .pfl-shell { min-height:650px; }
          .pfl-form-panel { padding:30px 27px 22px; }
          .pfl-visual { padding:30px 26px; }
          .pfl-visual-copy h2 { font-size:39px; }
        }

        @media(max-width:680px) {
          .pfl-page {
            padding:0;
            background:#fff;
          }

          .pfl-shell {
            min-height:100vh;
            grid-template-columns:1fr;
            border:0;
            border-radius:0;
            box-shadow:none;
          }

          .pfl-visual { display:none; }

          .pfl-form-panel {
            min-height:100vh;
            padding:25px clamp(22px,7vw,42px) 22px;
          }

          .pfl-mobile-brand { display:flex; }

          .pfl-content {
            max-width:440px;
            padding:35px 0;
          }

          .pfl-copyright { margin-top:auto; }
        }

        @media(prefers-reduced-motion:reduce) {
          .pfl-page *,
          .pfl-page *::before,
          .pfl-page *::after {
            animation:none!important;
            transition:none!important;
          }
        }

        /* ============================================================
           UI UPGRADE  (brighter colours, sharper text, 150% desktop scale)
           Everything below overrides the rules above. Delete this block
           to get back to the original look.
           ============================================================ */
        .pfl-page {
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
        .pfl-page,
        .pfl-page *,
        .pfl-page *::before,
        .pfl-page *::after {
          font-family:'Inter','Segoe UI',Roboto,Arial,sans-serif !important;
        }
        .pfl-page button, .pfl-page input, .pfl-page select, .pfl-page textarea {
          font-family:'Inter','Segoe UI',Roboto,Arial,sans-serif !important;
        }
        /* gold focus ring on every link / button / input wrapper */
        .pfl-page a:focus-visible,
        .pfl-page button:focus-visible {
          outline:3px solid var(--ui-gold);
          outline-offset:3px;
          box-shadow:0 0 0 7px rgba(193,154,82,.25);
        }
        .pfl-page input:focus-visible { outline:none; }

        /* ---- colours, weights, borders (all screen sizes) ---- */
        .pfl-page .pfl-shell { background:var(--ui-paper); }
        .pfl-page .pfl-form-panel { background:var(--ui-paper); }
        .pfl-page .pfl-back { color:var(--ui-navy); font-weight:800; }
        .pfl-page .pfl-back:hover { color:var(--ui-head); }
        .pfl-page .pfl-mobile-brand { color:var(--ui-head); font-weight:850; }
        .pfl-page .pfl-brand-icon { background:var(--ui-navy); color:var(--ui-gold-pale); }
        .pfl-page .pfl-visual-brand .pfl-brand-icon { border:1.5px solid rgba(240,219,168,.7); background:rgba(240,219,168,.18); color:var(--ui-gold-pale); }
        .pfl-page .pfl-kicker { color:var(--ui-gold-ink); font-weight:900; }
        .pfl-page .pfl-kicker::before { background:var(--ui-gold); }
        .pfl-page .pfl-content h1 { color:var(--ui-head); font-weight:850; }
        .pfl-page .pfl-content h1 span { color:var(--ui-gold-ink); }
        .pfl-page .pfl-subtitle { color:var(--ui-body); font-weight:500; }
        .pfl-page .pfl-form label { color:var(--ui-head); font-weight:800; }
        .pfl-page .pfl-input { border:2px solid var(--ui-gold); background:#fff; color:var(--ui-body); }
        .pfl-page .pfl-input:focus-within {
          border-color:var(--ui-gold); background:#fff;
          outline:3px solid var(--ui-gold); outline-offset:2px;
          box-shadow:0 0 0 7px rgba(193,154,82,.25);
        }
        .pfl-page .pfl-input input { color:var(--ui-head); font-weight:600; }
        .pfl-page .pfl-input input::placeholder { color:#5f6b85; font-weight:500; opacity:1; }
        .pfl-page .pfl-eye { color:var(--ui-body); }
        .pfl-page .pfl-eye:hover { background:#f3ead3; color:var(--ui-head); }
        .pfl-page .pfl-submit { background:var(--ui-navy); border:2px solid var(--ui-navy); color:#fff; font-weight:800; box-shadow:0 8px 20px rgba(32,41,69,.22); }
        .pfl-page .pfl-submit:hover:not(:disabled) { background:var(--ui-navy-lift); box-shadow:0 14px 28px rgba(32,41,69,.3); }
        .pfl-page .pfl-submit:disabled { opacity:.75; cursor:not-allowed; }
        .pfl-page .pfl-notice { border:2px solid #7d0f17; background:var(--ui-red); color:#fff; font-weight:700; }
        .pfl-page .pfl-security { border:1.5px solid #d9c28c; background:#fff6df; color:var(--ui-body); font-weight:500; }
        .pfl-page .pfl-security strong { color:var(--ui-head); font-weight:800; }
        .pfl-page .pfl-security svg { color:var(--ui-gold-ink); }
        .pfl-page .pfl-help { color:var(--ui-body); font-weight:600; }
        .pfl-page .pfl-help a { color:var(--ui-gold-ink); font-weight:800; text-decoration:underline; text-underline-offset:3px; }
        .pfl-page .pfl-copyright { color:var(--ui-body); font-weight:600; }

        .pfl-page .pfl-visual { background:#26335f; }
        .pfl-page .pfl-visual::before {
          background:
            linear-gradient(155deg, rgba(46,62,110,.8), rgba(32,41,69,.92)),
            url("https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=1400&q=85") center/cover;
        }
        .pfl-page .pfl-visual::after {
          background:
            linear-gradient(180deg, rgba(32,41,69,.3), rgba(32,41,69,.25) 45%, rgba(32,41,69,.82)),
            radial-gradient(circle at 90% 15%, rgba(240,219,168,.28), transparent 32%);
        }
        .pfl-page .pfl-visual-brand { color:#fff; font-weight:800; }
        .pfl-page .pfl-visual-kicker { color:var(--ui-gold-pale); font-weight:900; }
        .pfl-page .pfl-visual-copy h2 { color:#fff; font-weight:850; }
        .pfl-page .pfl-visual-copy h2 span { color:var(--ui-gold-pale); }
        .pfl-page .pfl-visual-copy > p { color:#eef2fb; font-weight:500; }
        .pfl-page .pfl-quote { border:1.5px solid rgba(240,219,168,.55); border-left:4px solid var(--ui-gold); background:rgba(32,41,69,.62); }
        .pfl-page .pfl-quote p { color:#fff; font-weight:600; }
        .pfl-page .pfl-quote span { color:var(--ui-gold-pale); font-weight:800; }
        .pfl-page .pfl-visual-foot { color:#e1e7f5; font-weight:600; }
        .pfl-page .pfl-visual-foot svg { color:var(--ui-gold-pale); }
        .pfl-page .pfl-ring { border-color:rgba(240,219,168,.45); }

        /* ---- tablet and up: visible page background, shell border, stronger shadow ---- */
        @media (min-width:681px) {
          .pfl-page {
            background:
              radial-gradient(circle at 5% 10%, rgba(193,154,82,.3), transparent 28%),
              radial-gradient(circle at 92% 90%, rgba(43,58,102,.18), transparent 30%),
              var(--ui-cream);
          }
          .pfl-page .pfl-shell {
            border:2px solid var(--ui-line);
            box-shadow:0 34px 90px rgba(32,41,69,.26), 0 8px 24px rgba(32,41,69,.14);
          }
        }

        /* ---- 150% SCALE: desktop only ---- */
        @media (min-width:901px) {
          .pfl-page { padding:36px; font-size:16px; }
          /* 30% / 70% split, image panel on the left, only the right (form) side scrolls.
             To put the image back on the right, delete the "order:-1" line and swap the two column sizes. */
          .pfl-page .pfl-shell {
            max-width:1740px; height:calc(100vh - 72px); min-height:520px;
            border-radius:38px;
            grid-template-columns:minmax(400px,3fr) minmax(0,7fr);
          }
          .pfl-page .pfl-visual { order:-1; padding:54px 45px 42px; overflow-x:hidden; overflow-y:auto; scrollbar-width:thin; }
          .pfl-page .pfl-form-panel { padding:54px clamp(40px,5vw,96px) 38px; overflow-x:hidden; overflow-y:auto; }

          .pfl-page .pfl-back {
            gap:12px; padding:12px 22px; font-size:18px;
            border:1.5px solid var(--ui-line); border-radius:15px; background:#fff;
          }
          .pfl-page .pfl-back svg { width:24px; height:24px; }
          .pfl-page .pfl-brand-icon { width:66px; height:66px; border-radius:20px; }
          .pfl-page .pfl-brand-icon svg { width:33px; height:33px; }
          .pfl-page .pfl-content { max-width:620px; padding:60px 0; }
          .pfl-page .pfl-kicker { gap:14px; margin-bottom:22px; font-size:16px; letter-spacing:2.4px; }
          .pfl-page .pfl-kicker::before { width:35px; height:3px; }
          .pfl-page .pfl-content h1 { font-size:clamp(44px,3.4vw,60px); line-height:1.18; letter-spacing:-1.6px; }
          .pfl-page .pfl-subtitle { margin:21px 0 42px; font-size:20px; line-height:1.75; }
          .pfl-page .pfl-form { gap:15px; }
          .pfl-page .pfl-form label { margin-top:9px; font-size:18px; }
          .pfl-page .pfl-input { min-height:80px; gap:17px; padding:0 21px; border-radius:17px; }
          .pfl-page .pfl-input svg { width:27px; height:27px; }
          .pfl-page .pfl-input input { height:76px; font-size:20px; }
          .pfl-page .pfl-eye { width:45px; height:45px; border-radius:11px; }
          .pfl-page .pfl-submit { min-height:80px; margin-top:21px; padding:20px 27px; gap:18px; border-radius:17px; font-size:20px; }
          .pfl-page .pfl-submit svg { width:26px; height:26px; }
          .pfl-page .pfl-notice { gap:14px; margin-top:21px; padding:18px 21px; border-radius:15px; font-size:17px; line-height:1.6; }
          .pfl-page .pfl-notice svg { width:26px; height:26px; }
          .pfl-page .pfl-security { gap:15px; margin-top:33px; padding:20px; border-radius:17px; font-size:17px; line-height:1.6; }
          .pfl-page .pfl-security svg { width:27px; height:27px; }
          .pfl-page .pfl-help { margin-top:30px; font-size:17px; line-height:1.8; }
          .pfl-page .pfl-copyright { padding-top:27px; font-size:16px; }

          .pfl-page .pfl-visual-brand { gap:18px; font-size:16px; letter-spacing:1.2px; line-height:1.5; }
          .pfl-page .pfl-visual-copy { max-width:none; padding:48px 0 30px; }
          .pfl-page .pfl-visual-kicker { margin-bottom:25px; font-size:16px; letter-spacing:2.4px; }
          .pfl-page .pfl-visual-copy h2 { font-size:clamp(40px,3.4vw,64px); line-height:1.13; letter-spacing:-1.8px; }
          .pfl-page .pfl-visual-copy > p { max-width:none; margin-top:27px; font-size:20px; line-height:1.75; }
          .pfl-page .pfl-quote { margin-top:39px; padding:27px 30px; border-radius:0 18px 18px 0; }
          .pfl-page .pfl-quote p { font-size:20px; line-height:1.7; }
          .pfl-page .pfl-quote span { margin-top:15px; font-size:16px; letter-spacing:1.2px; }
          .pfl-page .pfl-visual-foot { gap:18px; flex-wrap:wrap; font-size:16px; }
          .pfl-page .pfl-visual-foot span { gap:10px; }
          .pfl-page .pfl-visual-foot svg { width:21px; height:21px; }
          .pfl-page .pfl-ring-one { width:375px; height:375px; }
          .pfl-page .pfl-ring-two { width:285px; height:285px; }
        }

        /* ---- desktop but short screen (e.g. 1366x768 laptop): tighten the image panel ---- */
        @media (min-width:901px) and (max-height:860px) {
          .pfl-page .pfl-visual { padding:36px 40px 30px; }
          .pfl-page .pfl-visual-copy { padding:26px 0 18px; }
          .pfl-page .pfl-visual-copy h2 { font-size:clamp(36px,3vw,50px); }
          .pfl-page .pfl-visual-copy > p { margin-top:16px; font-size:17px; line-height:1.65; }
          .pfl-page .pfl-quote { margin-top:22px; padding:18px 22px; }
          .pfl-page .pfl-quote p { font-size:17px; }
          .pfl-page .pfl-content { padding:36px 0; }
        }
      `}</style>

      <section className="pfl-shell">

        {/* LEFT SIDE - LOGIN FORM */}

        <div className="pfl-form-panel">
          <Link className="pfl-back" to="/">
            <ArrowLeft size={16} />
            Back to home
          </Link>

          <div className="pfl-mobile-brand">
            <span className="pfl-brand-icon">
              <GraduationCap size={22} />
            </span>
            DPP INSTITUTE OF TECHNOLOGY
          </div>

          <div className="pfl-content">
            <p className="pfl-kicker">FACULTY PORTAL</p>

            <h1>
              Welcome, <span>educator.</span>
            </h1>

            <p className="pfl-subtitle">
              Sign in to access your faculty workspace and stay connected
              with your academic responsibilities.
            </p>

            <form className="pfl-form" onSubmit={handleSubmit}>
              <label htmlFor="facultyId">Faculty ID</label>

              <div className="pfl-input">
                <Mail size={18} />

                <input
                  id="facultyId"
                  type="text"
                  value={identifier}
                  onChange={(event) => {
                    setIdentifier(event.target.value);
                    setNotice("");
                  }}
                  placeholder="Enter your faculty ID"
                  autoComplete="username"
                  required
                />
              </div>

              <label htmlFor="facultyPassword">Password</label>

              <div className="pfl-input">
                <LockKeyhole size={18} />

                <input
                  id="facultyPassword"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    setNotice("");
                  }}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                />

                <button
                  className="pfl-eye"
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={
                    showPassword ? "Hide password" : "Show password"
                  }
                >
                  {showPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>

              <button
                className="pfl-submit"
                type="submit"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <LoaderCircle
                      size={17}
                      className="pfl-spinner"
                    />
                    Verifying faculty...
                  </>
                ) : (
                  <>
                    Enter faculty portal
                    <ArrowRight size={17} />
                  </>
                )}
              </button>
            </form>

            {notice && (
              <div className="pfl-notice" role="alert">
                <AlertCircle size={17} />
                <span>{notice}</span>
              </div>
            )}

            <div className="pfl-security">
              <ShieldCheck size={18} />

              <span>
                <strong>Secure faculty access</strong>
                <br />
                Your faculty account is protected by secure authentication.
              </span>
            </div>

            <p className="pfl-help">
              Need a different portal?{" "}
              <Link to="/login/admin">Admin</Link>
              {" · "}
              <Link to="/login/student">Student</Link>
            </p>
          </div>

          <p className="pfl-copyright">
            © {new Date().getFullYear()} DPP Institute of Technology
          </p>
        </div>

        {/* RIGHT SIDE - IMAGE AND VISUAL EFFECTS */}

        <aside className="pfl-visual">
          <div className="pfl-ring pfl-ring-one" />
          <div className="pfl-ring pfl-ring-two" />

          <div className="pfl-visual-brand">
            <span className="pfl-brand-icon">
              <BookOpen size={22} />
            </span>

            <span>DPP INSTITUTE OF TECHNOLOGY</span>
          </div>

          <div className="pfl-visual-copy">
            <p className="pfl-visual-kicker">
              THE ART OF TEACHING
            </p>

            <h2>
              Inspire minds.
              <br />
              <span>Shape futures.</span>
            </h2>

            <p>
              Great teaching reaches beyond the classroom. Your faculty
              portal brings the tools of your academic day into one
              connected place.
            </p>

            <div className="pfl-quote">
              <p>
                “Education is not just about filling minds, but opening
                them to possibility.”
              </p>

              <span>FOR EVERY EDUCATOR, EVERY DAY</span>
            </div>
          </div>

          <div className="pfl-visual-foot">
            <span>
              <Landmark size={14} />
              Faculty community
            </span>

            <span>
              <CalendarDays size={14} />
              Academic life
            </span>
          </div>
        </aside>
      </section>
    </main>
  );
}