import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  LockKeyhole,
  Mail,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";
import { resetStudentPassword, resetFacultyPassword } from "../../services/auth";

const PASSWORD_RULES = [
  { label: "At least 8 characters", test: (value) => value.length >= 8 },
  { label: "At least one uppercase letter (A-Z)", test: (value) => /[A-Z]/.test(value) },
  { label: "At least one lowercase letter (a-z)", test: (value) => /[a-z]/.test(value) },
  { label: "At least one number (0-9)", test: (value) => /[0-9]/.test(value) },
  { label: "At least one special character from @ . - _", test: (value) => /[@._-]/.test(value) },
];

const INVALID_LINK_MESSAGE =
  "This password reset link is invalid or has expired. Please request a new password reset link.";

function describeResetError(error) {
  if (!error.response) {
    return "Cannot connect to the server. Please check that the backend is running.";
  }

  if (error.response.status === 400 || error.response.status === 404) {
    return INVALID_LINK_MESSAGE;
  }

  if (error.response.status === 403) {
    return "Your session expired. Please refresh this page and try again.";
  }

  return "Unable to reset your password right now. Please try again later.";
}

export default function ResetPassword({ mode = "faculty" }) {
  const isStudent = mode === "student";
  const config = isStudent
    ? {
        roleLabel: "STUDENT PASSWORD RESET",
        kicker: "STUDENT ACCOUNT RECOVERY",
        portalName: "Student portal",
        loginPath: "/login/student",
        forgotPath: "/student/forgot-password",
        loginLabel: "Back to Student Login",
        requestLabel: "Request a new reset link",
        submit: resetStudentPassword,
      }
    : {
        roleLabel: "FACULTY PASSWORD RESET",
        kicker: "FACULTY ACCOUNT RECOVERY",
        portalName: "Faculty portal",
        loginPath: "/login/faculty",
        forgotPath: "/faculty/forgot-password",
        loginLabel: "Back to Faculty Login",
        requestLabel: "Request a new reset link",
        submit: resetFacultyPassword,
      };

  const [searchParams] = useSearchParams();
  const token = (searchParams.get("token") || "").trim();

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const image = "https://i.pinimg.com/736x/16/f6/ae/16f6aec344704828610365813ded8f6e.jpg";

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
      await config.submit({ token, newPassword });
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
    <main className="rsp-page">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Manrope:wght@400;500;600;700;800&family=Playfair+Display:wght@700;800&display=swap');
        .rsp-page{
          --navy:#202945;--navy-deep:#16203a;--navy-mid:#2b3a66;--gold:#c19a52;--gold-pale:#f0dba8;--gold-deep:#8a6830;
          --cream:#fffdf8;--glass:rgba(255,251,245,.68);--ink:#202945;--muted:#5a657d;
          min-height:100svh;margin:0;padding:clamp(18px,2.5vw,28px);display:grid;place-items:center;position:relative;overflow-x:hidden;overflow-y:auto;
          font-family:'DM Sans',sans-serif;color:var(--ink);box-sizing:border-box;
          background:
            radial-gradient(circle at 14% 14%,rgba(255,255,255,.72),transparent 26%),
            linear-gradient(180deg,#faf6ef 0%,#f1eadb 100%);
        }
        .rsp-page *,.rsp-page *::before,.rsp-page *::after{box-sizing:border-box;}
        .rsp-page::before{content:"";position:absolute;inset:0;pointer-events:none;opacity:.24;
          background-image:radial-gradient(circle at 30% 30%,rgba(255,255,255,.8) 0 1px,transparent 1.5px);background-size:18px 18px;}

        .rsp-leaf-art{position:absolute;right:-28px;bottom:-34px;width:min(520px,52vw);height:min(520px,52vw);pointer-events:none;color:rgba(255,255,255,.42);z-index:0;}
        .rsp-leaf-art-b{right:12%;bottom:-60px;width:min(260px,30vw);height:min(300px,34vw);opacity:.6;}

        .rsp-content{position:relative;z-index:1;width:100%;display:flex;flex-direction:column;align-items:center;gap:26px;}

        .rsp-shell{width:min(1180px,100%);min-height:min(740px,calc(100svh - 56px));display:grid;grid-template-columns:1.06fr .94fr;position:relative;
          border:1px solid rgba(255,255,255,.92);border-radius:32px;background:rgba(255,255,255,.12);
          box-shadow:0 36px 100px rgba(32,41,69,.26),0 12px 32px rgba(32,41,69,.14);}

        .rsp-visual{order:2;position:relative;overflow:hidden;margin:10px;border-radius:26px;padding:30px 34px 28px;display:flex;flex-direction:column;gap:16px;color:#fff;background:linear-gradient(180deg,white 0%,#fffdf9 100%);box-shadow:0 20px 52px rgba(32,41,69,.18);isolation:isolate;}
        .rsp-visual::before{content:"";position:absolute;inset:0;z-index:-2;background:linear-gradient(180deg,rgba(255,255,255,.18),rgba(32,41,69,.08));}
        .rsp-visual-media{position:relative;z-index:3;margin:0 -6px;flex:1;min-height:min(360px,44vh);border-radius:22px;overflow:hidden;background:#fffdf9;box-shadow:0 26px 58px rgba(32,41,69,.26),0 8px 18px rgba(32,41,69,.14);}
        .rsp-visual-img{width:100%;height:100%;object-fit:cover;display:block;filter:saturate(.92) contrast(1.02);}
        .rsp-brand{position:absolute;top:48px;left:56px;z-index:4;display:flex;align-items:center;gap:12px;color:#202945;font:800 12px/1.4 'Manrope',sans-serif;letter-spacing:1.6px;text-transform:uppercase;text-shadow:0 1px 10px rgba(255,255,255,.8);}
        .rsp-brand-icon{width:48px;height:48px;display:grid;place-items:center;border-radius:13px;background:rgba(255,255,255,.78);border:1px solid rgba(255,255,255,.9);color:var(--navy);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);box-shadow:0 12px 26px rgba(32,41,69,.2);}
        .rsp-visual-copy{position:relative;z-index:3;padding:0 6px;}
        .rsp-kicker{margin:0 0 10px;color:var(--gold-deep);font:800 13px/1.4 'Manrope',sans-serif;letter-spacing:2.2px;text-transform:uppercase;}
        .rsp-visual-copy h1{margin:0;color:var(--navy);font:800 clamp(34px,3.6vw,46px)/1.15 'Manrope',sans-serif;letter-spacing:-1.1px;}
        .rsp-visual-copy h1 span{color:#c19a52;}
        .rsp-visual-copy p{margin:10px 0 0;max-width:440px;font-size:16px;line-height:1.75;color:#5a657d;}
        .rsp-points{margin-top:14px;display:flex;flex-direction:column;gap:10px;}
        .rsp-point{display:flex;gap:11px;align-items:flex-start;font-size:14px;line-height:1.6;color:#5a657d;}
        .rsp-point-icon{width:30px;height:30px;display:grid;place-items:center;border-radius:9px;background:#f8f1df;border:1px solid #eadfca;color:#8a6830;flex-shrink:0;}
        .rsp-visual-foot{position:relative;z-index:3;display:flex;gap:22px;flex-wrap:wrap;color:#5a657d;font-size:14px;font-weight:700;}
        .rsp-visual-foot span{display:flex;align-items:center;gap:8px;}
        .rsp-visual-foot svg{color:#8a7650;}

        .rsp-form-card{order:1;position:relative;z-index:5;margin:46px -min(78px,6.5vw) 46px 12px;padding:clamp(34px,3.8vw,48px) clamp(30px,4vw,56px) 38px;border-radius:clamp(24px,2.4vw,30px);
          background:var(--glass);border:1px solid rgba(255,255,255,.82);
          box-shadow:0 36px 88px rgba(32,41,69,.28),0 12px 30px rgba(32,41,69,.14),inset 0 1px 0 rgba(255,255,255,.95);
          backdrop-filter:blur(14px) saturate(108%);-webkit-backdrop-filter:blur(14px) saturate(108%);
          display:flex;flex-direction:column;justify-content:center;min-width:0;}
        .rsp-back{display:inline-flex;align-items:center;gap:8px;width:fit-content;color:#667265;font:700 14px/1 'DM Sans',sans-serif;text-decoration:none;margin-bottom:22px;transition:color .2s ease,transform .2s ease;}
        .rsp-back:hover{color:var(--navy);transform:translateX(-2px);}
        .rsp-form-wrap{width:100%;max-width:430px;margin:0 auto;}
        .rsp-icon-badge{width:58px;height:58px;border-radius:15px;display:grid;place-items:center;background:rgba(255,255,255,.72);border:1px solid rgba(255,255,255,.9);color:var(--navy);margin-bottom:18px;box-shadow:0 14px 28px rgba(32,41,69,.16);}
        .rsp-form-kicker{margin:0 0 8px;color:#8a7650;font:800 13px/1.4 'Manrope',sans-serif;letter-spacing:2px;text-transform:uppercase;}
        .rsp-form-wrap h2{margin:0;color:var(--ink);font:700 clamp(36px,4vw,50px)/1.1 'Manrope',sans-serif;letter-spacing:-1.2px;}
        .rsp-form-wrap h2 span{color:#c19a52;}
        .rsp-subtitle{margin:12px 0 24px;color:#5a657d;font-size:16px;line-height:1.75;max-width:420px;}
        .rsp-form{display:flex;flex-direction:column;gap:14px;}
        .rsp-label{margin:0 0 4px 4px;color:#202945;font:700 15px/1.3 'DM Sans',sans-serif;}
        .rsp-input-shell{display:flex;align-items:center;gap:12px;min-height:60px;padding:0 16px;border-radius:16px;border:1.5px solid #ddd3bf;background:#fff;color:var(--ink);outline:none;
          box-shadow:0 9px 22px rgba(32,41,69,.1),0 2px 7px rgba(32,41,69,.05);transition:border-color .2s ease,box-shadow .2s ease,transform .2s ease;}
        .rsp-input-shell:hover{border-color:#c8b48a;transform:translateY(-1px);}
        .rsp-input-shell:focus-within{border-color:#8a7650;box-shadow:0 0 0 4px rgba(43,58,102,.14),0 12px 26px rgba(32,41,69,.14);transform:translateY(-1px);}
        .rsp-input-shell > svg:first-child{color:#8a7650;flex-shrink:0;}
        .rsp-input-shell input{flex:1;min-width:0;border:0;outline:none;background:transparent;color:var(--ink);font:600 16px/1.4 'DM Sans',sans-serif;padding:13px 0;}
        .rsp-input-shell input::placeholder{color:#97a1b4;}
        .rsp-toggle{min-width:44px;min-height:44px;border:0;border-radius:10px;background:transparent;padding:5px;display:grid;place-items:center;color:#667085;cursor:pointer;transition:color .2s ease,background .2s ease;}
        .rsp-toggle:hover:not(:disabled){color:var(--navy);background:#f8f1df;}
        .rsp-toggle:disabled{opacity:.6;cursor:not-allowed;}
        .rsp-rules{margin-top:4px;padding:14px 16px;border-radius:14px;background:#fffaf0;border:1px solid #eadfca;box-shadow:0 8px 20px rgba(32,41,69,.06);}
        .rsp-rules-title{margin:0 0 8px;color:#6b5527;font:800 12px/1.4 'Manrope',sans-serif;letter-spacing:.4px;text-transform:uppercase;}
        .rsp-rules-list{margin:0;padding:0;list-style:none;display:grid;grid-template-columns:1fr 1fr;gap:8px 12px;}
        .rsp-rule{display:flex;align-items:flex-start;gap:7px;color:#7a6841;font-size:13px;line-height:1.45;}
        .rsp-rule-dot{width:15px;height:15px;margin-top:1px;border-radius:50%;border:1.5px solid #c8b48a;flex-shrink:0;transition:background .2s ease,border-color .2s ease,box-shadow .2s ease;}
        .rsp-rule.met{color:#3d6b4f;}
        .rsp-rule.met .rsp-rule-dot{border-color:#3d6b4f;background:#3d6b4f;box-shadow:inset 0 0 0 3px #fffaf0;}
        .rsp-submit{margin-top:10px;min-height:60px;border:0;border-radius:999px;padding:0 24px;display:inline-flex;align-items:center;justify-content:center;gap:12px;cursor:pointer;
          background:linear-gradient(180deg,#2b3a66 0%,#202945 100%);color:#fff;font:700 17px/1 'DM Sans',sans-serif;letter-spacing:.1px;
          box-shadow:0 18px 38px rgba(32,41,69,.34),0 6px 16px rgba(32,41,69,.18);transition:transform .2s ease,box-shadow .2s ease,filter .2s ease;}
        .rsp-submit:hover:not(:disabled){transform:translateY(-1px);box-shadow:0 24px 46px rgba(32,41,69,.4),0 8px 18px rgba(32,41,69,.2);filter:saturate(1.03);}
        .rsp-submit:disabled{opacity:.72;cursor:not-allowed;transform:none;}
        .rsp-notice{margin-top:14px;padding:13px 15px;border-radius:14px;background:#fff4f2;border:1px solid #efd6d2;color:#a0443a;font-size:15px;line-height:1.6;box-shadow:0 10px 24px rgba(32,41,69,.1);}
        .rsp-info{margin-top:14px;padding:13px 15px;border-radius:14px;background:#fffaf0;border:1px solid #eadfca;color:#6b5527;font-size:15px;line-height:1.6;box-shadow:0 10px 24px rgba(32,41,69,.1);}
        .rsp-success{margin-top:6px;padding:22px 20px;border-radius:18px;background:#fffaf0;border:1px solid #eadfca;color:#6b5527;box-shadow:0 12px 28px rgba(32,41,69,.12);text-align:center;animation:rspFadeUp .45s .1s cubic-bezier(.22,1,.36,1) both;}
        .rsp-success-icon{width:64px;height:64px;margin:0 auto 14px;border-radius:50%;display:grid;place-items:center;background:linear-gradient(180deg,#f4e3bd,#c19a52);color:#202945;box-shadow:0 10px 22px rgba(184,136,63,.28);}
        .rsp-success h3{margin:0 0 8px;font:800 22px/1.3 'Manrope',sans-serif;color:#202945;}
        .rsp-success p{margin:0;font-size:15px;line-height:1.75;color:#7a6841;}
        .rsp-success-link{display:inline-flex;align-items:center;justify-content:center;gap:9px;margin-top:18px;min-height:50px;padding:0 20px;border-radius:999px;background:linear-gradient(135deg,#caa45a 0%,#b8883f 100%);color:#fff;font:700 15px/1 'DM Sans',sans-serif;text-decoration:none;box-shadow:0 12px 26px rgba(184,136,63,.28);transition:transform .2s ease,filter .2s ease;}
        .rsp-success-link:hover{transform:translateY(-1px);filter:saturate(1.05);}
        .rsp-links{margin-top:20px;display:flex;gap:16px;flex-wrap:wrap;align-items:center;}
        .rsp-link{display:inline-flex;align-items:center;gap:7px;color:#8c6b32;font:700 14px/1.4 'DM Sans',sans-serif;text-decoration:underline;text-underline-offset:3px;transition:color .2s ease;}
        .rsp-link:hover{color:var(--navy);}
        .rsp-security{margin-top:22px;display:flex;gap:10px;align-items:flex-start;color:#667085;font-size:14px;line-height:1.7;}
        .rsp-security svg{color:#8a7650;flex-shrink:0;margin-top:1px;}
        .rsp-security strong{color:var(--navy);}
        .rsp-copyright{margin:20px 0 0;color:#7e897f;font-size:13px;line-height:1.6;text-align:center;}
        .rsp-spinner{width:18px;height:18px;border:2px solid rgba(255,255,255,.35);border-top-color:#fff;border-radius:50%;animation:rspSpin .8s linear infinite;}

        .rsp-back:focus-visible,.rsp-link:focus-visible,.rsp-submit:focus-visible,.rsp-toggle:focus-visible,.rsp-success-link:focus-visible{outline:3px solid rgba(193,154,82,.55);outline-offset:3px;}

        @keyframes rspPageIn{from{opacity:0;transform:translateY(26px) scale(.985);}to{opacity:1;transform:translateY(0) scale(1);}}
        @keyframes rspFadeUp{from{opacity:0;transform:translateY(20px);}to{opacity:1;transform:translateY(0);}}
        @keyframes rspFadeIn{from{opacity:0;}to{opacity:1;}}
        @keyframes rspSpin{to{transform:rotate(360deg);}}
        .rsp-shell{animation:rspPageIn .75s cubic-bezier(.22,1,.36,1) both;}
        .rsp-brand{animation:rspFadeUp .8s .12s cubic-bezier(.22,1,.36,1) both;}
        .rsp-visual-copy{animation:rspFadeUp .85s .22s cubic-bezier(.22,1,.36,1) both;}
        .rsp-visual-foot{animation:rspFadeIn .9s .45s ease both;}
        .rsp-form-wrap{animation:rspFadeUp .8s .25s cubic-bezier(.22,1,.36,1) both;}
        .rsp-back{animation:rspFadeIn .7s .08s ease both;}
        @media (prefers-reduced-motion: reduce){
          .rsp-shell,.rsp-brand,.rsp-visual-copy,.rsp-visual-foot,.rsp-form-wrap,.rsp-back,.rsp-success{animation:none !important;transition:none !important;}
          .rsp-spinner{animation-duration:1.6s;}
        }

        @media (max-width:1100px){
          .rsp-shell{min-height:min(680px,calc(100svh - 44px));}
          .rsp-visual{padding:26px 28px;}
          .rsp-form-card{padding:36px 30px;}
        }
        @media (max-width:980px){
          .rsp-shell{grid-template-columns:1fr 1fr;min-height:min(680px,calc(100svh - 40px));}
          .rsp-form-card{margin-left:0;margin-right:-44px;padding:36px 30px;}
          .rsp-brand{left:42px;}
        }
        @media (max-height:760px) and (min-width:861px){
          .rsp-page{padding:16px;}
          .rsp-shell{min-height:0;}
          .rsp-visual{padding:22px 26px;}
          .rsp-visual-media{min-height:260px;}
          .rsp-form-card{margin-top:24px;margin-bottom:24px;padding:30px 30px;}
        }
        @media (max-width:860px){
          .rsp-page{padding:24px 18px;display:flex;justify-content:center;align-items:flex-start;min-height:100svh;overflow-y:auto;
            background:
              radial-gradient(circle at 14% 12%,rgba(255,255,255,.72),transparent 28%),
              linear-gradient(160deg,#fffdf9 0%,#faf6ef 48%,#f1eadb 100%);
          }
          .rsp-page::before{content:"";position:fixed;right:-18vw;top:5%;width:clamp(220px,62vw,340px);height:clamp(220px,62vw,340px);border-radius:50%;
            background:linear-gradient(135deg,rgba(43,58,102,.3),rgba(32,41,69,.16));border:1px solid rgba(43,58,102,.2);
            box-shadow:inset 0 0 0 18px rgba(255,255,255,.12),0 20px 48px rgba(32,41,69,.18);pointer-events:none;display:block;}
          .rsp-page::after{content:"";position:fixed;left:-20vw;bottom:-14vw;width:clamp(240px,72vw,390px);height:clamp(240px,72vw,390px);border-radius:50%;
            background:linear-gradient(135deg,rgba(32,41,69,.24),rgba(43,58,102,.14));border:1px solid rgba(43,58,102,.16);
            box-shadow:inset 0 0 0 24px rgba(255,255,255,.1),0 18px 44px rgba(32,41,69,.16);pointer-events:none;display:block;}
          .rsp-leaf-art{display:none;}
          .rsp-content{gap:18px;margin:auto 0;}
          .rsp-shell{display:block;max-width:560px;min-height:auto;border:0;background:transparent;box-shadow:none;}
          .rsp-visual{display:none;}
          .rsp-form-card{margin:0;padding:28px 22px;border-radius:30px;background:rgba(255,253,249,.78);border:1px solid rgba(255,255,255,.9);box-shadow:0 30px 82px rgba(32,41,69,.2),0 8px 24px rgba(32,41,69,.1);backdrop-filter:blur(10px) saturate(110%);-webkit-backdrop-filter:blur(10px) saturate(110%);}
          .rsp-back{color:#202945;}.rsp-back:hover{color:#8a6830;}
          .rsp-icon-badge{background:#f8f1df;border-color:#eadfca;color:#8a6830;box-shadow:0 8px 18px rgba(32,41,69,.08);}
          .rsp-form-kicker{color:#8a6830;}
          .rsp-form-wrap h2{color:#101828;}.rsp-form-wrap h2 span{color:#202945;}
          .rsp-subtitle{color:#344054;}
          .rsp-label{color:#101828;}
          .rsp-input-shell{background:#fff;border-color:#ddd3bf;box-shadow:0 8px 20px rgba(32,41,69,.08);}
          .rsp-input-shell:focus-within{border-color:#8a7650;box-shadow:0 0 0 4px rgba(193,154,82,.14),0 10px 24px rgba(32,41,69,.12);}
          .rsp-rules{background:#fffaf0;border-color:#eadfca;}.rsp-rules-title{color:#6b5527;}.rsp-rule{color:#7a6841;}
          .rsp-submit{background:linear-gradient(135deg,#caa45a 0%,#b8883f 100%);box-shadow:0 14px 28px rgba(184,136,63,.28);}
          .rsp-notice{background:#fff6f4;border-color:#f2d8d5;color:#a0443a;}
          .rsp-info,.rsp-success{background:#fffaf0;border-color:#eadfca;color:#6b5527;}
          .rsp-success h3{color:#101828;}.rsp-success p{color:#7a6841;}
          .rsp-link{color:#8c6b32;}
          .rsp-security{color:#344054;}.rsp-security strong{color:#101828;}.rsp-security svg{color:#8a7650;}
          .rsp-copyright{color:#5a657d;}
        }
        @media (max-width:680px){
          .rsp-page{padding:18px 12px;}
          .rsp-content{gap:14px;}
          .rsp-form-card{padding:28px 20px;border-radius:26px;}
          .rsp-form-wrap h2{font-size:38px;}
          .rsp-subtitle{font-size:16px;line-height:1.7;}
          .rsp-rules-list{grid-template-columns:1fr;gap:7px;}
          .rsp-submit{min-height:58px;width:100%;}
          .rsp-success-link{min-height:50px;width:100%;}
          .rsp-links{gap:10px;}
        }
        @media (max-width:380px){
          .rsp-page{padding:14px 10px;}
          .rsp-form-card{padding:22px 15px;}
          .rsp-form-wrap h2{font-size:28px;}
          .rsp-input-shell{min-height:56px;padding:0 12px;gap:9px;}
          .rsp-input-shell input{font-size:15px;}
          .rsp-rules,.rsp-security{font-size:13px;}
          .rsp-submit{font-size:16px;}
        }


        /* =========================================
           ENLARGED DESKTOP LAYOUT + PREMIUM BACKGROUND
           ========================================= */
        .rsp-page{
          min-height:100svh;padding:34px;
          background:
            radial-gradient(ellipse at 12% 18%,rgba(255,255,255,.95),transparent 32%),
            radial-gradient(ellipse at 88% 82%,rgba(193,154,82,.20),transparent 30%),
            linear-gradient(135deg,#f8f3e9 0%,#eee6d6 48%,#e5e9f1 100%);
        }
        .rsp-page::before{
          content:"";position:fixed;width:470px;height:470px;top:-180px;right:-100px;border-radius:50%;
          background:linear-gradient(145deg,rgba(43,58,102,.18),rgba(43,58,102,.035));
          border:1px solid rgba(43,58,102,.16);
          box-shadow:inset 0 0 0 28px rgba(255,255,255,.13),inset 0 0 0 58px rgba(255,255,255,.08),0 30px 80px rgba(32,41,69,.08);
          opacity:1;pointer-events:none;z-index:0;
        }
        .rsp-page::after{
          content:"";position:fixed;width:390px;height:390px;left:-160px;bottom:-160px;border-radius:50%;
          background:linear-gradient(145deg,rgba(193,154,82,.30),rgba(193,154,82,.06));
          border:1px solid rgba(193,154,82,.28);
          box-shadow:inset 0 0 0 22px rgba(255,255,255,.16),inset 0 0 0 48px rgba(255,255,255,.10),0 25px 65px rgba(32,41,69,.10);
          pointer-events:none;z-index:0;
        }
        .rsp-shell{width:min(1240px,100%);min-height:min(800px,calc(100svh - 68px));border-radius:36px;
          box-shadow:0 42px 110px rgba(32,41,69,.24),0 14px 38px rgba(32,41,69,.12);}
        .rsp-visual{margin:12px;padding:38px 42px 34px;border-radius:30px;gap:22px;}
        .rsp-visual-media{min-height:min(390px,43vh);border-radius:26px;}
        .rsp-brand{top:54px;left:62px;gap:14px;font-size:14px;letter-spacing:1.8px;}
        .rsp-brand-icon{width:54px;height:54px;border-radius:16px;}
        .rsp-kicker{font-size:15px;margin-bottom:14px;}
        .rsp-visual-copy h1{font-size:clamp(42px,3.8vw,54px);line-height:1.16;}
        .rsp-visual-copy p{font-size:18px;line-height:1.8;max-width:480px;}
        .rsp-points{margin-top:20px;gap:13px;}
        .rsp-point{font-size:16px;gap:13px;}
        .rsp-point-icon{width:36px;height:36px;border-radius:11px;}
        .rsp-visual-foot{font-size:15px;gap:26px;}
        .rsp-form-card{margin:42px -min(72px,5.8vw) 42px 14px;padding:52px clamp(38px,4vw,62px) 44px;border-radius:32px;
          box-shadow:0 38px 96px rgba(32,41,69,.25),0 14px 34px rgba(32,41,69,.12),inset 0 1px 0 rgba(255,255,255,.95);}
        .rsp-form-wrap{max-width:490px;}
        .rsp-back{font-size:16px;gap:10px;margin-bottom:28px;}
        .rsp-icon-badge{width:68px;height:68px;border-radius:19px;margin-bottom:22px;}
        .rsp-icon-badge svg{width:29px;height:29px;}
        .rsp-form-kicker{font-size:15px;letter-spacing:2.2px;margin-bottom:12px;}
        .rsp-form-wrap h2{font-size:clamp(44px,4.2vw,56px);line-height:1.12;}
        .rsp-subtitle{font-size:18px;line-height:1.75;margin:16px 0 30px;}
        .rsp-form{gap:17px;}
        .rsp-label{font-size:17px;margin-left:5px;}
        .rsp-input-shell{min-height:70px;padding:0 20px;gap:15px;border-radius:18px;}
        .rsp-input-shell>svg:first-child{width:22px;height:22px;}
        .rsp-input-shell input{font-size:18px;padding:17px 0;}
        .rsp-toggle{min-width:48px;min-height:48px;}
        .rsp-toggle svg{width:21px;height:21px;}
        .rsp-rules{padding:19px 20px;border-radius:17px;margin-top:7px;}
        .rsp-rules-title{font-size:14px;margin-bottom:12px;}
        .rsp-rules-list{gap:11px 15px;}
        .rsp-rule{font-size:15px;line-height:1.5;gap:9px;}
        .rsp-rule-dot{width:17px;height:17px;}
        .rsp-submit{min-height:70px;margin-top:13px;padding:0 30px;font-size:19px;gap:15px;}
        .rsp-submit svg{width:22px;height:22px;}
        .rsp-notice,.rsp-info{padding:17px 19px;font-size:16px;line-height:1.7;border-radius:16px;}
        .rsp-links{margin-top:25px;gap:20px;}
        .rsp-link{font-size:15px;}
        .rsp-link svg{width:17px;height:17px;}
        .rsp-security{margin-top:26px;font-size:15px;line-height:1.75;gap:13px;}
        .rsp-security svg{width:20px;height:20px;}
        .rsp-copyright{font-size:14px;margin-top:24px;}

        @media (max-width:1100px) and (min-width:861px){
          .rsp-shell{min-height:760px;}
          .rsp-form-card{margin:34px -38px 34px 8px;padding:38px 32px;}
          .rsp-form-wrap h2{font-size:43px;}
          .rsp-visual{padding:28px 30px;}
          .rsp-visual-copy h1{font-size:40px;}
        }
        @media (max-width:860px){
          .rsp-page{padding:28px 18px;background:
            radial-gradient(circle at 90% 8%,rgba(43,58,102,.12),transparent 30%),
            radial-gradient(circle at 5% 90%,rgba(193,154,82,.18),transparent 32%),
            linear-gradient(145deg,#fffdf9,#f1eadb);}
          .rsp-page::before{width:280px;height:280px;top:-100px;right:-110px;}
          .rsp-page::after{width:250px;height:250px;left:-120px;bottom:-100px;}
          .rsp-form-card{padding:36px 28px;}
          .rsp-form-wrap{max-width:100%;}
          .rsp-form-wrap h2{font-size:42px;}
          .rsp-input-shell{min-height:64px;}
          .rsp-submit{min-height:64px;}
        }
        @media (max-width:680px){
          .rsp-form-card{padding:30px 22px;}
          .rsp-form-wrap h2{font-size:36px;}
          .rsp-subtitle{font-size:16px;}
          .rsp-rules-list{grid-template-columns:1fr;}
        }

      `}</style>

      <svg className="rsp-leaf-art" viewBox="0 0 240 240" fill="none" aria-hidden="true">
        <path d="M210 225C185 190 175 150 156 118C130 75 88 52 36 36" stroke="currentColor" strokeWidth="2"/>
        <path d="M156 118C170 88 192 70 222 58" stroke="currentColor" strokeWidth="2"/>
        <path d="M124 88C111 60 88 43 58 32" stroke="currentColor" strokeWidth="2"/>
        <ellipse cx="50" cy="30" rx="24" ry="10" transform="rotate(-22 50 30)" stroke="currentColor" strokeWidth="1.5"/>
        <ellipse cx="218" cy="60" rx="22" ry="9" transform="rotate(22 218 60)" stroke="currentColor" strokeWidth="1.5"/>
        <ellipse cx="62" cy="200" rx="24" ry="10" transform="rotate(-52 62 200)" stroke="currentColor" strokeWidth="1.5"/>
      </svg>
      <svg className="rsp-leaf-art rsp-leaf-art-b" viewBox="0 0 160 200" fill="none" aria-hidden="true">
        <path d="M80 190C80 145 76 108 72 78C68 50 58 28 38 12" stroke="currentColor" strokeWidth="1.8"/>
        <path d="M72 82C92 64 110 58 132 58" stroke="currentColor" strokeWidth="1.8"/>
        <ellipse cx="38" cy="16" rx="18" ry="8" transform="rotate(-25 38 16)" stroke="currentColor" strokeWidth="1.4"/>
        <ellipse cx="130" cy="60" rx="18" ry="8" transform="rotate(15 130 60)" stroke="currentColor" strokeWidth="1.4"/>
      </svg>

      <div className="rsp-content">
        <section className="rsp-shell">
          <aside className="rsp-visual" aria-label="Password reset visual">
            <div className="rsp-brand">
              <span className="rsp-brand-icon"><Building2 size={21} /></span>
              <span>DPP INSTITUTE OF TECHNOLOGY</span>
            </div>

            <div className="rsp-visual-media">
              <img src={image} alt="Floral artwork used for the password reset visual" className="rsp-visual-img" />
            </div>

            <div className="rsp-visual-copy">
              <p className="rsp-kicker">SECURE PASSWORD RESET</p>
              <h1>Choose a <span>new password.</span></h1>
              <p>This link is valid for a short time and can be used only once. After resetting, sign in again with your new password.</p>
              <div className="rsp-points">
                <div className="rsp-point"><span className="rsp-point-icon"><LockKeyhole size={15} /></span><span>Use a strong password you haven’t shared.</span></div>
                <div className="rsp-point"><span className="rsp-point-icon"><KeyRound size={15} /></span><span>Confirm it carefully before submitting.</span></div>
                <div className="rsp-point"><span className="rsp-point-icon"><ShieldCheck size={15} /></span><span>No OTP is needed for this reset.</span></div>
              </div>
            </div>

            <div className="rsp-visual-foot">
              <span><ShieldCheck size={15} /> Single-use link</span>
              <span><Mail size={15} /> {config.portalName}</span>
            </div>
          </aside>

          <div className="rsp-form-card">
            <Link className="rsp-back" to={config.loginPath}><ArrowLeft size={16} /> {config.loginLabel}</Link>

            <div className="rsp-form-wrap">
              <div className="rsp-icon-badge"><KeyRound size={24} /></div>
              <p className="rsp-form-kicker">{config.roleLabel}</p>

              {success ? (
                <div className="rsp-success" role="status">
                  <div className="rsp-success-icon"><CheckCircle2 size={30} /></div>
                  <h3>Your password has been reset successfully.</h3>
                  <p>Sign in with your new password. You will not be logged in automatically.</p>
                  <Link className="rsp-success-link" to={config.loginPath}>{config.loginLabel} <ArrowRight size={16} /></Link>
                </div>
              ) : !token ? (
                <>
                  <h2>Link <span>unavailable</span></h2>
                  <p className="rsp-subtitle">This reset link is missing its security token.</p>
                  <div className="rsp-notice" role="alert">{INVALID_LINK_MESSAGE}</div>
                </>
              ) : (
                <>
                  <h2>Set a <span>new password.</span></h2>
                  <p className="rsp-subtitle">Enter your new password below, then confirm it to finish the reset.</p>

                  <form className="rsp-form" onSubmit={handleSubmit} autoComplete="off">
                    <label className="rsp-label" htmlFor="rspNewPassword">New Password</label>
                    <div className="rsp-input-shell">
                      <LockKeyhole size={18} aria-hidden="true" />
                      <input
                        id="rspNewPassword"
                        name="newPassword"
                        type={showNewPassword ? "text" : "password"}
                        placeholder="Enter new password"
                        value={newPassword}
                        onChange={(event) => { setNewPassword(event.target.value); setError(""); }}
                        autoComplete="new-password"
                        spellCheck={false}
                        required
                        disabled={loading}
                      />
                      <button
                        className="rsp-toggle"
                        type="button"
                        onClick={() => setShowNewPassword((current) => !current)}
                        aria-label={showNewPassword ? "Hide new password" : "Show new password"}
                        disabled={loading}
                      >
                        {showNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>

                    <label className="rsp-label" htmlFor="rspConfirmPassword">Confirm New Password</label>
                    <div className="rsp-input-shell">
                      <LockKeyhole size={18} aria-hidden="true" />
                      <input
                        id="rspConfirmPassword"
                        name="confirmPassword"
                        type={showConfirmPassword ? "text" : "password"}
                        placeholder="Re-enter new password"
                        value={confirmPassword}
                        onChange={(event) => { setConfirmPassword(event.target.value); setError(""); }}
                        autoComplete="new-password"
                        spellCheck={false}
                        required
                        disabled={loading}
                      />
                      <button
                        className="rsp-toggle"
                        type="button"
                        onClick={() => setShowConfirmPassword((current) => !current)}
                        aria-label={showConfirmPassword ? "Hide confirmation password" : "Show confirmation password"}
                        disabled={loading}
                      >
                        {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>

                    <div className="rsp-rules" aria-live="polite">
                      <p className="rsp-rules-title">Password requirements</p>
                      <ul className="rsp-rules-list">
                        {PASSWORD_RULES.map((rule) => {
                          const met = rule.test(newPassword);
                          return (
                            <li className={`rsp-rule ${met ? "met" : ""}`} key={rule.label}>
                              <span className="rsp-rule-dot" aria-hidden="true" />
                              <span>{rule.label}</span>
                            </li>
                          );
                        })}
                      </ul>
                    </div>

                    <button className="rsp-submit" type="submit" disabled={loading}>
                      {loading ? (<><span className="rsp-spinner" /><span>Resetting password...</span></>) : (<><span>Reset Password</span><ArrowRight size={18} /></>)}
                    </button>
                  </form>

                  {error && <div className="rsp-notice" role="alert">{error}</div>}
                  <div className="rsp-info" role="status">No OTP step is required for this password reset flow.</div>
                </>
              )}

              <div className="rsp-links">
                <Link className="rsp-link" to={config.forgotPath}><RotateCcw size={14} /> {config.requestLabel}</Link>
                <Link className="rsp-link" to={config.loginPath}>{config.loginLabel}</Link>
              </div>

              <div className="rsp-security">
                <Mail size={17} />
                <span><strong>Account safety</strong><br />Never share your reset link or password with anyone.</span>
              </div>
            </div>

            <p className="rsp-copyright">© {new Date().getFullYear()} DPP Institute of Technology</p>
          </div>
        </section>
      </div>
    </main>
  );
}

