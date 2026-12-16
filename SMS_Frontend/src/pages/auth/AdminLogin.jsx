import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import { useEffect, useState } from "react";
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

  useEffect(() => {
    setIdentifier("");
    setPassword("");
    setNotice("");
    setShowPassword(false);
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
  const [notice, setNotice] = useState("");
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);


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
    <main className="al-page">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Manrope:wght@400;500;600;700;800&display=swap');
        .al-page {
          --navy:#202945; --navy-deep:#16203a; --navy-mid:#2b3a66; --gold:#c19a52; --gold-soft:#d8b46a; --gold-pale:#f0dba8;
          --cream:#fbf7f0; --line:#e6dcc9; --ink:#202945; --muted:#5a657d;
          min-height:100svh; margin:0; padding:28px; display:grid; place-items:center; position:relative; overflow:hidden;
          background:#e9e2d2;
          font-family:'DM Sans',sans-serif; color:var(--ink); box-sizing:border-box;
        }
        .al-page *,.al-page *::before,.al-page *::after{box-sizing:border-box;}
        .al-page::before{content:"";position:absolute;inset:-10px;z-index:0;
          background:url("https://images.unsplash.com/photo-1520607162513-77705c0f0d4a?auto=format&fit=crop&w=1600&q=80") center/cover no-repeat;
          filter:blur(4px) saturate(85%) brightness(.72);transform:scale(1.03);}
        .al-page::after{content:"";position:absolute;inset:0;z-index:0;
          background:linear-gradient(180deg,rgba(20,28,48,.42),rgba(16,24,42,.52));}

        .al-shell{width:100%;max-width:1180px;min-height:700px;display:grid;grid-template-columns:1.05fr .95fr;border-radius:30px;overflow:hidden;position:relative;z-index:1;
          background:url("https://images.unsplash.com/photo-1520607162513-77705c0f0d4a?auto=format&fit=crop&w=1600&q=80") center/cover no-repeat;border:1px solid rgba(255,255,255,.9);box-shadow:0 30px 90px rgba(32,41,69,.18),0 8px 24px rgba(32,41,69,.08);}
        .al-visual{position:relative;overflow:hidden;padding:44px 44px 34px;display:flex;flex-direction:column;justify-content:space-between;color:#fff;background:#1a2847;isolation:isolate;}
        .al-visual::before{content:"";position:absolute;inset:-14px;z-index:-2;background:linear-gradient(160deg,rgba(12,20,40,.82),rgba(20,32,60,.74) 40%,rgba(10,18,36,.86)),url("https://images.unsplash.com/photo-1520607162513-77705c0f0d4a?auto=format&fit=crop&w=1600&q=80") center/cover no-repeat;filter:blur(4px);transform:scale(1.04);}
        .al-visual::after{content:"";position:absolute;inset:0;z-index:-1;
          background:radial-gradient(circle at 18% 18%, rgba(240,219,168,.28), transparent 28%), radial-gradient(circle at 78% 75%, rgba(216,180,106,.16), transparent 24%);}
        .al-wave{position:absolute;top:0;right:-2px;bottom:0;width:120px;height:100%;z-index:2;pointer-events:none;}
        .al-brand{display:flex;align-items:center;gap:14px;font:800 11px/1.5 'Manrope',sans-serif;letter-spacing:1.8px;text-transform:uppercase;color:#fff;}
        .al-brand-icon{width:52px;height:52px;display:grid;place-items:center;border-radius:16px;border:1px solid rgba(240,219,168,.45);background:rgba(240,219,168,.14);color:var(--gold-pale);flex-shrink:0;box-shadow:0 10px 24px rgba(0,0,0,.12);}
        .al-visual-copy{position:relative;z-index:3;max-width:470px;padding:40px 20px 30px 0;}
        .al-kicker{margin:0 0 18px;color:var(--gold-pale);font:800 12px/1.4 'Manrope',sans-serif;letter-spacing:2.4px;text-transform:uppercase;}
        .al-visual-copy h1{margin:0;font:800 clamp(38px,4.2vw,58px)/1.08 'Manrope',sans-serif;letter-spacing:-1.8px;color:#fff;}
        .al-visual-copy h1 span{color:var(--gold-pale);}
        .al-visual-copy p{margin:22px 0 0;max-width:420px;font-size:17px;line-height:1.85;color:#edf2fb;}
        .al-quote{margin-top:34px;padding:22px 0 0;border-top:1px solid rgba(240,219,168,.35);max-width:420px;}
        .al-quote p{margin:0;font-size:18px;line-height:1.75;color:#fff;font-weight:500;}
        .al-quote span{display:block;margin-top:12px;color:var(--gold-pale);font:700 12px/1.4 'Manrope',sans-serif;letter-spacing:1.4px;text-transform:uppercase;}
        .al-visual-foot{position:relative;z-index:3;display:flex;gap:26px;flex-wrap:wrap;color:#eef2fb;font-size:13px;font-weight:600;}
        .al-visual-foot span{display:flex;align-items:center;gap:10px;}
        .al-visual-foot svg{color:var(--gold-pale);}

        .al-form-panel{position:relative;padding:42px clamp(30px,4vw,58px) 30px;display:flex;flex-direction:column;justify-content:center;background:linear-gradient(180deg,rgba(244,241,235,.93) 0%,rgba(236,232,224,.94) 100%);min-width:0;width:100%;overflow:hidden;isolation:isolate;}
        
        .al-form-panel::before{content:"";position:absolute;inset:-10px;z-index:-2;background:url("https://images.unsplash.com/photo-1520607162513-77705c0f0d4a?auto=format&fit=crop&w=1600&q=80") center/cover no-repeat;filter:blur(8px) saturate(70%) brightness(.9);transform:scale(1.04);opacity:.22;}
        .al-form-panel::after{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(180deg,rgba(255,252,246,.84),rgba(244,240,232,.88));}
        .al-form-panel > *{position:relative;z-index:1;}
        .al-back{display:inline-flex;align-items:center;gap:8px;width:fit-content;color:#6a7488;font:700 12px/1 'DM Sans',sans-serif;text-decoration:none;margin-bottom:28px;transition:color .2s ease,transform .2s ease;}
        .al-back:hover{color:var(--navy);transform:translateX(-2px);}
        .al-mobile-brand{display:none;align-items:center;gap:12px;margin-bottom:24px;color:var(--navy);font:800 12px/1.4 'Manrope',sans-serif;letter-spacing:1px;}
        .al-mobile-brand .al-brand-icon{width:44px;height:44px;background:#f8f1df;border-color:#eadfca;color:#9a7838;box-shadow:none;}
        .al-form-wrap{width:100%;max-width:470px;margin:0 auto;}
        .al-form-kicker{margin:0 0 10px;color:#8a6830;font:800 12px/1.4 'Manrope',sans-serif;letter-spacing:2px;text-transform:uppercase;}
        .al-form-wrap h2{margin:0;color:var(--navy);font:800 clamp(34px,4vw,48px)/1.08 'Manrope',sans-serif;letter-spacing:-1.5px;}
        .al-form-wrap h2 span{color:var(--gold);}
        .al-subtitle{margin:16px 0 30px;color:#3f4a5e;font-size:16px;line-height:1.8;max-width:420px;}
        .al-form{display:flex;flex-direction:column;gap:10px;}
        .al-form label{color:#1b243d;font:700 14px/1.4 'DM Sans',sans-serif;margin-top:6px;}
        .al-input{display:flex;align-items:center;gap:12px;min-height:56px;padding:0 16px;border-radius:16px;border:1.5px solid #cfc6b2;background:rgba(255,255,255,.82);box-shadow:0 1px 2px rgba(32,41,69,.03);transition:border-color .2s ease,box-shadow .2s ease,transform .2s ease;}
        .al-input:focus-within{border-color:var(--gold);box-shadow:0 0 0 4px rgba(193,154,82,.12);}
        .al-input svg{color:#8a7650;flex-shrink:0;}
        .al-input input{width:100%;min-width:0;border:0;outline:none;background:transparent;color:var(--navy);font:500 16px/1.4 'DM Sans',sans-serif;padding:14px 0;}
        .al-input input::placeholder{color:#97a1b4;}
        .al-eye{border:0;background:transparent;padding:0;display:grid;place-items:center;color:#7b879b;cursor:pointer;}
        .al-eye:hover{color:var(--navy);}
        .al-forgot-row{display:flex;justify-content:flex-end;margin-top:4px;}
        .al-forgot{border:0;background:transparent;padding:0;color:#8c6b32;font:700 13px/1.4 'DM Sans',sans-serif;cursor:pointer;text-decoration:none;}
        .al-forgot:hover{color:var(--navy);text-decoration:underline;text-underline-offset:3px;}
        .al-submit{margin-top:16px;min-height:56px;border:0;border-radius:16px;padding:0 24px;display:inline-flex;align-items:center;justify-content:center;gap:12px;cursor:pointer;
          background:linear-gradient(135deg,#caa45a 0%,#b8883f 100%);color:#fff;font:800 16px/1 'DM Sans',sans-serif;letter-spacing:.2px;
          box-shadow:0 14px 28px rgba(184,136,63,.28);transition:transform .2s ease,box-shadow .2s ease,filter .2s ease;}
        .al-submit:hover{transform:translateY(-1px);box-shadow:0 18px 34px rgba(184,136,63,.34);filter:saturate(1.02);}
        .al-submit:disabled{opacity:.75;cursor:not-allowed;transform:none;}
        .al-notice{margin-top:16px;padding:14px 16px;border-radius:14px;background:#fff6f4;border:1px solid #f2d8d5;color:#a0443a;font-size:14px;line-height:1.6;}
        .al-security{margin-top:28px;display:flex;gap:12px;align-items:flex-start;color:#44506a;font-size:13px;line-height:1.75;}
        .al-security svg{color:#9a7838;flex-shrink:0;margin-top:2px;}
        .al-security strong{color:var(--navy);}
        .al-copyright{margin:28px 0 0;color:#5f6b80;font-size:12px;line-height:1.7;}

        /* entrance animations */
        @keyframes alPageIn{from{opacity:0;transform:translateY(28px) scale(.975);}to{opacity:1;transform:translateY(0) scale(1);}}
        @keyframes alFadeUp{from{opacity:0;transform:translateY(22px);}to{opacity:1;transform:translateY(0);}}
        @keyframes alFadeIn{from{opacity:0;}to{opacity:1;}}
        .al-shell{animation:alPageIn .75s cubic-bezier(.22,1,.36,1) both;}
        .al-brand{animation:alFadeUp .8s .12s cubic-bezier(.22,1,.36,1) both;}
        .al-visual-copy{animation:alFadeUp .85s .22s cubic-bezier(.22,1,.36,1) both;}
        .al-visual-foot{animation:alFadeIn .9s .45s ease both;}
        .al-form-wrap{animation:alFadeUp .8s .25s cubic-bezier(.22,1,.36,1) both;}
        .al-mobile-brand{animation:alFadeUp .7s .10s ease both;}
        .al-back{animation:alFadeIn .7s .08s ease both;}
        @media (prefers-reduced-motion: reduce){
          .al-shell,.al-brand,.al-visual-copy,.al-visual-foot,.al-form-wrap,.al-mobile-brand,.al-back{animation:none !important;transition:none !important;}
        }

        @media (max-width:980px){
          .al-shell{grid-template-columns:1fr 1fr;min-height:640px;}
          .al-visual{padding:34px 28px;}
          .al-visual-copy h1{font-size:42px;}
        }
        @media (max-width:860px){
          .al-page{padding:24px 18px;display:flex;justify-content:center;align-items:flex-start;min-height:100svh;overflow-y:auto;background:linear-gradient(180deg,rgba(20,30,55,.38),rgba(20,30,55,.62)),url("https://images.unsplash.com/photo-1520607162513-77705c0f0d4a?auto=format&fit=crop&w=1600&q=80") center/cover;}
          .al-page::before,.al-page::after{display:none;}
          .al-shell{max-width:560px;width:100%;margin:auto 0;min-height:auto;grid-template-columns:1fr;background:transparent;border:0;box-shadow:none;}
          .al-visual{display:none;}
          .al-form-panel{padding:28px 22px;border-radius:30px;background:rgba(27,39,66,.38);border:1px solid rgba(255,255,255,.28);box-shadow:0 24px 70px rgba(0,0,0,.28);backdrop-filter:blur(10px) saturate(110%);-webkit-backdrop-filter:blur(10px) saturate(110%);}
          .al-form-panel::before,.al-form-panel::after{display:none;}
          .al-back{color:#eef2fb;}
          .al-back:hover{color:#fff;}
          .al-mobile-brand{display:flex;color:#fff;}
          .al-mobile-brand .al-brand-icon{background:rgba(240,219,168,.14);border-color:rgba(240,219,168,.42);color:var(--gold-pale);}
          .al-form-kicker{color:var(--gold-pale);}
          .al-form-wrap h2,.al-form-wrap h2 span{color:#fff;}
          .al-subtitle{color:#e8edf7;}
          .al-form label{color:#f6f8fc;}
          .al-input{background:rgba(255,255,255,.1);border-color:rgba(255,255,255,.34);box-shadow:none;}
          .al-input:focus-within{border-color:rgba(240,219,168,.95);box-shadow:0 0 0 4px rgba(240,219,168,.14);}
          .al-input svg,.al-eye{color:#f0dba8;}
          .al-input input{color:#fff;}.al-input input::placeholder{color:rgba(255,255,255,.72);}
          .al-forgot{color:var(--gold-pale);}.al-forgot:hover{color:#fff;}
          .al-notice{background:rgba(120,32,28,.28);border-color:rgba(255,190,185,.35);color:#ffe8e6;}
          .al-security{color:#eef2fb;}.al-security strong{color:#fff;}.al-security svg{color:var(--gold-pale);}
          .al-copyright{color:rgba(255,255,255,.76);}
        }
        @media (max-width:520px){.al-page{padding:16px 12px;}.al-form-panel{padding:24px 18px;border-radius:26px;}.al-form-wrap h2{font-size:38px;}.al-submit{width:100%;}}
        @media (min-width:1200px){.al-page{padding:36px;}.al-shell{max-width:1280px;min-height:740px;grid-template-columns:1.08fr .92fr;}.al-visual{padding:52px 56px 40px;}.al-form-panel{padding:52px 72px 40px;}.al-visual-copy p,.al-quote p{font-size:18px;}}
      `}</style>

      <section className="al-shell">
        <aside className="al-visual" aria-label="Administrator portal visual">
          <svg className="al-wave" viewBox="0 0 120 800" preserveAspectRatio="none" aria-hidden="true">
            <path d="M120,0 L120,800 L48,800 C78,700 8,640 46,540 C84,440 16,360 54,260 C92,160 20,90 58,0 Z" fill="#fffaf2"/>
          </svg>

          <div className="al-brand">
            <span className="al-brand-icon"><Building2 size={24} /></span>
            <span>DPP INSTITUTE OF TECHNOLOGY</span>
          </div>

          <div className="al-visual-copy">
            <p className="al-kicker">ADMINISTRATOR PORTAL</p>
            <h1>Manage with <span>clarity.</span></h1>
            <p>Oversee academic operations, records, and campus workflows from one secure administrative workspace.</p>
            <div className="al-quote">
              <p>"Good administration creates the structure where students and faculty can do their best work."</p>
              <span>DPP Institute of Technology</span>
            </div>
          </div>

          <div className="al-visual-foot">
            <span><ShieldCheck size={16} /> Secure access</span>
            <span><Fingerprint size={16} /> Role-based portal</span>
          </div>
        </aside>

        <div className="al-form-panel">
          <Link className="al-back" to="/"><ArrowLeft size={16} /> Back to home</Link>

          <div className="al-mobile-brand">
            <span className="al-brand-icon"><Building2 size={22} /></span>
            <span>DPP INSTITUTE OF TECHNOLOGY</span>
          </div>

          <div className="al-form-wrap">
            <p className="al-form-kicker">ADMINISTRATOR PORTAL</p>
            <h2>Welcome <span>Admin.</span></h2>
            <p className="al-subtitle">Sign in to continue to the administration workspace.</p>

            <form className="al-form" onSubmit={handleSubmit} autoComplete="off">
              <label htmlFor="adminIdentifier">Administrator Username</label>
              <div className="al-input">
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

              <label htmlFor="adminPassword">Password</label>
              <div className="al-input">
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
                <button className="al-eye" type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "Hide password" : "Show password"}>
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              <div className="al-forgot-row">
                <Link to="/forgot-password" className="al-forgot">Forgot password?</Link>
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
          </div>

          <p className="al-copyright">© {new Date().getFullYear()} DPP Institute of Technology</p>
        </div>
      </section>
    </main>
  );
}
