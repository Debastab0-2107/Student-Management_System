// File: src/pages/auth/authPortalStyles.js
// Shared sleek glass-editorial stylesheet for Student, Faculty, and Admin login pages.
// Uses CSS variables injected per role palette so all three portals look cohesive yet distinct.
// Uses var(--app-font) consistently and supports PC + Android with 48px touch targets.

export const authPortalCss = `
.ap-page {
  min-height: 100svh;
  margin: 0;
  padding: clamp(16px, 3vw, 36px);
  display: grid;
  place-items: center;
  position: relative;
  overflow: hidden;
  background-color: var(--ap-deep);
  background-image:
    radial-gradient(900px 520px at 14% 12%, var(--ap-glow), transparent 62%),
    radial-gradient(760px 480px at 88% 88%, var(--ap-glow-soft), transparent 64%),
    linear-gradient(150deg, var(--ap-scrim-a), var(--ap-scrim-b)),
    var(--ap-bg-image);
  background-size: cover;
  background-position: center;
  font-family: var(--app-font, "Book Antiqua", Palatino, "Palatino Linotype", serif);
  color: var(--ap-ink);
  box-sizing: border-box;
  -webkit-tap-highlight-color: transparent;
}
.ap-page *, .ap-page *::before, .ap-page *::after { box-sizing: border-box; }
.ap-page::before {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  background-image: radial-gradient(rgba(255, 255, 255, 0.08) 1px, transparent 1px);
  background-size: 28px 28px;
  opacity: 0.45;
}

.ap-shell {
  width: 100%;
  max-width: 1420px;
  min-height: 780px;
  display: grid;
  grid-template-columns: 1.08fr 0.92fr;
  border-radius: 34px;
  overflow: hidden;
  position: relative;
  z-index: 1;
  background: var(--ap-panel-bg);
  border: 1px solid rgba(255, 255, 255, 0.36);
  box-shadow:
    0 48px 116px rgba(6, 10, 22, 0.5),
    0 0 0 1px var(--ap-border-gold);
  animation: apPageIn 0.7s cubic-bezier(0.22, 1, 0.36, 1) both;
}

/* Left cinematic visual panel */
.ap-visual {
  position: relative;
  overflow: hidden;
  padding: clamp(34px, 4vw, 52px);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  color: #fff;
  background-color: var(--ap-deep);
  background-image:
    linear-gradient(155deg, var(--ap-visual-a) 0%, var(--ap-visual-b) 55%, var(--ap-visual-c) 100%),
    var(--ap-bg-image);
  background-size: cover;
  background-position: center;
  isolation: isolate;
}
.ap-visual::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  background:
    radial-gradient(460px circle at 18% 14%, var(--ap-glow), transparent 62%),
    radial-gradient(360px circle at 84% 82%, var(--ap-glow-soft), transparent 64%);
}
.ap-visual::after {
  content: "";
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  width: 3px;
  background: linear-gradient(180deg, transparent, var(--ap-accent-light), var(--ap-accent), transparent);
  opacity: 0.75;
  z-index: 2;
}
.ap-visual > * { position: relative; z-index: 1; }

.ap-brand-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  flex-wrap: wrap;
}
.ap-brand {
  display: inline-flex;
  align-items: center;
  gap: 13px;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: #fff;
}
.ap-brand-icon {
  width: 58px;
  height: 58px;
  display: grid;
  place-items: center;
  border-radius: 17px;
  background: linear-gradient(145deg, var(--ap-accent-light), var(--ap-accent));
  color: var(--ap-deep);
  flex-shrink: 0;
  box-shadow: 0 5px 0 var(--ap-accent-dark), 0 14px 28px rgba(0, 0, 0, 0.28), inset 0 1px 0 rgba(255, 255, 255, 0.65);
}
.ap-brand {
  display: inline-flex;
  align-items: center;
  gap: 15px;
  font-size: 13.5px;
  font-weight: 800;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: #fff;
}
.ap-status-pill {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  padding: 9px 16px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--ap-accent-light);
  background: rgba(255, 255, 255, 0.09);
  border: 1px solid rgba(255, 255, 255, 0.22);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
}
.ap-status-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--ap-accent-light);
  box-shadow: 0 0 10px var(--ap-accent);
}

.ap-visual-copy { max-width: 530px; padding: 38px 0 28px; }
.ap-kicker {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  margin: 0 0 18px;
  color: var(--ap-accent-light);
  font-size: 13.5px;
  font-weight: 800;
  letter-spacing: 0.2em;
  text-transform: uppercase;
}
.ap-visual-copy h2,
.ap-visual-copy h1 {
  margin: 0;
  font-size: clamp(40px, 4.3vw, 62px);
  line-height: 1.06;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: #fff;
}
.ap-visual-copy h2 span,
.ap-visual-copy h1 span {
  color: var(--ap-accent-light);
  font-style: italic;
}
.ap-visual-copy > p {
  margin: 22px 0 0;
  max-width: 490px;
  font-size: clamp(17.5px, 1.28vw, 21px);
  line-height: 1.72;
  color: rgba(242, 245, 250, 0.92);
}

.ap-points {
  margin-top: 30px;
  display: grid;
  gap: 14px;
  max-width: 500px;
}
.ap-point {
  display: flex;
  gap: 15px;
  align-items: flex-start;
  padding: 16px 19px;
  border-radius: 18px;
  color: rgba(242, 245, 250, 0.95);
  font-size: 16px;
  line-height: 1.55;
  background: rgba(255, 255, 255, 0.09);
  border: 1px solid rgba(255, 255, 255, 0.18);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
}
.ap-point-icon {
  width: 40px;
  height: 40px;
  display: grid;
  place-items: center;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.13);
  border: 1px solid rgba(255, 255, 255, 0.24);
  color: var(--ap-accent-light);
  flex-shrink: 0;
}

.ap-quote {
  margin-top: 32px;
  padding: 22px 24px;
  border-radius: 20px;
  max-width: 500px;
  background: rgba(255, 255, 255, 0.09);
  border-left: 4px solid var(--ap-accent);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
}
.ap-quote p {
  margin: 0;
  font-size: 18.5px;
  line-height: 1.68;
  font-style: italic;
  color: #fff;
}
.ap-quote span {
  display: block;
  margin-top: 12px;
  color: var(--ap-accent-light);
  font-size: 12.5px;
  font-weight: 800;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.ap-visual-foot {
  display: flex;
  gap: 26px;
  flex-wrap: wrap;
  color: rgba(242, 245, 250, 0.9);
  font-size: 14.5px;
  font-weight: 700;
  padding-top: 20px;
  border-top: 1px solid rgba(255, 255, 255, 0.18);
}
.ap-visual-foot span { display: inline-flex; align-items: center; gap: 9px; }
.ap-visual-foot svg { color: var(--ap-accent-light); }

/* Right form panel */
.ap-form-panel {
  padding: clamp(32px, 4vw, 50px) clamp(26px, 4vw, 56px) 28px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  background: var(--ap-panel-bg);
  min-width: 0;
  width: 100%;
  position: relative;
}
.ap-form-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 24px;
}
.ap-back {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  min-height: 46px;
  padding: 0 18px 0 13px;
  border-radius: 999px;
  background: rgba(0, 0, 0, 0.04);
  border: 1px solid var(--ap-line);
  color: var(--ap-primary);
  font-size: 14.5px;
  font-weight: 700;
  text-decoration: none;
  transition: background 0.2s, transform 0.2s, border-color 0.2s;
}
.ap-back:hover {
  background: var(--ap-soft-bg);
  border-color: var(--ap-accent);
  transform: translateX(-2px);
}
.ap-mobile-brand {
  display: none;
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;
  color: #fff;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}
.ap-mobile-brand .ap-brand-icon { width: 44px; height: 44px; border-radius: 13px; }

.ap-form-wrap {
  width: 100%;
  max-width: 500px;
  margin: auto;
  animation: apFadeUp 0.72s 0.14s cubic-bezier(0.22, 1, 0.36, 1) both;
}
.ap-form-kicker {
  margin: 0 0 10px;
  color: var(--ap-accent-dark);
  font-size: 13.5px;
  font-weight: 800;
  letter-spacing: 0.2em;
  text-transform: uppercase;
}
.ap-heading {
  margin: 0;
  color: var(--ap-primary);
  font-size: clamp(36px, 3.6vw, 54px);
  line-height: 1.07;
  font-weight: 700;
  letter-spacing: -0.02em;
}
.ap-heading span { color: var(--ap-accent-dark); font-style: italic; }
.ap-subtitle {
  margin: 14px 0 30px;
  color: var(--ap-muted);
  font-size: 17.5px;
  line-height: 1.72;
}

.ap-form { display: flex; flex-direction: column; gap: 12px; }
.ap-label {
  color: var(--ap-primary);
  font-size: 15.5px;
  font-weight: 800;
  margin-top: 8px;
}
.ap-input-wrap {
  display: flex;
  align-items: center;
  gap: 14px;
  min-height: 62px;
  padding: 0 18px;
  border-radius: 17px;
  border: 1.5px solid var(--ap-line);
  background: #fff;
  box-shadow: 0 3px 10px rgba(15, 22, 42, 0.05);
  transition: border-color 0.2s, box-shadow 0.2s, transform 0.2s;
}
.ap-input-wrap:focus-within {
  border-color: var(--ap-accent);
  box-shadow: 0 0 0 4px var(--ap-focus-ring);
}
.ap-input-wrap svg { color: var(--ap-accent-dark); flex-shrink: 0; width: 20px; height: 20px; }
.ap-input-wrap input {
  width: 100%;
  min-width: 0;
  border: 0;
  outline: none;
  background: transparent;
  color: var(--ap-primary);
  font-family: inherit;
  font-size: 18px;
  font-weight: 600;
  padding: 16px 0;
}
.ap-input-wrap input::placeholder { color: #9099aa; font-weight: 400; }
.ap-eye {
  border: 0;
  background: transparent;
  min-width: 44px;
  min-height: 44px;
  display: grid;
  place-items: center;
  color: var(--ap-muted);
  cursor: pointer;
  border-radius: 12px;
}
.ap-eye:hover { color: var(--ap-primary); background: rgba(0, 0, 0, 0.05); }

.ap-forgot-row { display: flex; justify-content: flex-end; margin-top: 6px; }
.ap-forgot {
  color: var(--ap-accent-dark);
  font-size: 15px;
  font-weight: 700;
  text-decoration: none;
}
.ap-forgot:hover { color: var(--ap-primary); text-decoration: underline; text-underline-offset: 3px; }

.ap-error {
  margin-top: 10px;
  padding: 15px 18px;
  border-radius: 16px;
  background: #fff5f4;
  border: 1px solid #f0ccc8;
  color: #9e322a;
  font-size: 15.5px;
  line-height: 1.55;
  display: flex;
  gap: 11px;
  align-items: flex-start;
}

.ap-submit {
  position: relative;
  overflow: hidden;
  margin-top: 18px;
  min-height: 62px;
  border: 0;
  border-radius: 17px;
  padding: 0 28px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  cursor: pointer;
  background: linear-gradient(135deg, var(--ap-primary) 0%, var(--ap-deep) 100%);
  color: #fff;
  font-family: inherit;
  font-size: 18px;
  font-weight: 800;
  letter-spacing: 0.01em;
  box-shadow: 0 5px 0 var(--ap-accent), 0 20px 38px rgba(15, 22, 42, 0.25);
  transition: transform 0.16s ease, box-shadow 0.16s ease, filter 0.2s ease;
}
.ap-submit::after {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: linear-gradient(115deg, transparent 35%, rgba(255, 255, 255, 0.28) 50%, transparent 65%);
  transform: translateX(-120%);
  transition: transform 0.55s ease;
}
.ap-submit:hover {
  transform: translateY(2px);
  box-shadow: 0 4px 0 var(--ap-accent), 0 12px 24px rgba(15, 22, 42, 0.22);
}
.ap-submit:hover::after { transform: translateX(120%); }
.ap-submit:disabled { opacity: 0.72; cursor: not-allowed; transform: none; }
.ap-spinner {
  width: 18px;
  height: 18px;
  border: 2px solid rgba(255, 255, 255, 0.35);
  border-top-color: #fff;
  border-radius: 50%;
  animation: apSpin 0.8s linear infinite;
}
@keyframes apSpin { to { transform: rotate(360deg); } }

.ap-security {
  margin-top: 26px;
  display: flex;
  gap: 13px;
  align-items: flex-start;
  padding: 16px 18px;
  border-radius: 16px;
  background: var(--ap-soft-bg);
  border: 1px solid var(--ap-line);
  color: var(--ap-muted);
  font-size: 14.5px;
  line-height: 1.58;
}
.ap-security svg { color: var(--ap-accent-dark); flex-shrink: 0; margin-top: 2px; }
.ap-security strong { color: var(--ap-primary); }

/* Clean 1-click portal switcher */
.ap-switch {
  margin-top: 24px;
  padding-top: 20px;
  border-top: 1px dashed var(--ap-line);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}
.ap-switch span {
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--ap-muted);
}
.ap-switch-links { display: flex; gap: 8px; flex-wrap: wrap; }
.ap-switch-links a {
  padding: 8px 15px;
  border-radius: 999px;
  font-size: 14px;
  font-weight: 700;
  text-decoration: none;
  border: 1px solid var(--ap-line);
  color: var(--ap-primary);
  background: #fff;
  transition: background 0.2s, border-color 0.2s, color 0.2s;
}
.ap-switch-links a:hover { border-color: var(--ap-accent); background: var(--ap-soft-bg); }
.ap-switch-links a.is-current {
  background: var(--ap-primary);
  border-color: var(--ap-primary);
  color: var(--ap-accent-light);
}

.ap-copyright {
  margin: 22px 0 0;
  color: var(--ap-muted);
  font-size: 13.5px;
  text-align: center;
  opacity: 0.85;
}

@keyframes apPageIn { from { opacity: 0; transform: translateY(24px) scale(0.98); } to { opacity: 1; transform: none; } }
@keyframes apFadeUp { from { opacity: 0; transform: translateY(18px); } to { opacity: 1; transform: none; } }

@media (max-width: 980px) {
  .ap-shell { grid-template-columns: 1fr 1fr; min-height: 620px; }
  .ap-visual { padding: 32px 26px; }
}
@media (max-width: 860px) {
  .ap-page { padding: 20px 14px; align-items: center; overflow-y: auto; }
  .ap-shell {
    max-width: 520px;
    min-height: auto;
    grid-template-columns: 1fr;
    background: transparent;
    border: 0;
    box-shadow: none;
  }
  .ap-visual { display: none; }
  .ap-form-panel {
    padding: 26px 22px;
    border-radius: 26px;
    background: var(--ap-mobile-glass);
    border: 1px solid rgba(255, 255, 255, 0.28);
    box-shadow: 0 28px 70px rgba(0, 0, 0, 0.36);
    backdrop-filter: blur(16px) saturate(120%);
    -webkit-backdrop-filter: blur(16px) saturate(120%);
  }
  .ap-mobile-brand { display: flex; }
  .ap-back {
    background: rgba(255, 255, 255, 0.1);
    border-color: rgba(255, 255, 255, 0.26);
    color: #fff;
    min-height: 44px;
  }
  .ap-back:hover { background: rgba(255, 255, 255, 0.18); }
  .ap-form-kicker { color: var(--ap-accent-light); }
  .ap-heading, .ap-heading span { color: #fff; }
  .ap-subtitle { color: rgba(238, 242, 248, 0.88); }
  .ap-label { color: #fff; }
  .ap-input-wrap {
    background: rgba(255, 255, 255, 0.12);
    border-color: rgba(255, 255, 255, 0.34);
    box-shadow: none;
  }
  .ap-input-wrap:focus-within {
    border-color: var(--ap-accent-light);
    box-shadow: 0 0 0 4px rgba(255, 255, 255, 0.14);
  }
  .ap-input-wrap svg, .ap-eye { color: var(--ap-accent-light); }
  .ap-input-wrap input { color: #fff; }
  .ap-input-wrap input::placeholder { color: rgba(255, 255, 255, 0.72); }
  .ap-forgot { color: var(--ap-accent-light); }
  .ap-forgot:hover { color: #fff; }
  .ap-submit {
    background: linear-gradient(180deg, var(--ap-accent-light), var(--ap-accent));
    color: var(--ap-deep);
    box-shadow: 0 5px 0 var(--ap-accent-dark), 0 16px 28px rgba(0, 0, 0, 0.28);
  }
  .ap-error { background: rgba(130, 32, 28, 0.36); border-color: rgba(255, 190, 185, 0.4); color: #ffe8e6; }
  .ap-security { background: rgba(255, 255, 255, 0.08); border-color: rgba(255, 255, 255, 0.2); color: rgba(238, 242, 248, 0.9); }
  .ap-security strong, .ap-security svg { color: var(--ap-accent-light); }
  .ap-switch { border-top-color: rgba(255, 255, 255, 0.22); }
  .ap-switch span { color: rgba(238, 242, 248, 0.8); }
  .ap-switch-links a {
    background: rgba(255, 255, 255, 0.1);
    border-color: rgba(255, 255, 255, 0.26);
    color: #fff;
  }
  .ap-switch-links a.is-current {
    background: var(--ap-accent-light);
    border-color: var(--ap-accent-light);
    color: var(--ap-deep);
  }
  .ap-copyright { color: rgba(255, 255, 255, 0.78); }
}
@media (pointer: coarse) {
  .ap-eye, .ap-back, .ap-submit, .ap-switch-links a { min-height: 48px; }
  .ap-eye { min-width: 48px; }
  .ap-switch-links a { display: inline-flex; align-items: center; }
}
@media (prefers-reduced-motion: reduce) {
  .ap-shell, .ap-form-wrap { animation: none !important; }
  .ap-submit, .ap-submit::after, .ap-back { transition: none !important; }
}
`;
