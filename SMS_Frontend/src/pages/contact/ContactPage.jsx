// File: src/pages/contact/ContactPage.jsx
// Same contact details and the same message form (same fields, same demo submit),
// restyled to match the new landing and programs pages: navy / gold / cream only,
// 3D tilt + scroll reveals, copy-to-clipboard buttons, quick topic chips, pop-ups,
// and a mobile-first layout for Android (hamburger menu, big tap targets, 16px inputs,
// bottom-sheet pop-ups).
import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  ArrowUp,
  Mail,
  Phone,
  MapPin,
  Clock,
  MessageCircle,
  Send,
  Landmark,
  CheckCircle2,
  ShieldCheck,
  GraduationCap,
  Sparkles,
  Menu,
  X,
  Copy,
  Check,
  ChevronDown,
  Info,
} from "lucide-react";

const contactDetails = [
  {
    icon: Mail,
    title: "Email Us",
    value: "info@dppinstitute.edu",
    description: "Send us your questions anytime.",
    action: "mailto:info@dppinstitute.edu",
    actionLabel: "Send an email",
    copy: "info@dppinstitute.edu",
  },
  {
    icon: Phone,
    title: "Call Us",
    value: "+91 00000 00000",
    description: "Speak with our support team.",
    action: "tel:+91 00000 00000",
    actionLabel: "Call now",
    copy: "+91 00000 00000",
  },
  {
    icon: MapPin,
    title: "Visit Our Campus",
    value: "DPP Institute of Technology",
    description: "Contact the institute for directions.",
    action: null,
    actionLabel: "Ask for directions",
    copy: null,
  },
];

const supportItems = [
  {
    icon: Clock,
    title: "Office Hours",
    short: "Monday – Friday, 10:00 AM – 5:00 PM",
    intro: "These are the hours when the institute office is open.",
    points: ["Monday – Friday", "10:00 AM – 5:00 PM"],
    category: "General Enquiry",
  },
  {
    icon: MessageCircle,
    title: "General Enquiries",
    short: "Admissions, academics, and student services",
    intro: "Questions about admissions, academics, and student services.",
    points: ["Admissions", "Academics", "Student services"],
    category: "General Enquiry",
  },
  {
    icon: GraduationCap,
    title: "Student Support",
    short: "Portal access and student information",
    intro: "Help with portal access and student-related information.",
    points: ["Portal access", "Student-related information"],
    category: "Student Portal",
  },
];

const topics = [
  "General Enquiry",
  "Admissions",
  "Academic Support",
  "Student Portal",
  "Technical Issue",
  "Other",
];

const initialForm = {
  name: "",
  email: "",
  subject: "",
  category: "General Enquiry",
  message: "",
};

/* ------------------------------------------------------------------ helpers */
const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Mouse-only 3D tilt (touch screens ignore it so scrolling stays smooth). */
function Tilt({ children, className = "", max = 8 }) {
  const ref = useRef(null);

  const move = (e) => {
    if (e.pointerType !== "mouse" || !ref.current || prefersReducedMotion()) return;
    const r = ref.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    const s = ref.current.style;
    s.setProperty("--rx", `${(-y * max).toFixed(2)}deg`);
    s.setProperty("--ry", `${(x * max).toFixed(2)}deg`);
    s.setProperty("--gx", `${((x + 0.5) * 100).toFixed(0)}%`);
    s.setProperty("--gy", `${((y + 0.5) * 100).toFixed(0)}%`);
  };

  const reset = () => {
    if (!ref.current) return;
    ref.current.style.setProperty("--rx", "0deg");
    ref.current.style.setProperty("--ry", "0deg");
  };

  return (
    <div ref={ref} className={`ct-tilt ${className}`} onPointerMove={move} onPointerLeave={reset}>
      {children}
    </div>
  );
}

