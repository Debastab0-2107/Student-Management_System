import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  KeyRound,
  Mail,
  RotateCcw,
  ShieldCheck,
  Smartphone,
} from "lucide-react";

const OTP_LENGTH = 6;
const EMPTY_CODE = () => Array(OTP_LENGTH).fill("");

export default function VerifyOtp() {
  const [digits, setDigits] = useState(EMPTY_CODE);
  const [notice, setNotice] = useState("");
  const [resendMessage, setResendMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [verified, setVerified] = useState(false);
  const [resendIn, setResendIn] = useState(30);
  const inputs = useRef([]);

  const image = "https://i.pinimg.com/736x/16/f6/ae/16f6aec344704828610365813ded8f6e.jpg";

  useEffect(() => {
    if (resendIn <= 0) return undefined;
    const timer = window.setInterval(() => {
      setResendIn((value) => Math.max(0, value - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [resendIn]);

  function focusInput(index) {
    const target = inputs.current[Math.min(Math.max(index, 0), OTP_LENGTH - 1)];
    target?.focus();
  }

  function applyCode(value, startIndex = 0) {
    const clean = value.replace(/\D/g, "").slice(0, OTP_LENGTH - startIndex);
    if (!clean) return;

    setDigits((previous) => {
      const next = [...previous];
      for (let i = 0; i < clean.length; i += 1) {
        next[startIndex + i] = clean[i];
      }
      return next;
    });
    setNotice("");
    setResendMessage("");
    focusInput(Math.min(startIndex + clean.length, OTP_LENGTH - 1));
  }

  function handleChange(index, event) {
    const value = event.target.value.replace(/\D/g, "");
    if (value.length > 1) {
      applyCode(value, index);
      return;
    }

    setDigits((previous) => {
      const next = [...previous];
      next[index] = value;
      return next;
    });
    setNotice("");
    setResendMessage("");
    if (value && index < OTP_LENGTH - 1) focusInput(index + 1);
  }

  function handleKeyDown(index, event) {
    if (event.key === "Backspace" && !digits[index] && index > 0) {
      event.preventDefault();
      setDigits((previous) => {
        const next = [...previous];
        next[index - 1] = "";
        return next;
      });
      focusInput(index - 1);
    }

    if (event.key === "ArrowLeft" && index > 0) {
      event.preventDefault();
      focusInput(index - 1);
    }

    if (event.key === "ArrowRight" && index < OTP_LENGTH - 1) {
      event.preventDefault();
      focusInput(index + 1);
    }
  }

  function handlePaste(index, event) {
    const pasted = event.clipboardData.getData("text");
    if (!/\d/.test(pasted)) return;
    event.preventDefault();
    applyCode(pasted, pasted.trim().length === OTP_LENGTH ? 0 : index);
  }

  function handleSubmit(event) {
    event.preventDefault();
    setNotice("");

    const code = digits.join("");
    if (code.length !== OTP_LENGTH) {
      const firstEmpty = digits.findIndex((digit) => !digit);
      setNotice("Please enter all 6 digits of the verification code.");
      focusInput(firstEmpty === -1 ? 0 : firstEmpty);
      return;
    }

    // UI-only flow: backend verification can be wired here later.
    setLoading(true);
    window.setTimeout(() => {
      setLoading(false);
      setVerified(true);
    }, 800);
  }

  function handleResend() {
    if (resendIn > 0) return;
    setDigits(EMPTY_CODE());
    setNotice("");
    setResendMessage("A new code has been requested. Enter the latest 6-digit code.");
    setResendIn(30);
    focusInput(0);
  }

  return (
    <main className="op-page">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Manrope:wght@400;500;600;700;800&family=Playfair+Display:wght@700;800&display=swap');
        .op-page{
          --navy:#202945;--navy-deep:#16203a;--navy-mid:#2b3a66;--gold:#c19a52;--gold-pale:#f0dba8;--gold-deep:#8a6830;
          --cream:#fffdf8;--glass:rgba(255,251,245,.68);--ink:#202945;--muted:#5a657d;
          min-height:100svh;margin:0;padding:clamp(18px,2.5vw,28px);display:grid;place-items:center;position:relative;overflow-x:hidden;overflow-y:auto;
          font-family:'DM Sans',sans-serif;color:var(--ink);box-sizing:border-box;
          background:
            radial-gradient(circle at 14% 14%,rgba(255,255,255,.72),transparent 26%),
            linear-gradient(180deg,#faf6ef 0%,#f1eadb 100%);
        }
        .op-page *,.op-page *::before,.op-page *::after{box-sizing:border-box;}
        .op-page::before{content:"";position:absolute;inset:0;pointer-events:none;opacity:.24;
          background-image:radial-gradient(circle at 30% 30%,rgba(255,255,255,.8) 0 1px,transparent 1.5px);background-size:18px 18px;}

        .op-leaf-art{position:absolute;right:-28px;bottom:-34px;width:min(520px,52vw);height:min(520px,52vw);pointer-events:none;color:rgba(255,255,255,.42);z-index:0;}
        .op-leaf-art-b{right:12%;bottom:-60px;width:min(260px,30vw);height:min(300px,34vw);opacity:.6;}

        .op-content{position:relative;z-index:1;width:100%;display:flex;flex-direction:column;align-items:center;gap:26px;}
        .op-page-title{margin:0;color:#202945;font:800 18px/1.2 'Manrope',sans-serif;letter-spacing:.4px;text-align:center;}

        .op-shell{width:min(1180px,100%);min-height:min(740px,calc(100svh - 56px));display:grid;grid-template-columns:1.06fr .94fr;position:relative;
          border:1px solid rgba(255,255,255,.92);border-radius:32px;background:rgba(255,255,255,.12);
          box-shadow:0 36px 100px rgba(32,41,69,.26),0 12px 32px rgba(32,41,69,.14);}

        .op-visual{order:2;position:relative;overflow:hidden;margin:10px;border-radius:26px;padding:30px 34px 28px;display:flex;flex-direction:column;gap:16px;color:#fff;background:linear-gradient(180deg, white 0%,#fffdf9 100%);box-shadow:0 20px 52px rgba(32,41,69,.18);isolation:isolate;}
        .op-visual::before{content:"";position:absolute;inset:0;z-index:-2;background:linear-gradient(180deg,rgba(255,255,255,.18),rgba(32,41,69,.08));}
        .op-visual-media{position:relative;z-index:3;margin:0 -6px;flex:1;min-height:min(360px,44vh);border-radius:22px;overflow:hidden;background:#fffdf9;box-shadow:0 26px 58px rgba(32,41,69,.26),0 8px 18px rgba(32,41,69,.14);}
        .op-visual-img{width:100%;height:100%;object-fit:cover;display:block;filter:saturate(.92) contrast(1.02);}
        .op-brand{position:absolute;top:48px;left:56px;z-index:4;display:flex;align-items:center;gap:12px;color:#202945;font:800 12px/1.4 'Manrope',sans-serif;letter-spacing:1.6px;text-transform:uppercase;text-shadow:0 1px 10px rgba(255,255,255,.8);}
        .op-brand-icon{width:48px;height:48px;display:grid;place-items:center;border-radius:13px;background:rgba(255,255,255,.78);border:1px solid rgba(255,255,255,.9);color:var(--navy);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);box-shadow:0 12px 26px rgba(32,41,69,.2);}
        .op-wordmark{position:absolute;top:100px;left:58px;z-index:4;display:flex;align-items:flex-start;color:#fff;font:800 clamp(48px,5vw,70px)/1 'Playfair Display',Georgia,serif;letter-spacing:-1px;text-shadow:0 6px 22px rgba(32,41,69,.28);}
        .op-wordmark-leaf{margin:2px 0 0 2px;color:#8a6830;filter:drop-shadow(0 2px 4px rgba(255,255,255,.6));transform:rotate(24deg);}
        .op-wordmark small{position:absolute;top:64px;left:4px;color:#fff;font:700 12px/1.4 'Manrope',sans-serif;letter-spacing:2px;text-transform:uppercase;white-space:nowrap;text-shadow:0 3px 12px rgba(32,41,69,.32);}
        .op-visual-copy{position:relative;z-index:3;padding:0 6px;}
        .op-kicker{margin:0 0 10px;color:var(--gold-deep);font:800 13px/1.4 'Manrope',sans-serif;letter-spacing:2.2px;text-transform:uppercase;}
        .op-visual-copy h1{margin:0;color:var(--navy);font:800 clamp(34px,3.6vw,46px)/1.15 'Manrope',sans-serif;letter-spacing:-1.1px;}
        .op-visual-copy h1 span{color:#c19a52;}
        .op-visual-copy p{margin:10px 0 0;max-width:440px;font-size:16px;line-height:1.75;color:#5a657d;}
        .op-visual-foot{position:relative;z-index:3;display:flex;gap:22px;flex-wrap:wrap;color:#5a657d;font-size:14px;font-weight:700;}
        .op-visual-foot span{display:flex;align-items:center;gap:8px;}
        .op-visual-foot svg{color:#8a7650;}

        .op-form-card{order:1;position:relative;z-index:5;margin:46px -min(78px,6.5vw) 46px 12px;padding:clamp(34px,3.8vw,48px) clamp(30px,4vw,56px) 38px;border-radius:clamp(24px,2.4vw,30px);
          background:var(--glass);border:1px solid rgba(255,255,255,.82);
          box-shadow:0 36px 88px rgba(32,41,69,.28),0 12px 30px rgba(32,41,69,.14),inset 0 1px 0 rgba(255,255,255,.95);
          backdrop-filter:blur(14px) saturate(108%);-webkit-backdrop-filter:blur(14px) saturate(108%);
          display:flex;flex-direction:column;justify-content:center;min-width:0;}
        .op-back{display:inline-flex;align-items:center;gap:8px;width:fit-content;color:#667265;font:700 14px/1 'DM Sans',sans-serif;text-decoration:none;margin-bottom:22px;transition:color .2s ease,transform .2s ease;}
        .op-back:hover{color:var(--navy);transform:translateX(-2px);}
        .op-form-wrap{width:100%;max-width:430px;margin:0 auto;}
        .op-icon-badge{width:58px;height:58px;border-radius:15px;display:grid;place-items:center;background:rgba(255,255,255,.72);border:1px solid rgba(255,255,255,.9);color:var(--navy);margin-bottom:18px;box-shadow:0 14px 28px rgba(32,41,69,.16);}
        .op-form-kicker{margin:0 0 8px;color:#8a7650;font:800 13px/1.4 'Manrope',sans-serif;letter-spacing:2px;text-transform:uppercase;}
        .op-form-wrap h2{margin:0;color:var(--ink);font:700 clamp(36px,4vw,50px)/1.1 'Manrope',sans-serif;letter-spacing:-1.2px;}
        .op-form-wrap h2 span{color:#c19a52;}
        .op-subtitle{margin:12px 0 24px;color:#5a657d;font-size:16px;line-height:1.75;max-width:420px;}
        .op-form{display:flex;flex-direction:column;gap:14px;}
        .op-label{margin:0 0 4px 4px;color:#202945;font:700 15px/1.3 'DM Sans',sans-serif;}
        .op-otp-row{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:10px;}
        .op-otp-input{width:100%;min-width:0;height:64px;border-radius:16px;border:1.5px solid #ddd3bf;background:#fff;color:var(--ink);text-align:center;outline:none;font:800 26px/1 'Manrope',sans-serif;
          box-shadow:0 9px 22px rgba(32,41,69,.1),0 2px 7px rgba(32,41,69,.05);transition:border-color .2s ease,box-shadow .2s ease,transform .2s ease;}
        .op-otp-input:hover{border-color:#c8b48a;transform:translateY(-1px);}
        .op-otp-input:focus{border-color:#8a7650;box-shadow:0 0 0 4px rgba(43,58,102,.14),0 12px 26px rgba(32,41,69,.14);transform:translateY(-1px);}
        .op-resend-row{margin-top:4px;display:flex;align-items:center;gap:8px;flex-wrap:wrap;color:#667085;font-size:14px;line-height:1.6;}
        .op-resend{display:inline-flex;align-items:center;gap:7px;border:0;background:none;padding:4px 2px;color:#8c6b32;font:700 14px/1.4 'DM Sans',sans-serif;text-decoration:underline;text-underline-offset:3px;cursor:pointer;}
        .op-resend:disabled{color:#8b93a4;cursor:not-allowed;text-decoration:none;}
        .op-resend:not(:disabled):hover{color:var(--navy);}
        .op-submit{margin-top:10px;min-height:60px;border:0;border-radius:999px;padding:0 24px;display:inline-flex;align-items:center;justify-content:center;gap:12px;cursor:pointer;
          background:linear-gradient(180deg,#2b3a66 0%,#202945 100%);color:#fff;font:700 17px/1 'DM Sans',sans-serif;letter-spacing:.1px;
          box-shadow:0 18px 38px rgba(32,41,69,.34),0 6px 16px rgba(32,41,69,.18);transition:transform .2s ease,box-shadow .2s ease,filter .2s ease;}
        .op-submit:hover{transform:translateY(-1px);box-shadow:0 24px 46px rgba(32,41,69,.4),0 8px 18px rgba(32,41,69,.2);filter:saturate(1.03);}
        .op-submit:disabled{opacity:.72;cursor:not-allowed;transform:none;}
        .op-notice{margin-top:14px;padding:13px 15px;border-radius:14px;background:#fff4f2;border:1px solid #efd6d2;color:#a0443a;font-size:15px;line-height:1.6;box-shadow:0 10px 24px rgba(32,41,69,.1);}
        .op-info{margin-top:14px;padding:13px 15px;border-radius:14px;background:#fffaf0;border:1px solid #eadfca;color:#6b5527;font-size:15px;line-height:1.6;box-shadow:0 10px 24px rgba(32,41,69,.1);}
        .op-success{margin-top:6px;padding:22px 20px;border-radius:18px;background:#fffaf0;border:1px solid #eadfca;color:#6b5527;box-shadow:0 12px 28px rgba(32,41,69,.12);text-align:center;}
        .op-success-icon{width:64px;height:64px;margin:0 auto 14px;border-radius:50%;display:grid;place-items:center;background:linear-gradient(180deg,#f4e3bd,#c19a52);color:#202945;box-shadow:0 10px 22px rgba(184,136,63,.28);}
        .op-success h3{margin:0 0 8px;font:800 22px/1.3 'Manrope',sans-serif;color:#202945;}
        .op-success p{margin:0;font-size:15px;line-height:1.75;color:#7a6841;}
        .op-success-link{display:inline-flex;align-items:center;justify-content:center;gap:9px;margin-top:18px;min-height:50px;padding:0 20px;border-radius:999px;background:linear-gradient(135deg,#caa45a 0%,#b8883f 100%);color:#fff;font:700 15px/1 'DM Sans',sans-serif;text-decoration:none;box-shadow:0 12px 26px rgba(184,136,63,.28);}
        .op-success-link:hover{filter:saturate(1.05);}
        .op-links{margin-top:20px;display:flex;gap:16px;flex-wrap:wrap;align-items:center;}
        .op-link{color:#8c6b32;font:700 14px/1.4 'DM Sans',sans-serif;text-decoration:underline;text-underline-offset:3px;}
        .op-link:hover{color:var(--navy);}
        .op-security{margin-top:22px;display:flex;gap:10px;align-items:flex-start;color:#667085;font-size:14px;line-height:1.7;}
        .op-security svg{color:#8a7650;flex-shrink:0;margin-top:1px;}
        .op-security strong{color:var(--navy);}
        .op-copyright{margin:20px 0 0;color:#7e897f;font-size:13px;line-height:1.6;text-align:center;}

        @keyframes opPageIn{from{opacity:0;transform:translateY(26px) scale(.985);}to{opacity:1;transform:translateY(0) scale(1);}}
        @keyframes opFadeUp{from{opacity:0;transform:translateY(20px);}to{opacity:1;transform:translateY(0);}}
        @keyframes opFadeIn{from{opacity:0;}to{opacity:1;}}
        .op-shell{animation:opPageIn .75s cubic-bezier(.22,1,.36,1) both;}
        .op-brand,.op-wordmark{animation:opFadeUp .8s .12s cubic-bezier(.22,1,.36,1) both;}
        .op-visual-copy{animation:opFadeUp .85s .22s cubic-bezier(.22,1,.36,1) both;}
        .op-visual-foot{animation:opFadeIn .9s .45s ease both;}
        .op-form-wrap{animation:opFadeUp .8s .25s cubic-bezier(.22,1,.36,1) both;}
        .op-back{animation:opFadeIn .7s .08s ease both;}
        @media (prefers-reduced-motion: reduce){
          .op-shell,.op-brand,.op-wordmark,.op-visual-copy,.op-visual-foot,.op-form-wrap,.op-back{animation:none !important;transition:none !important;}
        }

        @media (max-width:1100px){
          .op-shell{min-height:min(680px,calc(100svh - 44px));}
          .op-visual{padding:26px 28px;}
          .op-form-card{padding:36px 30px;}
          .op-wordmark{font-size:clamp(46px,4.8vw,62px);}
        }
        @media (max-width:980px){
          .op-shell{grid-template-columns:1fr 1fr;min-height:min(680px,calc(100svh - 40px));}
          .op-form-card{margin-left:0;margin-right:-44px;padding:36px 30px;}
          .op-wordmark{left:42px;top:92px;font-size:54px;}
          .op-brand{left:42px;}
        }
        @media (max-height:760px) and (min-width:861px){
          .op-page{padding:16px;}
          .op-shell{min-height:0;}
          .op-visual{padding:22px 26px;}
          .op-visual-media{min-height:260px;}
          .op-form-card{margin-top:24px;margin-bottom:24px;padding:30px 30px;}
          .op-wordmark{top:80px;font-size:50px;}
          .op-wordmark small{top:56px;}
        }
        @media (max-width:860px){
          .op-page{padding:24px 18px;display:flex;justify-content:center;align-items:flex-start;min-height:100svh;overflow-y:auto;
            background:
              radial-gradient(circle at 14% 12%,rgba(255,255,255,.72),transparent 28%),
              linear-gradient(160deg,#fffdf9 0%,#faf6ef 48%,#f1eadb 100%);
          }
          .op-page::before{content:"";position:fixed;right:-18vw;top:5%;width:clamp(220px,62vw,340px);height:clamp(220px,62vw,340px);border-radius:50%;
            background:linear-gradient(135deg,rgba(43,58,102,.3),rgba(32,41,69,.16));border:1px solid rgba(43,58,102,.2);
            box-shadow:inset 0 0 0 18px rgba(255,255,255,.12),0 20px 48px rgba(32,41,69,.18);pointer-events:none;display:block;}
          .op-page::after{content:"";position:fixed;left:-20vw;bottom:-14vw;width:clamp(240px,72vw,390px);height:clamp(240px,72vw,390px);border-radius:50%;
            background:linear-gradient(135deg,rgba(32,41,69,.24),rgba(43,58,102,.14));border:1px solid rgba(43,58,102,.16);
            box-shadow:inset 0 0 0 24px rgba(255,255,255,.1),0 18px 44px rgba(32,41,69,.16);pointer-events:none;display:block;}
          .op-leaf-art{display:none;}
          .op-content{gap:18px;margin:auto 0;}
          .op-page-title{color:#101828;}
          .op-shell{display:block;max-width:560px;min-height:auto;border:0;background:transparent;box-shadow:none;}
          .op-visual{display:none;}
          .op-form-card{margin:0;padding:28px 22px;border-radius:30px;background:rgba(255,253,249,.78);border:1px solid rgba(255,255,255,.9);box-shadow:0 30px 82px rgba(32,41,69,.2),0 8px 24px rgba(32,41,69,.1);backdrop-filter:blur(10px) saturate(110%);-webkit-backdrop-filter:blur(10px) saturate(110%);}
          .op-back{color:#202945;}.op-back:hover{color:#8a6830;}
          .op-icon-badge{background:#f8f1df;border-color:#eadfca;color:#8a6830;box-shadow:0 8px 18px rgba(32,41,69,.08);}
          .op-form-kicker{color:#8a6830;}
          .op-form-wrap h2{color:#101828;}.op-form-wrap h2 span{color:#202945;}
          .op-subtitle{color:#344054;}
          .op-label{color:#101828;}
          .op-otp-input{background:#fff;border-color:#ddd3bf;box-shadow:0 8px 20px rgba(32,41,69,.08);color:#101828;}
          .op-otp-input:focus{border-color:#8a7650;box-shadow:0 0 0 4px rgba(193,154,82,.14),0 10px 24px rgba(32,41,69,.12);}
          .op-resend{color:#8c6b32;}
          .op-submit{background:linear-gradient(135deg,#caa45a 0%,#b8883f 100%);box-shadow:0 14px 28px rgba(184,136,63,.28);}
          .op-notice{background:#fff6f4;border-color:#f2d8d5;color:#a0443a;}
          .op-info,.op-success{background:#fffaf0;border-color:#eadfca;color:#6b5527;}
          .op-success h3{color:#101828;}.op-success p{color:#7a6841;}
          .op-link{color:#8c6b32;}
          .op-security{color:#344054;}.op-security strong{color:#101828;}.op-security svg{color:#8a7650;}
          .op-copyright{color:#5a657d;}
        }
        @media (max-width:680px){
          .op-page{padding:18px 12px;}
          .op-content{gap:14px;}
          .op-page-title{font-size:16px;}
          .op-form-card{padding:28px 20px;border-radius:26px;}
          .op-form-wrap h2{font-size:38px;}
          .op-subtitle{font-size:16px;line-height:1.7;}
          .op-otp-row{gap:8px;}
          .op-otp-input{height:58px;font-size:22px;border-radius:14px;}
          .op-submit{min-height:58px;width:100%;}
          .op-links{gap:10px;}
        }
        @media (max-width:380px){
          .op-page{padding:14px 10px;}
          .op-form-card{padding:22px 15px;}
          .op-form-wrap h2{font-size:28px;}
          .op-otp-row{gap:6px;}
          .op-otp-input{height:52px;font-size:20px;border-radius:12px;}
          .op-resend-row,.op-security{font-size:13px;}
          .op-submit{font-size:16px;}
        }
      `}</style>

      <svg className="op-leaf-art" viewBox="0 0 240 240" fill="none" aria-hidden="true">
        <path d="M210 225C185 190 175 150 156 118C130 75 88 52 36 36" stroke="currentColor" strokeWidth="2"/>
        <path d="M156 118C170 88 192 70 222 58" stroke="currentColor" strokeWidth="2"/>
        <path d="M124 88C111 60 88 43 58 32" stroke="currentColor" strokeWidth="2"/>
        <ellipse cx="50" cy="30" rx="24" ry="10" transform="rotate(-22 50 30)" stroke="currentColor" strokeWidth="1.5"/>
        <ellipse cx="218" cy="60" rx="22" ry="9" transform="rotate(22 218 60)" stroke="currentColor" strokeWidth="1.5"/>
        <ellipse cx="62" cy="200" rx="24" ry="10" transform="rotate(-52 62 200)" stroke="currentColor" strokeWidth="1.5"/>
      </svg>
      <svg className="op-leaf-art op-leaf-art-b" viewBox="0 0 160 200" fill="none" aria-hidden="true">
        <path d="M80 190C80 145 76 108 72 78C68 50 58 28 38 12" stroke="currentColor" strokeWidth="1.8"/>
        <path d="M72 82C92 64 110 58 132 58" stroke="currentColor" strokeWidth="1.8"/>
        <ellipse cx="38" cy="16" rx="18" ry="8" transform="rotate(-25 38 16)" stroke="currentColor" strokeWidth="1.4"/>
        <ellipse cx="130" cy="60" rx="18" ry="8" transform="rotate(15 130 60)" stroke="currentColor" strokeWidth="1.4"/>
      </svg>

      <div className="op-content">
        

        <section className="op-shell">
          <aside className="op-visual" aria-label="OTP verification visual">
            <div className="op-brand">
              <span className="op-brand-icon"><Building2 size={21} /></span>
              <span>DPP INSTITUTE OF TECHNOLOGY</span>
            </div>

            <div className="op-visual-media">
              <img src={image} alt="Floral artwork used for the verification visual" className="op-visual-img" />
            </div>

            <div className="op-visual-copy">
              <p className="op-kicker">ACCOUNT RECOVERY</p>
              <h1>One step <span>away.</span></h1>
              <p>Confirm the 6-digit code from your registered contact channel and continue securely.</p>
            </div>

            <div className="op-visual-foot">
              <span><Smartphone size={15} /> 6-digit code</span>
              <span><ShieldCheck size={15} /> Secure check</span>
            </div>
          </aside>

          <div className="op-form-card">
            <Link className="op-back" to="/"><ArrowLeft size={16} /> Back to home</Link>

            <div className="op-form-wrap">
              <div className="op-icon-badge"><KeyRound size={24} /></div>
              <p className="op-form-kicker">VERIFY ACCOUNT</p>
              <h2>Enter <span>OTP</span></h2>
              <p className="op-subtitle">Type the 6-digit verification code sent to your registered email or phone number.</p>

              {!verified ? (
                <form className="op-form" onSubmit={handleSubmit}>
                  <label className="op-label" htmlFor="opDigit1">Verification code</label>
                  <div className="op-otp-row" role="group" aria-label="6-digit verification code">
                    {digits.map((digit, index) => (
                      <input
                        key={index}
                        ref={(element) => { inputs.current[index] = element; }}
                        id={index === 0 ? "opDigit1" : `opDigit${index + 1}`}
                        className="op-otp-input"
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        maxLength={1}
                        value={digit}
                        aria-label={`Digit ${index + 1}`}
                        autoComplete={index === 0 ? "one-time-code" : "off"}
                        onChange={(event) => handleChange(index, event)}
                        onKeyDown={(event) => handleKeyDown(index, event)}
                        onPaste={(event) => handlePaste(index, event)}
                      />
                    ))}
                  </div>

                  <div className="op-resend-row">
                    <span>Didn’t receive the code?</span>
                    <button className="op-resend" type="button" onClick={handleResend} disabled={resendIn > 0}>
                      <RotateCcw size={14} />
                      {resendIn > 0 ? `Resend in ${resendIn}s` : "Resend code"}
                    </button>
                  </div>

                  <button className="op-submit" type="submit" disabled={loading}>
                    {loading ? "Verifying..." : "Verify code"}
                    {!loading && <ArrowRight size={17} />}
                  </button>
                </form>
              ) : (
                <div className="op-success" role="status">
                  <div className="op-success-icon"><CheckCircle2 size={30} /></div>
                  <h3>Verification complete</h3>
                  <p>Your code has been accepted in this demo flow. Password reset can be connected to the backend next.</p>
                  <Link className="op-success-link" to="/">Continue to homepage <ArrowRight size={16} /></Link>
                </div>
              )}

              {notice && <div className="op-notice" role="status">{notice}</div>}
              {!notice && resendMessage && <div className="op-info" role="status">{resendMessage}</div>}

              <div className="op-links">
                <Link className="op-link" to="/forgot-password">Back to password help</Link>
              </div>

              <div className="op-security">
                <Mail size={17} />
                <span><strong>Need help?</strong><br />For security reasons, verification codes are shared only through authorized institute channels.</span>
              </div>
            </div>

            <p className="op-copyright">© {new Date().getFullYear()} DPP Institute of Technology</p>
          </div>
        </section>
      </div>
    </main>
  );
}
