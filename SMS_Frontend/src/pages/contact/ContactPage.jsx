// File: src/pages/contact/ContactPage.jsx
// Same contact details and the same message form (same fields, same demo submit),
// restyled to match the new landing and programs pages: navy / gold / cream only,
// 3D tilt + scroll reveals, copy-to-clipboard buttons, quick topic chips, pop-ups,
// and a mobile-first layout for Android (hamburger menu, big tap targets, 16px inputs,
// bottom-sheet pop-ups).
import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import LandingFx from "../landing/LandingFx";
import api from "../../services/api";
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
    value: "dpp202526@gmail.com",
    description: "Send us your questions anytime.",
    action: "mailto:dpp202526@gmail.com",
    actionLabel: "Send an email",
    copy: "dpp202526@gmail.com",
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
  const noIO = typeof IntersectionObserver === "undefined";
  const [shown, setShown] = useState(noIO);

  useEffect(() => {
    const el = ref.current;
    if (!el || noIO) return undefined;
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
  }, [noIO]);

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
  const [sending, setSending] = useState(false);
  const [submitError, setSubmitError] = useState("");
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
    if (submitError) {
      setSubmitError("");
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (sending) return;

    setSending(true);
    setSubmitError("");
    setSubmitted(false);

    try {
      await api.post("/api/contact", {
        name: form.name.trim(),
        email: form.email.trim(),
        category: form.category,
        subject: form.subject.trim(),
        message: form.message.trim(),
      });
      setSubmitted(true);
      setForm(initialForm);
    } catch (err) {
      const serverMsg = err?.response?.data?.message;
      setSubmitError(
        serverMsg ||
          "Could not send your message right now. Please make sure the server is running and try again."
      );
    } finally {
      setSending(false);
    }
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
    } catch {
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
      } catch {
        return;
      }
    }
    setCopied(key);
    setTimeout(() => setCopied(""), 1800);
  };

  return (
    <div className="ct-page fx-page">
      <LandingFx theme="burgundy" />
      <style>{`
        :root {
          --ct-navy: #4a1f2d;
          --ct-navy-dark: #2e111b;
          --ct-navy-light: #632c3e;
          --ct-gold: #c8946e;
          --ct-gold-light: #edd4bf;
          --ct-bronze: #8e5534;
          --ct-cream: #faf2ec;
          --ct-bg: #fcf8f5;
          --ct-text: #311d24;
          --ct-muted: #644b53;
          --ct-border: #e7dad2;
        }

        .ct-page {
          min-height: 100vh;
          overflow-x: clip;
          color: var(--ct-text);
          background: var(--ct-bg);
          font-family: var(--app-font, "Book Antiqua", Palatino, "Palatino Linotype", serif);
          -webkit-tap-highlight-color: transparent;
          -webkit-text-size-adjust: 100%;
        }
        .ct-page *, .ct-page *::before, .ct-page *::after { box-sizing: border-box; }
        .ct-page a { color: inherit; text-decoration: none; }
        .ct-page button, .ct-page input, .ct-page select, .ct-page textarea { font-family: inherit; touch-action: manipulation; }
        .ct-page h1, .ct-page h2, .ct-page h3 { font-family: var(--app-font, "Book Antiqua", Palatino, serif); margin: 0; letter-spacing: -0.01em; }
        .ct-page :focus-visible { outline: 3px solid var(--ct-gold); outline-offset: 3px; border-radius: 8px; }
        .ct-container { width: min(clamp(1320px, 92vw, 1500px), calc(100% - 64px)); margin: 0 auto; }

        .ct-reveal { opacity: 0; transform: translateY(26px) scale(.98); transition: opacity .7s ease, transform .7s cubic-bezier(.2,.7,.2,1); }
        .ct-reveal.is-in { opacity: 1; transform: none; }

        /* buttons */
        .ct-btn { display: inline-flex; align-items: center; justify-content: center; gap: 11px; min-height: 58px; padding: 0 28px; border-radius: 16px; border: 0; cursor: pointer;
          font-size: clamp(16px, 1.18vw, 19.5px); font-weight: 800; transition: transform .15s, box-shadow .15s, background .2s; }
        .ct-btn svg { width: 18px; height: 18px; flex: none; }
        .ct-page .ct-btn-navy { background: var(--ct-navy); color: #fff; box-shadow: 0 6px 0 var(--ct-navy-dark); }
        .ct-page .ct-btn-navy:hover { transform: translateY(3px); box-shadow: 0 3px 0 var(--ct-navy-dark); }
        .ct-page .ct-btn-gold { background: linear-gradient(180deg, var(--ct-gold-light), var(--ct-gold)); color: var(--ct-navy-dark); box-shadow: 0 6px 0 #9d8049; }
        .ct-page .ct-btn-gold:hover { transform: translateY(3px); box-shadow: 0 3px 0 #9d8049; }
        .ct-page .ct-btn-ghost { background: #fff; color: var(--ct-navy); border: 1.5px solid var(--ct-gold); }
        .ct-page .ct-btn-ghost:hover { background: var(--ct-cream); }

        /* header */
        .ct-header { position: sticky; top: 0; z-index: 60; }
        .ct-navbar { position: relative; background: rgba(252,246,242,.92); backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px); border-bottom: 1px solid rgba(74,31,45,.14); transition: background .25s, box-shadow .25s; }
        .ct-header.is-scrolled .ct-navbar { background: rgba(46,17,27,.95); box-shadow: 0 10px 30px rgba(28,8,14,.38); border-bottom-color: transparent; }
        .ct-nav-inner { min-height: 82px; display: flex; align-items: center; justify-content: space-between; gap: 24px; }
        .ct-brand { display: inline-flex; align-items: center; gap: 14px; min-width: 0; color: var(--ct-navy-dark); }
        .ct-header.is-scrolled .ct-brand, .ct-footer .ct-brand { color: #fff; }
        .ct-brand-mark { width: 52px; height: 52px; flex: none; display: grid; place-items: center; border-radius: 15px; background: linear-gradient(145deg, var(--ct-gold-light), var(--ct-gold)); color: var(--ct-navy-dark); box-shadow: 0 4px 0 #9d8049, 0 12px 22px rgba(0,0,0,.22); }
        .ct-brand-mark svg { width: 26px; height: 26px; }
        .ct-brand-copy { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
        .ct-brand-name { font-size: clamp(17.5px, 1.24vw, 22px); font-weight: 800; line-height: 1.15; }
        .ct-brand-subtitle { font-size: clamp(11.5px, 0.85vw, 14px); font-weight: 700; letter-spacing: .13em; text-transform: uppercase; opacity: .68; }
        .ct-nav-links { display: flex; align-items: center; gap: 6px; }
        .ct-nav-link { padding: 12px 17px; border-radius: 12px; font-size: clamp(15.5px, 1.12vw, 18.5px); font-weight: 700; color: var(--ct-navy); transition: background .2s, color .2s; }
        .ct-nav-link:hover { background: rgba(41,46,77,.08); }
        .ct-nav-link-active { color: var(--ct-bronze); background: rgba(200,166,106,.22); }
        .ct-header.is-scrolled .ct-nav-link { color: rgba(255,255,255,.88); }
        .ct-header.is-scrolled .ct-nav-link:hover { background: rgba(255,255,255,.1); color: #fff; }
        .ct-header.is-scrolled .ct-nav-link-active { color: var(--ct-gold-light); background: rgba(234,217,179,.16); }
        .ct-page .ct-nav-cta { display: inline-flex; align-items: center; gap: 9px; margin-left: 10px; min-height: 52px; padding: 0 22px; border-radius: 14px; background: linear-gradient(180deg, var(--ct-gold-light), var(--ct-gold)); color: var(--ct-navy-dark); font-size: clamp(15px, 1.08vw, 18px); font-weight: 800; box-shadow: 0 4px 0 #9d8049; transition: transform .15s, box-shadow .15s; }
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
        .ct-eyebrow { display: inline-flex; align-items: center; gap: 10px; margin-bottom: 20px; padding: 7px 14px 7px 8px; border-radius: 999px; background: rgba(255,255,255,.75); border: 1px solid rgba(138,90,20,.3); color: var(--ct-navy-dark); font-size: clamp(12px, 0.94vw, 16.8px); font-weight: 800; letter-spacing: .12em; text-transform: uppercase; }
        .ct-eyebrow-icon { width: 24px; height: 24px; display: grid; place-items: center; border-radius: 50%; background: var(--ct-gold-light); color: var(--ct-bronze); }
        .ct-eyebrow-icon svg { width: 14px; height: 14px; }
        .ct-hero h1 { font-size: clamp(40px, 4.7vw, 76px); line-height: 1.05; font-weight: 700; color: var(--ct-navy-dark); letter-spacing: -0.02em; }
        .ct-hero h1 em { font-style: italic; color: var(--ct-bronze); }
        .ct-hero-description { max-width: 580px; margin: 22px 0 0; color: var(--ct-muted); font-size: clamp(18px, 1.32vw, 22px); line-height: 1.75; }
        .ct-hero-actions { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 28px; }
        .ct-hero-note { display: flex; align-items: center; gap: 10px; margin-top: 24px; color: var(--ct-navy); font-size: clamp(14px, 1.09vw, 19.6px); font-weight: 700; }
        .ct-hero-note svg { width: 19px; height: 19px; color: var(--ct-bronze); flex: none; }

        .ct-hub-wrap { position: relative; transform-style: preserve-3d; }
        .ct-hub-back { position: absolute; inset: 14px -14px -14px 14px; border-radius: 30px; border: 2px solid rgba(138,90,20,.45); background: rgba(200,166,106,.18); transform: translateZ(-50px) rotate(2.4deg); }
        .ct-hub { position: relative; padding: 38px; border-radius: 32px; color: #fff; overflow: hidden; background: linear-gradient(155deg, var(--ct-navy-light) 0%, var(--ct-navy) 45%, var(--ct-navy-dark) 100%); box-shadow: 0 54px 100px rgba(42,16,25,.42), 0 0 0 1px rgba(237,212,191,.4), 0 0 68px rgba(200,148,110,.28); animation: ct-glow 4s ease-in-out infinite; }
        @keyframes ct-glow { 50% { box-shadow: 0 50px 90px rgba(25,29,53,.4), 0 0 0 1px rgba(234,217,179,.7), 0 0 90px rgba(200,166,106,.55); } }
        .ct-hub::before { content: ""; position: absolute; left: 30px; top: 0; width: 110px; height: 5px; border-radius: 0 0 6px 6px; background: linear-gradient(90deg, var(--ct-gold-light), var(--ct-gold)); }
        .ct-hub::after { content: ""; position: absolute; inset: 0; pointer-events: none; background: radial-gradient(340px circle at var(--gx, 70%) var(--gy, 0%), rgba(234,217,179,.2), transparent 70%); }
        .ct-hub-top { position: relative; z-index: 1; margin-bottom: 18px; }
        .ct-hub-top small { display: block; margin-bottom: 8px; color: var(--ct-gold-light); font-size: clamp(12px, 0.94vw, 16.8px); font-weight: 800; letter-spacing: .14em; text-transform: uppercase; }
        .ct-hub-top h2 { font-size: clamp(27px, 2.11vw, 37.8px); font-weight: 600; line-height: 1.12; color: #fff; }
        .ct-row { position: relative; z-index: 1; display: flex; align-items: center; gap: 15px; padding: 15px 0; border-top: 1px solid rgba(255,255,255,.16); }
        .ct-row-icon { flex: none; width: 50px; height: 50px; display: grid; place-items: center; border-radius: 15px; background: linear-gradient(180deg, var(--ct-gold-light), var(--ct-gold)); color: var(--ct-navy-dark); box-shadow: 0 5px 0 #9d8049; }
        .ct-row-icon svg { width: 23px; height: 23px; }
        .ct-row-copy { flex: 1; min-width: 0; }
        .ct-row-copy small { display: block; font-size: clamp(11.5px, 0.9vw, 16.1px); font-weight: 800; letter-spacing: .1em; text-transform: uppercase; color: var(--ct-gold-light); }
        .ct-row-copy strong { display: block; margin-top: 3px; font-size: clamp(16px, 1.25vw, 22.4px); font-weight: 800; color: #fff; overflow-wrap: anywhere; }
        .ct-row-copy span { display: block; margin-top: 3px; font-size: clamp(13px, 1.02vw, 18.2px); color: rgba(255,255,255,.74); line-height: 1.45; }
        .ct-row-actions { flex: none; display: flex; align-items: center; gap: 8px; }
        .ct-icon-btn, .ct-page .ct-row-go { width: 46px; height: 46px; display: grid; place-items: center; border-radius: 13px; border: 1px solid rgba(234,217,179,.4); background: rgba(234,217,179,.1); color: var(--ct-gold-light); cursor: pointer; transition: background .2s, color .2s, transform .2s; }
        .ct-icon-btn:hover { background: var(--ct-gold); color: var(--ct-navy-dark); }
        .ct-icon-btn svg, .ct-row-go svg { width: 19px; height: 19px; }
        .ct-page .ct-row-go { background: var(--ct-gold); color: var(--ct-navy-dark); border-color: var(--ct-gold); border-radius: 50%; }
        .ct-page .ct-row-go:hover { transform: rotate(45deg); }
        .ct-row-text { min-height: 46px; padding: 0 14px; display: inline-flex; align-items: center; gap: 6px; border-radius: 13px; border: 0; background: var(--ct-gold); color: var(--ct-navy-dark); font-size: clamp(13.5px, 1.05vw, 18.9px); font-weight: 800; cursor: pointer; }
        .ct-row-text svg { width: 16px; height: 16px; }

        /* support strip */
        .ct-support { background: linear-gradient(90deg, var(--ct-navy) 0%, var(--ct-navy-light) 100%); border-top: 3px solid var(--ct-gold); padding: 26px 0; }
        .ct-support-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 18px; }
        .ct-support-card { display: flex; align-items: center; gap: 16px; width: 100%; padding: 16px 18px; border-radius: 18px; border: 1px solid rgba(234,217,179,.3); background: rgba(255,255,255,.07); color: #fff; text-align: left; cursor: pointer; transition: background .2s, border-color .2s; }
        .ct-support-card:hover { background: rgba(255,255,255,.14); border-color: var(--ct-gold-light); }
        .ct-support-icon { flex: none; width: 50px; height: 50px; display: grid; place-items: center; border-radius: 14px; background: rgba(234,217,179,.14); border: 1px solid rgba(234,217,179,.35); color: var(--ct-gold-light); transform: translateZ(30px); }
        .ct-support-icon svg { width: 23px; height: 23px; }
        .ct-support-card strong { display: block; font-size: clamp(16px, 1.25vw, 22.4px); font-weight: 800; }
        .ct-support-card span.ct-s { display: block; margin-top: 4px; font-size: clamp(13.5px, 1.05vw, 18.9px); color: rgba(255,255,255,.78); line-height: 1.45; }
        .ct-support-card > svg { margin-left: auto; width: 20px; height: 20px; color: var(--ct-gold-light); flex: none; }

        /* lower area */
        .ct-main { padding: 80px 0 80px; background: linear-gradient(180deg, #fff 0%, var(--ct-cream) 100%); }
        .ct-lower-grid { display: grid; grid-template-columns: minmax(0, .85fr) minmax(0, 1.15fr); gap: 48px; align-items: start; }
        .ct-section-label { display: flex; align-items: center; gap: 12px; margin-bottom: 14px; color: var(--ct-bronze); font-size: clamp(12px, 0.94vw, 16.8px); font-weight: 800; letter-spacing: .15em; text-transform: uppercase; }
        .ct-label-line { width: 30px; height: 3px; flex: none; border-radius: 3px; background: var(--ct-gold); }
        .ct-intro h2 { font-size: clamp(29px, 3.4vw, 57.2px); line-height: 1.12; font-weight: 600; color: var(--ct-navy-dark); }
        .ct-intro h2 em { font-style: normal; color: var(--ct-bronze); }
        .ct-intro > p { margin: 16px 0 0; color: var(--ct-muted); font-size: clamp(16px, 1.25vw, 22.4px); line-height: 1.8; }
        .ct-topics-title { margin: 28px 0 12px; font-size: clamp(13px, 1.02vw, 18.2px); font-weight: 800; letter-spacing: .1em; text-transform: uppercase; color: var(--ct-navy); }
        .ct-topics { display: flex; flex-wrap: wrap; gap: 10px; }
        .ct-chip { min-height: 46px; display: inline-flex; align-items: center; gap: 8px; padding: 0 16px; border: 1.5px solid #d9cfb7; border-radius: 12px; background: #fff; color: var(--ct-navy); font-size: clamp(14px, 1.09vw, 19.6px); font-weight: 800; cursor: pointer; transition: background .2s, color .2s, border-color .2s; }
        .ct-chip:hover { border-color: var(--ct-bronze); background: var(--ct-cream); }
        .ct-chip-active, .ct-chip-active:hover { border-color: var(--ct-navy); background: var(--ct-navy); color: #fff; box-shadow: 0 4px 0 var(--ct-navy-dark); }
        .ct-chip svg { width: 16px; height: 16px; }

        .ct-form-card { padding: 42px; border-radius: 30px; background: #fff; border: 1px solid var(--ct-border); box-shadow: 0 2px 0 var(--ct-border), 0 28px 58px rgba(74,31,45,.1); scroll-margin-top: 96px; }
        .ct-form-heading { margin-bottom: 28px; }
        .ct-form-heading h2 { font-size: clamp(30px, 2.35vw, 40px); font-weight: 700; color: var(--ct-navy-dark); }
        .ct-form-heading p { margin: 10px 0 0; color: var(--ct-muted); font-size: clamp(16.5px, 1.18vw, 19.5px); line-height: 1.65; }
        .ct-success { display: flex; align-items: flex-start; gap: 14px; margin-bottom: 22px; padding: 16px 18px; border-radius: 16px; background: var(--ct-navy); color: #fff; border: 1.5px solid var(--ct-gold); box-shadow: 0 6px 0 var(--ct-navy-dark); animation: ct-rise .35s ease both; scroll-margin-top: 100px; }
        .ct-success > svg { flex: none; width: 24px; height: 24px; margin-top: 1px; color: var(--ct-gold-light); }
        .ct-success strong { display: block; margin-bottom: 4px; font-size: clamp(15.5px, 1.21vw, 21.7px); font-weight: 800; color: var(--ct-gold-light); }
        .ct-success p { margin: 0; font-size: clamp(13.5px, 1.05vw, 18.9px); line-height: 1.7; color: rgba(255,255,255,.86); }
        @keyframes ct-rise { from { opacity: 0; transform: translateY(14px); } }
        .ct-form-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 18px; }
        .ct-field { min-width: 0; display: flex; flex-direction: column; gap: 8px; }
        .ct-field-full { grid-column: 1 / -1; }
        .ct-field label { color: var(--ct-navy-dark); font-size: clamp(15px, 1.08vw, 17.5px); font-weight: 800; }
        .ct-field input, .ct-field select, .ct-field textarea { width: 100%; min-width: 0; border: 1.5px solid #dec9bc; border-radius: 16px; background: var(--ct-cream); color: var(--ct-navy-dark); outline: none; font-size: clamp(17.5px, 1.22vw, 20px); font-weight: 600; transition: border-color .2s, background .2s, box-shadow .2s; -webkit-appearance: none; appearance: none; }
        .ct-field input, .ct-field select { height: 62px; padding: 0 18px; }
        .ct-field textarea { min-height: 170px; padding: 16px 18px; resize: vertical; line-height: 1.65; }
        .ct-field input::placeholder, .ct-field textarea::placeholder { color: #6b6f80; opacity: 1; font-weight: 500; }
        .ct-field input:focus, .ct-field select:focus, .ct-field textarea:focus { border-color: var(--ct-bronze); background: #fff; box-shadow: 0 0 0 4px rgba(200,166,106,.28); }
        .ct-select-wrap { position: relative; }
        .ct-select-wrap select { padding-right: 46px; cursor: pointer; }
        .ct-select-wrap svg { position: absolute; right: 16px; top: 50%; width: 20px; height: 20px; transform: translateY(-50%); color: var(--ct-bronze); pointer-events: none; }
        .ct-submit { width: 100%; margin-top: 28px; min-height: 64px; font-size: clamp(17.5px, 1.24vw, 20.5px); }
        .ct-disclaimer { display: flex; align-items: flex-start; gap: 9px; margin: 16px 0 0; color: var(--ct-muted); font-size: clamp(13px, 1.02vw, 18.2px); line-height: 1.65; font-weight: 500; }
        .ct-disclaimer svg { flex: none; width: 17px; height: 17px; margin-top: 2px; color: var(--ct-bronze); }

        /* banner + footer */
        .ct-banner-wrap { padding: 0 0 80px; background: var(--ct-cream); }
        .ct-banner { position: relative; display: flex; align-items: center; justify-content: space-between; gap: 30px; padding: 40px 46px; overflow: hidden; border-radius: 28px; background: linear-gradient(120deg, var(--ct-navy) 0%, var(--ct-navy-light) 100%); color: #fff; box-shadow: 0 10px 0 var(--ct-navy-dark), 0 34px 54px rgba(25,29,53,.3); }
        .ct-banner-copy { position: relative; z-index: 1; max-width: 620px; }
        .ct-banner-copy h2 { font-size: clamp(24px, 3vw, 44.2px); font-weight: 600; line-height: 1.15; color: #fff; }
        .ct-banner-copy p { margin: 12px 0 0; color: rgba(255,255,255,.8); font-size: clamp(15.5px, 1.21vw, 21.7px); line-height: 1.7; }
        .ct-banner .ct-btn { position: relative; z-index: 1; flex: none; }
        .ct-footer { padding: 46px 0 24px; background: var(--ct-navy-dark); border-top: 4px solid var(--ct-gold); color: #fff; }
        .ct-footer-main { display: flex; align-items: flex-start; justify-content: space-between; gap: 40px; padding-bottom: 28px; }
        .ct-footer-brand p { max-width: 340px; margin: 16px 0 0; color: rgba(255,255,255,.72); font-size: clamp(14px, 1.09vw, 19.6px); line-height: 1.8; }
        .ct-footer-col h4 { margin: 0 0 12px; color: var(--ct-gold-light); font-size: clamp(13px, 1.02vw, 18.2px); font-weight: 800; letter-spacing: .12em; text-transform: uppercase; font-family: inherit; }
        .ct-footer-col a { display: block; padding: 7px 0; color: rgba(255,255,255,.75); font-size: clamp(14.5px, 1.13vw, 20.3px); font-weight: 600; transition: color .2s; }
        .ct-footer-col a:hover { color: var(--ct-gold-light); }
        .ct-footer-links { display: flex; gap: 64px; flex-wrap: wrap; }
        .ct-footer-bottom { display: flex; align-items: center; justify-content: space-between; gap: 18px; padding-top: 20px; border-top: 1px solid rgba(255,255,255,.14); color: rgba(255,255,255,.62); font-size: clamp(13px, 1.02vw, 18.2px); }

        /* back to top */
        .ct-top { position: fixed; right: max(18px, env(safe-area-inset-right)); bottom: max(18px, env(safe-area-inset-bottom)); z-index: 55; width: 50px; height: 50px; display: grid; place-items: center; border: 0; border-radius: 14px; background: var(--ct-navy); color: var(--ct-gold-light); cursor: pointer; box-shadow: 0 4px 0 var(--ct-navy-dark), 0 14px 26px rgba(0,0,0,.28); opacity: 0; pointer-events: none; transform: translateY(10px); transition: opacity .25s, transform .25s; }
        .ct-top.is-on { opacity: 1; pointer-events: auto; transform: none; }
        .ct-top svg { width: 22px; height: 22px; }

        /* modal */
        .ct-modal-back { position: fixed; inset: 0; z-index: 100; display: grid; place-items: center; padding: 20px; background: rgba(15,18,38,.66); backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px); animation: ct-fade .25s ease; perspective: 1200px; }
        @keyframes ct-fade { from { opacity: 0; } }
        .ct-modal { position: relative; width: min(620px, 100%); max-height: calc(100dvh - 48px); overflow: auto; overscroll-behavior: contain; padding: 38px; border-radius: 30px; background: #fff; border-top: 6px solid var(--ct-gold); box-shadow: 0 56px 110px rgba(0,0,0,.48); animation: ct-pop .45s cubic-bezier(.2,.8,.2,1); }
        @keyframes ct-pop { from { opacity: 0; transform: rotateX(22deg) translateY(40px) scale(.92); } }
        .ct-modal-grab { display: none; }
        .ct-modal-x { position: absolute; top: 14px; right: 14px; width: 46px; height: 46px; border-radius: 13px; border: 0; background: var(--ct-cream); color: var(--ct-navy); cursor: pointer; display: grid; place-items: center; }
        .ct-modal-x:hover { background: var(--ct-gold-light); }
        .ct-modal-x svg { width: 22px; height: 22px; }
        .ct-modal-head { display: flex; align-items: center; gap: 16px; padding-right: 52px; }
        .ct-modal-icon { flex: none; width: 60px; height: 60px; display: grid; place-items: center; border-radius: 18px; background: var(--ct-navy); color: var(--ct-gold-light); box-shadow: 0 6px 0 var(--ct-navy-dark); }
        .ct-modal-icon svg { width: 28px; height: 28px; }
        .ct-modal h3 { font-size: clamp(24px, 1.88vw, 33.6px); font-weight: 600; color: var(--ct-navy-dark); }
        .ct-modal-intro { margin: 20px 0 14px; font-size: clamp(16px, 1.25vw, 22.4px); line-height: 1.7; color: var(--ct-muted); }
        .ct-modal-list { margin: 0; padding: 0; list-style: none; display: grid; gap: 10px; }
        .ct-modal-list li { display: flex; align-items: center; gap: 10px; padding: 13px 15px; border-radius: 14px; background: var(--ct-cream); border: 1px solid #ecdcb4; font-size: clamp(15px, 1.17vw, 21px); font-weight: 700; color: var(--ct-navy-dark); }
        .ct-modal-list svg { flex: none; width: 18px; height: 18px; color: var(--ct-bronze); }
        .ct-modal-actions { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 22px; }

        /* big screens: scale like 125-150% browser zoom */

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
            background: #fcf4ee !important;
            -webkit-backdrop-filter: none !important;
            backdrop-filter: none !important;
          }

          .ct-header.is-scrolled .ct-navbar {
            background: #2e111b !important;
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
            background: #2e111b !important;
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
            font-size: clamp(16px, 1.25vw, 22.4px);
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
            color: #edd4bf !important;
            -webkit-text-fill-color: #edd4bf !important;
            background: rgba(237,212,191,.14) !important;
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
            color: #2e111b !important;
            -webkit-text-fill-color: #2e111b !important;
            opacity: 1 !important;
            visibility: visible !important;
            filter: none !important;
            font-size: clamp(16px, 1.25vw, 22.4px);
          }
        }

        @media (max-width: 760px) {
          .ct-container { width: min(100% - 32px, 620px); }
          .ct-nav-inner { min-height: 66px; }
          .ct-brand-mark { width: 42px; height: 42px; }
          .ct-brand-name { font-size: clamp(14px, 1.09vw, 19.6px); }
          .ct-brand-subtitle { font-size: clamp(9.5px, 0.74vw, 13.3px); }
          .ct-hero { padding: 40px 0 52px; }
          .ct-hero h1 { font-size: clamp(33px, 9.4vw, 57.2px); }
          .ct-hero-description { font-size: clamp(15.5px, 1.21vw, 21.7px); }
          .ct-hero-actions .ct-btn { flex: 1 1 100%; min-height: 54px; }
          .ct-bg3d .ct-cube, .ct-bg3d .ct-orb { display: none; }
          .ct-hub { padding: 24px 18px; }
          .ct-hub-top h2 { font-size: clamp(23px, 1.8vw, 32.2px); }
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
          .ct-modal h3 { font-size: clamp(21px, 1.64vw, 29.4px); }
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
              style={{ width: 90, height: 90, left: "4%", top: "64%", animationDelay: "-3s", background: "radial-gradient(circle at 30% 30%, #fff, rgba(200,148,110,.4))" }}
            />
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
                      <strong>Message sent successfully!</strong>
                      <p>
                        Thank you for reaching out. Your message has been emailed
                        to DPP Institute of Technology, and our team will reply
                        to your email address soon.
                      </p>
                    </div>
                  </div>
                )}

                {submitError && (
                  <div
                    role="alert"
                    aria-live="assertive"
                    style={{
                      display: "flex",
                      alignItems: "flex-start",
                      gap: 12,
                      marginBottom: 22,
                      padding: "16px 18px",
                      borderRadius: 16,
                      background: "#fff5f4",
                      border: "1.5px solid #e6b8b2",
                      color: "#8f2d25",
                      fontSize: 15,
                      fontWeight: 600,
                      lineHeight: 1.55,
                    }}
                  >
                    <Info style={{ flex: "none", width: 20, height: 20, marginTop: 2 }} />
                    <span>{submitError}</span>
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

                  <button className="ct-btn ct-btn-navy ct-submit" type="submit" disabled={sending}>
                    <Send />
                    {sending ? "Sending message..." : "Submit Message"}
                    {!sending && <ArrowRight />}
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