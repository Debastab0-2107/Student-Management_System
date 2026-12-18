import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Mail,
  ShieldCheck,
  KeyRound,
  Building2,
  CheckCircle2,
  Leaf,
} from "lucide-react";

export default function ForgotPassword() {
  const [identifier, setIdentifier] = useState("");
  // Student now uses the dedicated /student/forgot-password email-link flow.
  // This shared page is preserved for Admin/Faculty navigation.
  const [role, setRole] = useState("FACULTY");
  const [notice, setNotice] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  function handleSubmit(event) {
    event.preventDefault();
    setNotice("");

    const clean = identifier.trim();
    if (!clean) {
      setNotice("Please enter your ID or email address.");
      return;
    }

    // UI-only flow: show confirmation state. Backend reset can be wired later.
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setSubmitted(true);
    }, 700);
  }

  const image = "https://i.pinimg.com/736x/66/34/f3/6634f35dcf76e0dcd91f52381ffe3e81.jpg";

  return (
    <main className="fp-page">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Manrope:wght@400;500;600;700;800&family=Playfair+Display:wght@700;800&display=swap');
        .fp-page{
          --navy:#202945;--navy-deep:#16203a;--navy-mid:#2b3a66;--gold:#c19a52;--gold-pale:#f0dba8;--gold-deep:#8a6830;
          --cream:#fffdf8;--glass:rgba(255,251,245,.66);--ink:#202945;--muted:#5a657d;
          min-height:100svh;margin:0;padding:clamp(18px,2.5vw,28px);display:grid;place-items:center;position:relative;overflow-x:hidden;overflow-y:auto;
          font-family:'DM Sans',sans-serif;color:var(--ink);box-sizing:border-box;
          background:
            radial-gradient(circle at 12% 16%,rgba(255,255,255,.72),transparent 26%),
            linear-gradient(180deg,#faf6ef 0%,#f1eadb 100%);
        }
        .fp-page *,.fp-page *::before,.fp-page *::after{box-sizing:border-box;}
        .fp-page::before{content:"";position:absolute;inset:0;pointer-events:none;opacity:.24;
          background-image:radial-gradient(circle at 30% 30%,rgba(255,255,255,.8) 0 1px,transparent 1.5px);background-size:18px 18px;}

        .fp-leaf-art{position:absolute;right:-28px;bottom:-34px;width:min(520px,52vw);height:min(520px,52vw);pointer-events:none;color:rgba(255,255,255,.42);z-index:0;}
        .fp-leaf-art-b{right:12%;bottom:-60px;width:min(260px,30vw);height:min(300px,34vw);opacity:.6;}

        .fp-content{position:relative;z-index:1;width:100%;display:flex;flex-direction:column;align-items:center;gap:26px;}
        .fp-page-title{margin:0;color:#202945;font:800 18px/1.2 'Manrope',sans-serif;letter-spacing:.4px;text-align:center;}

        .fp-shell{width:min(1180px,100%);min-height:min(740px,calc(100svh - 56px));display:grid;grid-template-columns:1.06fr .94fr;position:relative;
          border:1px solid rgba(255,255,255,.92);border-radius:32px;background:rgba(255,255,255,.12);
          box-shadow:0 36px 100px rgba(32,41,69,.26),0 12px 32px rgba(32,41,69,.14);}

        .fp-visual{position:relative;overflow:hidden;margin:10px;border-radius:26px;padding:30px 34px 28px;display:flex;flex-direction:column;gap:16px;color:#fff;background:linear-gradient(180deg, white 0%,#fffdf9 100%);box-shadow:0 20px 52px rgba(32,41,69,.18);isolation:isolate;}
        .fp-visual::before{content:"";position:absolute;inset:0;z-index:-2;background:linear-gradient(180deg,rgba(255,255,255,.18),rgba(32,41,69,.08));}
        .fp-visual-media{position:relative;z-index:3;margin:0 -6px;flex:1;min-height:min(360px,44vh);border-radius:22px;overflow:hidden;background:#fffdf9;box-shadow:0 26px 58px rgba(32,41,69,.26),0 8px 18px rgba(32,41,69,.14);}
        .fp-visual-img{width:100%;height:100%;object-fit:cover;display:block;filter:saturate(.92) contrast(1.02);}
        .fp-brand{position:absolute;top:48px;left:56px;z-index:4;display:flex;align-items:center;gap:12px;color:#202945;font:800 12px/1.4 'Manrope',sans-serif;letter-spacing:1.6px;text-transform:uppercase;text-shadow:0 1px 10px rgba(255,255,255,.8);}
        .fp-brand-icon{width:48px;height:48px;display:grid;place-items:center;border-radius:13px;background:rgba(255,255,255,.78);border:1px solid rgba(255,255,255,.9);color:var(--navy);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);box-shadow:0 12px 26px rgba(32,41,69,.2);}
        .fp-wordmark{position:absolute;top:100px;left:58px;z-index:4;display:flex;align-items:flex-start;color:#fff;font:800 clamp(48px,5vw,70px)/1 'Playfair Display',Georgia,serif;letter-spacing:-1px;text-shadow:0 6px 22px rgba(32,41,69,.28);}
        .fp-wordmark-leaf{margin:2px 0 0 2px;color:#8a6830;filter:drop-shadow(0 2px 4px rgba(255,255,255,.6));transform:rotate(24deg);}
        .fp-wordmark small{position:absolute;top:64px;left:4px;color:#fff;font:700 12px/1.4 'Manrope',sans-serif;letter-spacing:2px;text-transform:uppercase;white-space:nowrap;text-shadow:0 3px 12px rgba(32,41,69,.32);}
        .fp-visual-copy{position:relative;z-index:3;padding:0 6px;}
        .fp-kicker{margin:0 0 10px;color:var(--gold-deep);font:800 13px/1.4 'Manrope',sans-serif;letter-spacing:2.2px;text-transform:uppercase;}
        .fp-visual-copy h1{margin:0;color:var(--navy);font:800 clamp(34px,3.6vw,46px)/1.15 'Manrope',sans-serif;letter-spacing:-1.1px;}
        .fp-visual-copy h1 span{color:#c19a52;}
        .fp-visual-copy p{margin:10px 0 0;max-width:440px;font-size:16px;line-height:1.75;color:#5a657d;}
        .fp-visual-foot{position:relative;z-index:3;display:flex;gap:22px;flex-wrap:wrap;color:#5a657d;font-size:14px;font-weight:700;}
        .fp-visual-foot span{display:flex;align-items:center;gap:8px;}
        .fp-visual-foot svg{color:#8a7650;}

        .fp-form-card{position:relative;z-index:5;margin:46px 12px 46px -min(78px,6.5vw);padding:clamp(34px,3.8vw,48px) clamp(30px,4vw,56px) 38px;border-radius:clamp(24px,2.4vw,30px);
          background:var(--glass);border:1px solid rgba(255,255,255,.82);
          box-shadow:0 36px 88px rgba(32,41,69,.28),0 12px 30px rgba(32,41,69,.14),inset 0 1px 0 rgba(255,255,255,.95);
          backdrop-filter:blur(14px) saturate(108%);-webkit-backdrop-filter:blur(14px) saturate(108%);
          display:flex;flex-direction:column;justify-content:center;min-width:0;}
        .fp-back{display:inline-flex;align-items:center;gap:8px;width:fit-content;color:#667265;font:700 14px/1 'DM Sans',sans-serif;text-decoration:none;margin-bottom:22px;transition:color .2s ease,transform .2s ease;}
        .fp-back:hover{color:var(--navy);transform:translateX(-2px);}
        .fp-form-wrap{width:100%;max-width:430px;margin:0 auto;}
        .fp-icon-badge{width:58px;height:58px;border-radius:15px;display:grid;place-items:center;background:rgba(255,255,255,.72);border:1px solid rgba(255,255,255,.9);color:var(--navy);margin-bottom:18px;box-shadow:0 14px 28px rgba(32,41,69,.16);}
        .fp-form-kicker{margin:0 0 8px;color:#8a7650;font:800 13px/1.4 'Manrope',sans-serif;letter-spacing:2px;text-transform:uppercase;}
        .fp-form-wrap h2{margin:0;color:var(--ink);font:700 clamp(36px,4vw,50px)/1.1 'Manrope',sans-serif;letter-spacing:-1.2px;}
        .fp-form-wrap h2 span{color:#c19a52;}
        .fp-subtitle{margin:12px 0 24px;color:#5a657d;font-size:16px;line-height:1.75;max-width:420px;}
        .fp-form{display:flex;flex-direction:column;gap:14px;}
        .fp-label{margin:0 0 6px 4px;color:#202945;font:700 15px/1.3 'DM Sans',sans-serif;}
        .fp-input{display:flex;align-items:center;gap:11px;min-height:60px;padding:0 20px;border-radius:999px;border:1.5px solid #ddd3bf;background:#fff;box-shadow:0 9px 22px rgba(32,41,69,.11),0 2px 7px rgba(32,41,69,.06);transition:border-color .2s ease,box-shadow .2s ease;}
        .fp-input:hover{border-color:#c8b48a;box-shadow:0 12px 26px rgba(32,41,69,.14),0 3px 8px rgba(32,41,69,.07);}
        .fp-input:focus-within{border-color:#8a7650;box-shadow:0 0 0 4px rgba(43,58,102,.14),0 12px 28px rgba(32,41,69,.14);}
        .fp-input svg{color:#7b887d;flex-shrink:0;}
        .fp-input input,.fp-input select{width:100%;min-width:0;border:0;outline:none;background:transparent;color:var(--ink);font:500 17px/1.4 'DM Sans',sans-serif;padding:16px 0;}
        .fp-input input::placeholder{color:#98a39a;}
        .fp-input select{cursor:pointer;}
        .fp-submit{margin-top:10px;min-height:60px;border:0;border-radius:999px;padding:0 24px;display:inline-flex;align-items:center;justify-content:center;gap:12px;cursor:pointer;
          background:linear-gradient(180deg,#2b3a66 0%,#202945 100%);color:#fff;font:700 17px/1 'DM Sans',sans-serif;letter-spacing:.1px;
          box-shadow:0 18px 38px rgba(32,41,69,.34),0 6px 16px rgba(32,41,69,.18);transition:transform .2s ease,box-shadow .2s ease,filter .2s ease;}
        .fp-submit:hover{transform:translateY(-1px);box-shadow:0 24px 46px rgba(32,41,69,.4),0 8px 18px rgba(32,41,69,.2);filter:saturate(1.03);}
        .fp-submit:disabled{opacity:.72;cursor:not-allowed;transform:none;}
        .fp-notice{margin-top:14px;padding:13px 15px;border-radius:14px;background:#fff4f2;border:1px solid #efd6d2;color:#a0443a;font-size:15px;line-height:1.6;box-shadow:0 10px 24px rgba(32,41,69,.1);}
        .fp-success{margin-top:6px;padding:20px;border-radius:18px;background:#fffaf0;border:1px solid #eadfca;color:#6b5527;box-shadow:0 12px 28px rgba(32,41,69,.12);}
        .fp-success-head{display:flex;align-items:center;gap:10px;font:800 17px/1.3 'DM Sans',sans-serif;color:#6b5527;margin-bottom:8px;}
        .fp-success p{margin:0;font-size:15px;line-height:1.75;color:#7a6841;}
        .fp-success-action{display:inline-flex;align-items:center;justify-content:center;gap:9px;margin-top:16px;min-height:48px;padding:0 18px;border-radius:999px;
          background:linear-gradient(135deg,#caa45a 0%,#b8883f 100%);color:#fff;font:700 14px/1 'DM Sans',sans-serif;text-decoration:none;
          box-shadow:0 12px 24px rgba(184,136,63,.26);transition:transform .2s ease,filter .2s ease;}
        .fp-success-action:hover{transform:translateY(-1px);filter:saturate(1.05);}
        .fp-links{margin-top:20px;display:flex;gap:16px;flex-wrap:wrap;align-items:center;}
        .fp-link{color:#8c6b32;font:700 14px/1.4 'DM Sans',sans-serif;text-decoration:underline;text-underline-offset:3px;}
        .fp-link:hover{color:var(--navy);}
        .fp-security{margin-top:22px;display:flex;gap:10px;align-items:flex-start;color:#667085;font-size:14px;line-height:1.7;}
        .fp-security svg{color:#8a7650;flex-shrink:0;margin-top:1px;}
        .fp-security strong{color:var(--navy);}
        .fp-copyright{margin:20px 0 0;color:#7e897f;font-size:13px;line-height:1.6;text-align:center;}

        /* entrance animations */
        @keyframes fpPageIn{from{opacity:0;transform:translateY(26px) scale(.985);}to{opacity:1;transform:translateY(0) scale(1);}}
        @keyframes fpFadeUp{from{opacity:0;transform:translateY(20px);}to{opacity:1;transform:translateY(0);}}
        @keyframes fpFadeIn{from{opacity:0;}to{opacity:1;}}
        .fp-shell{animation:fpPageIn .75s cubic-bezier(.22,1,.36,1) both;}
        .fp-brand,.fp-wordmark{animation:fpFadeUp .8s .12s cubic-bezier(.22,1,.36,1) both;}
        .fp-visual-copy{animation:fpFadeUp .85s .22s cubic-bezier(.22,1,.36,1) both;}
        .fp-visual-foot{animation:fpFadeIn .9s .45s ease both;}
        .fp-form-wrap{animation:fpFadeUp .8s .25s cubic-bezier(.22,1,.36,1) both;}
        .fp-back{animation:fpFadeIn .7s .08s ease both;}
        @media (prefers-reduced-motion: reduce){
          .fp-shell,.fp-brand,.fp-wordmark,.fp-visual-copy,.fp-visual-foot,.fp-form-wrap,.fp-back{animation:none !important;transition:none !important;}
        }

        @media (max-width:1100px){
          .fp-shell{min-height:min(680px,calc(100svh - 44px));}
          .fp-visual{padding:26px 28px;}
          .fp-form-card{padding:36px 30px;}
          .fp-wordmark{font-size:clamp(46px,4.8vw,62px);}
        }
        @media (max-width:980px){
          .fp-shell{grid-template-columns:1fr 1fr;min-height:min(680px,calc(100svh - 40px));}
          .fp-form-card{margin-left:-44px;padding:36px 30px;}
          .fp-wordmark{left:42px;top:92px;font-size:54px;}
          .fp-brand{left:42px;}
        }
        @media (max-height:760px) and (min-width:861px){
          .fp-page{padding:16px;}
          .fp-shell{min-height:0;}
          .fp-visual{padding:22px 26px;}
          .fp-visual-media{min-height:260px;}
          .fp-form-card{margin-top:24px;margin-bottom:24px;padding:30px 30px;}
          .fp-wordmark{top:80px;font-size:50px;}
          .fp-wordmark small{top:56px;}
        }
        @media (max-width:860px){
          .fp-page{padding:24px 18px;display:flex;justify-content:center;align-items:flex-start;min-height:100svh;overflow-y:auto;
            background:
              radial-gradient(circle at 14% 12%,rgba(255,255,255,.72),transparent 28%),
              linear-gradient(160deg,#fffdf9 0%,#faf6ef 48%,#f1eadb 100%);
          }
          .fp-page::before{content:"";position:fixed;right:-18vw;top:5%;width:clamp(220px,62vw,340px);height:clamp(220px,62vw,340px);border-radius:50%;
            background:linear-gradient(135deg,rgba(43,58,102,.3),rgba(32,41,69,.16));border:1px solid rgba(43,58,102,.2);
            box-shadow:inset 0 0 0 18px rgba(255,255,255,.12),0 20px 48px rgba(32,41,69,.18);pointer-events:none;display:block;}
          .fp-page::after{content:"";position:fixed;left:-20vw;bottom:-14vw;width:clamp(240px,72vw,390px);height:clamp(240px,72vw,390px);border-radius:50%;
            background:linear-gradient(135deg,rgba(32,41,69,.24),rgba(43,58,102,.14));border:1px solid rgba(43,58,102,.16);
            box-shadow:inset 0 0 0 24px rgba(255,255,255,.1),0 18px 44px rgba(32,41,69,.16);pointer-events:none;display:block;}
          .fp-leaf-art{display:none;}
          .fp-content{gap:18px;margin:auto 0;}
          .fp-page-title{color:#101828;}
          .fp-shell{display:block;max-width:560px;min-height:auto;border:0;background:transparent;box-shadow:none;}
          .fp-visual{display:none;}
          .fp-form-card{margin:0;padding:28px 22px;border-radius:30px;background:rgba(255,253,249,.78);border:1px solid rgba(255,255,255,.9);box-shadow:0 30px 82px rgba(32,41,69,.2),0 8px 24px rgba(32,41,69,.1);backdrop-filter:blur(10px) saturate(110%);-webkit-backdrop-filter:blur(10px) saturate(110%);}
          .fp-back{color:#202945;}.fp-back:hover{color:#8a6830;}
          .fp-icon-badge{background:#f8f1df;border-color:#eadfca;color:#8a6830;box-shadow:0 8px 18px rgba(32,41,69,.08);}
          .fp-form-kicker{color:#8a6830;}
          .fp-form-wrap h2{color:#101828;}.fp-form-wrap h2 span{color:#202945;}
          .fp-subtitle{color:#344054;}
          .fp-label{color:#101828;}
          .fp-input{background:#fff;border-color:#ddd3bf;box-shadow:0 8px 20px rgba(32,41,69,.08);}
          .fp-input:focus-within{border-color:#8a7650;box-shadow:0 0 0 4px rgba(193,154,82,.14),0 10px 24px rgba(32,41,69,.12);}
          .fp-input svg{color:#8a7650;}
          .fp-input input,.fp-input select{color:#101828;}
          .fp-input input::placeholder{color:#7b8698;}
          .fp-input select option{color:#202945;}
          .fp-submit{background:linear-gradient(135deg,#caa45a 0%,#b8883f 100%);box-shadow:0 14px 28px rgba(184,136,63,.28);}
          .fp-notice{background:#fff6f4;border-color:#f2d8d5;color:#a0443a;}
          .fp-success{background:#fffaf0;border-color:#eadfca;color:#6b5527;}
          .fp-success-head{color:#6b5527;}.fp-success p{color:#7a6841;}
          .fp-link{color:#8c6b32;}
          .fp-security{color:#344054;}.fp-security strong{color:#101828;}.fp-security svg{color:#8a7650;}
          .fp-copyright{color:#5a657d;}
        }
        @media (max-width:680px){
          .fp-page{padding:18px 12px;}
          .fp-content{gap:14px;}
          .fp-page-title{font-size:16px;}
          .fp-form-card{padding:28px 20px;border-radius:26px;}
          .fp-form-wrap h2{font-size:38px;}
          .fp-subtitle{font-size:16px;line-height:1.7;}
          .fp-input{min-height:58px;padding:0 18px;}
          .fp-submit{min-height:58px;width:100%;}
          .fp-links{gap:10px;}
        }
        @media (max-width:380px){
          .fp-page{padding:14px 10px;}
          .fp-form-card{padding:22px 15px;}
          .fp-form-wrap h2{font-size:28px;}
          .fp-label{font-size:14px;}
          .fp-input input,.fp-input select{font-size:17px;}
          .fp-security{font-size:13px;}
        }
      `}</style>

      <svg className="fp-leaf-art" viewBox="0 0 240 240" fill="none" aria-hidden="true">
        <path d="M210 225C185 190 175 150 156 118C130 75 88 52 36 36" stroke="currentColor" strokeWidth="2"/>
        <path d="M156 118C170 88 192 70 222 58" stroke="currentColor" strokeWidth="2"/>
        <path d="M124 88C111 60 88 43 58 32" stroke="currentColor" strokeWidth="2"/>
        <ellipse cx="50" cy="30" rx="24" ry="10" transform="rotate(-22 50 30)" stroke="currentColor" strokeWidth="1.5"/>
        <ellipse cx="218" cy="60" rx="22" ry="9" transform="rotate(22 218 60)" stroke="currentColor" strokeWidth="1.5"/>
        <ellipse cx="62" cy="200" rx="24" ry="10" transform="rotate(-52 62 200)" stroke="currentColor" strokeWidth="1.5"/>
      </svg>
      <svg className="fp-leaf-art fp-leaf-art-b" viewBox="0 0 160 200" fill="none" aria-hidden="true">
        <path d="M80 190C80 145 76 108 72 78C68 50 58 28 38 12" stroke="currentColor" strokeWidth="1.8"/>
        <path d="M72 82C92 64 110 58 132 58" stroke="currentColor" strokeWidth="1.8"/>
        <ellipse cx="38" cy="16" rx="18" ry="8" transform="rotate(-25 38 16)" stroke="currentColor" strokeWidth="1.4"/>
        <ellipse cx="130" cy="60" rx="18" ry="8" transform="rotate(15 130 60)" stroke="currentColor" strokeWidth="1.4"/>
      </svg>

      <div className="fp-content">
        

        <section className="fp-shell">
          <aside className="fp-visual" aria-label="Password recovery visual">
            <div className="fp-brand">
              <span className="fp-brand-icon"><Building2 size={21} /></span>
              <span>DPP INSTITUTE OF TECHNOLOGY</span>
            </div>

            

            <div className="fp-visual-media">
              <img src={image} alt="Botanical leaves used for the password recovery visual" className="fp-visual-img" />
            </div>

            <div className="fp-visual-copy">
              <p className="fp-kicker">ACCOUNT RECOVERY</p>
              <h1>Reset your <span>password.</span></h1>
              <p>It happens to everyone. Enter your details and we'll help you get back into your account securely.</p>
            </div>

            <div className="fp-visual-foot">
              <span><ShieldCheck size={15} /> Secure process</span>
              <span><KeyRound size={15} /> Account recovery</span>
            </div>
          </aside>

          <div className="fp-form-card">
            <Link className="fp-back" to="/"><ArrowLeft size={16} /> Back to home</Link>

            <div className="fp-form-wrap">
              <div className="fp-icon-badge"><KeyRound size={24} /></div>
              <p className="fp-form-kicker">PASSWORD HELP</p>
              <h2>Forgot <span>password?</span></h2>
              <p className="fp-subtitle">Enter your account details below. If an account matches, youâ€™ll receive password reset instructions.</p>

              {!submitted ? (
                <form className="fp-form" onSubmit={handleSubmit}>
                  <label className="fp-label" htmlFor="fpRole">I am a</label>
                  <div className="fp-input">
                    <ShieldCheck size={18} />
                    <select id="fpRole" value={role} onChange={(e) => setRole(e.target.value)}>
                      <option value="FACULTY">Faculty</option>
                      <option value="ADMIN">Administrator</option>
                    </select>
                  </div>

                  <label className="fp-label" htmlFor="fpIdentifier">ID / Email address</label>
                  <div className="fp-input">
                    <Mail size={18} />
                    <input
                      id="fpIdentifier"
                      type="text"
                      value={identifier}
                      onChange={(e) => { setIdentifier(e.target.value); setNotice(""); }}
                      placeholder="Email"
                      autoComplete="username"
                    />
                  </div>

                  <button className="fp-submit" type="submit" disabled={loading}>
                    {loading ? "Submitting..." : "Send reset instructions"}
                    {!loading && <ArrowRight size={17} />}
                  </button>
                </form>
              ) : (
                <div className="fp-success" role="status">
                  <div className="fp-success-head"><CheckCircle2 size={19} /> Request received</div>
                  <p>
                    If an account exists for <strong>{identifier.trim()}</strong>, password reset instructions will be shared through the registered contact channel.
                    Please contact the institute administration if you need immediate help.
                  </p>
                  <Link className="fp-success-action" to="/verify-otp">Enter OTP <ArrowRight size={16} /></Link>
                </div>
              )}

              {notice && <div className="fp-notice" role="status">{notice}</div>}

              <div className="fp-links">
                <Link className="fp-link" to="/">Go to homepage</Link>
                <Link className="fp-link" to="/faculty/forgot-password">Faculty? Use the reset-link flow</Link>
                <Link className="fp-link" to="/student/forgot-password">Student? Use the reset-link flow</Link>
              </div>

              <div className="fp-security">
                <ShieldCheck size={17} />
                <span><strong>Need help?</strong><br />For security reasons, password resets are handled by authorized institute channels.</span>
              </div>
            </div>

            <p className="fp-copyright">Â© {new Date().getFullYear()} DPP Institute of Technology</p>
          </div>
        </section>
      </div>
    </main>
  );
}

