// File: src/pages/landing/LandingPage.jsx
// Redesigned college landing page: login-first hero, 3D tilt + CSS 3D cubes,
// scroll reveals, count-up stats and pop-up (modal) details for almost everything.
// Only needs: react, react-router-dom, lucide-react (already in your project).
import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Menu, X, ArrowRight, ArrowUpRight, ArrowUp, GraduationCap, BookOpen, ShieldCheck, Users,
  ClipboardCheck, CalendarDays, Mail, Building2, LogIn, Sparkles, Wallet, Library, Bell,
  Briefcase, FlaskConical, Dumbbell, Coffee, Mic, BedDouble, ChevronLeft, ChevronRight, Pause, Play, Check,
  CheckCircle2, Lock, Phone, MapPin, Clock, CalendarClock,
  Megaphone, Trophy,
} from "lucide-react";

/* ---------------------------------------------------------------------------
   EDIT ME: contact details + sample content. Everything below is placeholder
   text, replace it with your institute's real information.
--------------------------------------------------------------------------- */
const CONTACT = {
  address: "DPP Institute of Technology, Main Campus",
  phone: "+91 00000 00000",
  email: "info@dppinstitute.edu",
  hours: "Mon – Sat, 9:30 AM – 5:00 PM",
};

const roles = [
  {
    role: "student", title: "Student Portal", to: "/login/student", icon: GraduationCap, tone: "sky",
    description: "Access academic information, results, attendance, and student services.",
    perks: ["Results & marksheets", "Attendance tracker", "Fees & notices"],
  },
  {
    role: "faculty", title: "Faculty Portal", to: "/login/faculty", icon: Users, tone: "teal",
    description: "Access teaching information, academic responsibilities, student records, and departmental updates.",
    perks: ["Class & student records", "Mark attendance & grades", "Departmental updates"],
  },
  {
    role: "admin", title: "Administrator Portal", to: "/login/admin", icon: ShieldCheck, tone: "rose",
    description: "Manage student records, academic information, and institutional activities.",
    perks: ["Manage student records", "Academic administration", "Institution-wide controls"],
  },
];

const services = [
  { icon: BookOpen, tone: "sky", title: "Academics", short: "Courses, subjects & syllabus",
    intro: "Everything about what you study, organised by programme and semester.",
    points: ["Semester-wise subjects and course codes", "Syllabus and academic calendar", "Assignments and academic notices"],
    cta: { label: "Open Student Portal", to: "/login/student" } },
  { icon: ClipboardCheck, tone: "gold", title: "Results", short: "Marks & performance",
    intro: "Check your results as soon as they are published, no queues, no paperwork.",
    points: ["Internal and semester results", "Subject-wise performance", "Downloadable records for authorised users"],
    cta: { label: "View my results", to: "/login/student" } },
  { icon: CalendarDays, tone: "teal", title: "Attendance", short: "Daily & monthly tracking",
    intro: "Stay on top of attendance so there are no last-minute surprises.",
    points: ["Subject-wise attendance percentage", "Faculty can mark attendance digitally", "Clear view for students and administrators"],
    cta: { label: "Check attendance", to: "/login/student" } },
  { icon: CalendarClock, tone: "violet", title: "Timetable", short: "Classes & schedules",
    intro: "One place for class timings, room details and schedule changes.",
    points: ["Weekly class routine", "Faculty and room allocation", "Updates when schedules change"],
    cta: { label: "See my timetable", to: "/login/student" } },
  { icon: Wallet, tone: "rose", title: "Fees", short: "Dues & receipts",
    intro: "Keep track of fee schedules, dues and receipts without visiting the office.",
    points: ["Fee structure and due dates", "Payment history and receipts", "Reminders before deadlines"],
    cta: { label: "Go to portal", to: "/login/student" } },
  { icon: Library, tone: "navy", title: "Library", short: "Books & resources",
    intro: "Browse the collection and keep track of what you have borrowed.",
    points: ["Catalogue of books and journals", "Issue and return details", "Reading room information"],
    cta: { label: "Go to portal", to: "/login/student" } },
  { icon: Bell, tone: "gold", title: "Notices", short: "Announcements",
    intro: "Official announcements reach the right people, instantly.",
    points: ["Institute-wide and department notices", "Exam and event announcements", "Nothing buried in a group chat"],
    cta: { label: "Go to portal", to: "/login/student" } },
  { icon: Briefcase, tone: "teal", title: "Placements", short: "Careers & training",
    intro: "Training and placement information for students preparing for what is next.",
    points: ["Upcoming drives and eligibility", "Training sessions and workshops", "Career guidance resources"],
    cta: { label: "Go to portal", to: "/login/student" } },
];

const facilities = [
  { icon: FlaskConical, tone: "violet", title: "Labs", short: "Hands-on computing & science labs",
    intro: "Modern laboratories where classroom concepts turn into working experiments.",
    points: ["Computer, electronics and science labs", "Guided practical sessions", "Project and research support"] },
  { icon: Library, tone: "sky", title: "Library", short: "Books, journals & quiet study",
    intro: "A calm, well-stocked space for study and research.",
    points: ["Textbooks, reference books and journals", "Reading hall", "Digital resources"] },
  { icon: BedDouble, tone: "rose", title: "Hostel", short: "Comfortable stay on campus",
    intro: "Safe and comfortable accommodation for students living away from home.",
    points: ["Separate arrangements", "Mess facility", "Round-the-clock security"] },
  { icon: Dumbbell, tone: "teal", title: "Sports", short: "Fields, courts & fitness",
    intro: "Because a great campus keeps you moving as well as thinking.",
    points: ["Indoor and outdoor games", "Annual sports meet", "Fitness activities"] },
  { icon: Coffee, tone: "gold", title: "Cafeteria", short: "Meals & hangouts",
    intro: "A relaxed place to eat, catch up and recharge between classes.",
    points: ["Affordable meals and snacks", "Comfortable seating", "Open through the college day"] },
  { icon: Mic, tone: "navy", title: "Auditorium", short: "Seminars & cultural events",
    intro: "Home to seminars, guest lectures, fests and celebrations.",
    points: ["Seminars and guest lectures", "Cultural programmes", "Modern audio-visual setup"] },
];

const notices = [
  { icon: Megaphone, tone: "gold", title: "Admissions open for the new session", tag: "Admissions",
    intro: "Applications are open for the upcoming academic session. Contact the admission desk for forms and eligibility details.",
    points: ["Programmes: B.Tech, BCA, MCA, MBA", "Visit the Contact page for the admission desk", "Keep your academic documents ready"] },
  { icon: ClipboardCheck, tone: "sky", title: "Internal assessment results published", tag: "Results",
    intro: "Internal assessment results are now available for authorised students.",
    points: ["Sign in to the Student Portal", "Open the Results section", "Report discrepancies to your department"] },
  { icon: Wallet, tone: "rose", title: "Fee payment last date approaching", tag: "Fees",
    intro: "Please complete pending fee payments before the due date to avoid late charges.",
    points: ["Check your dues in the portal", "Download your receipt after payment", "Contact the accounts office for help"] },
  { icon: CalendarDays, tone: "teal", title: "Attendance shortage list updated", tag: "Attendance",
    intro: "Students with low attendance should check their status and meet their class teacher.",
    points: ["Check subject-wise attendance", "Speak with your faculty advisor", "Regular attendance is required for exams"] },
  { icon: Trophy, tone: "violet", title: "Registrations open: Annual Tech Fest", tag: "Event",
    intro: "Register for competitions and exhibitions at the annual tech fest.",
    points: ["Individual and team events", "Register via your department", "Certificates for participants"] },
];

