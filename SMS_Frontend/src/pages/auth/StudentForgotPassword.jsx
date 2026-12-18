import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  GraduationCap,
  KeyRound,
  Mail,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  UserRound,
} from "lucide-react";
import { requestStudentPasswordReset } from "../../services/auth";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const SUCCESS_MESSAGE =
  "If your Student ID and registered email address match our records, a password reset link has been sent to your email address. Please check your inbox.";

function describeRequestError(error) {
  if (!error.response) {
    return "Cannot connect to the server. Please check that the backend is running.";
  }

  if (error.response.status === 403) {
    return "Your session expired. Please refresh the page and try again.";
  }

  if (error.response.status === 400) {
    return "Please check the Student ID and email address you entered.";
  }

  return "Unable to send the reset link right now. Please try again later.";
}

export default function StudentForgotPassword() {
  const [studentId, setStudentId] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    if (loading) return;

    setError("");

    const cleanStudentId = studentId.trim();
    const cleanEmail = email.trim();

    if (!cleanStudentId) {
      setError("Please enter your Student ID.");
      return;
    }

    if (!cleanEmail) {
      setError("Please enter your registered email address.");
      return;
    }

    if (!EMAIL_PATTERN.test(cleanEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    setLoading(true);

    try {
      await requestStudentPasswordReset({
        studentId: cleanStudentId,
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
    setStudentId("");
    setEmail("");
    setError("");
    setSubmitted(false);
  }

  return (
    <main className="sfp-page">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Manrope:wght@400;500;600;700;800&display=swap');
        .sfp-page{--navy:#202945;--navy-deep:#16203a;--gold:#c19a52;--gold-pale:#f0dba8;--gold-deep:#8a6830;--cream:#fffdf9;--line:#e6dcc9;--ink:#202945;--muted:#5a657d;min-height:100svh;margin:0;padding:clamp(16px,2.5vw,28px);display:grid;place-items:center;position:relative;overflow-x:hidden;overflow-y:auto;background:linear-gradient(180deg,rgba(20,30,55,.44),rgba(20,30,55,.64)),url("https://t4.ftcdn.net/jpg/21/24/10/07/360_F_2124100748_6lEJyLgvf6QjXpLxPqKF7xXEMnU7wvJG.jpg") center/cover no-repeat;font-family:'DM Sans',sans-serif;color:var(--ink);box-sizing:border-box;}
        .sfp-page *,.sfp-page *::before,.sfp-page *::after{box-sizing:border-box;}
        .sfp-shell{width:min(1020px,100%);display:grid;grid-template-columns:1fr 1fr;position:relative;z-index:1;border-radius:28px;overflow:hidden;border:1px solid rgba(255,255,255,.45);box-shadow:0 30px 90px rgba(16,24,44,.28);animation:sfpIn .7s cubic-bezier(.22,1,.36,1) both;}
        .sfp-visual{position:relative;overflow:hidden;padding:38px 36px 30px;display:flex;flex-direction:column;justify-content:space-between;gap:30px;color:#fff;background:linear-gradient(160deg,rgba(12,20,40,.86),rgba(20,32,60,.74)),url("https://t4.ftcdn.net/jpg/21/24/10/07/360_F_2124100748_6lEJyLgvf6QjXpLxPqKF7xXEMnU7wvJG.jpg") center/cover no-repeat;isolation:isolate;}
        .sfp-visual::after{content:"";position:absolute;inset:0;z-index:-1;background:radial-gradient(circle at 18% 16%,rgba(240,219,168,.24),transparent 30%),radial-gradient(circle at 80% 76%,rgba(43,58,102,.3),transparent 28%);}
        .sfp-brand{display:flex;align-items:center;gap:12px;font:800 11px/1.5 'Manrope',sans-serif;letter-spacing:1.6px;text-transform:uppercase;color:#fff;}
        .sfp-brand-icon{width:46px;height:46px;display:grid;place-items:center;border-radius:14px;border:1px solid rgba(240,219,168,.45);background:rgba(240,219,168,.14);color:var(--gold-pale);flex-shrink:0;}
        .sfp-visual-copy{max-width:400px;}
        .sfp-kicker{margin:0 0 14px;color:var(--gold-pale);font:800 12px/1.4 'Manrope',sans-serif;letter-spacing:2.2px;text-transform:uppercase;}
        .sfp-visual-copy h2{margin:0;font:800 clamp(32px,3.6vw,48px)/1.1 'Manrope',sans-serif;letter-spacing:-1.4px;color:#fff;}
        .sfp-visual-copy h2 span{color:var(--gold-pale);}
        .sfp-visual-copy p{margin:18px 0 0;font-size:16px;line-height:1.8;color:#edf2fb;}
        .sfp-steps{margin-top:24px;display:flex;flex-direction:column;gap:12px;}
        .sfp-step{display:flex;gap:11px;align-items:flex-start;font-size:14px;line-height:1.6;color:#eef2fb;}
        .sfp-step-icon{width:30px;height:30px;display:grid;place-items:center;border-radius:9px;background:rgba(240,219,168,.14);border:1px solid rgba(240,219,168,.25);color:var(--gold-pale);flex-shrink:0;}
        .sfp-visual-foot{display:flex;gap:20px;flex-wrap:wrap;color:#eef2fb;font-size:13px;font-weight:600;}
        .sfp-visual-foot span{display:flex;align-items:center;gap:8px;}
        .sfp-visual-foot svg{color:var(--gold-pale);}

        .sfp-panel{padding:34px clamp(26px,3.6vw,48px) 28px;display:flex;flex-direction:column;justify-content:center;background:linear-gradient(180deg,#fffdf9 0%,#fffaf2 100%);min-width:0;}
        .sfp-back{display:inline-flex;align-items:center;gap:8px;width:fit-content;color:#6a7488;font:700 12px/1 'DM Sans',sans-serif;text-decoration:none;margin-bottom:24px;transition:color .2s ease,transform .2s ease;}
        .sfp-back:hover{color:var(--navy);transform:translateX(-2px);}
        .sfp-form-wrap{width:100%;max-width:430px;margin:0 auto;}
        .sfp-icon-badge{width:54px;height:54px;display:grid;place-items:center;border-radius:16px;background:#f8f1df;border:1px solid #eadfca;color:var(--gold-deep);margin-bottom:16px;box-shadow:0 10px 22px rgba(32,41,69,.08);}
        .sfp-kicker-form{margin:0 0 8px;color:#9a7838;font:800 12px/1.4 'Manrope',sans-serif;letter-spacing:2px;text-transform:uppercase;}
        .sfp-heading{margin:0;color:var(--navy);font:800 clamp(30px,3.2vw,40px)/1.12 'Manrope',sans-serif;letter-spacing:-1.2px;}
        .sfp-heading span{color:var(--gold);}
        .sfp-subtitle{margin:14px 0 24px;color:var(--muted);font-size:15px;line-height:1.75;max-width:410px;}
        .sfp-form{display:flex;flex-direction:column;gap:10px;}
        .sfp-label{color:var(--navy);font:700 13px/1.4 'DM Sans',sans-serif;margin-top:6px;}
        .sfp-input-wrap{display:flex;align-items:center;gap:12px;min-height:54px;padding:0 15px;border-radius:15px;border:1.5px solid #ddd3bf;background:#fff;box-shadow:0 1px 2px rgba(32,41,69,.03);transition:border-color .2s ease,box-shadow .2s ease;}
        .sfp-input-wrap:focus-within{border-color:var(--gold);box-shadow:0 0 0 4px rgba(193,154,82,.13);}
        .sfp-input-wrap svg{color:#8a7650;flex-shrink:0;}
        .sfp-input-wrap input{width:100%;min-width:0;border:0;outline:none;background:transparent;color:var(--navy);font:500 15px/1.4 'DM Sans',sans-serif;padding:13px 0;}
        .sfp-input-wrap input::placeholder{color:#97a1b4;}
        .sfp-submit{margin-top:16px;min-height:54px;border:0;border-radius:15px;padding:0 22px;display:inline-flex;align-items:center;justify-content:center;gap:11px;cursor:pointer;background:linear-gradient(135deg,#caa45a 0%,#b8883f 100%);color:#fff;font:800 15px/1 'DM Sans',sans-serif;box-shadow:0 14px 28px rgba(184,136,63,.26);transition:transform .2s ease,box-shadow .2s ease,filter .2s ease;}
        .sfp-submit:hover:not(:disabled){transform:translateY(-1px);box-shadow:0 18px 34px rgba(184,136,63,.34);filter:saturate(1.03);}
        .sfp-submit:disabled{opacity:.75;cursor:not-allowed;transform:none;}
        .sfp-secondary{display:inline-flex;align-items:center;justify-content:center;gap:9px;min-height:46px;margin-top:12px;padding:0 18px;border-radius:13px;border:1.5px solid #ddd3bf;background:#fff;color:var(--navy);font:700 13px/1 'DM Sans',sans-serif;text-decoration:none;cursor:pointer;transition:border-color .2s ease,background .2s ease;}
        .sfp-secondary:hover:not(:disabled){border-color:var(--gold);background:#fffaf0;}
        .sfp-secondary:disabled{opacity:.7;cursor:not-allowed;}
        .sfp-error{margin-top:14px;padding:13px 15px;border-radius:13px;background:#fff6f4;border:1px solid #f2d8d5;color:#a0443a;font-size:14px;line-height:1.6;display:flex;gap:9px;align-items:flex-start;}
        .sfp-success{margin-top:6px;padding:20px;border-radius:17px;background:#fffaf0;border:1px solid #eadfca;box-shadow:0 12px 28px rgba(32,41,69,.1);}
        .sfp-success-head{display:flex;align-items:center;gap:10px;font:800 16px/1.3 'DM Sans',sans-serif;color:#6b5527;margin-bottom:8px;}
        .sfp-success p{margin:0;font-size:14px;line-height:1.75;color:#7a6841;}
        .sfp-security{margin-top:22px;display:flex;gap:10px;align-items:flex-start;color:var(--muted);font-size:12px;line-height:1.65;}
        .sfp-security svg{color:#9a7838;flex-shrink:0;margin-top:2px;}
        .sfp-security strong{color:var(--navy);}
        .sfp-spinner{width:18px;height:18px;border:2px solid rgba(255,255,255,.35);border-top-color:#fff;border-radius:50%;animation:sfpSpin .8s linear infinite;}
        @keyframes sfpSpin{to{transform:rotate(360deg);}}
        @keyframes sfpIn{from{opacity:0;transform:translateY(22px) scale(.985);}to{opacity:1;transform:translateY(0) scale(1);}}
        @media (prefers-reduced-motion:reduce){.sfp-shell{animation:none !important;transition:none !important;}.sfp-spinner{animation-duration:1.6s;}}
        @media (max-width:820px){
          .sfp-shell{grid-template-columns:1fr;max-width:560px;}
          .sfp-visual{display:none;}
          .sfp-panel{padding:28px 22px;border-radius:28px;background:rgba(27,39,66,.42);border:1px solid rgba(255,255,255,.28);box-shadow:0 24px 70px rgba(0,0,0,.28);backdrop-filter:blur(10px) saturate(110%);-webkit-backdrop-filter:blur(10px) saturate(110%);}
          .sfp-back{color:#eef2fb;}.sfp-back:hover{color:#fff;}
          .sfp-kicker-form{color:var(--gold-pale);}.sfp-heading,.sfp-heading span{color:#fff;}.sfp-subtitle{color:#e8edf7;}
          .sfp-label{color:#f6f8fc;}.sfp-input-wrap{background:rgba(255,255,255,.1);border-color:rgba(255,255,255,.34);box-shadow:none;}
          .sfp-input-wrap:focus-within{border-color:rgba(240,219,168,.95);box-shadow:0 0 0 4px rgba(240,219,168,.14);}
          .sfp-input-wrap svg{color:#f0dba8;}.sfp-input-wrap input{color:#fff;}.sfp-input-wrap input::placeholder{color:rgba(255,255,255,.72);}
          .sfp-secondary{background:rgba(255,255,255,.1);border-color:rgba(255,255,255,.34);color:#fff;}
          .sfp-error{background:rgba(120,32,28,.28);border-color:rgba(255,190,185,.35);color:#ffe8e6;}
          .sfp-security{color:#eef2fb;}.sfp-security strong{color:#fff;}.sfp-security svg{color:var(--gold-pale);}
        }
        @media (max-width:520px){.sfp-page{padding:14px 10px;}.sfp-panel{padding:24px 18px;border-radius:24px;}.sfp-heading{font-size:32px;}.sfp-submit,.sfp-secondary{width:100%;}}
      `}</style>

      <section className="sfp-shell">
        <aside className="sfp-visual" aria-label="Student account recovery">
          <div className="sfp-brand">
            <span className="sfp-brand-icon"><GraduationCap size={22} /></span>
            <span>DPP Institute of Technology</span>
          </div>

          <div className="sfp-visual-copy">
            <p className="sfp-kicker"><Sparkles size={14} style={{ verticalAlign: "-2px" }} /> STUDENT ACCOUNT RECOVERY</p>
            <h2>Reset your <span>password.</span></h2>
            <p>Enter your Student ID and registered email address. We’ll send a secure reset link only if both details match your account.</p>
            <div className="sfp-steps">
              <div className="sfp-step"><span className="sfp-step-icon"><UserRound size={15} /></span><span>Confirm your Student ID and registered email.</span></div>
              <div className="sfp-step"><span className="sfp-step-icon"><Mail size={15} /></span><span>Open the reset link from your inbox.</span></div>
              <div className="sfp-step"><span className="sfp-step-icon"><KeyRound size={15} /></span><span>Choose a new password and sign in again.</span></div>
            </div>
          </div>

          <div className="sfp-visual-foot">
            <span><ShieldCheck size={15} /> Secure reset link</span>
            <span><GraduationCap size={15} /> Student portal</span>
          </div>
        </aside>

        <div className="sfp-panel">
          <Link className="sfp-back" to="/login/student"><ArrowLeft size={16} /><span>Back to Student Login</span></Link>

          <div className="sfp-form-wrap">
            <div className="sfp-icon-badge"><KeyRound size={23} /></div>
            <p className="sfp-kicker-form">PASSWORD HELP</p>
            <h1 className="sfp-heading">Forgot <span>password?</span></h1>
            <p className="sfp-subtitle">Provide both details below. For privacy, we won’t reveal which one is incorrect.</p>

            {!submitted ? (
              <form className="sfp-form" onSubmit={handleSubmit} autoComplete="off">
                <label className="sfp-label" htmlFor="sfpStudentId">Student ID</label>
                <div className="sfp-input-wrap">
                  <UserRound size={18} aria-hidden="true" />
                  <input
                    id="sfpStudentId"
                    name="studentId"
                    type="text"
                    placeholder="Enter your Student ID"
                    value={studentId}
                    onChange={(event) => { setStudentId(event.target.value); setError(""); }}
                    autoComplete="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    required
                    disabled={loading}
                  />
                </div>

                <label className="sfp-label" htmlFor="sfpEmail">Registered email address</label>
                <div className="sfp-input-wrap">
                  <Mail size={18} aria-hidden="true" />
                  <input
                    id="sfpEmail"
                    name="email"
                    type="email"
                    placeholder="Enter your registered email"
                    value={email}
                    onChange={(event) => { setEmail(event.target.value); setError(""); }}
                    autoComplete="email"
                    spellCheck={false}
                    required
                    disabled={loading}
                  />
                </div>

                {error && (<div className="sfp-error" role="alert"><ShieldCheck size={17} /><span>{error}</span></div>)}

                <button className="sfp-submit" type="submit" disabled={loading}>
                  {loading ? (<><span className="sfp-spinner" /><span>Sending reset link...</span></>) : (<><span>Send Reset Link</span><ArrowRight size={18} /></>)}
                </button>
              </form>
            ) : (
              <div className="sfp-success" role="status">
                <div className="sfp-success-head"><CheckCircle2 size={19} /> Check your inbox</div>
                <p>{SUCCESS_MESSAGE}</p>
                <button className="sfp-secondary" type="button" onClick={handleSendAnother} disabled={loading}>
                  <RotateCcw size={15} /> Send another link
                </button>
              </div>
            )}

            <div className="sfp-security">
              <ShieldCheck size={16} />
              <span><strong>Privacy note</strong><br />The response is the same whether or not the details match an account.</span>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
