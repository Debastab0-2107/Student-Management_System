/*
 * AFTER ADDING THE CSTF THING:
 * FACULTY LOGIN â€” COOKIE-BASED AUTHENTICATION
 *
 * 1. api.js obtains the CSRF token before sending the login request.
 * 2. Backend verifies the Faculty ID and password.
 * 3. Backend stores the JWT in the HttpOnly "sms_token" cookie.
 * 4. Frontend stores only faculty ID, role and password-change metadata.
 * 5. Frontend fetches the faculty profile to identify the faculty type.
 * 6. Permanent and Visiting Faculty are redirected to their respective dashboards.
 */import { useEffect, useState } from "react";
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
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Manrope:wght@400;500;600;700;800&display=swap');
        .pfl-page{--navy:#202945;--navy-deep:#16203a;--gold:#c19a52;--gold-soft:#d8b46a;--gold-pale:#f0dba8;--cream:#fbf7f0;--line:#e6dcc9;--ink:#202945;--muted:#5a657d;min-height:100svh;margin:0;padding:28px;display:grid;place-items:center;position:relative;overflow:hidden;background:linear-gradient(180deg,rgba(20,30,55,.40),rgba(20,30,55,.62)),url("https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=1600&q=80") center/cover no-repeat;font-family:'DM Sans',sans-serif;color:var(--ink);box-sizing:border-box;}
        .pfl-page *,.pfl-page *::before,.pfl-page *::after{box-sizing:border-box;}
        .pfl-page::before,.pfl-page::after{display:none;}
        .pfl-page::before{width:420px;height:420px;left:-120px;top:-120px;background:radial-gradient(circle at 30% 30%,rgba(216,180,106,.35),rgba(216,180,106,0));}
        .pfl-page::after{width:520px;height:520px;right:-160px;bottom:-180px;background:radial-gradient(circle at 30% 30%,rgba(43,58,102,.16),rgba(43,58,102,0));}
        .pfl-shell{width:100%;max-width:1180px;min-height:700px;display:grid;grid-template-columns:1.05fr .95fr;border-radius:30px;overflow:hidden;position:relative;z-index:1;background:linear-gradient(160deg,rgba(22,32,58,.25),rgba(32,41,69,.18)),url("https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=1600&q=80") center/cover no-repeat;border:1px solid rgba(255,255,255,.35);box-shadow:0 30px 90px rgba(32,41,69,.22);}
        .pfl-visual{position:relative;overflow:hidden;padding:44px 44px 34px;display:flex;flex-direction:column;justify-content:space-between;color:#fff;background:#1a2847;isolation:isolate;}
        .pfl-visual::before{content:"";position:absolute;inset:-14px;z-index:-2;background:linear-gradient(160deg,rgba(12,20,40,.82),rgba(20,32,60,.74) 40%,rgba(10,18,36,.86)),url("https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=1600&q=80") center/cover no-repeat;filter:blur(4px);transform:scale(1.04);}
        .pfl-visual::after{content:"";position:absolute;inset:0;z-index:-1;background:radial-gradient(circle at 18% 18%,rgba(240,219,168,.28),transparent 28%),radial-gradient(circle at 78% 75%,rgba(216,180,106,.16),transparent 24%);}
        .pfl-wave{position:absolute;top:0;right:-2px;bottom:0;width:120px;height:100%;z-index:2;pointer-events:none;}
        .pfl-brand{display:flex;align-items:center;gap:14px;font:800 11px/1.5 'Manrope',sans-serif;letter-spacing:1.8px;text-transform:uppercase;color:#fff;}
        .pfl-brand-icon{width:52px;height:52px;display:grid;place-items:center;border-radius:16px;border:1px solid rgba(240,219,168,.45);background:rgba(240,219,168,.14);color:var(--gold-pale);flex-shrink:0;box-shadow:0 10px 24px rgba(0,0,0,.12);}
        .pfl-visual-copy{position:relative;z-index:3;max-width:470px;padding:40px 20px 30px 0;}
        .pfl-kicker{margin:0 0 18px;color:var(--gold-pale);font:800 12px/1.4 'Manrope',sans-serif;letter-spacing:2.4px;text-transform:uppercase;}
        .pfl-visual-copy h2{margin:0;font:800 clamp(38px,4.2vw,58px)/1.08 'Manrope',sans-serif;letter-spacing:-1.8px;color:#fff;}
        .pfl-visual-copy h2 span{color:var(--gold-pale);}
        .pfl-visual-copy p{margin:22px 0 0;max-width:420px;font-size:17px;line-height:1.85;color:#edf2fb;}
        .pfl-quote{margin-top:34px;padding:22px 0 0;border-top:1px solid rgba(240,219,168,.35);max-width:420px;}
        .pfl-quote p{margin:0;font-size:18px;line-height:1.75;color:#fff;font-weight:500;}
        .pfl-quote span{display:block;margin-top:12px;color:var(--gold-pale);font:700 12px/1.4 'Manrope',sans-serif;letter-spacing:1.4px;text-transform:uppercase;}
        .pfl-visual-foot{position:relative;z-index:3;display:flex;gap:26px;flex-wrap:wrap;color:#eef2fb;font-size:13px;font-weight:600;}
        .pfl-visual-foot span{display:flex;align-items:center;gap:10px;}
        .pfl-visual-foot svg{color:var(--gold-pale);}

        .pfl-form-panel{padding:42px clamp(30px,4vw,58px) 30px;display:flex;flex-direction:column;justify-content:center;background:linear-gradient(180deg,#fffdf9 0%,#fffaf2 100%);min-width:0;width:100%;}

        .pfl-back{display:inline-flex;align-items:center;gap:8px;width:fit-content;color:#6a7488;font:700 12px/1 'DM Sans',sans-serif;text-decoration:none;margin-bottom:28px;transition:color .2s ease,transform .2s ease;}
        .pfl-back:hover{color:var(--navy);transform:translateX(-2px);}
        .pfl-mobile-brand{display:none;align-items:center;gap:12px;margin-bottom:24px;color:var(--navy);font:800 12px/1.4 'Manrope',sans-serif;letter-spacing:1px;}
        .pfl-mobile-brand .pfl-brand-icon{width:44px;height:44px;background:#f8f1df;border-color:#eadfca;color:#9a7838;box-shadow:none;}
        .pfl-form-wrap{width:100%;max-width:470px;margin:0 auto;}
        .pfl-form-kicker{margin:0 0 10px;color:#9a7838;font:800 12px/1.4 'Manrope',sans-serif;letter-spacing:2px;text-transform:uppercase;}
        .pfl-heading{margin:0;color:var(--navy);font:800 clamp(34px,4vw,48px)/1.08 'Manrope',sans-serif;letter-spacing:-1.5px;}
        .pfl-heading span{color:var(--gold);}
        .pfl-subtitle{margin:16px 0 30px;color:var(--muted);font-size:16px;line-height:1.8;max-width:420px;}
        .pfl-form{display:flex;flex-direction:column;gap:10px;}
        .pfl-label{color:var(--navy);font:700 14px/1.4 'DM Sans',sans-serif;margin-top:6px;}
        .pfl-input-wrap{display:flex;align-items:center;gap:12px;min-height:56px;padding:0 16px;border-radius:16px;border:1.5px solid #ddd3bf;background:#fff;box-shadow:0 1px 2px rgba(32,41,69,.03);transition:border-color .2s ease,box-shadow .2s ease;}
        .pfl-input-wrap:focus-within{border-color:var(--gold);box-shadow:0 0 0 4px rgba(193,154,82,.12);}
        .pfl-input-wrap svg{color:#8a7650;flex-shrink:0;}
        .pfl-input-wrap input{width:100%;min-width:0;border:0;outline:none;background:transparent;color:var(--navy);font:500 16px/1.4 'DM Sans',sans-serif;padding:14px 0;}
        .pfl-input-wrap input::placeholder{color:#97a1b4;}
        .pfl-password-toggle{border:0;background:transparent;padding:0;display:grid;place-items:center;color:#7b879b;cursor:pointer;}
        .pfl-password-toggle:hover{color:var(--navy);}
        .pfl-forgot-row{display:flex;justify-content:flex-end;margin-top:4px;}
        .pfl-forgot{border:0;background:transparent;padding:0;color:#8c6b32;font:700 13px/1.4 'DM Sans',sans-serif;cursor:pointer;text-decoration:none;}
        .pfl-forgot:hover{color:var(--navy);text-decoration:underline;text-underline-offset:3px;}
        .pfl-error{margin-top:10px;padding:14px 16px;border-radius:14px;background:#fff6f4;border:1px solid #f2d8d5;color:#a0443a;font-size:14px;line-height:1.6;display:flex;gap:10px;align-items:flex-start;}
        .pfl-submit{margin-top:16px;min-height:56px;border:0;border-radius:16px;padding:0 24px;display:inline-flex;align-items:center;justify-content:center;gap:12px;cursor:pointer;background:linear-gradient(135deg,#caa45a 0%,#b8883f 100%);color:#fff;font:800 16px/1 'DM Sans',sans-serif;box-shadow:0 14px 28px rgba(184,136,63,.28);transition:transform .2s ease,box-shadow .2s ease,filter .2s ease;}
        .pfl-submit:hover{transform:translateY(-1px);box-shadow:0 18px 34px rgba(184,136,63,.34);filter:saturate(1.02);}
        .pfl-submit:disabled{opacity:.75;cursor:not-allowed;transform:none;}
        .pfl-submit-arrow{display:grid;place-items:center;}
        .pfl-spinner{width:18px;height:18px;border:2px solid rgba(255,255,255,.35);border-top-color:#fff;border-radius:50%;animation:pflspin .8s linear infinite;}
        @keyframes pflspin{to{transform:rotate(360deg);}}
        .pfl-security{margin-top:28px;display:flex;gap:12px;align-items:flex-start;color:var(--muted);font-size:13px;line-height:1.75;}
        .pfl-security-icon{color:#9a7838;flex-shrink:0;margin-top:2px;display:grid;place-items:center;}
        .pfl-security strong{color:var(--navy);}
        .pfl-copyright{margin:28px 0 0;color:#7f8a9d;font-size:12px;line-height:1.7;}


        /* entrance animations */
        @keyframes pflPageIn{from{opacity:0;transform:translateY(28px) scale(.975);}to{opacity:1;transform:translateY(0) scale(1);}}
        @keyframes pflFadeUp{from{opacity:0;transform:translateY(22px);}to{opacity:1;transform:translateY(0);}}
        @keyframes pflFadeIn{from{opacity:0;}to{opacity:1;}}
        .pfl-shell{animation:pflPageIn .75s cubic-bezier(.22,1,.36,1) both;}
        .pfl-brand{animation:pflFadeUp .8s .12s cubic-bezier(.22,1,.36,1) both;}
        .pfl-visual-copy{animation:pflFadeUp .85s .22s cubic-bezier(.22,1,.36,1) both;}
        .pfl-visual-foot{animation:pflFadeIn .9s .45s ease both;}
        .pfl-form-wrap{animation:pflFadeUp .8s .25s cubic-bezier(.22,1,.36,1) both;}
        .pfl-mobile-brand{animation:pflFadeUp .7s .10s ease both;}
        .pfl-back{animation:pflFadeIn .7s .08s ease both;}
        @media (prefers-reduced-motion: reduce){
          .pfl-shell,.pfl-brand,.pfl-visual-copy,.pfl-visual-foot,.pfl-form-wrap,.pfl-mobile-brand,.pfl-back{animation:none !important;transition:none !important;}
        }

        @media (max-width:980px){.pfl-shell{grid-template-columns:1fr 1fr;min-height:640px;}.pfl-visual{padding:34px 28px;}.pfl-visual-copy h2{font-size:42px;}}
        @media (max-width:860px){
          .pfl-page{padding:24px 18px;display:flex;justify-content:center;align-items:flex-start;min-height:100svh;overflow-y:auto;background:linear-gradient(180deg,rgba(20,30,55,.38),rgba(20,30,55,.62)),url("https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=1600&q=80") center/cover;}
          .pfl-page::before,.pfl-page::after{display:none;}
          .pfl-shell{max-width:560px;width:100%;margin:auto 0;min-height:auto;grid-template-columns:1fr;background:transparent;border:0;box-shadow:none;}
          .pfl-visual{display:none;}
          .pfl-form-panel{padding:28px 22px;border-radius:30px;background:rgba(27,39,66,.38);border:1px solid rgba(255,255,255,.28);box-shadow:0 24px 70px rgba(0,0,0,.28);backdrop-filter:blur(10px) saturate(110%);-webkit-backdrop-filter:blur(10px) saturate(110%);}
          .pfl-back{color:#eef2fb;}.pfl-back:hover{color:#fff;}
          .pfl-mobile-brand{display:flex;color:#fff;}
          .pfl-mobile-brand .pfl-brand-icon{background:rgba(240,219,168,.14);border-color:rgba(240,219,168,.42);color:var(--gold-pale);}
          .pfl-form-kicker{color:var(--gold-pale);}
          .pfl-heading,.pfl-heading span{color:#fff;}
          .pfl-subtitle{color:#e8edf7;}
          .pfl-label{color:#f6f8fc;}
          .pfl-input-wrap{background:rgba(255,255,255,.1);border-color:rgba(255,255,255,.34);box-shadow:none;}
          .pfl-input-wrap:focus-within{border-color:rgba(240,219,168,.95);box-shadow:0 0 0 4px rgba(240,219,168,.14);}
          .pfl-input-wrap svg,.pfl-password-toggle{color:#f0dba8;}
          .pfl-input-wrap input{color:#fff;}.pfl-input-wrap input::placeholder{color:rgba(255,255,255,.72);}
          .pfl-forgot{color:var(--gold-pale);}.pfl-forgot:hover{color:#fff;}
          .pfl-error{background:rgba(120,32,28,.28);border-color:rgba(255,190,185,.35);color:#ffe8e6;}
          .pfl-security{color:#eef2fb;}.pfl-security strong{color:#fff;}.pfl-security-icon{color:var(--gold-pale);}
          .pfl-copyright{color:rgba(255,255,255,.76);}
        }
        @media (max-width:520px){.pfl-page{padding:16px 12px;}.pfl-form-panel{padding:24px 18px;border-radius:26px;}.pfl-heading{font-size:38px;}.pfl-submit{width:100%;}}
        @media (min-width:1200px){.pfl-page{padding:36px;}.pfl-shell{max-width:1280px;min-height:740px;grid-template-columns:1.08fr .92fr;}.pfl-visual{padding:52px 56px 40px;}.pfl-form-panel{padding:52px 72px 40px;}.pfl-visual-copy p{font-size:18px;}}
      `}</style>

      <section className="pfl-shell">
        <aside className="pfl-visual" aria-label="Faculty portal visual">
          <svg className="pfl-wave" viewBox="0 0 120 800" preserveAspectRatio="none" aria-hidden="true">
            <path d="M120,0 L120,800 L48,800 C78,700 8,640 46,540 C84,440 16,360 54,260 C92,160 20,90 58,0 Z" fill="#fffaf2"/>
          </svg>
          <div className="pfl-brand">
            <span className="pfl-brand-icon"><BookOpen size={22} /></span>
            <span>DPP INSTITUTE OF TECHNOLOGY</span>
          </div>

          <div className="pfl-visual-copy">
            <p className="pfl-kicker">THE ART OF TEACHING</p>
            <h2>Inspire minds.<br />Shape <span>futures.</span></h2>
            <p>Great educators don't just teach lessons â€” they open doors. Step into your workspace and continue making a difference.</p>
            <div className="pfl-quote">
              <p>"Education is the most powerful weapon which you can use to change the world."</p>
              <span>Sir Nelson Mandela</span>
            </div>
          </div>

          <div className="pfl-visual-foot">
            <span><CalendarDays size={16} /> Faculty workspace</span>
            <span><Landmark size={16} /> DPP Institute</span>
          </div>
        </aside>

        <div className="pfl-form-panel">
          <Link className="pfl-back" to="/"><ArrowLeft size={16} /><span>Back to home</span></Link>

          <div className="pfl-mobile-brand">
            <span className="pfl-brand-icon"><GraduationCap size={22} /></span>
            <span>DPP INSTITUTE OF TECHNOLOGY</span>
          </div>

          <div className="pfl-form-wrap">
            <p className="pfl-form-kicker">FACULTY PORTAL</p>
            <h1 className="pfl-heading">Welcome, <span>educator.</span></h1>
            <p className="pfl-subtitle">Sign in to access your faculty workspace and stay connected with your academic responsibilities.</p>

            <form onSubmit={handleSubmit} className="pfl-form" autoComplete="off">
              <label className="pfl-label" htmlFor="facultyId">Faculty ID</label>
              <div className="pfl-input-wrap">
                <Mail size={18} aria-hidden="true" />
                <input id="facultyId" name="facultyId" type="text" placeholder="Enter your faculty ID" value={identifier} onChange={(event) => { setIdentifier(event.target.value); setNotice(""); }} autoComplete="off" autoCapitalize="none" spellCheck={false} required disabled={loading} />
              </div>

              <label className="pfl-label" htmlFor="facultyPassword">Password</label>
              <div className="pfl-input-wrap">
                <LockKeyhole size={18} aria-hidden="true" />
                <input id="facultyPassword" name="password" type={showPassword ? "text" : "password"} placeholder="Enter your password" value={password} onChange={(event) => { setPassword(event.target.value); setNotice(""); }} autoComplete="new-password" spellCheck={false} required disabled={loading} />
                <button className="pfl-password-toggle" type="button" onClick={() => setShowPassword((current) => !current)} aria-label={showPassword ? "Hide password" : "Show password"} disabled={loading}>
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              <div className="pfl-forgot-row">
                <Link to="/faculty/forgot-password" className="pfl-forgot">Forgot password?</Link>
              </div>

              {notice && (<div className="pfl-error" role="alert"><AlertCircle size={17} /><span>{notice}</span></div>)}

              <button className="pfl-submit" type="submit" disabled={loading}>
                {loading ? (<><LoaderCircle size={18} className="pfl-spinner" style={{border:'none',animation:'pflspin .8s linear infinite'}} /><span>Verifying faculty...</span></>) : (<><span>Enter faculty portal</span><span className="pfl-submit-arrow"><ArrowRight size={18} /></span></>)}
              </button>
            </form>

            <div className="pfl-security">
              <span className="pfl-security-icon"><ShieldCheck size={17} /></span>
              <span><strong>Secure faculty access</strong><br />Your faculty account is protected by secure authentication.</span>
            </div>
          </div>

          <p className="pfl-copyright">Â© {new Date().getFullYear()} DPP Institute of Technology</p>
        </div>
      </section>
    </main>
  );
}