function Reveal({ children, delay = 0, className = "" }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setShown(true);
      return undefined;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.1 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`ct-reveal${shown ? " is-in" : ""} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

function Cube({ size, style }) {
  return (
    <div className="ct-cube" style={{ "--s": `${size}px`, ...style }} aria-hidden="true">
      <i />
      <i />
      <i />
      <i />
      <i />
      <i />
    </div>
  );
}

function InfoModal({ item, onClose, onWrite }) {
  const closeRef = useRef(null);

  useEffect(() => {
    if (!item) return undefined;
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [item, onClose]);

  if (!item) return null;
  const ItemIcon = item.icon;

  return (
    <div className="ct-modal-back" onClick={onClose}>
      <div
        className="ct-modal"
        role="dialog"
        aria-modal="true"
        aria-label={item.title}
        onClick={(e) => e.stopPropagation()}
      >
        <span className="ct-modal-grab" aria-hidden="true" />
        <button ref={closeRef} type="button" className="ct-modal-x" onClick={onClose} aria-label="Close">
          <X />
        </button>

        <div className="ct-modal-head">
          <span className="ct-modal-icon">
            <ItemIcon />
          </span>
          <h3>{item.title}</h3>
        </div>

        <p className="ct-modal-intro">{item.intro}</p>

        <ul className="ct-modal-list">
          {item.points.map((point) => (
            <li key={point}>
              <Check />
              {point}
            </li>
          ))}
        </ul>

        <div className="ct-modal-actions">
          <button type="button" className="ct-btn ct-btn-navy" onClick={() => onWrite(item.category)}>
            Write a message <ArrowRight />
          </button>
          <button type="button" className="ct-btn ct-btn-ghost" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

/* --------------------------------------------------------------------- page */
export default function ContactPage() {
  const [form, setForm] = useState(initialForm);
  const [submitted, setSubmitted] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);
  const [modal, setModal] = useState(null);
  const [copied, setCopied] = useState("");
  const successRef = useRef(null);
  const closeModal = useCallback(() => setModal(null), []);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    if (submitted) {
      setSubmitted(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    // Frontend demonstration only.
    // Connect this handler to your backend API to send messages.
    setSubmitted(true);
    setForm(initialForm);
  };

  useEffect(() => {
    if (submitted) {
      successRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [submitted]);

  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      setScrolled(window.scrollY > 24);
      setProgress(max > 0 ? (window.scrollY / max) * 100 : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollToForm = () => {
    setMenuOpen(false);
    document.getElementById("message-form")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const writeAbout = (category, subject) => {
    setModal(null);
    setSubmitted(false);
    setForm((previous) => ({
      ...previous,
      category,
      subject: subject && !previous.subject ? subject : previous.subject,
    }));
    setTimeout(scrollToForm, 60);
  };

  const copyValue = async (key, text) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch (err) {
      // Clipboard can be blocked; fall back to a temporary textarea.
      try {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      } catch (e) {
        return;
      }
    }
    setCopied(key);
    setTimeout(() => setCopied(""), 1800);
  };

  return (
    <div className="ct-page">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&family=Manrope:wght@400;500;600;700;800&display=swap');

        :root {
          --ct-navy: var(--navy, #292e4d);
          --ct-navy-dark: var(--navy-dark, #191d35);
          --ct-navy-light: var(--navy-light, #3b4266);
          --ct-gold: var(--gold, #c8a66a);
          --ct-gold-light: var(--gold-light, #ead9b3);
          --ct-bronze: #8a5a14;
          --ct-cream: #fff8ea;
          --ct-bg: var(--background, #fbf8f2);
          --ct-text: var(--text, #292e3c);
          --ct-muted: #4f5569;
          --ct-border: var(--border, #e5e2d8);
        }

        .ct-page {
          --z: 1;
          min-height: 100vh;
          overflow-x: clip;
          color: var(--ct-text);
          background: var(--ct-bg);
          font-family: Manrope, "Segoe UI", Roboto, Arial, sans-serif;
          -webkit-tap-highlight-color: transparent;
          -webkit-text-size-adjust: 100%;
        }
        .ct-page *, .ct-page *::before, .ct-page *::after { box-sizing: border-box; }
        .ct-page a { color: inherit; text-decoration: none; }
        .ct-page button, .ct-page input, .ct-page select, .ct-page textarea { font-family: inherit; touch-action: manipulation; }
        .ct-page h1, .ct-page h2, .ct-page h3 { font-family: Fraunces, Georgia, serif; margin: 0; letter-spacing: -0.01em; }
        .ct-page :focus-visible { outline: 3px solid var(--ct-gold); outline-offset: 3px; border-radius: 8px; }
        .ct-container { width: min(1200px, calc(100% - 48px)); margin: 0 auto; }

        .ct-reveal { opacity: 0; transform: translateY(26px) scale(.98); transition: opacity .7s ease, transform .7s cubic-bezier(.2,.7,.2,1); }
        .ct-reveal.is-in { opacity: 1; transform: none; }

        /* buttons */
        .ct-btn { display: inline-flex; align-items: center; justify-content: center; gap: 10px; min-height: 50px; padding: 0 22px; border-radius: 14px; border: 0; cursor: pointer;
          font-size: 15px; font-weight: 800; transition: transform .15s, box-shadow .15s, background .2s; }
        .ct-btn svg { width: 18px; height: 18px; flex: none; }
        .ct-page .ct-btn-navy { background: var(--ct-navy); color: #fff; box-shadow: 0 6px 0 var(--ct-navy-dark); }
        .ct-page .ct-btn-navy:hover { transform: translateY(3px); box-shadow: 0 3px 0 var(--ct-navy-dark); }
        .ct-page .ct-btn-gold { background: linear-gradient(180deg, var(--ct-gold-light), var(--ct-gold)); color: var(--ct-navy-dark); box-shadow: 0 6px 0 #9d8049; }
        .ct-page .ct-btn-gold:hover { transform: translateY(3px); box-shadow: 0 3px 0 #9d8049; }
        .ct-page .ct-btn-ghost { background: #fff; color: var(--ct-navy); border: 1.5px solid var(--ct-gold); }
        .ct-page .ct-btn-ghost:hover { background: var(--ct-cream); }

        /* header */
        .ct-header { position: sticky; top: 0; z-index: 60; }
        .ct-navbar { position: relative; background: rgba(255,248,234,.92); backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px); border-bottom: 1px solid rgba(138,90,20,.2); transition: background .25s, box-shadow .25s; }
        .ct-header.is-scrolled .ct-navbar { background: rgba(25,29,53,.95); box-shadow: 0 10px 30px rgba(10,12,28,.35); border-bottom-color: transparent; }
        .ct-nav-inner { min-height: 72px; display: flex; align-items: center; justify-content: space-between; gap: 20px; }
        .ct-brand { display: inline-flex; align-items: center; gap: 12px; min-width: 0; color: var(--ct-navy-dark); }
        .ct-header.is-scrolled .ct-brand, .ct-footer .ct-brand { color: #fff; }
        .ct-brand-mark { width: 46px; height: 46px; flex: none; display: grid; place-items: center; border-radius: 13px; background: linear-gradient(145deg, var(--ct-gold-light), var(--ct-gold)); color: var(--ct-navy-dark); box-shadow: 0 5px 0 #9d8049, 0 10px 18px rgba(0,0,0,.2); }
        .ct-brand-mark svg { width: 23px; height: 23px; }
        .ct-brand-copy { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
        .ct-brand-name { font-size: 15.5px; font-weight: 800; line-height: 1.15; }
        .ct-brand-subtitle { font-size: 11px; font-weight: 700; letter-spacing: .13em; text-transform: uppercase; opacity: .65; }
        .ct-nav-links { display: flex; align-items: center; gap: 4px; }
        .ct-nav-link { padding: 12px 15px; border-radius: 10px; font-size: 15px; font-weight: 700; color: var(--ct-navy); transition: background .2s, color .2s; }
        .ct-nav-link:hover { background: rgba(41,46,77,.08); }
        .ct-nav-link-active { color: var(--ct-bronze); background: rgba(200,166,106,.22); }
        .ct-header.is-scrolled .ct-nav-link { color: rgba(255,255,255,.88); }
        .ct-header.is-scrolled .ct-nav-link:hover { background: rgba(255,255,255,.1); color: #fff; }
        .ct-header.is-scrolled .ct-nav-link-active { color: var(--ct-gold-light); background: rgba(234,217,179,.16); }
        .ct-page .ct-nav-cta { display: inline-flex; align-items: center; gap: 8px; margin-left: 8px; min-height: 46px; padding: 0 18px; border-radius: 12px; background: linear-gradient(180deg, var(--ct-gold-light), var(--ct-gold)); color: var(--ct-navy-dark); font-size: 14px; font-weight: 800; box-shadow: 0 4px 0 #9d8049; transition: transform .15s, box-shadow .15s; }
        .ct-page .ct-nav-cta:hover { transform: translateY(2px); box-shadow: 0 2px 0 #9d8049; }
        .ct-nav-cta svg { width: 16px; height: 16px; }
        .ct-toggle { display: none; width: 48px; height: 48px; border-radius: 12px; border: 1px solid rgba(41,46,77,.25); background: rgba(255,255,255,.7); color: var(--ct-navy-dark); cursor: pointer; place-items: center; }
        .ct-header.is-scrolled .ct-toggle { border-color: rgba(255,255,255,.22); background: rgba(255,255,255,.08); color: #fff; }
        .ct-progress { position: absolute; left: 0; bottom: 0; height: 3px; width: 0; background: linear-gradient(90deg, var(--ct-gold), var(--ct-bronze), var(--ct-navy)); }

        /* 3D */
        .ct-tilt { --rx: 0deg; --ry: 0deg; transform: perspective(1100px) rotateX(var(--rx)) rotateY(var(--ry)); transform-style: preserve-3d; transition: transform .18s ease-out; }
        .ct-bg3d { position: absolute; inset: 0; perspective: 900px; pointer-events: none; }
        .ct-floor { position: absolute; left: -20%; right: -20%; bottom: -12%; height: 55%; background-image: linear-gradient(rgba(138,90,20,.16) 1px, transparent 1px), linear-gradient(90deg, rgba(138,90,20,.16) 1px, transparent 1px); background-size: 60px 60px; transform: perspective(520px) rotateX(62deg); transform-origin: top; mask-image: linear-gradient(to bottom, #000, transparent 85%); -webkit-mask-image: linear-gradient(to bottom, #000, transparent 85%); }
        .ct-orb { position: absolute; border-radius: 50%; animation: ct-float 9s ease-in-out infinite; }
        .ct-cube { position: absolute; width: var(--s); height: var(--s); transform-style: preserve-3d; animation: ct-spin 22s linear infinite, ct-float 8s ease-in-out infinite; }
        .ct-cube i { position: absolute; inset: 0; border: 1.5px solid rgba(138,90,20,.5); background: linear-gradient(145deg, rgba(234,217,179,.45), rgba(200,166,106,.12)); }
        .ct-cube i:nth-child(1) { transform: translateZ(calc(var(--s) / 2)); }
        .ct-cube i:nth-child(2) { transform: rotateY(90deg) translateZ(calc(var(--s) / 2)); }
        .ct-cube i:nth-child(3) { transform: rotateY(180deg) translateZ(calc(var(--s) / 2)); }
        .ct-cube i:nth-child(4) { transform: rotateY(-90deg) translateZ(calc(var(--s) / 2)); }
        .ct-cube i:nth-child(5) { transform: rotateX(90deg) translateZ(calc(var(--s) / 2)); }
        .ct-cube i:nth-child(6) { transform: rotateX(-90deg) translateZ(calc(var(--s) / 2)); }
        @keyframes ct-spin { from { transform: rotateX(20deg) rotateY(0deg); } to { transform: rotateX(380deg) rotateY(360deg); } }
        @keyframes ct-float { 50% { translate: 0 -14px; } }

        /* hero */
        .ct-hero { position: relative; padding: 76px 0 72px; overflow: hidden;
          background: radial-gradient(700px 480px at 85% 25%, rgba(200,166,106,.35), transparent 70%), radial-gradient(520px 380px at 5% 90%, rgba(41,46,77,.10), transparent 70%), linear-gradient(160deg, #fffdf7 0%, var(--ct-cream) 55%, #f6e9cc 100%); }
        .ct-hero-grid { position: relative; z-index: 1; display: grid; grid-template-columns: minmax(0, .95fr) minmax(0, 1.05fr); align-items: center; gap: 56px; }
        .ct-eyebrow { display: inline-flex; align-items: center; gap: 10px; margin-bottom: 20px; padding: 7px 14px 7px 8px; border-radius: 999px; background: rgba(255,255,255,.75); border: 1px solid rgba(138,90,20,.3); color: var(--ct-navy-dark); font-size: 12px; font-weight: 800; letter-spacing: .12em; text-transform: uppercase; }
        .ct-eyebrow-icon { width: 24px; height: 24px; display: grid; place-items: center; border-radius: 50%; background: var(--ct-gold-light); color: var(--ct-bronze); }
        .ct-eyebrow-icon svg { width: 14px; height: 14px; }
        .ct-hero h1 { font-size: clamp(36px, 4.6vw, 62px); line-height: 1.06; font-weight: 600; color: var(--ct-navy-dark); }
        .ct-hero h1 em { font-style: normal; color: var(--ct-bronze); }
        .ct-hero-description { max-width: 540px; margin: 20px 0 0; color: var(--ct-muted); font-size: 16.5px; line-height: 1.75; }
        .ct-hero-actions { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 28px; }
        .ct-hero-note { display: flex; align-items: center; gap: 10px; margin-top: 24px; color: var(--ct-navy); font-size: 14px; font-weight: 700; }
        .ct-hero-note svg { width: 19px; height: 19px; color: var(--ct-bronze); flex: none; }

        .ct-hub-wrap { position: relative; transform-style: preserve-3d; }
        .ct-hub-back { position: absolute; inset: 14px -14px -14px 14px; border-radius: 30px; border: 2px solid rgba(138,90,20,.45); background: rgba(200,166,106,.18); transform: translateZ(-50px) rotate(2.4deg); }
        .ct-hub { position: relative; padding: 30px; border-radius: 28px; color: #fff; overflow: hidden; background: linear-gradient(155deg, var(--ct-navy-light) 0%, var(--ct-navy) 45%, var(--ct-navy-dark) 100%); box-shadow: 0 50px 90px rgba(25,29,53,.4), 0 0 0 1px rgba(234,217,179,.4), 0 0 60px rgba(200,166,106,.3); animation: ct-glow 4s ease-in-out infinite; }
        @keyframes ct-glow { 50% { box-shadow: 0 50px 90px rgba(25,29,53,.4), 0 0 0 1px rgba(234,217,179,.7), 0 0 90px rgba(200,166,106,.55); } }
        .ct-hub::before { content: ""; position: absolute; left: 30px; top: 0; width: 110px; height: 5px; border-radius: 0 0 6px 6px; background: linear-gradient(90deg, var(--ct-gold-light), var(--ct-gold)); }
        .ct-hub::after { content: ""; position: absolute; inset: 0; pointer-events: none; background: radial-gradient(340px circle at var(--gx, 70%) var(--gy, 0%), rgba(234,217,179,.2), transparent 70%); }
        .ct-hub-top { position: relative; z-index: 1; margin-bottom: 18px; }
        .ct-hub-top small { display: block; margin-bottom: 8px; color: var(--ct-gold-light); font-size: 12px; font-weight: 800; letter-spacing: .14em; text-transform: uppercase; }
        .ct-hub-top h2 { font-size: 27px; font-weight: 600; line-height: 1.12; color: #fff; }
        .ct-row { position: relative; z-index: 1; display: flex; align-items: center; gap: 15px; padding: 15px 0; border-top: 1px solid rgba(255,255,255,.16); }
        .ct-row-icon { flex: none; width: 50px; height: 50px; display: grid; place-items: center; border-radius: 15px; background: linear-gradient(180deg, var(--ct-gold-light), var(--ct-gold)); color: var(--ct-navy-dark); box-shadow: 0 5px 0 #9d8049; }
        .ct-row-icon svg { width: 23px; height: 23px; }
        .ct-row-copy { flex: 1; min-width: 0; }
        .ct-row-copy small { display: block; font-size: 11.5px; font-weight: 800; letter-spacing: .1em; text-transform: uppercase; color: var(--ct-gold-light); }
        .ct-row-copy strong { display: block; margin-top: 3px; font-size: 16px; font-weight: 800; color: #fff; overflow-wrap: anywhere; }
        .ct-row-copy span { display: block; margin-top: 3px; font-size: 13px; color: rgba(255,255,255,.74); line-height: 1.45; }
        .ct-row-actions { flex: none; display: flex; align-items: center; gap: 8px; }
        .ct-icon-btn, .ct-page .ct-row-go { width: 46px; height: 46px; display: grid; place-items: center; border-radius: 13px; border: 1px solid rgba(234,217,179,.4); background: rgba(234,217,179,.1); color: var(--ct-gold-light); cursor: pointer; transition: background .2s, color .2s, transform .2s; }
        .ct-icon-btn:hover { background: var(--ct-gold); color: var(--ct-navy-dark); }
        .ct-icon-btn svg, .ct-row-go svg { width: 19px; height: 19px; }
        .ct-page .ct-row-go { background: var(--ct-gold); color: var(--ct-navy-dark); border-color: var(--ct-gold); border-radius: 50%; }
        .ct-page .ct-row-go:hover { transform: rotate(45deg); }
        .ct-row-text { min-height: 46px; padding: 0 14px; display: inline-flex; align-items: center; gap: 6px; border-radius: 13px; border: 0; background: var(--ct-gold); color: var(--ct-navy-dark); font-size: 13.5px; font-weight: 800; cursor: pointer; }
        .ct-row-text svg { width: 16px; height: 16px; }

        /* support strip */
        .ct-support { background: linear-gradient(90deg, var(--ct-navy) 0%, var(--ct-navy-light) 100%); border-top: 3px solid var(--ct-gold); padding: 26px 0; }
        .ct-support-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 18px; }
        .ct-support-card { display: flex; align-items: center; gap: 16px; width: 100%; padding: 16px 18px; border-radius: 18px; border: 1px solid rgba(234,217,179,.3); background: rgba(255,255,255,.07); color: #fff; text-align: left; cursor: pointer; transition: background .2s, border-color .2s; }
        .ct-support-card:hover { background: rgba(255,255,255,.14); border-color: var(--ct-gold-light); }
        .ct-support-icon { flex: none; width: 50px; height: 50px; display: grid; place-items: center; border-radius: 14px; background: rgba(234,217,179,.14); border: 1px solid rgba(234,217,179,.35); color: var(--ct-gold-light); transform: translateZ(30px); }
        .ct-support-icon svg { width: 23px; height: 23px; }
        .ct-support-card strong { display: block; font-size: 16px; font-weight: 800; }
        .ct-support-card span.ct-s { display: block; margin-top: 4px; font-size: 13.5px; color: rgba(255,255,255,.78); line-height: 1.45; }
        .ct-support-card > svg { margin-left: auto; width: 20px; height: 20px; color: var(--ct-gold-light); flex: none; }

        /* lower area */
        .ct-main { padding: 80px 0 80px; background: linear-gradient(180deg, #fff 0%, var(--ct-cream) 100%); }
        .ct-lower-grid { display: grid; grid-template-columns: minmax(0, .85fr) minmax(0, 1.15fr); gap: 48px; align-items: start; }
        .ct-section-label { display: flex; align-items: center; gap: 12px; margin-bottom: 14px; color: var(--ct-bronze); font-size: 12px; font-weight: 800; letter-spacing: .15em; text-transform: uppercase; }
        .ct-label-line { width: 30px; height: 3px; flex: none; border-radius: 3px; background: var(--ct-gold); }
        .ct-intro h2 { font-size: clamp(29px, 3.4vw, 44px); line-height: 1.12; font-weight: 600; color: var(--ct-navy-dark); }
        .ct-intro h2 em { font-style: normal; color: var(--ct-bronze); }
        .ct-intro > p { margin: 16px 0 0; color: var(--ct-muted); font-size: 16px; line-height: 1.8; }
        .ct-topics-title { margin: 28px 0 12px; font-size: 13px; font-weight: 800; letter-spacing: .1em; text-transform: uppercase; color: var(--ct-navy); }
        .ct-topics { display: flex; flex-wrap: wrap; gap: 10px; }
        .ct-chip { min-height: 46px; display: inline-flex; align-items: center; gap: 8px; padding: 0 16px; border: 1.5px solid #d9cfb7; border-radius: 12px; background: #fff; color: var(--ct-navy); font-size: 14px; font-weight: 800; cursor: pointer; transition: background .2s, color .2s, border-color .2s; }
        .ct-chip:hover { border-color: var(--ct-bronze); background: var(--ct-cream); }
        .ct-chip-active, .ct-chip-active:hover { border-color: var(--ct-navy); background: var(--ct-navy); color: #fff; box-shadow: 0 4px 0 var(--ct-navy-dark); }
        .ct-chip svg { width: 16px; height: 16px; }

        .ct-form-card { padding: 34px; border-radius: 26px; background: #fff; border: 1px solid var(--ct-border); box-shadow: 0 2px 0 var(--ct-border), 0 26px 50px rgba(41,46,77,.1); scroll-margin-top: 90px; }
        .ct-form-heading { margin-bottom: 24px; }
        .ct-form-heading h2 { font-size: 27px; font-weight: 600; color: var(--ct-navy-dark); }
        .ct-form-heading p { margin: 8px 0 0; color: var(--ct-muted); font-size: 15px; line-height: 1.65; }
        .ct-success { display: flex; align-items: flex-start; gap: 14px; margin-bottom: 22px; padding: 16px 18px; border-radius: 16px; background: var(--ct-navy); color: #fff; border: 1.5px solid var(--ct-gold); box-shadow: 0 6px 0 var(--ct-navy-dark); animation: ct-rise .35s ease both; scroll-margin-top: 100px; }
        .ct-success > svg { flex: none; width: 24px; height: 24px; margin-top: 1px; color: var(--ct-gold-light); }
        .ct-success strong { display: block; margin-bottom: 4px; font-size: 15.5px; font-weight: 800; color: var(--ct-gold-light); }
        .ct-success p { margin: 0; font-size: 13.5px; line-height: 1.7; color: rgba(255,255,255,.86); }
        @keyframes ct-rise { from { opacity: 0; transform: translateY(14px); } }
        .ct-form-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 18px; }
        .ct-field { min-width: 0; display: flex; flex-direction: column; gap: 8px; }
        .ct-field-full { grid-column: 1 / -1; }
        .ct-field label { color: var(--ct-navy-dark); font-size: 13.5px; font-weight: 800; }
        .ct-field input, .ct-field select, .ct-field textarea { width: 100%; min-width: 0; border: 1.5px solid #d9cfb7; border-radius: 14px; background: var(--ct-cream); color: var(--ct-navy-dark); outline: none; font-size: 16px; font-weight: 600; transition: border-color .2s, background .2s, box-shadow .2s; -webkit-appearance: none; appearance: none; }
        .ct-field input, .ct-field select { height: 54px; padding: 0 16px; }
        .ct-field textarea { min-height: 150px; padding: 14px 16px; resize: vertical; line-height: 1.65; }
        .ct-field input::placeholder, .ct-field textarea::placeholder { color: #6b6f80; opacity: 1; font-weight: 500; }
        .ct-field input:focus, .ct-field select:focus, .ct-field textarea:focus { border-color: var(--ct-bronze); background: #fff; box-shadow: 0 0 0 4px rgba(200,166,106,.28); }
        .ct-select-wrap { position: relative; }
        .ct-select-wrap select { padding-right: 46px; cursor: pointer; }
        .ct-select-wrap svg { position: absolute; right: 16px; top: 50%; width: 20px; height: 20px; transform: translateY(-50%); color: var(--ct-bronze); pointer-events: none; }
        .ct-submit { width: 100%; margin-top: 24px; min-height: 58px; font-size: 16px; }
        .ct-disclaimer { display: flex; align-items: flex-start; gap: 9px; margin: 16px 0 0; color: var(--ct-muted); font-size: 13px; line-height: 1.65; font-weight: 500; }
        .ct-disclaimer svg { flex: none; width: 17px; height: 17px; margin-top: 2px; color: var(--ct-bronze); }

        /* banner + footer */
        .ct-banner-wrap { padding: 0 0 80px; background: var(--ct-cream); }
        .ct-banner { position: relative; display: flex; align-items: center; justify-content: space-between; gap: 30px; padding: 40px 46px; overflow: hidden; border-radius: 28px; background: linear-gradient(120deg, var(--ct-navy) 0%, var(--ct-navy-light) 100%); color: #fff; box-shadow: 0 10px 0 var(--ct-navy-dark), 0 34px 54px rgba(25,29,53,.3); }
        .ct-banner-copy { position: relative; z-index: 1; max-width: 620px; }
        .ct-banner-copy h2 { font-size: clamp(24px, 3vw, 34px); font-weight: 600; line-height: 1.15; color: #fff; }
        .ct-banner-copy p { margin: 12px 0 0; color: rgba(255,255,255,.8); font-size: 15.5px; line-height: 1.7; }
        .ct-banner .ct-btn { position: relative; z-index: 1; flex: none; }
        .ct-footer { padding: 46px 0 24px; background: var(--ct-navy-dark); border-top: 4px solid var(--ct-gold); color: #fff; }
        .ct-footer-main { display: flex; align-items: flex-start; justify-content: space-between; gap: 40px; padding-bottom: 28px; }
        .ct-footer-brand p { max-width: 340px; margin: 16px 0 0; color: rgba(255,255,255,.72); font-size: 14px; line-height: 1.8; }
        .ct-footer-col h4 { margin: 0 0 12px; color: var(--ct-gold-light); font-size: 13px; font-weight: 800; letter-spacing: .12em; text-transform: uppercase; font-family: Manrope, sans-serif; }
        .ct-footer-col a { display: block; padding: 7px 0; color: rgba(255,255,255,.75); font-size: 14.5px; font-weight: 600; transition: color .2s; }
        .ct-footer-col a:hover { color: var(--ct-gold-light); }
        .ct-footer-links { display: flex; gap: 64px; flex-wrap: wrap; }
        .ct-footer-bottom { display: flex; align-items: center; justify-content: space-between; gap: 18px; padding-top: 20px; border-top: 1px solid rgba(255,255,255,.14); color: rgba(255,255,255,.62); font-size: 13px; }

        /* back to top */
        .ct-top { position: fixed; right: max(18px, env(safe-area-inset-right)); bottom: max(18px, env(safe-area-inset-bottom)); z-index: 55; width: 50px; height: 50px; display: grid; place-items: center; border: 0; border-radius: 14px; background: var(--ct-navy); color: var(--ct-gold-light); cursor: pointer; box-shadow: 0 4px 0 var(--ct-navy-dark), 0 14px 26px rgba(0,0,0,.28); opacity: 0; pointer-events: none; transform: translateY(10px); transition: opacity .25s, transform .25s; }
        .ct-top.is-on { opacity: 1; pointer-events: auto; transform: none; }
        .ct-top svg { width: 22px; height: 22px; }

        /* modal */
        .ct-modal-back { position: fixed; inset: 0; z-index: 100; display: grid; place-items: center; padding: 20px; background: rgba(15,18,38,.66); backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px); animation: ct-fade .25s ease; perspective: 1200px; }
        @keyframes ct-fade { from { opacity: 0; } }
        .ct-modal { position: relative; width: min(520px, 100%); max-height: calc((100vh - 40px) / var(--z, 1)); overflow: auto; overscroll-behavior: contain; padding: 30px; border-radius: 26px; background: #fff; border-top: 6px solid var(--ct-gold); box-shadow: 0 50px 100px rgba(0,0,0,.45); animation: ct-pop .45s cubic-bezier(.2,.8,.2,1); }
        @keyframes ct-pop { from { opacity: 0; transform: rotateX(22deg) translateY(40px) scale(.92); } }
        .ct-modal-grab { display: none; }
        .ct-modal-x { position: absolute; top: 14px; right: 14px; width: 46px; height: 46px; border-radius: 13px; border: 0; background: var(--ct-cream); color: var(--ct-navy); cursor: pointer; display: grid; place-items: center; }
        .ct-modal-x:hover { background: var(--ct-gold-light); }
        .ct-modal-x svg { width: 22px; height: 22px; }
        .ct-modal-head { display: flex; align-items: center; gap: 16px; padding-right: 52px; }
        .ct-modal-icon { flex: none; width: 60px; height: 60px; display: grid; place-items: center; border-radius: 18px; background: var(--ct-navy); color: var(--ct-gold-light); box-shadow: 0 6px 0 var(--ct-navy-dark); }
        .ct-modal-icon svg { width: 28px; height: 28px; }
        .ct-modal h3 { font-size: 24px; font-weight: 600; color: var(--ct-navy-dark); }
        .ct-modal-intro { margin: 20px 0 14px; font-size: 16px; line-height: 1.7; color: var(--ct-muted); }
        .ct-modal-list { margin: 0; padding: 0; list-style: none; display: grid; gap: 10px; }
        .ct-modal-list li { display: flex; align-items: center; gap: 10px; padding: 13px 15px; border-radius: 14px; background: var(--ct-cream); border: 1px solid #ecdcb4; font-size: 15px; font-weight: 700; color: var(--ct-navy-dark); }
        .ct-modal-list svg { flex: none; width: 18px; height: 18px; color: var(--ct-bronze); }
        .ct-modal-actions { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 22px; }

        /* big screens: scale like 125-150% browser zoom */
        @media (min-width: 1280px) { .ct-page { zoom: 1.2; --z: 1.2; } }
        @media (min-width: 1600px) { .ct-page { zoom: 1.4; --z: 1.4; } }
        @media (min-width: 1900px) { .ct-page { zoom: 1.5; --z: 1.5; } }

        @media (max-width: 1000px) {
          .ct-hero-grid { grid-template-columns: 1fr; gap: 44px; }
          .ct-lower-grid { grid-template-columns: 1fr; gap: 36px; }
          .ct-support-grid { grid-template-columns: 1fr; }
        }

        @media (max-width: 900px) {
          /* Keep the complete mobile navigation above every page section. */
          .ct-header {
            position: sticky;
            top: 0;
            z-index: 9999 !important;
            isolation: isolate;
          }

          .ct-navbar {
            position: relative;
            z-index: 9999;
            background: #fff8ea !important;
            -webkit-backdrop-filter: none !important;
            backdrop-filter: none !important;
          }

          .ct-header.is-scrolled .ct-navbar {
            background: #191d35 !important;
          }

          .ct-toggle { display: grid; flex: none; }

          .ct-nav-links {
            position: absolute;
            top: 100%;
            left: 0;
            right: 0;
            z-index: 10000;
            display: none;
            flex-direction: column;
            align-items: stretch;
            gap: 5px;
            padding: 14px 20px calc(20px + env(safe-area-inset-bottom));
            background: #191d35 !important;
            border-top: 1px solid rgba(255,255,255,.18);
            box-shadow: 0 24px 40px rgba(10,12,28,.42);
            opacity: 1 !important;
            visibility: visible;
            filter: none !important;
            transform: none !important;
            isolation: isolate;
          }

          .ct-nav-links.is-open {
            display: flex !important;
            opacity: 1 !important;
            visibility: visible !important;
          }

          /* Explicitly override global anchor, visited-link and scrolled-header styles. */
          .ct-page .ct-nav-links .ct-nav-link,
          .ct-page .ct-nav-links .ct-nav-link:link,
          .ct-page .ct-nav-links .ct-nav-link:visited,
          .ct-page .ct-nav-links .ct-nav-link:hover,
          .ct-page .ct-nav-links .ct-nav-link:focus,
          .ct-page .ct-nav-links .ct-nav-link:active,
          .ct-page .ct-header.is-scrolled .ct-nav-links .ct-nav-link,
          .ct-page .ct-header.is-scrolled .ct-nav-links .ct-nav-link:visited {
            min-height: 52px;
            width: 100%;
            display: flex;
            align-items: center;
            padding: 0 16px;
            border-radius: 10px;
            color: #ffffff !important;
            -webkit-text-fill-color: #ffffff !important;
            background: transparent;
            opacity: 1 !important;
            visibility: visible !important;
            filter: none !important;
            text-shadow: none !important;
            font-size: 16px;
            font-weight: 800;
          }

          .ct-page .ct-nav-links .ct-nav-link:hover,
          .ct-page .ct-nav-links .ct-nav-link:focus-visible {
            background: rgba(255,255,255,.12) !important;
          }

          .ct-page .ct-nav-links .ct-nav-link-active,
          .ct-page .ct-nav-links .ct-nav-link-active:link,
          .ct-page .ct-nav-links .ct-nav-link-active:visited,
          .ct-page .ct-header.is-scrolled .ct-nav-links .ct-nav-link-active {
            color: #ead9b3 !important;
            -webkit-text-fill-color: #ead9b3 !important;
            background: rgba(234,217,179,.14) !important;
          }

          .ct-page .ct-nav-links .ct-nav-cta,
          .ct-page .ct-nav-links .ct-nav-cta:link,
          .ct-page .ct-nav-links .ct-nav-cta:visited {
            display: flex;
            align-items: center;
            justify-content: center;
            width: 100%;
            min-height: 54px;
            margin: 8px 0 0;
            color: #191d35 !important;
            -webkit-text-fill-color: #191d35 !important;
            opacity: 1 !important;
            visibility: visible !important;
            filter: none !important;
            font-size: 16px;
          }
        }

        @media (max-width: 760px) {
          .ct-container { width: min(100% - 32px, 620px); }
          .ct-nav-inner { min-height: 66px; }
          .ct-brand-mark { width: 42px; height: 42px; }
          .ct-brand-name { font-size: 14px; }
          .ct-brand-subtitle { font-size: 9.5px; }
          .ct-hero { padding: 40px 0 52px; }
          .ct-hero h1 { font-size: clamp(33px, 9.4vw, 44px); }
          .ct-hero-description { font-size: 15.5px; }
          .ct-hero-actions .ct-btn { flex: 1 1 100%; min-height: 54px; }
          .ct-bg3d .ct-cube, .ct-bg3d .ct-orb { display: none; }
          .ct-hub { padding: 24px 18px; }
          .ct-hub-top h2 { font-size: 23px; }
          .ct-row { flex-wrap: wrap; row-gap: 12px; }
          .ct-row-copy { flex: 1 1 calc(100% - 70px); }
          .ct-row-actions { margin-left: 65px; width: calc(100% - 65px); }
          .ct-row-text { flex: 1; justify-content: center; }
          .ct-main { padding: 56px 0 56px; }
          .ct-form-card { padding: 22px 18px; border-radius: 20px; }
          .ct-form-grid { grid-template-columns: 1fr; gap: 16px; }
          .ct-field-full { grid-column: auto; }
          .ct-banner-wrap { padding-bottom: 56px; }
          .ct-banner { align-items: flex-start; flex-direction: column; gap: 22px; padding: 30px 24px; border-radius: 22px; }
          .ct-banner .ct-btn { width: 100%; min-height: 54px; }
          .ct-footer-main { flex-direction: column; gap: 26px; }
          .ct-footer-bottom { flex-direction: column; align-items: flex-start; gap: 8px; }

          .ct-modal-back { place-items: end center; padding: 0; }
          .ct-modal { width: 100%; max-height: 90vh; max-height: 90dvh; padding: 22px 20px calc(24px + env(safe-area-inset-bottom)); border-radius: 26px 26px 0 0; animation: ct-sheet .35s cubic-bezier(.2,.8,.2,1); }
          @keyframes ct-sheet { from { transform: translateY(100%); } }
          .ct-modal-grab { display: block; width: 44px; height: 5px; margin: -6px auto 14px; border-radius: 5px; background: #d9cfb7; }
          .ct-modal-x { top: 18px; }
          .ct-modal h3 { font-size: 21px; }
          .ct-modal-icon { width: 54px; height: 54px; }
          .ct-modal-actions .ct-btn { flex: 1 1 100%; min-height: 54px; }
        }

        @media (prefers-reduced-motion: reduce) {
          .ct-cube, .ct-orb, .ct-hub { animation: none; }
          .ct-reveal { opacity: 1; transform: none; transition: none; }
          .ct-tilt, .ct-btn { transition: none; }
          .ct-modal, .ct-modal-back, .ct-success { animation: none; }
        }
      `}</style>

      <InfoModal item={modal} onClose={closeModal} onWrite={(category) => writeAbout(category)} />

      {/* Navigation */}
      <header className={`ct-header${scrolled ? " is-scrolled" : ""}`}>
        <div className="ct-navbar">
          <div className="ct-container ct-nav-inner">
            <Link to="/" className="ct-brand">
              <span className="ct-brand-mark">
                <Landmark />
              </span>

              <span className="ct-brand-copy">
                <span className="ct-brand-name">DPP Institute of Technology</span>
                <span className="ct-brand-subtitle">Student Management Portal</span>
              </span>
            </Link>

            <button
              type="button"
              className="ct-toggle"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>

            <nav className={`ct-nav-links${menuOpen ? " is-open" : ""}`} aria-label="Main navigation">
              <Link to="/" className="ct-nav-link" onClick={() => setMenuOpen(false)}>
                Back to Home
              </Link>
              <Link to="/programs" className="ct-nav-link" onClick={() => setMenuOpen(false)}>
                Programs
              </Link>
              <Link
                to="/contact"
                className="ct-nav-link ct-nav-link-active"
                aria-current="page"
                onClick={() => setMenuOpen(false)}
              >
                Contact
              </Link>
              <Link to="/login/student" className="ct-nav-cta" onClick={() => setMenuOpen(false)}>
                Student Portal <ArrowUpRight />
              </Link>
            </nav>
          </div>
        </div>
        <div className="ct-progress" style={{ width: `${progress}%` }} />
      </header>

      <main>
        {/* Hero */}
        <section className="ct-hero">
          <div className="ct-bg3d" aria-hidden="true">
            <div className="ct-floor" />
            <div
              className="ct-orb"
              style={{ width: 130, height: 130, left: "44%", top: "12%", background: "radial-gradient(circle at 30% 30%, #fff, rgba(41,46,77,.22))" }}
            />
            <div
              className="ct-orb"
              style={{ width: 90, height: 90, left: "4%", top: "64%", animationDelay: "-3s", background: "radial-gradient(circle at 30% 30%, #fff, rgba(200,166,106,.4))" }}
            />
            <Cube size={62} style={{ left: "41%", top: "68%" }} />
            <Cube size={42} style={{ left: "3%", top: "16%", animationDelay: "-6s, -2s" }} />
            <Cube size={34} style={{ right: "3%", bottom: "12%", animationDelay: "-10s, -4s" }} />
          </div>

          <div className="ct-container ct-hero-grid">
            <Reveal>
              <div className="ct-eyebrow">
                <span className="ct-eyebrow-icon">
                  <Sparkles />
                </span>
                We&rsquo;re Here to Help
              </div>

              <h1>
                Let&rsquo;s start a
                <br />
                <em>conversation.</em>
              </h1>

              <p className="ct-hero-description">
                Have a question about academics, student services, or your
                student portal? Reach out to us. Our team is here to help you
                find the right information and support.
              </p>

              <div className="ct-hero-actions">
                <button type="button" className="ct-btn ct-btn-navy" onClick={scrollToForm}>
                  Send a message <Send />
                </button>
                <Link to="/programs" className="ct-btn ct-btn-ghost">
                  Explore programmes <ArrowRight />
                </Link>
              </div>

              <div className="ct-hero-note">
                <ShieldCheck />
                <span>Your questions matter. We&rsquo;re happy to assist.</span>
              </div>
            </Reveal>

            <Reveal delay={150}>
              <Tilt max={7}>
                <div className="ct-hub-wrap">
                  <div className="ct-hub-back" aria-hidden="true" />
                  <aside className="ct-hub" aria-label="Contact information">
                    <div className="ct-hub-top">
                      <small>Reach us directly</small>
                      <h2>Contact information</h2>
                    </div>

                    {contactDetails.map((item) => {
                      const ItemIcon = item.icon;
                      return (
                        <div className="ct-row" key={item.title}>
                          <span className="ct-row-icon">
                            <ItemIcon />
                          </span>

                          <div className="ct-row-copy">
                            <small>{item.title}</small>
                            <strong>{item.value}</strong>
                            <span>{item.description}</span>
                          </div>

                          <div className="ct-row-actions">
                            {item.copy && (
                              <button
                                type="button"
                                className="ct-icon-btn"
                                aria-label={copied === item.title ? "Copied" : `Copy ${item.title}`}
                                onClick={() => copyValue(item.title, item.copy)}
                              >
                                {copied === item.title ? <Check /> : <Copy />}
                              </button>
                            )}

                            {item.action ? (
                              <a className="ct-row-go" href={item.action} aria-label={item.actionLabel}>
                                <ArrowUpRight />
                              </a>
                            ) : (
                              <button
                                type="button"
                                className="ct-row-text"
                                onClick={() => writeAbout("General Enquiry", "Directions to campus")}
                              >
                                {item.actionLabel} <ArrowRight />
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </aside>
                </div>
              </Tilt>
            </Reveal>
          </div>
        </section>

        {/* Support strip */}
        <section className="ct-support" aria-label="Support information">
          <div className="ct-container ct-support-grid">
            {supportItems.map((item) => {
              const ItemIcon = item.icon;
              return (
                <Tilt key={item.title} max={6}>
                  <button type="button" className="ct-support-card" onClick={() => setModal(item)}>
                    <span className="ct-support-icon">
                      <ItemIcon />
                    </span>
                    <span>
                      <strong>{item.title}</strong>
                      <span className="ct-s">{item.short}</span>
                    </span>
                    <ArrowRight />
                  </button>
                </Tilt>
              );
            })}
          </div>
        </section>

        {/* Introduction and form */}
        <section className="ct-main">
          <div className="ct-container ct-lower-grid">
            <Reveal>
              <div className="ct-intro">
                <div className="ct-section-label">
                  <span className="ct-label-line" />
                  <span>Get in Touch</span>
                </div>

                <h2>
                  How can we
                  <br />
                  <em>help you today?</em>
                </h2>

                <p>
                  Whether you&rsquo;re a student, parent, or prospective
                  applicant, you can contact us using the form. Choose the
                  topic that best describes your question so the right team
                  can assist you.
                </p>

                <div className="ct-topics-title">Pick a topic</div>
                <div className="ct-topics" role="group" aria-label="Choose an enquiry type">
                  {topics.map((topic) => (
                    <button
                      type="button"
                      key={topic}
                      className={`ct-chip${form.category === topic ? " ct-chip-active" : ""}`}
                      aria-pressed={form.category === topic}
                      onClick={() => writeAbout(topic)}
                    >
                      {topic}
                    </button>
                  ))}
                </div>
              </div>
            </Reveal>

            <Reveal delay={120}>
              <div className="ct-form-card" id="message-form">
                <div className="ct-form-heading">
                  <h2>Send us a message</h2>
                  <p>Fill in the details below and tell us how we can help.</p>
                </div>

                {submitted && (
                  <div className="ct-success" role="status" aria-live="polite" ref={successRef}>
                    <CheckCircle2 />

                    <div>
                      <strong>Form submitted successfully!</strong>
                      <p>
                        This is a frontend demonstration. Your message has not
                        been sent or stored. Connect the form to your backend
                        API to enable real submissions.
                      </p>
                    </div>
                  </div>
                )}

                <form onSubmit={handleSubmit}>
                  <div className="ct-form-grid">
                    <div className="ct-field">
                      <label htmlFor="contact-name">Full Name *</label>

                      <input
                        id="contact-name"
                        name="name"
                        type="text"
                        placeholder="Enter your full name"
                        value={form.name}
                        onChange={handleChange}
                        autoComplete="name"
                        required
                      />
                    </div>

                    <div className="ct-field">
                      <label htmlFor="contact-email">Email Address *</label>

                      <input
                        id="contact-email"
                        name="email"
                        type="email"
                        inputMode="email"
                        placeholder="you@example.com"
                        value={form.email}
                        onChange={handleChange}
                        autoComplete="email"
                        required
                      />
                    </div>

                    <div className="ct-field ct-field-full">
                      <label htmlFor="contact-category">Enquiry Type *</label>

                      <div className="ct-select-wrap">
                        <select
                          id="contact-category"
                          name="category"
                          value={form.category}
                          onChange={handleChange}
                          required
                        >
                          {topics.map((topic) => (
                            <option key={topic}>{topic}</option>
                          ))}
                        </select>
                        <ChevronDown />
                      </div>
                    </div>

                    <div className="ct-field ct-field-full">
                      <label htmlFor="contact-subject">Subject *</label>

                      <input
                        id="contact-subject"
                        name="subject"
                        type="text"
                        placeholder="What is your message about?"
                        value={form.subject}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className="ct-field ct-field-full">
                      <label htmlFor="contact-message">Your Message *</label>

                      <textarea
                        id="contact-message"
                        name="message"
                        placeholder="Write your message here..."
                        value={form.message}
                        onChange={handleChange}
                        rows={5}
                        required
                      />
                    </div>
                  </div>

                  <button className="ct-btn ct-btn-navy ct-submit" type="submit">
                    <Send />
                    Submit Message
                    <ArrowRight />
                  </button>

                  <p className="ct-disclaimer">
                    <Info />
                    Please don&rsquo;t include passwords or sensitive personal
                    information in your message.
                  </p>
                </form>
              </div>
            </Reveal>
          </div>
        </section>

        {/* Bottom call to action */}
        <section className="ct-banner-wrap">
          <div className="ct-container">
            <Reveal>
              <div className="ct-banner">
                <div className="ct-bg3d" aria-hidden="true">
                  <Cube size={58} style={{ right: "6%", top: "18%", animationDuration: "24s, 8s" }} />
                </div>

                <div className="ct-banner-copy">
                  <h2>Looking for something else?</h2>
                  <p>
                    Explore the institute&rsquo;s available programmes and
                    learn more about your academic options.
                  </p>
                </div>

                <Link to="/programs" className="ct-btn ct-btn-gold">
                  Explore Programmes <ArrowRight />
                </Link>
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="ct-footer">
        <div className="ct-container">
          <div className="ct-footer-main">
            <div className="ct-footer-brand">
              <Link to="/" className="ct-brand">
                <span className="ct-brand-mark">
                  <Landmark />
                </span>

                <span className="ct-brand-copy">
                  <span className="ct-brand-name">DPP Institute of Technology</span>
                  <span className="ct-brand-subtitle">Student Management Portal</span>
                </span>
              </Link>

              <p>
                A centralised academic platform connecting students, faculty,
                and administrators.
              </p>
            </div>

            <div className="ct-footer-links">
              <div className="ct-footer-col">
                <h4>Explore</h4>
                <Link to="/">Home</Link>
                <Link to="/programs">Programs</Link>
                <Link to="/contact">Contact</Link>
              </div>

              <div className="ct-footer-col">
                <h4>Portals</h4>
                <Link to="/login/student">Student</Link>
                <Link to="/login/admin">Administrator</Link>
                <Link to="/login/permanent-faculty">Permanent Faculty</Link>
                <Link to="/login/visiting-faculty">Visiting Faculty</Link>
              </div>
            </div>
          </div>

          <div className="ct-footer-bottom">
            <span>DPP Institute of Technology</span>
            <span>© {new Date().getFullYear()} DPP Institute. All rights reserved.</span>
          </div>
        </div>
      </footer>

      <button
        type="button"
        className={`ct-top${scrolled ? " is-on" : ""}`}
        aria-label="Back to top"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      >
        <ArrowUp />
      </button>
    </div>
  );
}