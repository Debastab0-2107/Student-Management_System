/*
 * AFTER DOING THE CSRF THING:
 * ADMIN LOGIN — COOKIE-BASED AUTHENTICATION
 *
 * 1. api.js obtains the CSRF token before sending the login request.
 * 2. Backend verifies the administrator's credentials.
 * 3. Backend stores the JWT in the HttpOnly "sms_token" cookie.
 * 4. Frontend stores only the ADMIN role, never the JWT.
 * 5. Browser automatically sends the authentication cookie with API requests.
 */
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import { useState } from "react";
import { Link } from "react-router-dom";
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

export default function AdminLogin() {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [notice, setNotice] = useState("");
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);


async function handleSubmit(event) {
  event.preventDefault();
  setNotice("");

  const cleanIdentifier = identifier.trim();

  if (!cleanIdentifier || !password) {
    setNotice("Please enter your administrator ID and password.");
    return;
  }

  setLoading(true);

  try {
    const response = await api.post("/auth/login", {
      username: cleanIdentifier,
      password,
    });

    // JWT is stored in the backend's HttpOnly cookie.
    // The response body contains only login information and role.
    const { role } = response.data;

    if (role !== "ADMIN") {
      throw new Error("Invalid Admin login response from server.");
    }

    // Store only non-sensitive session metadata.
    localStorage.setItem("sms_role", "ADMIN");

    navigate("/admin/dashboard", { replace: true });
  } catch (error) {
    const status = error.response?.status;
    const serverMessage = error.response?.data?.message;

    if (!error.response && error.message) {
      setNotice(error.message);
    } else if (!error.response) {
      setNotice(
        "Cannot connect to the server. Please check that the backend is running."
      );
    } else if (status === 401) {
      setNotice(serverMessage || "Invalid administrator ID or password.");
    } else if (status === 429) {
      setNotice(
        serverMessage || "Too many login attempts. Please try again later."
      );
    } else {
      setNotice(
        serverMessage || error.message || "Admin login failed. Please try again."
      );
    }
  } finally {
    setLoading(false);
  }
}


  return (
    <main className="al-page">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Manrope:wght@400;500;600;700;800&family=Inter:wght@400..900&display=swap');

        .al-page {
          min-height: 100vh;
          padding: 24px;
          display: grid;
          place-items: center;
          overflow: hidden;
          position: relative;
          background:
            radial-gradient(circle at 5% 10%, rgba(216,180,106,.2), transparent 25%),
            radial-gradient(circle at 95% 90%, rgba(43,67,112,.13), transparent 28%),
            #f3f5f9;
          color: #17223b;
          font-family: 'DM Sans', sans-serif;
          box-sizing: border-box;
        }
        .al-page *, .al-page *::before, .al-page *::after { box-sizing: border-box; }
        .al-shell {
          width: 100%;
          max-width: 1160px;
          min-height: 680px;
          display: grid;
          grid-template-columns: 1.02fr .98fr;
          overflow: hidden;
          border-radius: 25px;
          background: white;
          border: 1px solid rgba(255,255,255,.9);
          box-shadow: 0 28px 80px rgba(16,27,53,.14);
          animation: al-enter .65s ease both;
        }
        @keyframes al-enter { from {opacity:0; transform:translateY(14px)} to {opacity:1;transform:translateY(0)} }
        .al-visual {
          position: relative;
          isolation: isolate;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          padding: 38px 42px 30px;
          color: white;
          background: #0a1226;
        }
        .al-visual::before {
          content: "";
          position: absolute;
          z-index: -2;
          inset: 0;
          background:
            linear-gradient(145deg, rgba(9,17,35,.84), rgba(10,18,38,.94)),
            url("https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1400&q=85") center/cover;
        }
        .al-visual::after {
          content: "";
          position: absolute;
          z-index: -1;
          inset: 0;
          background: radial-gradient(circle at 85% 20%, rgba(216,180,106,.2), transparent 30%);
        }
        .al-brand { display:flex; align-items:center; gap:12px; font:800 10px/1.6 'Manrope',sans-serif; letter-spacing:1.4px; }
        .al-brand-icon { width:46px;height:46px;display:grid;place-items:center;flex-shrink:0;border:1px solid rgba(216,180,106,.4);border-radius:13px;background:rgba(216,180,106,.12);color:#f0dba8; }
        .al-copy { margin:auto 0; padding:65px 0; max-width:430px; }
        .al-eyebrow { display:flex;align-items:center;gap:9px;margin:0 0 18px;color:#e5c77f;font-size:10px;font-weight:800;letter-spacing:2.1px; }
        .al-copy h1 { margin:0;color:white;font:800 clamp(36px,4.5vw,55px)/1.12 'Manrope',sans-serif;letter-spacing:-2px; }
        .al-copy h1 span { color:#e2c477; }
        .al-description { max-width:355px;margin:20px 0 0;color:rgba(255,255,255,.68);font-size:13px;line-height:1.9; }
        .al-stats { display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:36px; }
        .al-stat { padding:16px;border:1px solid rgba(255,255,255,.13);border-radius:13px;background:rgba(255,255,255,.055); }
        .al-stat svg { color:#e2c477; }
        .al-stat strong { display:block;margin-top:12px;font:700 12px 'Manrope',sans-serif; }
        .al-stat span { display:block;margin-top:5px;color:rgba(255,255,255,.56);font-size:10px;line-height:1.6; }
        .al-foot { display:flex;justify-content:space-between;gap:12px;color:rgba(255,255,255,.48);font-size:10px; }
        .al-foot span { display:flex;align-items:center;gap:7px; }
        .al-foot svg { color:#e2c477; }
        .al-ring { position:absolute;z-index:-1;border:1px solid rgba(216,180,106,.18);border-radius:50%;pointer-events:none; }
        .al-ring-one { width:330px;height:330px;right:-170px;top:-135px;box-shadow:0 0 0 28px rgba(216,180,106,.035),0 0 0 60px rgba(216,180,106,.025); }
        .al-ring-two { width:250px;height:250px;left:-170px;bottom:-110px;box-shadow:0 0 0 25px rgba(216,180,106,.035); }
        .al-form-panel { padding:36px clamp(27px,4.4vw,55px) 25px;display:flex;flex-direction:column;min-width:0; }
        .al-back { display:flex;align-items:center;gap:8px;width:fit-content;color:#707b90;font-size:12px;font-weight:600;text-decoration:none;transition:color .2s,transform .2s; }
        .al-back:hover { color:#101b35;transform:translateX(-3px); }
        .al-form-content { width:100%;max-width:375px;margin:auto;padding:42px 0; }
        .al-mobile-brand { display:none;align-items:center;gap:10px;margin-bottom:36px;color:#101b35;font:800 12px 'Manrope',sans-serif; }
        .al-kicker { margin:0 0 14px;color:#a27c37;font-size:10px;font-weight:800;letter-spacing:2.2px; }
        .al-form-content h2 { margin:0;color:#101b35;font:800 clamp(31px,3.2vw,39px)/1.2 'Manrope',sans-serif;letter-spacing:-1.5px; }
        .al-form-content h2 span { color:#b28a43; }
        .al-subtitle { margin:13px 0 28px;color:#7a8498;font-size:13px;line-height:1.85; }
        .al-form { display:flex;flex-direction:column;gap:10px; }
        .al-form label { margin:6px 0 0;color:#303b52;font-size:12px;font-weight:700; }
        .al-input { min-height:53px;display:flex;align-items:center;gap:11px;padding:0 14px;border:1px solid #e1e6ee;border-radius:11px;background:#fbfcfe;color:#929bb0;transition:border-color .2s,box-shadow .2s; }
        .al-input:focus-within { border-color:#c3a15e;box-shadow:0 0 0 4px rgba(216,180,106,.14);background:#fff; }
        .al-input input { width:100%;min-width:0;height:51px;padding:0;border:0;outline:0;background:transparent;color:#17223b;font:13px 'DM Sans',sans-serif; }
        .al-input input::placeholder { color:#a5adbc; }
        .al-eye { width:30px;height:30px;display:grid;place-items:center;flex-shrink:0;border:0;border-radius:7px;background:transparent;color:#8993a7;cursor:pointer; }
        .al-eye:hover { background:#edf0f5;color:#101b35; }
        .al-submit { min-height:53px;margin-top:14px;padding:13px 18px;display:flex;align-items:center;justify-content:center;gap:12px;border:1px solid #101b35;border-radius:11px;background:#101b35;color:white;font:700 13px 'DM Sans',sans-serif;cursor:pointer;transition:transform .2s,box-shadow .2s,background .2s; }
        .al-submit:hover { transform:translateY(-2px);background:#1a2a4b;box-shadow:0 10px 22px rgba(16,27,53,.17); }
        .al-notice { margin-top:14px;padding:12px 13px;border:1px solid #ead9ae;border-radius:10px;background:#fff9eb;color:#765a26;font-size:11px;line-height:1.7; }
        .al-security { display:flex;align-items:flex-start;gap:10px;margin-top:22px;padding:13px;border:1px solid #e8ebf0;border-radius:11px;background:#f8fafc;color:#6f7a8d;font-size:11px;line-height:1.7; }
        .al-security svg { flex-shrink:0;color:#a27c37; }
        .al-help { margin:20px 0 0;text-align:center;color:#8a93a3;font-size:11px;line-height:1.8; }
        .al-help a { color:#8c6b32;font-weight:700;text-decoration:none; }
        .al-help a:hover { text-decoration:underline; }
        .al-copyright { margin:0;padding-top:18px;text-align:center;color:#a0a7b5;font-size:10px; }
        @media(max-width:850px) { .al-page{padding:16px}.al-shell{grid-template-columns:.95fr 1.05fr;min-height:650px}.al-visual{padding:30px 25px}.al-form-panel{padding:30px 27px 22px}.al-copy h1{font-size:40px}.al-stats{gap:8px}.al-stat{padding:12px} }
        @media(max-width:680px) { .al-page{padding:0;background:#fff}.al-shell{min-height:100vh;grid-template-columns:1fr;border:0;border-radius:0;box-shadow:none}.al-visual{display:none}.al-form-panel{min-height:100vh;padding:25px clamp(22px,7vw,42px) 22px}.al-mobile-brand{display:flex}.al-form-content{max-width:440px;padding:35px 0}.al-copyright{margin-top:auto} }
        @media(prefers-reduced-motion:reduce){.al-page *{animation:none!important;transition:none!important}}

        /* ============================================================
           UI UPGRADE  (brighter colours, sharper text, 150% desktop scale)
           Everything below overrides the rules above. Delete this block
           to get back to the original look.
           ============================================================ */
        .al-page {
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
        .al-page,
        .al-page *,
        .al-page *::before,
        .al-page *::after {
          font-family:'Inter','Segoe UI',Roboto,Arial,sans-serif !important;
        }
        .al-page button, .al-page input, .al-page select, .al-page textarea {
          font-family:'Inter','Segoe UI',Roboto,Arial,sans-serif !important;
        }
        /* gold focus ring on every link / button / input wrapper */
        .al-page a:focus-visible,
        .al-page button:focus-visible {
          outline:3px solid var(--ui-gold);
          outline-offset:3px;
          box-shadow:0 0 0 7px rgba(193,154,82,.25);
        }
        .al-page input:focus-visible { outline:none; }

        /* ---- colours, weights, borders (all screen sizes) ---- */
        .al-page .al-shell { background:var(--ui-paper); }
        .al-page .al-visual { background:#26335f; color:#fff; }
        .al-page .al-visual::before {
          background:
            linear-gradient(145deg, rgba(46,62,110,.86), rgba(32,41,69,.93)),
            url("https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1400&q=85") center/cover;
        }
        .al-page .al-visual::after { background:radial-gradient(circle at 85% 20%, rgba(240,219,168,.28), transparent 32%); }
        .al-page .al-ring { border-color:rgba(240,219,168,.4); }
        .al-page .al-brand { color:#fff; font-weight:800; }
        .al-page .al-brand-icon { border:1.5px solid rgba(240,219,168,.7); background:rgba(240,219,168,.18); color:var(--ui-gold-pale); }
        .al-page .al-mobile-brand { color:var(--ui-head); font-weight:850; }
        .al-page .al-mobile-brand .al-brand-icon { background:var(--ui-navy); border-color:var(--ui-navy); color:var(--ui-gold-pale); }
        .al-page .al-eyebrow { color:var(--ui-gold-pale); font-weight:900; }
        .al-page .al-copy h1 { color:#fff; font-weight:850; }
        .al-page .al-copy h1 span { color:var(--ui-gold-pale); }
        .al-page .al-description { color:#e8edf8; font-weight:500; }
        .al-page .al-stat { border:1.5px solid rgba(240,219,168,.5); background:rgba(255,255,255,.1); }
        .al-page .al-stat svg { color:var(--ui-gold-pale); }
        .al-page .al-stat strong { color:#fff; font-weight:800; }
        .al-page .al-stat span { color:#dfe6f5; font-weight:500; }
        .al-page .al-foot { color:#e1e7f5; font-weight:600; }
        .al-page .al-foot svg { color:var(--ui-gold-pale); }

        .al-page .al-form-panel { background:var(--ui-paper); }
        .al-page .al-back { color:var(--ui-navy); font-weight:800; }
        .al-page .al-back:hover { color:var(--ui-head); }
        .al-page .al-kicker { color:var(--ui-gold-ink); font-weight:900; }
        .al-page .al-form-content h2 { color:var(--ui-head); font-weight:850; }
        .al-page .al-form-content h2 span { color:var(--ui-gold-ink); }
        .al-page .al-subtitle { color:var(--ui-body); font-weight:500; }
        .al-page .al-form label { color:var(--ui-head); font-weight:800; }
        .al-page .al-input { border:2px solid var(--ui-gold); background:#fff; color:var(--ui-body); }
        .al-page .al-input:focus-within {
          border-color:var(--ui-gold); background:#fff;
          outline:3px solid var(--ui-gold); outline-offset:2px;
          box-shadow:0 0 0 7px rgba(193,154,82,.25);
        }
        .al-page .al-input input { color:var(--ui-head); font-weight:600; }
        .al-page .al-input input::placeholder { color:#5f6b85; font-weight:500; opacity:1; }
        .al-page .al-eye { color:var(--ui-body); }
        .al-page .al-eye:hover { background:#f3ead3; color:var(--ui-head); }
        .al-page .al-submit { background:var(--ui-navy); border:2px solid var(--ui-navy); color:#fff; font-weight:800; box-shadow:0 8px 20px rgba(32,41,69,.22); }
        .al-page .al-submit:hover { background:var(--ui-navy-lift); box-shadow:0 14px 28px rgba(32,41,69,.3); }
        .al-page .al-submit:disabled { opacity:.75; cursor:not-allowed; }
        .al-page .al-notice { border:2px solid #7d0f17; background:var(--ui-red); color:#fff; font-weight:700; }
        .al-page .al-security { border:1.5px solid #d9c28c; background:#fff6df; color:var(--ui-body); font-weight:500; }
        .al-page .al-security strong { color:var(--ui-head); font-weight:800; }
        .al-page .al-security svg { color:var(--ui-gold-ink); }
        .al-page .al-help { color:var(--ui-body); font-weight:600; }
        .al-page .al-help a { color:var(--ui-gold-ink); font-weight:800; text-decoration:underline; text-underline-offset:3px; }
        .al-page .al-copyright { color:var(--ui-body); font-weight:600; }

        /* ---- tablet and up: visible page background, shell border, stronger shadow ---- */
        @media (min-width:681px) {
          .al-page {
            background:
              radial-gradient(circle at 5% 10%, rgba(193,154,82,.3), transparent 28%),
              radial-gradient(circle at 95% 90%, rgba(43,58,102,.18), transparent 30%),
              var(--ui-cream);
          }
          .al-page .al-shell {
            border:2px solid var(--ui-line);
            box-shadow:0 34px 90px rgba(32,41,69,.26), 0 8px 24px rgba(32,41,69,.14);
          }
        }

        /* ---- 150% SCALE: desktop only ---- */
        @media (min-width:901px) {
          .al-page { padding:36px; font-size:16px; }
          /* 30% / 70% split, only the right (form) side scrolls */
          .al-page .al-shell {
            max-width:1740px; height:calc(100vh - 72px); min-height:520px;
            border-radius:38px;
            grid-template-columns:minmax(400px,3fr) minmax(0,7fr);
          }
          .al-page .al-visual { padding:54px 45px 42px; overflow-x:hidden; overflow-y:auto; scrollbar-width:thin; }
          .al-page .al-brand { gap:18px; font-size:16px; letter-spacing:1.2px; line-height:1.5; }
          .al-page .al-brand-icon { width:69px; height:69px; border-radius:20px; }
          .al-page .al-brand-icon svg { width:35px; height:35px; }
          .al-page .al-copy { max-width:none; padding:48px 0; }
          .al-page .al-eyebrow { gap:14px; margin-bottom:27px; font-size:16px; letter-spacing:2.4px; }
          .al-page .al-eyebrow svg { width:23px; height:23px; }
          .al-page .al-copy h1 { font-size:clamp(40px,3.4vw,64px); line-height:1.12; letter-spacing:-1.5px; }
          .al-page .al-description { max-width:none; margin-top:27px; font-size:20px; line-height:1.75; }
          .al-page .al-stats { grid-template-columns:repeat(auto-fit,minmax(210px,1fr)); gap:18px; margin-top:39px; }
          .al-page .al-stat { padding:24px; border-radius:20px; }
          .al-page .al-stat svg { width:30px; height:30px; }
          .al-page .al-stat strong { margin-top:18px; font-size:19px; }
          .al-page .al-stat span { margin-top:8px; font-size:16px; line-height:1.55; }
          .al-page .al-foot { gap:18px; flex-wrap:wrap; font-size:16px; }
          .al-page .al-foot span { gap:10px; }
          .al-page .al-foot svg { width:21px; height:21px; }
          .al-page .al-ring-one { width:495px; height:495px; }
          .al-page .al-ring-two { width:375px; height:375px; }

          .al-page .al-form-panel { padding:54px clamp(40px,5vw,96px) 38px; overflow-x:hidden; overflow-y:auto; }
          .al-page .al-back {
            gap:12px; padding:12px 22px; font-size:18px;
            border:1.5px solid var(--ui-line); border-radius:15px; background:#fff;
          }
          .al-page .al-back svg { width:24px; height:24px; }
          .al-page .al-form-content { max-width:620px; padding:60px 0; }
          .al-page .al-kicker { margin-bottom:21px; font-size:16px; letter-spacing:2.4px; }
          .al-page .al-form-content h2 { font-size:clamp(44px,3.4vw,58px); line-height:1.2; letter-spacing:-1.5px; }
          .al-page .al-subtitle { margin:20px 0 42px; font-size:20px; line-height:1.75; }
          .al-page .al-form { gap:15px; }
          .al-page .al-form label { margin-top:9px; font-size:18px; }
          .al-page .al-input { min-height:80px; gap:17px; padding:0 21px; border-radius:17px; }
          .al-page .al-input svg { width:27px; height:27px; }
          .al-page .al-input input { height:76px; font-size:20px; }
          .al-page .al-eye { width:45px; height:45px; border-radius:11px; }
          .al-page .al-submit { min-height:80px; margin-top:21px; padding:20px 27px; gap:18px; border-radius:17px; font-size:20px; }
          .al-page .al-submit svg { width:26px; height:26px; }
          .al-page .al-notice { margin-top:21px; padding:18px 21px; border-radius:15px; font-size:17px; line-height:1.6; }
          .al-page .al-security { gap:15px; margin-top:33px; padding:20px; border-radius:17px; font-size:17px; line-height:1.6; }
          .al-page .al-security svg { width:27px; height:27px; }
          .al-page .al-help { margin-top:30px; font-size:17px; line-height:1.8; }
          .al-page .al-copyright { padding-top:27px; font-size:16px; }
        }

        /* ---- desktop but short screen (e.g. 1366x768 laptop): tighten the image panel ---- */
        @media (min-width:901px) and (max-height:860px) {
          .al-page .al-visual { padding:36px 40px 30px; }
          .al-page .al-copy { padding:28px 0; }
          .al-page .al-copy h1 { font-size:clamp(38px,3vw,52px); }
          .al-page .al-description { margin-top:18px; font-size:17px; line-height:1.65; }
          .al-page .al-stats { margin-top:22px; gap:12px; }
          .al-page .al-stat { padding:16px 18px; }
          .al-page .al-stat strong { margin-top:10px; }
          .al-page .al-form-content { padding:36px 0; }
        }
      `}</style>

      <section className="al-shell">
        <aside className="al-visual">
          <div className="al-ring al-ring-one" />
          <div className="al-ring al-ring-two" />

          <div className="al-brand">
            <span className="al-brand-icon"><Building2 size={23} /></span>
            <span>DPP INSTITUTE OF TECHNOLOGY</span>
          </div>

          <div className="al-copy">
            <p className="al-eyebrow"><ShieldCheck size={15} /> ADMINISTRATION ACCESS</p>
            <h1>Lead with <span>clarity.</span></h1>
            <p className="al-description">
              Your administration workspace starts here. A dedicated access
              point for managing institutional operations and supporting the
              campus community.
            </p>

            <div className="al-stats">
              <div className="al-stat">
                <Fingerprint size={20} />
                <strong>Protected access</strong>
                <span>Designed for authorized administrators</span>
              </div>
              <div className="al-stat">
                <Building2 size={20} />
                <strong>One institution</strong>
                <span>Connected campus operations</span>
              </div>
            </div>
          </div>

          <div className="al-foot">
            <span><ShieldCheck size={14} /> Administrative portal</span>
            <span>EST. DPP INSTITUTE</span>
          </div>
        </aside>

        <div className="al-form-panel">
          <Link className="al-back" to="/"><ArrowLeft size={16} /> Back to home</Link>

          <div className="al-mobile-brand">
            <span className="al-brand-icon"><Building2 size={22} /></span>
            DPP INSTITUTE OF TECHNOLOGY
          </div>

          <div className="al-form-content">
            <p className="al-kicker">ADMINISTRATOR PORTAL</p>
            <h2>Welcome <span>back.</span></h2>
            <p className="al-subtitle">
              Sign in to continue to the administration workspace.
            </p>

            <form className="al-form" onSubmit={handleSubmit}>
              <label htmlFor="adminIdentifier">Administrator ID </label>
              <div className="al-input">
                <Mail size={18} />
                <input
                  id="adminIdentifier"
                  type="text"
                  value={identifier}
                  onChange={(event) => { setIdentifier(event.target.value); setNotice(""); }}
                  placeholder="Enter your ID or email"
                  autoComplete="username"
                  required
                />
              </div>

              <label htmlFor="adminPassword">Password</label>
              <div className="al-input">
                <LockKeyhole size={18} />
                <input
                  id="adminPassword"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(event) => { setPassword(event.target.value); setNotice(""); }}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                />
                <button className="al-eye" type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "Hide password" : "Show password"}>
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              <button className="al-submit" type="submit" disabled={loading}>
                 {loading ? "Signing in..." : "Continue to admin portal"}
                 {!loading && <ArrowRight size={17} />}
              </button>
            </form>

            {notice && <div className="al-notice" role="status">{notice}</div>}

            <div className="al-security">
              <ShieldCheck size={18} />
              <span><strong>Administrator access</strong><br /> Protected by backend authentication and JWT.</span>
            </div>

            <p className="al-help">
              Looking for another portal?{" "}
              <Link to="/login/permanent-faculty">Faculty</Link> ·{" "}
              <Link to="/login/visiting-faculty">Visiting faculty</Link>
            </p>
          </div>

          <p className="al-copyright">© {new Date().getFullYear()} DPP Institute of Technology</p>
        </div>
      </section>
    </main>
  );
}