const stats = [
  { to: 3, suffix: "", label: "Role-based portals", icon: ShieldCheck },
  { to: 8, suffix: "+", label: "Digital campus services", icon: Sparkles },
  { to: 6, suffix: "", label: "Programmes offered", icon: GraduationCap },
  { to: 24, suffix: "/7", label: "Portal access", icon: Clock },
];

const navItems = [
  { id: "home", label: "Home" },
  { id: "services", label: "Services" },
  { to: "/programs", label: "Programs" },
  { id: "campus", label: "Campus" },
  { to: "/contact", label: "Contact" },
];

/* ---------------------------------------------------------------------------
   Reusable pieces
--------------------------------------------------------------------------- */
const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Pointer-driven 3D tilt with a moving highlight. Mouse only. */
function Tilt({ children, className = "", max = 10, as: Tag = "div" }) {
  const ref = useRef(null);
  const move = (e) => {
    if (e.pointerType !== "mouse" || !ref.current || reduced()) return;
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
    <Tag ref={ref} className={`rp-tilt ${className}`} onPointerMove={move} onPointerLeave={reset}>
      {children}
    </Tag>
  );
}

/* Fades + rises into view once. */
function Reveal({ children, delay = 0, className = "" }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") { setShown(true); return; }
    const io = new IntersectionObserver(([en]) => {
      if (en.isIntersecting) { setShown(true); io.disconnect(); }
    }, { threshold: 0.12 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={`rp-reveal${shown ? " is-in" : ""} ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}

function CountUp({ to, suffix = "" }) {
  const ref = useRef(null);
  const [n, setN] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reduced() || typeof IntersectionObserver === "undefined") { setN(to); return; }
    let raf;
    const io = new IntersectionObserver(([en]) => {
      if (!en.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const tick = (t) => {
        const p = Math.min((t - t0) / 1400, 1);
        setN(Math.round(to * (1 - Math.pow(1 - p, 3))));
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }, { threshold: 0.4 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [to]);
  return <span ref={ref}>{n}{suffix}</span>;
}

/* A spinning CSS 3D cube, decoration only. */
function Cube({ size, style }) {
  return (
    <div className="rp-cube" style={{ "--s": `${size}px`, ...style }} aria-hidden="true">
      <i /><i /><i /><i /><i /><i />
    </div>
  );
}

/* Notice strip: auto-scrolls, can be dragged, nudged with arrows, and paused. */
function NoticeTicker({ items, onOpen }) {
  const viewRef = useRef(null);
  const trackRef = useRef(null);
  const st = useRef({ off: 0, kick: 0, paused: false, hover: false, drag: false, down: false, moved: false, startX: 0, startOff: 0, last: 0 });
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    let raf;
    const loop = (t) => {
      const s = st.current;
      const track = trackRef.current;
      if (track) {
        const w = track.scrollWidth / 3;
        const dt = s.last ? Math.min(t - s.last, 50) : 16;
        s.last = t;
        if (!s.paused && !s.hover && !s.drag) s.off += 0.07 * dt;
        if (s.kick) {
          const step = s.kick * 0.14;
          s.off += step;
          s.kick -= step;
          if (Math.abs(s.kick) < 0.5) s.kick = 0;
        }
        if (w > 0) s.off = ((s.off % w) + w) % w;
        track.style.transform = `translate3d(${-s.off}px,0,0)`;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  const scale = () => {
    const v = viewRef.current;
    return v && v.offsetWidth ? v.getBoundingClientRect().width / v.offsetWidth : 1;
  };
  const down = (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const s = st.current;
    s.down = true; s.moved = false; s.startX = e.clientX; s.startOff = s.off;
  };
  const move = (e) => {
    const s = st.current;
    if (!s.down) return;
    const dx = e.clientX - s.startX;
    if (!s.drag && Math.abs(dx) > 5) {
      s.drag = true; s.moved = true;
      try { viewRef.current.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    }
    if (s.drag) s.off = s.startOff - dx / scale();
  };
  const up = () => { st.current.down = false; st.current.drag = false; };
  const clickCapture = (e) => {
    if (st.current.moved) { e.preventDefault(); e.stopPropagation(); st.current.moved = false; }
  };
  const nudge = (d) => { st.current.kick += d; };
  const toggle = () => { st.current.paused = !st.current.paused; setPaused(st.current.paused); };
  const hold = (v) => () => { st.current.hover = v; };

  const copies = [0, 1, 2];
  return (
    <div className="rp-ticker">
      <div className="rp-ticker-label"><Megaphone /><span>Latest notices</span></div>
      <button type="button" className="rp-ticker-btn" aria-label="Previous notices" onClick={() => nudge(-380)}><ChevronLeft /></button>
      <div ref={viewRef} className="rp-ticker-view" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
        onMouseEnter={hold(true)} onMouseLeave={hold(false)} onFocus={hold(true)} onBlur={hold(false)} onClickCapture={clickCapture}>
        <div ref={trackRef} className="rp-ticker-track">
          {copies.map((c) => items.map((n) => (
            <button key={`${c}-${n.title}`} type="button" className="rp-ticker-item" aria-hidden={c > 0 ? "true" : undefined}
              tabIndex={c > 0 ? -1 : 0} onClick={() => onOpen(n)}>
              {n.title}
            </button>
          )))}
        </div>
      </div>
      <button type="button" className="rp-ticker-btn" aria-label="Next notices" onClick={() => nudge(380)}><ChevronRight /></button>
      <button type="button" className="rp-ticker-btn" aria-label={paused ? "Play notices" : "Pause notices"} onClick={toggle}>{paused ? <Play /> : <Pause />}</button>
    </div>
  );
}

/* Pop-up used for services, programs, facilities, events and notices. */
function Modal({ item, onClose }) {
  useEffect(() => {
    if (!item) return;
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = prev; };
  }, [item, onClose]);
  if (!item) return null;
  const Icon = item.icon;
  return (
    <div className="rp-modal-back" onClick={onClose}>
      <div className={`rp-modal rp-tone-${item.tone || "navy"}`} role="dialog" aria-modal="true" aria-label={item.title}
        onClick={(e) => e.stopPropagation()}>
        <button type="button" className="rp-modal-x" onClick={onClose} aria-label="Close"><X size={20} /></button>
        <div className="rp-modal-head">
          <span className="rp-modal-icon"><Icon /></span>
          <div>
            {item.tag && <span className="rp-modal-tag">{item.tag}</span>}
            <h3>{item.title}</h3>
          </div>
        </div>
        <p className="rp-modal-intro">{item.intro}</p>
        <ul className="rp-modal-list">
          {item.points.map((p) => (<li key={p}><Check size={16} />{p}</li>))}
        </ul>
        <div className="rp-modal-actions">
          {item.cta && <Link to={item.cta.to} className="rp-btn rp-btn-navy" onClick={onClose}>{item.cta.label} <ArrowRight /></Link>}
          <button type="button" className="rp-btn rp-btn-ghost" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------------
   Page
--------------------------------------------------------------------------- */
function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);
  const [flash, setFlash] = useState(false);
  const [modal, setModal] = useState(null);
  const { hash } = useLocation();
  const closeModal = useCallback(() => setModal(null), []);

  const go = (id) => {
    setMenuOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    if (id === "portals") {
      setFlash(false);
      setTimeout(() => setFlash(true), 450);
      setTimeout(() => setFlash(false), 2300);
    }
  };

  // Lets other pages link to "/#portals" and land on the login section.
  useEffect(() => {
    if (hash) setTimeout(() => go(hash.slice(1)), 60);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hash]);

  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement;
      setScrolled(window.scrollY > 24);
      setProgress(h.scrollHeight - h.clientHeight > 0 ? (window.scrollY / (h.scrollHeight - h.clientHeight)) * 100 : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="rp-page">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&family=Manrope:wght@400;500;600;700;800&display=swap');

        :root {
          --rp-navy: var(--navy, #292e4d);
          --rp-navy-dark: var(--navy-dark, #191d35);
          --rp-navy-light: var(--navy-light, #3b4266);
          --rp-gold: var(--gold, #c8a66a);
          --rp-gold-light: var(--gold-light, #ead9b3);
          --rp-bronze: #8a5a14;
          --rp-cream: #fff8ea;
          --rp-bg: var(--background, #fbf8f2);
          --rp-text: var(--text, #292e3c);
          --rp-muted: var(--muted, #6b7083);
          --rp-border: var(--border, #e5e2d8);
        }
        /* Every "tone" is now just navy or gold, so the whole page stays inside the palette */
        .rp-tone-navy, .rp-tone-sky, .rp-tone-violet { --tone: var(--rp-navy); --tone-bg: #ebecf3; }
        .rp-tone-gold, .rp-tone-teal, .rp-tone-rose { --tone: var(--rp-bronze); --tone-bg: #f7ecd3; }

        .rp-page { min-height: 100vh; overflow-x: clip; background: var(--rp-bg); color: var(--rp-text);
          font-family: Manrope, "Segoe UI", Arial, sans-serif; }
        .rp-page *, .rp-page *::before, .rp-page *::after { box-sizing: border-box; }
        .rp-page a { color: inherit; text-decoration: none; }
        .rp-page button { font-family: inherit; }
        .rp-page h1, .rp-page h2, .rp-page h3 { font-family: Fraunces, Georgia, serif; margin: 0; letter-spacing: -0.01em; }
        .rp-page :focus-visible { outline: 3px solid var(--rp-gold); outline-offset: 3px; border-radius: 8px; }
        .rp-container { width: min(1200px, calc(100% - 48px)); margin: 0 auto; }
        .rp-section { scroll-margin-top: 84px; padding: 76px 0; position: relative; }
        .rp-eyebrow { display: inline-flex; align-items: center; gap: 8px; font-size: 12px; font-weight: 800; letter-spacing: .14em;
          text-transform: uppercase; color: var(--rp-bronze); }
        .rp-eyebrow svg { width: 16px; height: 16px; }
        .rp-head { max-width: 700px; margin: 0 auto 44px; text-align: center; }
        .rp-head h2 { font-size: clamp(28px, 3.4vw, 42px); line-height: 1.12; font-weight: 600; color: var(--rp-navy-dark); margin-top: 10px; }
        .rp-head p { margin: 14px 0 0; font-size: 16px; line-height: 1.7; color: var(--rp-muted); }

        /* Reveal */
        .rp-reveal { opacity: 0; transform: translateY(28px) scale(.98); transition: opacity .7s ease, transform .7s cubic-bezier(.2,.7,.2,1); }
        .rp-reveal.is-in { opacity: 1; transform: none; }

        /* Header: top bar + nav */
        .rp-header { position: fixed; inset: 0 0 auto 0; z-index: 60; }
        .rp-progress { position: absolute; left: 0; bottom: 0; height: 3px; background: linear-gradient(90deg, var(--rp-gold), var(--rp-bronze), var(--rp-navy)); width: 0; z-index: 2; }
        .rp-topbar { background: var(--rp-navy-dark); color: rgba(255,255,255,.82); font-size: 12.5px; font-weight: 600;
          max-height: 38px; overflow: hidden; transition: max-height .3s, opacity .3s; }
        .rp-header.is-scrolled .rp-topbar { max-height: 0; opacity: 0; }
        .rp-topbar-in { height: 38px; display: flex; align-items: center; justify-content: space-between; gap: 16px; }
        .rp-topbar span { display: inline-flex; align-items: center; gap: 7px; margin-right: 20px; }
        .rp-topbar svg { width: 14px; height: 14px; color: var(--rp-gold); }
        .rp-topbar a:hover { color: var(--rp-gold-light); }
        .rp-navbar { transition: background .25s, box-shadow .25s; background: rgba(255,248,234,.72); backdrop-filter: blur(12px); }
        .rp-header.is-scrolled .rp-navbar { background: rgba(25,29,53,.94); box-shadow: 0 10px 30px rgba(10,12,28,.35); }
        .rp-nav-inner { height: 70px; display: flex; align-items: center; justify-content: space-between; gap: 20px; }
        .rp-brand { display: flex; align-items: center; gap: 12px; color: var(--rp-navy-dark); }
        .rp-header.is-scrolled .rp-brand { color: #fff; }
        .rp-brand-mark { width: 42px; height: 42px; border-radius: 12px; display: grid; place-items: center;
          background: linear-gradient(145deg, var(--rp-gold-light), var(--rp-gold)); color: var(--rp-navy-dark);
          box-shadow: 0 5px 0 #9d8049, 0 10px 18px rgba(0,0,0,.22); }
        .rp-brand-mark svg { width: 22px; height: 22px; }
        .rp-brand-copy { display: grid; line-height: 1.15; }
        .rp-brand-name { font-weight: 800; font-size: 15px; }
        .rp-brand-sub { font-size: 11.5px; opacity: .65; }
        .rp-links { display: flex; align-items: center; gap: 2px; }
        .rp-link { background: none; border: 0; cursor: pointer; font-size: 14px; font-weight: 700; color: var(--rp-navy);
          padding: 10px 13px; border-radius: 10px; transition: color .2s, background .2s; }
        .rp-link:hover { background: rgba(41,46,77,.08); }
        .rp-header.is-scrolled .rp-link { color: rgba(255,255,255,.85); }
        .rp-header.is-scrolled .rp-link:hover { color: #fff; background: rgba(255,255,255,.1); }
        .rp-login-btn { display: inline-flex; align-items: center; gap: 8px; margin-left: 10px; cursor: pointer; border: 0;
          font-size: 14px; font-weight: 800; padding: 11px 18px; border-radius: 12px;
          background: linear-gradient(180deg, var(--rp-gold-light), var(--rp-gold)); color: var(--rp-navy-dark);
          box-shadow: 0 4px 0 #9d8049; transition: transform .15s, box-shadow .15s; }
        .rp-login-btn:hover { transform: translateY(2px); box-shadow: 0 2px 0 #9d8049; }
        .rp-login-btn svg { width: 16px; height: 16px; }
        .rp-toggle { display: none; width: 44px; height: 44px; border-radius: 12px; border: 1px solid rgba(41,46,77,.25);
          background: rgba(255,255,255,.6); color: var(--rp-navy-dark); cursor: pointer; place-items: center; }
        .rp-header.is-scrolled .rp-toggle { border-color: rgba(255,255,255,.2); background: rgba(255,255,255,.06); color: #fff; }

        /* Hero: login hub is the star */
        .rp-hero { position: relative; padding: 152px 0 0; color: var(--rp-navy-dark); overflow: hidden;
          background:
            radial-gradient(700px 480px at 85% 30%, rgba(200,166,106,.35), transparent 70%),
            radial-gradient(520px 380px at 8% 85%, rgba(41,46,77,.10), transparent 70%),
            radial-gradient(420px 300px at 45% 0%, rgba(200,166,106,.16), transparent 70%),
            linear-gradient(160deg, #fffdf7 0%, var(--rp-cream) 55%, #f6e9cc 100%); }
        .rp-bg3d { position: absolute; inset: 0; perspective: 900px; pointer-events: none; }
        .rp-floor { position: absolute; left: -20%; right: -20%; bottom: -10%; height: 55%;
          background-image: linear-gradient(rgba(138,90,20,.16) 1px, transparent 1px), linear-gradient(90deg, rgba(138,90,20,.16) 1px, transparent 1px);
          background-size: 60px 60px; transform: perspective(520px) rotateX(62deg); transform-origin: top;
          mask-image: linear-gradient(to bottom, #000, transparent 85%); -webkit-mask-image: linear-gradient(to bottom, #000, transparent 85%); }
        .rp-orb { position: absolute; border-radius: 50%; filter: blur(2px); animation: rp-float 9s ease-in-out infinite; }
        /* Subtle 3D background cubes */
        .rp-cube {
          position: absolute;
          width: var(--s);
          height: var(--s);
          transform-style: preserve-3d;
          animation: rp-spin 22s linear infinite, rp-float 8s ease-in-out infinite;
          opacity: 0.22;
          pointer-events: none;
        }
        .rp-cube i {
          position: absolute;
          inset: 0;
          border: 1.2px solid rgba(138,90,20,.24);
          background: linear-gradient(145deg, rgba(234,217,179,.13), rgba(200,166,106,.035));
        }
        .rp-cube i:nth-child(1) { transform: translateZ(calc(var(--s) / 2)); }
        .rp-cube i:nth-child(2) { transform: rotateY(90deg) translateZ(calc(var(--s) / 2)); }
        .rp-cube i:nth-child(3) { transform: rotateY(180deg) translateZ(calc(var(--s) / 2)); }
        .rp-cube i:nth-child(4) { transform: rotateY(-90deg) translateZ(calc(var(--s) / 2)); }
        .rp-cube i:nth-child(5) { transform: rotateX(90deg) translateZ(calc(var(--s) / 2)); }
        .rp-cube i:nth-child(6) { transform: rotateX(-90deg) translateZ(calc(var(--s) / 2)); }
        @keyframes rp-spin { from { transform: rotateX(20deg) rotateY(0deg); } to { transform: rotateX(380deg) rotateY(360deg); } }
        @keyframes rp-float { 50% { translate: 0 -14px; } }

        .rp-hero-grid { position: relative; display: grid; grid-template-columns: .88fr 1.12fr; align-items: center; gap: 56px; padding-bottom: 64px; }
        .rp-pill { display: inline-flex; align-items: center; gap: 10px; padding: 7px 14px 7px 8px; border-radius: 999px;
          background: rgba(255,255,255,.7); border: 1px solid rgba(138,90,20,.3); font-size: 12px; font-weight: 800;
          letter-spacing: .12em; text-transform: uppercase; }
        .rp-pill span { width: 24px; height: 24px; border-radius: 50%; display: grid; place-items: center; background: var(--rp-gold-light); color: var(--rp-bronze); }
        .rp-pill svg { width: 14px; height: 14px; }
        .rp-hero h1 { margin-top: 18px; font-size: clamp(32px, 3.9vw, 52px); line-height: 1.08; font-weight: 600; color: var(--rp-navy-dark); }
        .rp-hero h1 em { font-style: normal; color: var(--rp-bronze); }
        .rp-hero-text { margin: 18px 0 0; max-width: 470px; font-size: 16px; line-height: 1.7; color: var(--rp-navy); }
        .rp-hero-actions { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 28px; }
        .rp-hero-points { margin: 26px 0 0; padding: 0; list-style: none; display: flex; flex-wrap: wrap; gap: 10px 20px; font-size: 13.5px; font-weight: 700; color: var(--rp-navy); }
        .rp-hero-points li { display: inline-flex; align-items: center; gap: 7px; }
        .rp-hero-points svg { width: 17px; height: 17px; color: var(--rp-bronze); }

        .rp-btn { display: inline-flex; align-items: center; gap: 10px; padding: 14px 22px; border-radius: 14px; font-weight: 800;
          font-size: 15px; border: 0; cursor: pointer; transition: transform .15s, box-shadow .15s, background .2s; }
        .rp-btn svg { width: 18px; height: 18px; }
        .rp-page .rp-btn-navy, .rp-page a.rp-btn-navy { color: #fff; }
        .rp-page .rp-btn-gold, .rp-page a.rp-btn-gold { color: var(--rp-navy-dark); }
        .rp-page .rp-btn-ghost, .rp-page a.rp-btn-ghost { color: var(--rp-navy); }
        .rp-btn-navy { background: var(--rp-navy); color: #fff; box-shadow: 0 6px 0 var(--rp-navy-dark); }
        .rp-btn-navy:hover { transform: translateY(3px); box-shadow: 0 3px 0 var(--rp-navy-dark); }
        .rp-btn-gold { background: linear-gradient(180deg, var(--rp-gold-light), var(--rp-gold)); color: var(--rp-navy-dark); box-shadow: 0 6px 0 #9d8049; }
        .rp-btn-gold:hover { transform: translateY(3px); box-shadow: 0 3px 0 #9d8049; }
        .rp-btn-ghost { background: #fff; color: var(--rp-navy); border: 1.5px solid var(--rp-gold); }
        .rp-btn-ghost:hover { background: var(--rp-cream); }

        /* Tilt */
        .rp-tilt { --rx: 0deg; --ry: 0deg; transform: perspective(1100px) rotateX(var(--rx)) rotateY(var(--ry)); transform-style: preserve-3d; transition: transform .18s ease-out; will-change: transform; }

        /* Login hub (hero card) */
        .rp-hub-wrap { position: relative; transform-style: preserve-3d; }
        .rp-hub-back { position: absolute; inset: 14px -14px -14px 14px; border-radius: 30px; border: 2px solid rgba(138,90,20,.45);
          background: rgba(200,166,106,.18); transform: translateZ(-50px) rotate(2.4deg); }
        .rp-hub { position: relative; padding: 32px; border-radius: 28px; color: #fff; overflow: hidden;
          background: linear-gradient(155deg, var(--rp-navy-light) 0%, var(--rp-navy) 45%, var(--rp-navy-dark) 100%);
          box-shadow: 0 50px 90px rgba(25,29,53,.45), 0 0 0 1px rgba(234,217,179,.4), 0 0 60px rgba(200,166,106,.35);
          animation: rp-glow 4s ease-in-out infinite; }
        @keyframes rp-glow { 50% { box-shadow: 0 50px 90px rgba(25,29,53,.45), 0 0 0 1px rgba(234,217,179,.7), 0 0 90px rgba(200,166,106,.6); } }
        .rp-hub::before { content: ""; position: absolute; left: 32px; top: 0; width: 120px; height: 5px; border-radius: 0 0 6px 6px; background: linear-gradient(90deg, var(--rp-gold-light), var(--rp-gold)); }
        .rp-hub::after { content: ""; position: absolute; inset: 0; pointer-events: none;
          background: radial-gradient(340px circle at var(--gx, 70%) var(--gy, 0%), rgba(234,217,179,.22), transparent 70%); }
        .rp-hub-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; margin-bottom: 22px; }
        .rp-hub h2 { font-size: 30px; font-weight: 600; line-height: 1.1; color: #fff; }
        .rp-hub-top p { margin: 8px 0 0; font-size: 14.5px; color: rgba(255,255,255,.74); }
        .rp-hub-badge { flex: none; width: 54px; height: 54px; border-radius: 16px; display: grid; place-items: center;
          background: linear-gradient(180deg, var(--rp-gold-light), var(--rp-gold)); color: var(--rp-navy-dark); box-shadow: 0 5px 0 #9d8049; transform: translateZ(40px); }
        .rp-hub-badge svg { width: 26px; height: 26px; }
        .rp-hub-list { display: grid; gap: 14px; position: relative; z-index: 1; }
        .rp-role { position: relative; display: flex; align-items: center; gap: 16px; padding: 16px 18px; border-radius: 18px;
          background: rgba(255,255,255,.08); border: 1px solid rgba(255,255,255,.16);
          transition: transform .2s, background .2s, border-color .2s, box-shadow .2s; }
        .rp-role:hover { transform: translateX(6px) translateZ(30px); background: rgba(255,255,255,.16); border-color: var(--rp-gold-light);
          box-shadow: 0 16px 30px rgba(0,0,0,.3); }
        .rp-role-icon { flex: none; width: 52px; height: 52px; border-radius: 15px; display: grid; place-items: center; background: linear-gradient(180deg, var(--rp-gold-light), var(--rp-gold)); color: var(--rp-navy-dark); box-shadow: 0 5px 0 #9d8049; }
        .rp-role-icon svg { width: 24px; height: 24px; }
        .rp-role-copy { flex: 1; min-width: 0; }
        .rp-role-copy b { display: block; font-family: Fraunces, Georgia, serif; font-size: 18px; font-weight: 600; }
        .rp-role-copy span { display: block; margin-top: 3px; font-size: 13px; line-height: 1.45; color: rgba(255,255,255,.72); }
        .rp-role-go { flex: none; width: 38px; height: 38px; border-radius: 50%; display: grid; place-items: center; background: var(--rp-gold); color: var(--rp-navy-dark); transition: transform .2s; }
        .rp-role:hover .rp-role-go { transform: rotate(45deg); }
        .rp-role-go svg { width: 18px; height: 18px; }
        .rp-hub-foot { position: relative; z-index: 1; margin-top: 20px; padding-top: 16px; border-top: 1px solid rgba(255,255,255,.16);
          display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; font-size: 13px; font-weight: 700; color: var(--rp-gold-light); }
        .rp-hub-foot span { display: inline-flex; align-items: center; gap: 8px; }
        .rp-hub-foot svg { width: 16px; height: 16px; }
        .rp-hub-foot button { background: none; border: 0; padding: 0; color: #fff; font-weight: 700; font-size: 13px; cursor: pointer; text-decoration: underline; text-underline-offset: 3px; }

        /* Notice strip (navy / gold / cream only) */
        .rp-ticker { position: relative; z-index: 1; display: flex; align-items: stretch; background: var(--rp-navy-dark); color: var(--rp-cream); border-top: 4px solid var(--rp-gold); }
        .rp-ticker-label { flex: none; display: flex; align-items: center; gap: 10px; padding: 0 28px; background: linear-gradient(180deg, var(--rp-gold-light), var(--rp-gold)); color: var(--rp-navy-dark); font-weight: 800; font-size: 15px; }
        .rp-ticker-label svg { width: 18px; height: 18px; }
        .rp-ticker-view { flex: 1; overflow: hidden; cursor: grab; touch-action: pan-y; user-select: none; -webkit-user-select: none;
          mask-image: linear-gradient(90deg, transparent, #000 4%, #000 96%, transparent); -webkit-mask-image: linear-gradient(90deg, transparent, #000 4%, #000 96%, transparent); }
        .rp-ticker-view:active { cursor: grabbing; }
        .rp-ticker-track { display: flex; width: max-content; will-change: transform; }
        .rp-ticker-item { display: inline-flex; align-items: center; gap: 12px; padding: 22px 36px; background: none; border: 0; color: var(--rp-cream); font-size: 16px; font-weight: 700; cursor: pointer; white-space: nowrap; }
        .rp-ticker-item::before { content: ""; width: 8px; height: 8px; border-radius: 50%; background: var(--rp-gold); flex: none; }
        .rp-ticker-item:hover { color: var(--rp-gold-light); text-decoration: underline; text-underline-offset: 4px; }
        .rp-ticker-btn { flex: none; width: 52px; display: grid; place-items: center; background: rgba(234,217,179,.08); border: 0; border-left: 1px solid rgba(234,217,179,.22); color: var(--rp-gold-light); cursor: pointer; transition: background .2s, color .2s; }
        .rp-ticker-btn:hover { background: var(--rp-gold); color: var(--rp-navy-dark); }
        .rp-ticker-btn svg { width: 20px; height: 20px; }

        /* Stats */
        .rp-stats { padding: 0; margin-top: -1px; background: linear-gradient(90deg, var(--rp-navy) 0%, var(--rp-navy-light) 100%); color: #fff; }
        .rp-stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); }
        .rp-stat { display: flex; align-items: center; gap: 16px; padding: 30px 24px; border-left: 1px solid rgba(255,255,255,.12); }
        .rp-stat:first-child { border-left: 0; }
        .rp-stat-icon { flex: none; width: 50px; height: 50px; border-radius: 14px; display: grid; place-items: center; background: rgba(234,217,179,.14); color: var(--rp-gold-light); }
        .rp-stat-icon svg { width: 24px; height: 24px; }
        .rp-stat b { display: block; font-family: Fraunces, Georgia, serif; font-size: 36px; line-height: 1; font-weight: 600; color: var(--rp-gold-light); }
        .rp-stat span { display: block; margin-top: 6px; font-size: 13.5px; color: rgba(255,255,255,.75); font-weight: 600; }

        /* Cards that open pop-ups */
        .rp-grid-4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px; }
        .rp-grid-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 22px; }
        .rp-card { position: relative; display: flex; flex-direction: column; align-items: flex-start; width: 100%; height: 100%; text-align: left; cursor: pointer;
          padding: 24px; border-radius: 22px; background: #fff; border: 1px solid var(--rp-border); color: inherit;
          box-shadow: 0 2px 0 var(--rp-border), 0 18px 34px rgba(41,46,77,.08); overflow: hidden; transition: box-shadow .25s, border-color .25s; }
        .rp-card::before { content: ""; position: absolute; left: 0; right: 0; top: 0; height: 4px; background: var(--tone); }
        .rp-card::after { content: ""; position: absolute; inset: 0; pointer-events: none; opacity: 0; transition: opacity .25s;
          background: radial-gradient(240px circle at var(--gx, 50%) var(--gy, 0%), var(--tone-bg), transparent 70%); }
        .rp-tilt:hover .rp-card { border-color: var(--tone); box-shadow: 0 2px 0 var(--tone), 0 26px 44px rgba(41,46,77,.16); }
        .rp-tilt:hover .rp-card::after { opacity: 1; }
        .rp-card > * { position: relative; z-index: 1; }
        .rp-card-icon { width: 52px; height: 52px; border-radius: 15px; display: grid; place-items: center; margin-bottom: 16px; background: var(--tone-bg); color: var(--tone); transform: translateZ(36px); transition: background .2s, color .2s; }
        .rp-tilt:hover .rp-card-icon { background: var(--tone); color: #fff; }
        .rp-card-icon svg { width: 24px; height: 24px; }
        .rp-card h3 { font-size: 19px; font-weight: 600; color: var(--rp-navy-dark); transform: translateZ(22px); }
        .rp-card p { margin: 7px 0 14px; font-size: 14px; line-height: 1.55; color: var(--rp-muted); }
        .rp-card-tag { font-size: 11.5px; font-weight: 800; letter-spacing: .08em; text-transform: uppercase; color: var(--tone); margin-bottom: 8px; }
        .rp-card-more { margin-top: auto; display: inline-flex; align-items: center; gap: 6px; font-size: 13.5px; font-weight: 800; color: var(--tone); }
        .rp-card-more svg { width: 16px; height: 16px; transition: transform .2s; }
        .rp-card:hover .rp-card-more svg { transform: translateX(4px); }

        .rp-services { background: #fff; }
        .rp-services .rp-card { background: var(--rp-bg); }
        .rp-center-cta { display: flex; justify-content: center; margin-top: 36px; }

        /* Portals */
        .rp-portals { background: linear-gradient(170deg, var(--rp-navy) 0%, var(--rp-navy-dark) 100%); color: #fff; overflow: hidden; }
        .rp-portals .rp-eyebrow { color: var(--rp-gold-light); }
        .rp-portals .rp-head h2 { color: #fff; }
        .rp-portals .rp-head p { color: rgba(255,255,255,.72); }
        .rp-portal-grid { position: relative; display: grid; grid-template-columns: repeat(3, 1fr); gap: 26px; }
        .rp-portal { position: relative; display: flex; flex-direction: column; height: 100%; min-height: 360px; padding: 30px; border-radius: 24px;
          background: linear-gradient(160deg, rgba(255,255,255,.14), rgba(255,255,255,.04)); border: 1px solid rgba(255,255,255,.18);
          box-shadow: 0 30px 60px rgba(8,10,24,.45); overflow: hidden; }
        .rp-portal::before { content: ""; position: absolute; inset: 0; pointer-events: none; opacity: 0; transition: opacity .25s;
          background: radial-gradient(260px circle at var(--gx, 50%) var(--gy, 0%), rgba(234,217,179,.28), transparent 70%); }
        .rp-tilt:hover .rp-portal::before { opacity: 1; }
        .rp-portals.is-flash .rp-portal { animation: rp-flash 1.1s ease-out 2; }
        @keyframes rp-flash { 50% { border-color: var(--rp-gold-light); box-shadow: 0 0 0 4px rgba(234,217,179,.35), 0 30px 60px rgba(8,10,24,.45); } }
        .rp-portal-icon { width: 60px; height: 60px; border-radius: 18px; display: grid; place-items: center; margin-bottom: 22px; background: linear-gradient(180deg, var(--rp-gold-light), var(--rp-gold)); color: var(--rp-navy-dark); box-shadow: 0 7px 0 #9d8049; transform: translateZ(50px); }
        .rp-portal-icon svg { width: 28px; height: 28px; }
        .rp-portal h3 { font-size: 25px; font-weight: 600; transform: translateZ(30px); }
        .rp-portal p { margin: 10px 0 16px; font-size: 14.5px; line-height: 1.65; color: rgba(255,255,255,.74); }
        .rp-portal ul { margin: 0 0 22px; padding: 0; list-style: none; display: grid; gap: 8px; font-size: 13.5px; font-weight: 600; color: rgba(255,255,255,.88); }
        .rp-portal li { display: flex; align-items: center; gap: 8px; }
        .rp-portal li svg { width: 16px; height: 16px; color: var(--rp-gold-light); flex: none; }
        .rp-portal-go { margin-top: auto; display: flex; align-items: center; justify-content: space-between; padding: 14px 16px; border-radius: 14px;
          background: linear-gradient(180deg, var(--rp-gold-light), var(--rp-gold)); color: var(--rp-navy-dark); font-weight: 800; font-size: 14.5px; box-shadow: 0 5px 0 #9d8049; }
        .rp-portal-go svg { width: 20px; height: 20px; transition: transform .2s; }
        .rp-portal:hover .rp-portal-go svg { transform: translate(3px, -3px); }

        /* Campus */
        .rp-campus { background: linear-gradient(180deg, #fff 0%, var(--rp-cream) 100%); }
        .rp-fac { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; }
        .rp-fac .rp-card { flex-direction: row; align-items: center; gap: 18px; padding: 20px 22px; }
        .rp-fac .rp-card-icon { margin: 0; flex: none; }
        .rp-fac .rp-card p { margin: 4px 0 0; }

        /* Help banner + footer */
        .rp-contact { padding: 0 0 76px; }
        .rp-banner { position: relative; display: flex; align-items: center; justify-content: space-between; gap: 32px; padding: 42px 48px; border-radius: 28px; overflow: hidden;
          background: linear-gradient(120deg, var(--rp-navy) 0%, var(--rp-navy-light) 100%); color: #fff; box-shadow: 0 10px 0 var(--rp-navy-dark), 0 34px 54px rgba(25,29,53,.3); }
        .rp-banner h2 { font-size: clamp(24px, 2.8vw, 34px); font-weight: 600; }
        .rp-banner p { margin: 10px 0 0; color: rgba(255,255,255,.78); font-size: 16px; line-height: 1.6; max-width: 520px; }
        .rp-banner-actions { display: flex; flex-wrap: wrap; gap: 12px; position: relative; z-index: 1; }
        .rp-footer { background: var(--rp-navy-dark); color: rgba(255,255,255,.7); padding: 56px 0 26px; }
        .rp-footer .rp-brand { color: #fff; }
        .rp-footer-main { display: grid; grid-template-columns: 1.4fr 1fr 1fr 1.2fr; gap: 40px; }
        .rp-footer-main > div > p { max-width: 340px; font-size: 14px; line-height: 1.7; margin: 18px 0 0; }
        .rp-footer-col { display: grid; gap: 10px; align-content: start; font-size: 14px; }
        .rp-footer-col h4 { margin: 0 0 6px; color: #fff; font-size: 15px; }
        .rp-footer-col a, .rp-footer-col button { background: none; border: 0; padding: 0; font: inherit; color: inherit; cursor: pointer; text-align: left; }
        .rp-footer-col a:hover, .rp-footer-col button:hover { color: var(--rp-gold-light); }
        .rp-footer-col .rp-line { display: flex; gap: 10px; align-items: flex-start; line-height: 1.5; }
        .rp-footer-col .rp-line svg { flex: none; width: 16px; height: 16px; margin-top: 3px; color: var(--rp-gold); }
        .rp-footer-bottom { margin-top: 40px; padding-top: 22px; border-top: 1px solid rgba(255,255,255,.12); font-size: 13px; }

        /* Floating dock */
        .rp-dock { position: fixed; right: 20px; bottom: 20px; z-index: 55; display: grid; gap: 10px; justify-items: end; }
        .rp-dock button { display: inline-flex; align-items: center; gap: 8px; border: 0; cursor: pointer; font-weight: 800; font-size: 14px; border-radius: 14px; padding: 12px 16px; transition: transform .15s, box-shadow .15s, opacity .25s; }
        .rp-dock-login { background: linear-gradient(180deg, var(--rp-gold-light), var(--rp-gold)); color: var(--rp-navy-dark); box-shadow: 0 4px 0 #9d8049, 0 14px 26px rgba(0,0,0,.3); }
        .rp-dock-login:hover { transform: translateY(2px); box-shadow: 0 2px 0 #9d8049, 0 8px 16px rgba(0,0,0,.3); }
        .rp-dock-top { background: var(--rp-navy); color: #fff; width: 46px; height: 46px; justify-content: center; padding: 0 !important; box-shadow: 0 4px 0 var(--rp-navy-dark), 0 14px 26px rgba(0,0,0,.25); opacity: 0; pointer-events: none; }
        .rp-dock-top.is-on { opacity: 1; pointer-events: auto; }
        .rp-dock svg { width: 18px; height: 18px; }

        /* Modal */
        .rp-modal-back { position: fixed; inset: 0; z-index: 100; display: grid; place-items: center; padding: 20px; background: rgba(15,18,38,.62); backdrop-filter: blur(6px); animation: rp-fade .25s ease; perspective: 1200px; }
        @keyframes rp-fade { from { opacity: 0; } }
        .rp-modal { position: relative; width: min(560px, 100%); max-height: calc((100vh - 40px) / var(--z, 1)); overflow: auto; padding: 32px; border-radius: 26px; background: #fff;
          border-top: 6px solid var(--tone); box-shadow: 0 50px 100px rgba(0,0,0,.45); animation: rp-pop .45s cubic-bezier(.2,.8,.2,1); color: var(--rp-text); }
        @keyframes rp-pop { from { opacity: 0; transform: rotateX(22deg) translateY(40px) scale(.92); } }
        .rp-modal-x { position: absolute; top: 14px; right: 14px; width: 38px; height: 38px; border-radius: 12px; border: 0; background: var(--rp-bg); color: var(--rp-navy); cursor: pointer; display: grid; place-items: center; }
        .rp-modal-x:hover { background: var(--tone-bg); color: var(--tone); }
        .rp-modal-head { display: flex; align-items: center; gap: 16px; padding-right: 36px; }
        .rp-modal-icon { flex: none; width: 60px; height: 60px; border-radius: 18px; display: grid; place-items: center; background: var(--tone); color: #fff; box-shadow: 0 6px 0 rgba(0,0,0,.2); }
        .rp-modal-icon svg { width: 28px; height: 28px; }
        .rp-modal-tag { display: inline-block; margin-bottom: 4px; padding: 3px 10px; border-radius: 999px; background: var(--tone-bg); color: var(--tone); font-size: 11.5px; font-weight: 800; letter-spacing: .06em; text-transform: uppercase; }
        .rp-modal h3 { font-size: 26px; font-weight: 600; color: var(--rp-navy-dark); line-height: 1.15; }
        .rp-modal-intro { margin: 20px 0 14px; font-size: 16px; line-height: 1.7; color: var(--rp-muted); }
        .rp-modal-list { margin: 0; padding: 0; list-style: none; display: grid; gap: 10px; }
        .rp-modal-list li { display: flex; align-items: flex-start; gap: 10px; padding: 12px 14px; border-radius: 14px; background: var(--tone-bg); font-size: 14.5px; font-weight: 600; color: var(--rp-navy-dark); line-height: 1.45; }
        .rp-modal-list svg { flex: none; margin-top: 2px; color: var(--tone); }
        .rp-modal-actions { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 24px; }

        @media (max-width: 1020px) {
          .rp-toggle { display: grid; }
          .rp-links {
            position: absolute; top: 100%; left: 0; right: 0;
            flex-direction: column; align-items: stretch; gap: 4px;
            padding: 14px 24px 22px;
            background: #191d35;
            border-top: 1px solid rgba(255,255,255,.14);
            display: none;
            opacity: 1; visibility: visible; filter: none;
            z-index: 100;
          }
          .rp-links.is-open { display: flex; opacity: 1; visibility: visible; }
          .rp-page .rp-links .rp-link,
          .rp-page .rp-links a.rp-link,
          .rp-page .rp-links button.rp-link {
            display: block; width: 100%; text-align: left;
            padding: 14px; border-radius: 10px;
            color: #fff !important; opacity: 1 !important;
            visibility: visible !important; filter: none !important;
            font-size: 14px; font-weight: 700;
            text-shadow: none; background: transparent;
          }
          .rp-page .rp-links .rp-link:hover {
            color: #fff !important; background: rgba(255,255,255,.12);
          }
          .rp-login-btn { margin: 8px 0 0; justify-content: center; opacity: 1; }
          .rp-topbar-in .rp-hide-sm { display: none; }
          .rp-hero { padding-top: 140px; }
          .rp-hero-grid { grid-template-columns: 1fr; gap: 44px; }
          .rp-stats-grid, .rp-grid-4 { grid-template-columns: repeat(2, 1fr); }
          .rp-stat:nth-child(3) { border-left: 0; }
          .rp-grid-3, .rp-fac, .rp-portal-grid { grid-template-columns: 1fr 1fr; }
          .rp-footer-main { grid-template-columns: 1fr 1fr; }
          .rp-banner { flex-direction: column; align-items: flex-start; padding: 32px 26px; }
        }
        @media (max-width: 640px) {
          .rp-container { width: min(1200px, calc(100% - 32px)); }
          .rp-section { padding: 56px 0; }
          .rp-grid-3, .rp-fac, .rp-portal-grid, .rp-grid-4 { grid-template-columns: 1fr; }
          .rp-hub { padding: 24px 20px; }
          .rp-hub h2 { font-size: 25px; }
          .rp-brand-sub { display: none; }
          .rp-topbar { display: none; }
          .rp-hero { padding-top: 104px; }
          .rp-footer-main { grid-template-columns: 1fr; }
          .rp-ticker-label span { display: none; }
          .rp-stat { padding: 20px 14px; gap: 10px; }
          .rp-stat b { font-size: 28px; }
          .rp-dock-login span { display: none; }
        }
        /* Scale the whole page up on large screens (matches the look of 125-150% browser zoom) */
        .rp-page { --z: 1; }
        @media (min-width: 1280px) { .rp-page { zoom: 1.2; --z: 1.2; } }
        @media (min-width: 1600px) { .rp-page { zoom: 1.4; --z: 1.4; } }
        @media (min-width: 1900px) { .rp-page { zoom: 1.5; --z: 1.5; } }
        @media (prefers-reduced-motion: reduce) {
          .rp-cube, .rp-orb, .rp-hub, .rp-portals.is-flash .rp-portal { animation: none; }
          .rp-reveal { opacity: 1; transform: none; transition: none; }
          .rp-tilt, .rp-btn, .rp-login-btn { transition: none; }
        }
      `}</style>

      <Modal item={modal} onClose={closeModal} />

      <header className={`rp-header${scrolled ? " is-scrolled" : ""}`}>
        <div className="rp-topbar">
          <div className="rp-container rp-topbar-in">
            <div>
              <span><Phone /> {CONTACT.phone}</span>
              <span className="rp-hide-sm"><Mail /> {CONTACT.email}</span>
            </div>
            <div className="rp-hide-sm">
              <span style={{ margin: 0 }}><Clock /> {CONTACT.hours}</span>
            </div>
          </div>
        </div>
        <div className="rp-navbar">
          <div className="rp-container rp-nav-inner">
            <Link to="/" className="rp-brand" onClick={() => go("home")}>
              <span className="rp-brand-mark"><GraduationCap /></span>
              <span className="rp-brand-copy">
                <span className="rp-brand-name">DPP Institute of Technology</span>
                <span className="rp-brand-sub">Student Management Portal</span>
              </span>
            </Link>

            <button type="button" className="rp-toggle" aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen} onClick={() => setMenuOpen((o) => !o)}>
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>

            <nav className={`rp-links${menuOpen ? " is-open" : ""}`}>
              {navItems.map((item) =>
                item.to ? (
                  <Link key={item.label} to={item.to} className="rp-link" onClick={() => setMenuOpen(false)}>{item.label}</Link>
                ) : (
                  <button key={item.label} type="button" className="rp-link" onClick={() => go(item.id)}>{item.label}</button>
                )
              )}
              <button type="button" className="rp-login-btn" onClick={() => go("portals")}>
                <LogIn /> Login
              </button>
            </nav>
          </div>
        </div>
        <div className="rp-progress" style={{ width: `${progress}%` }} />
      </header>

      <main>
        {/* ---------------- Hero: login hub gets the spotlight ---------------- */}
        <section id="home" className="rp-hero">
          <div className="rp-bg3d" aria-hidden="true">
            <div className="rp-floor" />
            <div className="rp-orb" style={{ width: 140, height: 140, left: "44%", top: "18%", background: "radial-gradient(circle at 30% 30%, #fff, rgba(41,46,77,.25))" }} />
            <div className="rp-orb" style={{ width: 90, height: 90, left: "6%", top: "58%", animationDelay: "-3s", background: "radial-gradient(circle at 30% 30%, #fff, rgba(200,166,106,.4))" }} />
            <Cube size={70} style={{ left: "41%", top: "62%" }} />
            <Cube size={46} style={{ left: "3%", top: "22%", animationDelay: "-6s, -2s" }} />
            <Cube size={38} style={{ right: "3%", bottom: "20%", animationDelay: "-10s, -4s" }} />
          </div>

          <div className="rp-container rp-hero-grid">
            <Reveal>
              <span className="rp-pill"><span><Sparkles /></span>A smarter academic experience</span>
              <h1>Everything academic. All in <em>one place.</em></h1>
              <p className="rp-hero-text">
                One connected platform for students, faculty and administrators: results, attendance,
                records and campus updates, always a click away.
              </p>
              <div className="rp-hero-actions">
                <button type="button" className="rp-btn rp-btn-navy" onClick={() => go("portals")}>Sign in <ArrowRight /></button>
                <Link to="/programs" className="rp-btn rp-btn-ghost">Discover programs <ArrowRight /></Link>
              </div>
              <ul className="rp-hero-points">
                <li><CheckCircle2 /> Dedicated access for every role</li>
                <li><CheckCircle2 /> Works on phone &amp; desktop</li>
              </ul>
            </Reveal>

            <Reveal delay={150}>
              <Tilt max={7}>
                <div className="rp-hub-wrap">
                  <div className="rp-hub-back" aria-hidden="true" />
                  <div className="rp-hub">
                    <div className="rp-hub-top">
                      <div>
                        <h2>Welcome to your portal</h2>
                        <p>Select your role to continue to your workspace.</p>
                      </div>
                      <span className="rp-hub-badge"><Lock /></span>
                    </div>
                    <div className="rp-hub-list">
                      {roles.map(({ role, title, to, icon: Icon, tone, description }) => (
                        <Link key={role} to={to} className={`rp-role rp-tone-${tone}`}>
                          <span className="rp-role-icon"><Icon /></span>
                          <span className="rp-role-copy"><b>{title}</b><span>{description}</span></span>
                          <span className="rp-role-go"><ArrowUpRight /></span>
                        </Link>
                      ))}
                    </div>
                    <div className="rp-hub-foot">
                      <span><ShieldCheck /> Secure, role-based access</span>
                      <button type="button" onClick={() => go("portals")}>See what each portal offers</button>
                    </div>
                  </div>
                </div>
              </Tilt>
            </Reveal>
          </div>

          <NoticeTicker items={notices} onOpen={setModal} />
        </section>

        {/* ---------------- Stats ---------------- */}


        {/* ---------------- Services ---------------- */}
        <section id="services" className="rp-section rp-services">
          <div className="rp-container">
            <Reveal className="rp-head">
              <span className="rp-eyebrow"><Sparkles /> Digital campus</span>
              <h2>Everything you need, one tap away</h2>
              <p>Select any service to see what it covers and how the portal helps.</p>
            </Reveal>
            <div className="rp-grid-4">
              {services.map((s, i) => {
                const Icon = s.icon;
                return (
                  <Reveal key={s.title} delay={(i % 4) * 70}>
                    <Tilt max={9}>
                      <button type="button" className={`rp-card rp-tone-${s.tone}`} onClick={() => setModal(s)}>
                        <span className="rp-card-icon"><Icon /></span>
                        <h3>{s.title}</h3>
                        <p>{s.short}</p>
                        <span className="rp-card-more">Learn more <ArrowRight /></span>
                      </button>
                    </Tilt>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* ---------------- Login section (target of the Login button) ---------------- */}
        <section id="portals" className={`rp-section rp-portals${flash ? " is-flash" : ""}`}>
          <div className="rp-bg3d" aria-hidden="true">
            <Cube size={54} style={{ left: "4%", top: "14%", animationDuration: "26s, 9s" }} />
            <Cube size={40} style={{ right: "5%", bottom: "12%", animationDuration: "20s, 7s" }} />
          </div>
          <div className="rp-container" style={{ position: "relative" }}>
            <Reveal className="rp-head">
              <span className="rp-eyebrow"><Lock /> Secure sign in</span>
              <h2>Sign in to your portal</h2>
              <p>Choose the portal that matches your role. Each one takes you to its own secure login.</p>
            </Reveal>
            <div className="rp-portal-grid">
              {roles.map(({ role, title, to, icon: Icon, tone, description, perks }, i) => (
                <Reveal key={role} delay={i * 110}>
                  <Tilt max={9}>
                    <Link to={to} className={`rp-portal rp-tone-${tone}`}>
                      <span className="rp-portal-icon"><Icon /></span>
                      <h3>{title}</h3>
                      <p>{description}</p>
                      <ul>{perks.map((p) => (<li key={p}><Check />{p}</li>))}</ul>
                      <span className="rp-portal-go">Go to login <ArrowUpRight /></span>
                    </Link>
                  </Tilt>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ---------------- Campus life ---------------- */}
        <section id="campus" className="rp-section rp-campus">
          <div className="rp-container">
            <Reveal className="rp-head">
              <span className="rp-eyebrow"><Building2 /> Campus life</span>
              <h2>More than classrooms</h2>
              <p>Facilities designed for learning, living and growing together.</p>
            </Reveal>
            <div className="rp-fac">
              {facilities.map((f, i) => {
                const Icon = f.icon;
                return (
                  <Reveal key={f.title} delay={(i % 3) * 80}>
                    <Tilt max={7}>
                      <button type="button" className={`rp-card rp-tone-${f.tone}`} onClick={() => setModal(f)}>
                        <span className="rp-card-icon"><Icon /></span>
                        <span><h3>{f.title}</h3><p>{f.short}</p></span>
                      </button>
                    </Tilt>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* ---------------- Help banner ---------------- */}
        <section className="rp-contact">
          <div className="rp-container">
            <Reveal>
              <div className="rp-banner">
                <div className="rp-bg3d" aria-hidden="true">
                  <Cube size={60} style={{ right: "6%", top: "18%", animationDuration: "24s, 8s" }} />
                </div>
                <div style={{ position: "relative", zIndex: 1 }}>
                  <h2>Need help getting started?</h2>
                  <p>Questions about portal access, admissions or where to find something? The team is happy to help.</p>
                </div>
                <div className="rp-banner-actions">
                  <Link to="/contact" className="rp-btn rp-btn-gold">Contact us <ArrowUpRight /></Link>
                  <button type="button" className="rp-btn rp-btn-ghost" onClick={() => go("portals")}>Sign in <LogIn /></button>
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      <footer className="rp-footer">
        <div className="rp-container">
          <div className="rp-footer-main">
            <div>
              <div className="rp-brand">
                <span className="rp-brand-mark"><Building2 /></span>
                <span className="rp-brand-copy">
                  <span className="rp-brand-name">DPP Institute of Technology</span>
                  <span className="rp-brand-sub">Student Management Portal</span>
                </span>
              </div>
              <p>A centralised academic platform connecting students, faculty and administrators.</p>
            </div>
            <div className="rp-footer-col">
              <h4>Explore</h4>
              <button type="button" onClick={() => go("home")}>Home</button>
              <button type="button" onClick={() => go("services")}>Services</button>
              <Link to="/programs">Programs</Link>
              <button type="button" onClick={() => go("campus")}>Campus</button>
            </div>
            <div className="rp-footer-col">
              <h4>Login</h4>
              <Link to="/login/student">Student</Link>
              <Link to="/login/faculty">Faculty</Link>
              <Link to="/login/admin">Administrator</Link>
              <Link to="/contact">Contact</Link>
            </div>
            <div className="rp-footer-col">
              <h4>Get in touch</h4>
              <span className="rp-line"><MapPin />{CONTACT.address}</span>
              <span className="rp-line"><Phone />{CONTACT.phone}</span>
              <span className="rp-line"><Mail />{CONTACT.email}</span>
              <span className="rp-line"><Clock />{CONTACT.hours}</span>
            </div>
          </div>
          <div className="rp-footer-bottom">© {new Date().getFullYear()} DPP Institute of Technology. All rights reserved.</div>
        </div>
      </footer>

      {/* Floating quick access */}
      <div className="rp-dock">
        <button type="button" className={`rp-dock-top${scrolled ? " is-on" : ""}`} aria-label="Back to top" onClick={() => go("home")}><ArrowUp /></button>
        <button type="button" className="rp-dock-login" onClick={() => go("portals")}><LogIn /><span>Login</span></button>
      </div>
    </div>
  );
}

export default LandingPage;