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

export default function StudentLogin() {
  const navigate = useNavigate();

  const [studentId, setStudentId] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setStudentId("");
    setPassword("");
    setError("");
    setShowPassword(false);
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
    <main className="sl-page">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Manrope:wght@400;500;600;700;800&display=swap');
        .sl-page{--navy:#202945;--navy-deep:#16203a;--gold:#c19a52;--gold-soft:#d8b46a;--gold-pale:#f0dba8;--cream:#fbf7f0;--line:#e6dcc9;--ink:#202945;--muted:#5a657d;min-height:100svh;margin:0;padding:28px;display:grid;place-items:center;position:relative;overflow:hidden;background:linear-gradient(180deg,rgba(20,30,55,.40),rgba(20,30,55,.62)),url("https://t4.ftcdn.net/jpg/21/24/10/07/360_F_2124100748_6lEJyLgvf6QjXpLxPqKF7xXEMnU7wvJG.jpg") center/cover no-repeat;font-family:'DM Sans',sans-serif;color:var(--ink);box-sizing:border-box;}
        .sl-page *,.sl-page *::before,.sl-page *::after{box-sizing:border-box;}
        .sl-page::before,.sl-page::after{display:none;}
        .sl-page::before{width:420px;height:420px;left:-120px;top:-120px;background:radial-gradient(circle at 30% 30%,rgba(216,180,106,.35),rgba(216,180,106,0));}
        .sl-page::after{width:520px;height:520px;right:-160px;bottom:-180px;background:radial-gradient(circle at 30% 30%,rgba(43,58,102,.16),rgba(43,58,102,0));}
        .sl-shell{width:100%;max-width:1180px;min-height:700px;display:grid;grid-template-columns:1.05fr .95fr;border-radius:30px;overflow:hidden;position:relative;z-index:1;background:linear-gradient(160deg,rgba(22,32,58,.25),rgba(32,41,69,.18)),url("https://t4.ftcdn.net/jpg/21/24/10/07/360_F_2124100748_6lEJyLgvf6QjXpLxPqKF7xXEMnU7wvJG.jpg") center/cover no-repeat;border:1px solid rgba(255,255,255,.35);box-shadow:0 30px 90px rgba(32,41,69,.22);}
        .sl-visual{position:relative;overflow:hidden;padding:44px 44px 34px;display:flex;flex-direction:column;justify-content:space-between;color:#fff;background:#1a2847;isolation:isolate;}
        .sl-visual::before{content:"";position:absolute;inset:-14px;z-index:-2;background:linear-gradient(160deg,rgba(12,20,40,.82),rgba(20,32,60,.74) 40%,rgba(10,18,36,.86)),url("https://t4.ftcdn.net/jpg/21/24/10/07/360_F_2124100748_6lEJyLgvf6QjXpLxPqKF7xXEMnU7wvJG.jpg") center/cover no-repeat;filter:blur(4px);transform:scale(1.04);}
        .sl-visual::after{content:"";position:absolute;inset:0;z-index:-1;background:radial-gradient(circle at 18% 18%,rgba(240,219,168,.28),transparent 28%),radial-gradient(circle at 78% 75%,rgba(216,180,106,.16),transparent 24%);}
        .sl-wave{position:absolute;top:0;right:-2px;bottom:0;width:120px;height:100%;z-index:2;pointer-events:none;}
        .sl-brand{display:flex;align-items:center;gap:14px;font:800 11px/1.5 'Manrope',sans-serif;letter-spacing:1.8px;text-transform:uppercase;color:#fff;}
        .sl-brand-icon{width:52px;height:52px;display:grid;place-items:center;border-radius:16px;border:1px solid rgba(240,219,168,.45);background:rgba(240,219,168,.14);color:var(--gold-pale);flex-shrink:0;box-shadow:0 10px 24px rgba(0,0,0,.12);}
        .sl-visual-copy{position:relative;z-index:3;max-width:470px;padding:40px 20px 30px 0;}
        .sl-kicker{margin:0 0 18px;color:var(--gold-pale);font:800 12px/1.4 'Manrope',sans-serif;letter-spacing:2.4px;text-transform:uppercase;}
        .sl-visual-copy h2{margin:0;font:800 clamp(38px,4.2vw,58px)/1.08 'Manrope',sans-serif;letter-spacing:-1.8px;color:#fff;}
        .sl-visual-copy h2 span{color:var(--gold-pale);}
        .sl-visual-copy p{margin:22px 0 0;max-width:420px;font-size:17px;line-height:1.85;color:#edf2fb;}
        .sl-points{margin-top:30px;display:flex;flex-direction:column;gap:14px;max-width:420px;}
        .sl-point{display:flex;gap:12px;align-items:flex-start;color:#eef2fb;font-size:14px;line-height:1.7;}
        .sl-point-icon{width:34px;height:34px;display:grid;place-items:center;border-radius:10px;background:rgba(240,219,168,.14);border:1px solid rgba(240,219,168,.25);color:var(--gold-pale);flex-shrink:0;}
        .sl-visual-foot{position:relative;z-index:3;display:flex;gap:26px;flex-wrap:wrap;color:#eef2fb;font-size:13px;font-weight:600;}
        .sl-visual-foot span{display:flex;align-items:center;gap:10px;}
        .sl-visual-foot svg{color:var(--gold-pale);}

        .sl-form-panel{padding:42px clamp(30px,4vw,58px) 30px;display:flex;flex-direction:column;justify-content:center;background:linear-gradient(180deg,#fffdf9 0%,#fffaf2 100%);min-width:0;width:100%;}
        
        .sl-back{display:inline-flex;align-items:center;gap:8px;width:fit-content;color:#6a7488;font:700 12px/1 'DM Sans',sans-serif;text-decoration:none;margin-bottom:28px;transition:color .2s ease,transform .2s ease;}
        .sl-back:hover{color:var(--navy);transform:translateX(-2px);}
        .sl-mobile-brand{display:none;align-items:center;gap:12px;margin-bottom:24px;color:var(--navy);font:800 12px/1.4 'Manrope',sans-serif;letter-spacing:1px;}
        .sl-mobile-brand .sl-brand-icon{width:44px;height:44px;background:#f8f1df;border-color:#eadfca;color:#9a7838;box-shadow:none;}
        .sl-form-wrap{width:100%;max-width:470px;margin:0 auto;}
        .sl-form-kicker{margin:0 0 10px;color:#9a7838;font:800 12px/1.4 'Manrope',sans-serif;letter-spacing:2px;text-transform:uppercase;}
        .sl-heading{margin:0;color:var(--navy);font:800 clamp(34px,4vw,48px)/1.08 'Manrope',sans-serif;letter-spacing:-1.5px;}
        .sl-heading span{color:var(--gold);}
        .sl-subtitle{margin:16px 0 30px;color:var(--muted);font-size:16px;line-height:1.8;max-width:420px;}
        .sl-form{display:flex;flex-direction:column;gap:10px;}
        .sl-label{color:var(--navy);font:700 14px/1.4 'DM Sans',sans-serif;margin-top:6px;}
        .sl-input-wrap{display:flex;align-items:center;gap:12px;min-height:56px;padding:0 16px;border-radius:16px;border:1.5px solid #ddd3bf;background:#fff;box-shadow:0 1px 2px rgba(32,41,69,.03);transition:border-color .2s ease,box-shadow .2s ease;}
        .sl-input-wrap:focus-within{border-color:var(--gold);box-shadow:0 0 0 4px rgba(193,154,82,.12);}
        .sl-input-wrap svg{color:#8a7650;flex-shrink:0;}
        .sl-input-wrap input{width:100%;min-width:0;border:0;outline:none;background:transparent;color:var(--navy);font:500 16px/1.4 'DM Sans',sans-serif;padding:14px 0;}
        .sl-input-wrap input::placeholder{color:#97a1b4;}
        .sl-password-toggle{border:0;background:transparent;padding:0;display:grid;place-items:center;color:#7b879b;cursor:pointer;}
        .sl-password-toggle:hover{color:var(--navy);}
        .sl-forgot-row{display:flex;justify-content:flex-end;margin-top:4px;}
        .sl-forgot{border:0;background:transparent;padding:0;color:#8c6b32;font:700 13px/1.4 'DM Sans',sans-serif;cursor:pointer;text-decoration:none;}
        .sl-forgot:hover{color:var(--navy);text-decoration:underline;text-underline-offset:3px;}
        .sl-error{margin-top:10px;padding:14px 16px;border-radius:14px;background:#fff6f4;border:1px solid #f2d8d5;color:#a0443a;font-size:14px;line-height:1.6;display:flex;gap:10px;align-items:flex-start;}
        .sl-submit{margin-top:16px;min-height:56px;border:0;border-radius:16px;padding:0 24px;display:inline-flex;align-items:center;justify-content:center;gap:12px;cursor:pointer;background:linear-gradient(135deg,#caa45a 0%,#b8883f 100%);color:#fff;font:800 16px/1 'DM Sans',sans-serif;box-shadow:0 14px 28px rgba(184,136,63,.28);transition:transform .2s ease,box-shadow .2s ease,filter .2s ease;}
        .sl-submit:hover{transform:translateY(-1px);box-shadow:0 18px 34px rgba(184,136,63,.34);filter:saturate(1.02);}
        .sl-submit:disabled{opacity:.75;cursor:not-allowed;transform:none;}
        .sl-submit-arrow{display:grid;place-items:center;}
        .sl-spinner{width:18px;height:18px;border:2px solid rgba(255,255,255,.35);border-top-color:#fff;border-radius:50%;animation:slspin .8s linear infinite;}
        @keyframes slspin{to{transform:rotate(360deg);}}
        .sl-security{margin-top:28px;display:flex;gap:12px;align-items:flex-start;color:var(--muted);font-size:13px;line-height:1.75;}
        .sl-security-icon{color:#9a7838;flex-shrink:0;margin-top:2px;display:grid;place-items:center;}
        .sl-security strong{color:var(--navy);}
        .sl-copyright{margin:28px 0 0;color:#7f8a9d;font-size:12px;line-height:1.7;}


        /* entrance animations */
        @keyframes slPageIn{from{opacity:0;transform:translateY(28px) scale(.975);}to{opacity:1;transform:translateY(0) scale(1);}}
        @keyframes slFadeUp{from{opacity:0;transform:translateY(22px);}to{opacity:1;transform:translateY(0);}}
        @keyframes slFadeIn{from{opacity:0;}to{opacity:1;}}
        .sl-shell{animation:slPageIn .75s cubic-bezier(.22,1,.36,1) both;}
        .sl-brand{animation:slFadeUp .8s .12s cubic-bezier(.22,1,.36,1) both;}
        .sl-visual-copy{animation:slFadeUp .85s .22s cubic-bezier(.22,1,.36,1) both;}
        .sl-visual-foot{animation:slFadeIn .9s .45s ease both;}
        .sl-form-wrap{animation:slFadeUp .8s .25s cubic-bezier(.22,1,.36,1) both;}
        .sl-mobile-brand{animation:slFadeUp .7s .10s ease both;}
        .sl-back{animation:slFadeIn .7s .08s ease both;}
        @media (prefers-reduced-motion: reduce){
          .sl-shell,.sl-brand,.sl-visual-copy,.sl-visual-foot,.sl-form-wrap,.sl-mobile-brand,.sl-back{animation:none !important;transition:none !important;}
        }

        @media (max-width:980px){.sl-shell{grid-template-columns:1fr 1fr;min-height:640px;}.sl-visual{padding:34px 28px;}.sl-visual-copy h2{font-size:42px;}}
        @media (max-width:860px){
          .sl-page{padding:24px 18px;display:flex;justify-content:center;align-items:flex-start;min-height:100svh;overflow-y:auto;background:linear-gradient(180deg,rgba(20,30,55,.38),rgba(20,30,55,.62)),url("https://t4.ftcdn.net/jpg/21/24/10/07/360_F_2124100748_6lEJyLgvf6QjXpLxPqKF7xXEMnU7wvJG.jpg") center/cover;}
          .sl-page::before,.sl-page::after{display:none;}
          .sl-shell{max-width:560px;width:100%;margin:auto 0;min-height:auto;grid-template-columns:1fr;background:transparent;border:0;box-shadow:none;}
          .sl-visual{display:none;}
          .sl-form-panel{padding:28px 22px;border-radius:30px;background:rgba(27,39,66,.38);border:1px solid rgba(255,255,255,.28);box-shadow:0 24px 70px rgba(0,0,0,.28);backdrop-filter:blur(10px) saturate(110%);-webkit-backdrop-filter:blur(10px) saturate(110%);}
          .sl-back{color:#eef2fb;}.sl-back:hover{color:#fff;}
          .sl-mobile-brand{display:flex;color:#fff;}
          .sl-mobile-brand .sl-brand-icon{background:rgba(240,219,168,.14);border-color:rgba(240,219,168,.42);color:var(--gold-pale);}
          .sl-form-kicker{color:var(--gold-pale);}
          .sl-heading,.sl-heading span{color:#fff;}
          .sl-subtitle{color:#e8edf7;}
          .sl-label{color:#f6f8fc;}
          .sl-input-wrap{background:rgba(255,255,255,.1);border-color:rgba(255,255,255,.34);box-shadow:none;}
          .sl-input-wrap:focus-within{border-color:rgba(240,219,168,.95);box-shadow:0 0 0 4px rgba(240,219,168,.14);}
          .sl-input-wrap svg,.sl-password-toggle{color:#f0dba8;}
          .sl-input-wrap input{color:#fff;}.sl-input-wrap input::placeholder{color:rgba(255,255,255,.72);}
          .sl-forgot{color:var(--gold-pale);}.sl-forgot:hover{color:#fff;}
          .sl-error{background:rgba(120,32,28,.28);border-color:rgba(255,190,185,.35);color:#ffe8e6;}
          .sl-security{color:#eef2fb;}.sl-security strong{color:#fff;}.sl-security-icon{color:var(--gold-pale);}
          .sl-copyright{color:rgba(255,255,255,.76);}
        }
        @media (max-width:520px){.sl-page{padding:16px 12px;}.sl-form-panel{padding:24px 18px;border-radius:26px;}.sl-heading{font-size:38px;}.sl-submit{width:100%;}}
        @media (min-width:1200px){.sl-page{padding:36px;}.sl-shell{max-width:1280px;min-height:740px;grid-template-columns:1.08fr .92fr;}.sl-visual{padding:52px 56px 40px;}.sl-form-panel{padding:52px 72px 40px;}.sl-visual-copy p{font-size:18px;}}
      `}</style>

      <section className="sl-shell">
        <aside className="sl-visual" aria-label="Student portal visual">
          <svg className="sl-wave" viewBox="0 0 120 800" preserveAspectRatio="none" aria-hidden="true">
            <path d="M120,0 L120,800 L48,800 C78,700 8,640 46,540 C84,440 16,360 54,260 C92,160 20,90 58,0 Z" fill="#fffaf2"/>
          </svg>
          <div className="sl-brand">
            <span className="sl-brand-icon"><GraduationCap size={24} /></span>
            <span>DPP INSTITUTE OF TECHNOLOGY</span>
          </div>

          <div className="sl-visual-copy">
            <p className="sl-kicker"><Sparkles size={14} style={{verticalAlign:'-2px'}} /> YOUR ACADEMIC JOURNEY</p>
            <h2>Your future<br />starts <span>here.</span></h2>
            <p>Every achievement begins with a step forward. Access your academic world and keep moving toward your goals.</p>
            <div className="sl-points">
              <div className="sl-point"><span className="sl-point-icon"><BookOpen size={16} /></span><span>Access courses, routines, and academic resources in one place.</span></div>
              <div className="sl-point"><span className="sl-point-icon"><Award size={16} /></span><span>Track results, attendance, and progress with confidence.</span></div>
              <div className="sl-point"><span className="sl-point-icon"><CheckCircle2 size={16} /></span><span>Stay connected with notices and campus updates.</span></div>
            </div>
          </div>

          <div className="sl-visual-foot">
            <span><ShieldCheck size={16} /> Secure access</span>
            <span><GraduationCap size={16} /> Student portal</span>
          </div>
        </aside>

        <div className="sl-form-panel">
          <Link className="sl-back" to="/"><ArrowLeft size={16} /><span>Back to home</span></Link>

          <div className="sl-mobile-brand">
            <span className="sl-brand-icon"><GraduationCap size={22} /></span>
            <span>DPP Institute of Technology</span>
          </div>

          <div className="sl-form-wrap">
            <p className="sl-form-kicker">STUDENT PORTAL</p>
            <h1 className="sl-heading">Welcome <span>back.</span></h1>
            <p className="sl-subtitle">Your academic journey, all in one place. Sign in to access your student profile, academic information, and campus services.</p>

            <form onSubmit={handleSubmit} className="sl-form" autoComplete="off">
              <label className="sl-label" htmlFor="studentId">Student ID</label>
              <div className="sl-input-wrap">
                <UserRound size={18} aria-hidden="true" />
                <input id="studentId" name="studentId" type="text" placeholder="Enter your student ID" value={studentId} onChange={(event) => setStudentId(event.target.value)} autoComplete="off" autoCapitalize="none" spellCheck={false} required disabled={loading} />
              </div>

              <label className="sl-label" htmlFor="studentPassword">Password</label>
              <div className="sl-input-wrap">
                <LockKeyhole size={18} aria-hidden="true" />
                <input id="studentPassword" name="password" type={showPassword ? "text" : "password"} placeholder="Enter your password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="new-password" spellCheck={false} required disabled={loading} />
                <button className="sl-password-toggle" type="button" onClick={() => setShowPassword((current) => !current)} aria-label={showPassword ? "Hide password" : "Show password"} disabled={loading}>
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              <div className="sl-forgot-row">
                <Link to="/student/forgot-password" className="sl-forgot">Forgot password?</Link>
              </div>

              {error && (<div className="sl-error" role="alert"><ShieldCheck size={17} /><span>{error}</span></div>)}

              <button className="sl-submit" type="submit" disabled={loading}>
                {loading ? (<><span className="sl-spinner" /><span>Signing you in...</span></>) : (<><span>Sign in to your account</span><span className="sl-submit-arrow"><ArrowRight size={18} /></span></>)}
              </button>
            </form>

            <div className="sl-security">
              <span className="sl-security-icon"><ShieldCheck size={17} /></span>
              <span><strong>Secure student access</strong><br />Your account is protected by secure authentication.</span>
            </div>
          </div>

          <p className="sl-copyright">© {new Date().getFullYear()} DPP Institute of Technology. All rights reserved.</p>
        </div>
      </section>
    </main>
  );
}
