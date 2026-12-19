// File: src/pages/landing/LandingPage.jsx
// Landing page redesigned from the "Skybloom" reference: airy dawn-sky hero with parallax depth layers,
// frosted-glass login card (3D tilt), overlapping image cards, scroll-snap service rail, photo facility tiles,
// wave divider, in a consistent light theme. Your navy / gold / cream palette is kept.
//
// Needs: react, react-router-dom, lucide-react (already in your project) + framer-motion:
//   npm install framer-motion
import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion, MotionConfig, useScroll, useTransform, useMotionValue, useSpring } from "framer-motion";
import {
  Menu, X, ArrowRight, ArrowUpRight, ArrowUp, GraduationCap, BookOpen, ShieldCheck, Users,
  ClipboardCheck, CalendarDays, Mail, Building2, LogIn, Sparkles, Wallet, Library, Bell,
  Briefcase, FlaskConical, Dumbbell, Coffee, Mic, BedDouble, ChevronLeft, ChevronRight, Pause, Play, Check,
  CheckCircle2, Lock, Phone, MapPin, Clock, CalendarClock, Megaphone, Trophy,
} from "lucide-react";

/* ---------------------------------------------------------------------------
   EDIT ME: contact details + sample content (unchanged from your version).
--------------------------------------------------------------------------- */
const CONTACT = {
  address: "DPP Institute of Technology, Main Campus",
  phone: "+91 00000 00000",
  email: "info@dppinstitute.edu",
  hours: "Mon – Sat, 9:30 AM – 5:00 PM",
};

/* OPTIONAL: path to a real photo of your college (e.g. put campus.jpg in /public and use "/campus.jpg").
   Leave empty "" to show the drawn campus picture instead. */
const CAMPUS_PHOTO = "";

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

const steps = [
  { title: "Choose your role", text: "Student, faculty or administrator, each has its own login." },
  { title: "Enter your credentials", text: "Sign in securely with the details issued by your institute." },
  { title: "Open your workspace", text: "Results, attendance, records and notices, all in one place." },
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
    image: "https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=1200&q=80",
    intro: "Modern laboratories where classroom concepts turn into working experiments.",
    points: ["Computer, electronics and science labs", "Guided practical sessions", "Project and research support"] },
  { icon: Library, tone: "sky", title: "Library", short: "Books, journals & quiet study",
    image: "https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=1200&q=80",
    intro: "A calm, well-stocked space for study and research.",
    points: ["Textbooks, reference books and journals", "Reading hall", "Digital resources"] },
  { icon: BedDouble, tone: "rose", title: "Hostel", short: "Comfortable stay on campus",
    image: "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=1200&q=80",
    intro: "Safe and comfortable accommodation for students living away from home.",
    points: ["Separate arrangements", "Mess facility", "Round-the-clock security"] },
  { icon: Dumbbell, tone: "teal", title: "Sports", short: "Fields, courts & fitness",
    image: "https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=1200&q=80",
    intro: "Because a great campus keeps you moving as well as thinking.",
    points: ["Indoor and outdoor games", "Annual sports meet", "Fitness activities"] },
  { icon: Coffee, tone: "gold", title: "Cafeteria", short: "Meals & hangouts",
    image: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80",
    intro: "A relaxed place to eat, catch up and recharge between classes.",
    points: ["Affordable meals and snacks", "Comfortable seating", "Open through the college day"] },
  { icon: Mic, tone: "navy", title: "Auditorium", short: "Seminars & cultural events",
    image: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80",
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

/* Decorative data for the hero */
const PETALS = Array.from({ length: 14 }, (_, i) => ({
  l: (i * 73) % 100, d: (i * 1.9) % 13, t: 13 + (i % 5) * 3, s: 0.55 + ((i * 37) % 10) / 14,
}));
const CLOUDS_FAR = [
  { l: "-4%", t: "12%", w: "24rem", o: 0.9, dur: 70 },
  { l: "56%", t: "7%", w: "28rem", o: 0.8, dur: 90 },
  { l: "30%", t: "30%", w: "17rem", o: 0.55, dur: 60 },
];
const CLOUDS_NEAR = [
  { l: "74%", t: "42%", w: "21rem", o: 0.7, dur: 55 },
  { l: "4%", t: "48%", w: "19rem", o: 0.6, dur: 65 },
];

/* ---------------------------------------------------------------------------
   Reusable pieces
--------------------------------------------------------------------------- */
const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const EASE = [0.22, 1, 0.36, 1];

/* Pointer-driven 3D tilt with a moving highlight. Mouse only, so touch scrolling is never hijacked. */
function Tilt({ children, className = "", max = 10 }) {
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
    <div ref={ref} className={`lp-tilt ${className}`} onPointerMove={move} onPointerLeave={reset}>
      {children}
    </div>
  );
}

/* Fades + rises into view once (Framer Motion, transform/opacity only). */
function Reveal({ children, delay = 0, className = "", y = 28 }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -8% 0px" }}
      transition={{ duration: 0.75, delay: delay / 1000, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

/* Scroll parallax drift for a block (moves opposite to the scroll for a floating-depth feel). */
function Float({ children, range = 36, className = "" }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [range, -range]);
  return <motion.div ref={ref} style={{ y }} className={className}>{children}</motion.div>;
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

/* ---- Campus picture (inline SVG, navy / gold / cream) ---- */
function CampusWindows({ x, y, cols, rows }) {
  const out = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      out.push(<rect key={`${r}-${c}`} x={x + c * 40} y={y + r * 38} width="14" height="22" rx="7" fill="#292e4d" opacity=".82" />);
    }
  }
  return <g>{out}</g>;
}

function CampusTree({ x, s = 1 }) {
  return (
    <g transform={`translate(${x} 392) scale(${s}) translate(0 -392)`}>
      <rect x="-5" y="338" width="10" height="54" fill="#8a5a14" />
      <circle cx="0" cy="318" r="34" fill="#5f7e58" />
      <circle cx="-20" cy="334" r="24" fill="#7d9a73" />
      <circle cx="21" cy="332" r="26" fill="#7d9a73" />
    </g>
  );
}

function CampusScene({ className = "", sky = false }) {
  return (
    <svg className={className} viewBox="0 0 1200 420" preserveAspectRatio="xMidYMax slice" role="img"
      aria-label="DPP Institute of Technology campus" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="cs-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#bfc6e0" />
          <stop offset=".6" stopColor="#f6e9cc" />
          <stop offset="1" stopColor="#fff8ea" />
        </linearGradient>
        <linearGradient id="cs-wall" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#e2cf9f" />
          <stop offset=".5" stopColor="#f3e6c8" />
          <stop offset="1" stopColor="#e2cf9f" />
        </linearGradient>
        <linearGradient id="cs-dome" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ead9b3" />
          <stop offset="1" stopColor="#c8a66a" />
        </linearGradient>
      </defs>

      {sky && (
        <g>
          <rect width="1200" height="420" fill="url(#cs-sky)" />
          <circle cx="1010" cy="92" r="46" fill="#ead9b3" opacity=".9" />
          <circle cx="1010" cy="92" r="70" fill="#ead9b3" opacity=".3" />
          <g fill="#fff" opacity=".85">
            <ellipse cx="220" cy="80" rx="60" ry="16" /><ellipse cx="262" cy="70" rx="40" ry="14" />
            <ellipse cx="820" cy="140" rx="54" ry="13" /><ellipse cx="852" cy="132" rx="34" ry="11" />
          </g>
        </g>
      )}

      <rect x="0" y="386" width="1200" height="34" fill="#7d9a73" opacity={sky ? 1 : 0.55} />
      <polygon points="560,386 640,386 720,420 480,420" fill="#e2cf9f" />

      <rect x="120" y="300" width="150" height="86" fill="url(#cs-wall)" stroke="#8a5a14" strokeOpacity=".35" />
      <rect x="930" y="300" width="150" height="86" fill="url(#cs-wall)" stroke="#8a5a14" strokeOpacity=".35" />
      <rect x="112" y="292" width="166" height="10" fill="#292e4d" />
      <rect x="922" y="292" width="166" height="10" fill="#292e4d" />
      <CampusWindows x={146} y={318} cols={3} rows={1} />
      <CampusWindows x={956} y={318} cols={3} rows={1} />

      <rect x="260" y="238" width="250" height="148" fill="url(#cs-wall)" stroke="#8a5a14" strokeOpacity=".35" />
      <rect x="690" y="238" width="250" height="148" fill="url(#cs-wall)" stroke="#8a5a14" strokeOpacity=".35" />
      <rect x="250" y="226" width="270" height="14" fill="#292e4d" />
      <rect x="680" y="226" width="270" height="14" fill="#292e4d" />
      <rect x="250" y="240" width="270" height="4" fill="#c8a66a" />
      <rect x="680" y="240" width="270" height="4" fill="#c8a66a" />
      <CampusWindows x={284} y={262} cols={5} rows={2} />
      <CampusWindows x={714} y={262} cols={5} rows={2} />

      <rect x="500" y="196" width="200" height="190" fill="url(#cs-wall)" stroke="#8a5a14" strokeOpacity=".4" />
      <polygon points="486,196 600,128 714,196" fill="#f3e6c8" stroke="#8a5a14" strokeOpacity=".5" strokeWidth="2" />
      <polygon points="514,192 600,141 686,192" fill="none" stroke="#c8a66a" strokeWidth="3" />
      <circle cx="600" cy="176" r="10" fill="#292e4d" />
      <circle cx="600" cy="176" r="4" fill="#ead9b3" />

      {[0, 1, 2, 3, 4, 5].map((i) => (
        <g key={i}>
          <rect x={516 + i * 33} y="200" width="14" height="168" fill="#fff8ea" stroke="#8a5a14" strokeOpacity=".35" />
          <rect x={512 + i * 33} y="196" width="22" height="8" fill="#c8a66a" />
          <rect x={512 + i * 33} y="364" width="22" height="8" fill="#c8a66a" />
        </g>
      ))}
      <path d="M580 386 V318 a20 20 0 0 1 40 0 V386 Z" fill="#191d35" />
      <path d="M600 298 V386" stroke="#c8a66a" strokeWidth="2" />

      <rect x="486" y="372" width="228" height="8" fill="#e2cf9f" />
      <rect x="474" y="380" width="252" height="8" fill="#ead9b3" />

      <rect x="566" y="78" width="68" height="56" fill="#f3e6c8" stroke="#8a5a14" strokeOpacity=".5" />
      <rect x="560" y="72" width="80" height="8" fill="#292e4d" />
      <circle cx="600" cy="106" r="17" fill="#fff" stroke="#292e4d" strokeWidth="3" />
      <path d="M600 106 V95 M600 106 L608 111" stroke="#292e4d" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M568 72 a32 32 0 0 1 64 0 Z" fill="url(#cs-dome)" stroke="#8a5a14" strokeOpacity=".5" />
      <path d="M600 40 V14" stroke="#292e4d" strokeWidth="3" />
      <path d="M600 14 L632 24 L600 34 Z" fill="#c8a66a" stroke="#8a5a14" strokeOpacity=".6" />

      <CampusTree x={70} s={0.95} />
      <CampusTree x={200} s={0.8} />
      <CampusTree x={1000} s={0.8} />
      <CampusTree x={1130} s={0.95} />
    </svg>
  );
}

/* Notice strip: auto-scrolls, can be dragged, nudged with arrows, and paused. Opens the notice pop-up. */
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
    if (s.drag) s.off = s.startOff - dx;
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
    <div className="lp-ticker">
      <div className="lp-ticker-label"><Megaphone /><span>Latest notices</span></div>
      <button type="button" className="lp-ticker-btn" aria-label="Previous notices" onClick={() => nudge(-380)}><ChevronLeft /></button>
      <div ref={viewRef} className="lp-ticker-view" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
        onMouseEnter={hold(true)} onMouseLeave={hold(false)} onFocus={hold(true)} onBlur={hold(false)} onClickCapture={clickCapture}>
        <div ref={trackRef} className="lp-ticker-track">
          {copies.map((c) => items.map((n) => (
            <button key={`${c}-${n.title}`} type="button" className="lp-ticker-item" aria-hidden={c > 0 ? "true" : undefined}
              tabIndex={c > 0 ? -1 : 0} onClick={() => onOpen(n)}>
              {n.title}
            </button>
          )))}
        </div>
      </div>
      <button type="button" className="lp-ticker-btn" aria-label="Next notices" onClick={() => nudge(380)}><ChevronRight /></button>
      <button type="button" className="lp-ticker-btn" aria-label={paused ? "Play notices" : "Pause notices"} onClick={toggle}>{paused ? <Play /> : <Pause />}</button>
    </div>
  );
}

/* Pop-up used for services, facilities and notices (content unchanged). */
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
    <div className="lp-modal-back" onClick={onClose}>
      <div className={`lp-modal lp-tone-${item.tone || "navy"}`} role="dialog" aria-modal="true" aria-label={item.title}
        onClick={(e) => e.stopPropagation()}>
        <button type="button" className="lp-modal-x" onClick={onClose} aria-label="Close"><X size={20} /></button>
        <div className="lp-modal-head">
          <span className="lp-modal-icon"><Icon /></span>
          <div>
            {item.tag && <span className="lp-modal-tag">{item.tag}</span>}
            <h3>{item.title}</h3>
          </div>
        </div>
        {item.image && (
          <div className="lp-modal-image">
            <img src={item.image} alt={`${item.title} at DPP Institute of Technology`} loading="lazy" />
          </div>
        )}
        <p className="lp-modal-intro">{item.intro}</p>
        <ul className="lp-modal-list">
          {item.points.map((p) => (<li key={p}><Check size={16} />{p}</li>))}
        </ul>
        <div className="lp-modal-actions">
          {item.cta && <Link to={item.cta.to} className="lp-btn lp-btn-main" onClick={onClose}>{item.cta.label} <ArrowRight /></Link>}
          <button type="button" className="lp-btn lp-btn-ghost" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}

/* Horizontal scroll-snap rail with arrow buttons (the reference's "Featured works" row). */
function Rail({ children }) {
  const ref = useRef(null);
  const by = (d) => ref.current?.scrollBy({ left: d * ref.current.clientWidth * 0.8, behavior: "smooth" });
  return (
    <div className="lp-rail-wrap">
      <div className="lp-rail" ref={ref}>{children}</div>
      <button type="button" className="lp-rail-btn is-prev" aria-label="Previous services" onClick={() => by(-1)}><ChevronLeft /></button>
      <button type="button" className="lp-rail-btn is-next" aria-label="Next services" onClick={() => by(1)}><ChevronRight /></button>
    </div>
  );
}

/* Hero: dawn sky, drifting clouds, campus and hills on parallax layers, falling blossom petals. */
function Hero({ go, setModal }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const yGlow = useTransform(scrollYProgress, [0, 1], ["0%", "34%"]);
  const yFar = useTransform(scrollYProgress, [0, 1], ["0%", "24%"]);
  const yNear = useTransform(scrollYProgress, [0, 1], ["0%", "13%"]);
  const yScene = useTransform(scrollYProgress, [0, 1], ["0%", "6%"]);
  const yCopy = useTransform(scrollYProgress, [0, 1], ["0%", "-8%"]);

  const mx = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 55, damping: 18, mass: 0.6 });
  const xFar = useTransform(sx, [-0.5, 0.5], [-10, 10]);
  const xMid = useTransform(sx, [-0.5, 0.5], [-22, 22]);
  const xNear = useTransform(sx, [-0.5, 0.5], [-38, 38]);
  const onMove = (e) => {
    if (e.pointerType !== "mouse" || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
  };

  return (
    <section id="home" className="lp-hero" ref={ref} onPointerMove={onMove}>
      <div className="lp-layers" aria-hidden="true">
        <motion.div className="lp-layer lp-glow" style={{ y: yGlow, x: xFar }} />
        <motion.div className="lp-layer" style={{ y: yFar, x: xFar }}>
          {CLOUDS_FAR.map((c, i) => (
            <i key={i} className="lp-cloud" style={{ left: c.l, top: c.t, width: c.w, opacity: c.o, animationDuration: `${c.dur}s` }} />
          ))}
        </motion.div>
        <motion.div className="lp-layer" style={{ y: yNear, x: xMid }}>
          {CLOUDS_NEAR.map((c, i) => (
            <i key={i} className="lp-cloud is-near" style={{ left: c.l, top: c.t, width: c.w, opacity: c.o, animationDuration: `${c.dur}s` }} />
          ))}
        </motion.div>
        <motion.div className="lp-layer lp-scene" style={{ y: yScene, x: xNear }}>
          <CampusScene sky={false} className="lp-scene-svg" />
        </motion.div>
        <div className="lp-petals">
          {PETALS.map((p, i) => (
            <span key={i} className="lp-petal" style={{ left: `${p.l}%`, animationDelay: `-${p.d}s`, animationDuration: `${p.t}s`, "--sz": `${p.s}rem` }} />
          ))}
        </div>
        <svg className="lp-wave" viewBox="0 0 1440 120" preserveAspectRatio="none">
          <path d="M0,70 C220,12 470,112 720,70 C980,26 1210,10 1440,64 L1440,120 L0,120 Z" />
        </svg>
      </div>

      <motion.div className="lp-wrap lp-hero-grid" style={{ y: yCopy }}>
        <div className="lp-hero-copy">
          <Reveal y={20}><span className="lp-kicker">College portal</span></Reveal>
          <Reveal delay={80} y={24}>
            <h1>
              Your whole campus,
              <span className="lp-script">all in one place</span>
            </h1>
          </Reveal>
          <Reveal delay={170} y={24}>
            <p className="lp-hero-text">
              One connected platform for students, faculty and administrators: results, attendance,
              records and campus updates, always a click away.
            </p>
          </Reveal>
          <Reveal delay={250} y={24}>
            <div className="lp-hero-actions">
              <button type="button" className="lp-btn lp-btn-main" onClick={() => go("portals")}>Sign in <ArrowRight /></button>
              <Link to="/programs" className="lp-play">
                <span className="lp-play-dot"><ArrowUpRight /></span> Discover programs
              </Link>
            </div>
          </Reveal>
          <Reveal delay={320} y={20}>
            <ul className="lp-hero-points">
              <li><CheckCircle2 /> Dedicated access for every role</li>
              <li><CheckCircle2 /> Works on phone &amp; desktop</li>
            </ul>
          </Reveal>
        </div>

        <Reveal delay={200} y={36}>
          <Tilt max={7} className="lp-hub-tilt">
            <div className="lp-hub-wrap">
              <div className="lp-hub-back" aria-hidden="true" />
              <div className="lp-hub">
                <div className="lp-hub-top">
                  <div>
                    <h2>Welcome to your portal</h2>
                    <p>Select your role to continue to your workspace.</p>
                  </div>
                  <span className="lp-hub-badge"><Lock /></span>
                </div>
                <div className="lp-hub-list">
                  {roles.map(({ role, title, to, icon: Icon, tone, description }) => (
                    <Link key={role} to={to} className={`lp-role lp-tone-${tone}`}>
                      <span className="lp-role-icon"><Icon /></span>
                      <span className="lp-role-copy"><b>{title}</b><span>{description}</span></span>
                      <span className="lp-role-go"><ArrowUpRight /></span>
                    </Link>
                  ))}
                </div>
                <div className="lp-hub-foot">
                  <span><ShieldCheck /> Secure, role-based access</span>
                  <button type="button" onClick={() => go("portals")}>See what each portal offers</button>
                </div>
              </div>
            </div>
          </Tilt>
        </Reveal>
      </motion.div>
    </section>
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
  // Keep the landing page in light mode regardless of the device theme preference.
  const theme = "light";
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

  // Scale the whole layout (rem units) up on 1080p / 2K / 4K monitors so it never looks tiny or stretched.
  useEffect(() => {
    const root = document.documentElement;
    const prev = root.style.fontSize;
    const apply = () => {
      const w = window.innerWidth;
      root.style.fontSize = w >= 3200 ? "28px" : w >= 2400 ? "22px" : w >= 1800 ? "18px" : "16px";
    };
    apply();
    window.addEventListener("resize", apply);
    return () => { window.removeEventListener("resize", apply); root.style.fontSize = prev; };
  }, []);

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
    <MotionConfig reducedMotion="user">
      <div className="lp" data-theme={theme}>
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=Allura&family=Inter:wght@400;500;600;700;800&family=Playfair+Display:ital,wght@0,500;0,600;0,700;1,500&display=swap');

          .lp {
            --navy:#292e4d; --navy-d:#191d35; --navy-l:#3b4266; --gold:#c8a66a; --gold-l:#ead9b3; --bronze:#8a5a14;
            --bg:#fbf8f2; --panel:#fff8ea; --surface:#ffffff; --text:#292e3c; --muted:#666b7e; --line:#e6dfcf;
            --head:#191d35; --accent:#8a5a14;
            --glass:rgba(255,255,255,.66); --glass-line:rgba(255,255,255,.85);
            --shadow:0 1.6rem 3.2rem rgba(41,46,77,.16);
            --deep1:#3b4266; --deep2:#191d35; --deepline:rgba(234,217,179,.28);
            --btn-bg:var(--navy); --btn-ink:#fff; --btn-shadow:0 .3rem 0 var(--navy-d);
            --sky:linear-gradient(180deg,#a9b4d9 0%,#d6d8ec 34%,#f4e7ca 68%,#fff8ea 100%);
            --nav-bg:rgba(255,248,234,.78);
            --ease:cubic-bezier(.22,1,.36,1);
            min-height:100vh; overflow-x:clip; background:var(--bg); color:var(--text);
            font-family:Inter,"Segoe UI",system-ui,Arial,sans-serif; line-height:1.5;
            -webkit-font-smoothing:antialiased; -moz-osx-font-smoothing:grayscale; text-rendering:optimizeLegibility;
          }
          .lp[data-theme="dark"] {
            --bg:#06070c; --panel:#0a0b13; --surface:#0e0f18; --text:#e9e5d8; --muted:#a4a8b8; --line:rgba(234,217,179,.16);
            --head:#f6f0e0; --accent:#e3c27c;
            --glass:rgba(12,13,24,.58); --glass-line:rgba(234,217,179,.22);
            --shadow:0 1.6rem 3.2rem rgba(0,0,0,.65);
            --deep1:#12162e; --deep2:#05060d; --deepline:rgba(234,217,179,.3);
            --btn-bg:linear-gradient(180deg,var(--gold-l),var(--gold)); --btn-ink:#191d35; --btn-shadow:0 .3rem 0 #9d8049;
            --sky:linear-gradient(180deg,#02030a 0%,#0d1030 46%,#241f3a 78%,#06070c 100%);
            --nav-bg:rgba(8,9,16,.72);
          }
          /* AMOLED: true pitch-black surfaces on phones */
          @media (max-width:820px) {
            .lp[data-theme="dark"] {
              --bg:#000; --panel:#000; --surface:#0a0a0a; --deep1:#000; --deep2:#000;
              --glass:rgba(8,8,8,.82); --nav-bg:rgba(0,0,0,.88);
              --sky:linear-gradient(180deg,#000 0%,#07081a 55%,#15131f 85%,#000 100%);
              --line:rgba(234,217,179,.22);
            }
          }
          .lp *, .lp *::before, .lp *::after { box-sizing:border-box; }
          .lp a { color:inherit; text-decoration:none; }
          .lp button { font-family:inherit; }
          .lp h1, .lp h2, .lp h3 { font-family:"Playfair Display",Georgia,serif; margin:0; letter-spacing:-.01em; color:var(--head); }
          .lp :focus-visible { outline:.2rem solid var(--gold); outline-offset:.2rem; border-radius:.5rem; }
          .lp-wrap { width:min(80rem,calc(100% - 3rem)); margin:0 auto; }
          .lp-sec { position:relative; padding:6rem 0; scroll-margin-top:5rem; }
          .lp-script { font-family:Allura,"Brush Script MT",cursive; font-weight:400; color:var(--accent); letter-spacing:0; }
          .lp-kicker { display:inline-flex; align-items:center; gap:.9rem; font-size:.74rem; font-weight:700; letter-spacing:.3em; text-transform:uppercase; color:var(--head); }
          .lp-kicker::after { content:""; width:4.5rem; height:1px; background:currentColor; opacity:.55; }
          .lp-head { max-width:42rem; margin:0 auto 3rem; text-align:center; }
          .lp-head h2 { font-size:clamp(1.9rem,3.4vw,2.9rem); line-height:1.12; font-weight:600; margin-top:.9rem; }
          .lp-head p { margin:.9rem 0 0; font-size:1.02rem; line-height:1.7; color:var(--muted); }
          .lp-head .lp-kicker::before { content:""; width:3rem; height:1px; background:currentColor; opacity:.55; }

          /* Buttons */
          .lp-btn { display:inline-flex; align-items:center; gap:.6rem; padding:.95rem 1.5rem; border-radius:999px; font-weight:700; font-size:.95rem; border:0; cursor:pointer; transition:transform .2s var(--ease),box-shadow .2s var(--ease),background .2s; }
          .lp-btn svg { width:1.1rem; height:1.1rem; }
          .lp .lp-btn-main { background:var(--btn-bg); color:var(--btn-ink); box-shadow:var(--btn-shadow); }
          .lp .lp-btn-main:hover { transform:translateY(.15rem); box-shadow:0 .12rem 0 rgba(0,0,0,.4); }
          .lp .lp-btn-gold { background:linear-gradient(180deg,var(--gold-l),var(--gold)); color:#191d35; box-shadow:0 .3rem 0 #9d8049; }
          .lp .lp-btn-gold:hover { transform:translateY(.15rem); box-shadow:0 .12rem 0 #9d8049; }
          .lp .lp-btn-ghost { background:var(--surface); color:var(--head); border:1.5px solid var(--gold); }
          .lp .lp-btn-ghost:hover { background:var(--panel); }
          .lp-play { display:inline-flex; align-items:center; gap:.75rem; padding:.45rem 1rem .45rem .5rem; border-radius:999px; background:#fff; color:#202945; font-weight:700; font-size:.95rem; box-shadow:0 5px 18px rgba(32,41,69,.10); }
          .lp-play-dot { width:3rem; height:3rem; border-radius:50%; display:grid; place-items:center; border:1.5px solid var(--navy); background:rgba(255,255,255,.55); transition:transform .3s var(--ease),background .2s; }
          .lp[data-theme="dark"] .lp-play-dot { border-color:var(--gold); background:rgba(0,0,0,.4); }
          .lp-play-dot svg { width:1.15rem; height:1.15rem; transition:transform .3s var(--ease); }
          .lp-play:hover .lp-play-dot { transform:scale(1.08); }
          .lp-play:hover .lp-play-dot svg { transform:rotate(45deg); }

          /* Tilt */
          .lp-tilt { --rx:0deg; --ry:0deg; transform:perspective(1100px) rotateX(var(--rx)) rotateY(var(--ry)); transform-style:preserve-3d; transition:transform .2s ease-out; will-change:transform; }

          /* Header: floating glass pill */
          .lp-header { position:fixed; top:.8rem; left:0; right:0; z-index:60; pointer-events:none; }
          .lp-pill { pointer-events:auto; width:min(80rem,calc(100% - 1.5rem)); margin:0 auto; position:relative; display:flex; align-items:center; justify-content:space-between; gap:1rem;
            padding:.55rem .65rem .55rem 1rem; border-radius:999px; background:var(--nav-bg); border:1px solid var(--glass-line);
            backdrop-filter:blur(14px) saturate(140%); -webkit-backdrop-filter:blur(14px) saturate(140%); box-shadow:0 .6rem 1.8rem rgba(25,29,53,.12); transition:box-shadow .3s,background .3s; }
          .lp-header.is-scrolled .lp-pill { box-shadow:0 .9rem 2.4rem rgba(25,29,53,.22); }
          .lp-progress { position:absolute; left:1.4rem; right:1.4rem; bottom:-.35rem; height:.18rem; border-radius:.2rem; overflow:hidden; }
          .lp-progress i { display:block; height:100%; width:0; background:linear-gradient(90deg,var(--gold),var(--bronze)); border-radius:.2rem; }
          .lp-brand { display:flex; align-items:center; gap:.7rem; color:var(--head); min-width:0; }
          .lp-brand-mark { flex:none; width:2.5rem; height:2.5rem; border-radius:.8rem; display:grid; place-items:center; background:linear-gradient(145deg,#f4e3bd,var(--gold)); color:#191d35; box-shadow:0 .2rem 0 #9d8049; }
          .lp-brand-mark svg { width:1.3rem; height:1.3rem; }
          .lp-brand-copy { display:grid; line-height:1.15; min-width:0; }
          .lp-brand-name { font-family:"Playfair Display",Georgia,serif; font-weight:600; font-size:1.05rem; white-space:nowrap; }
          .lp-brand-sub { font-size:.7rem; color:var(--muted); font-weight:500; }
          .lp-links { display:flex; align-items:center; gap:.1rem; }
          .lp-link { position:relative; background:none; border:0; cursor:pointer; font-size:.88rem; font-weight:600; color:var(--head); padding:.6rem .9rem; border-radius:999px; transition:background .2s; }
          .lp-link::after { content:""; position:absolute; left:.9rem; right:.9rem; bottom:.35rem; height:2px; border-radius:2px; background:var(--gold); transform:scaleX(0); transform-origin:left; transition:transform .25s var(--ease); }
          .lp-link:hover::after { transform:scaleX(1); }
          .lp-login-btn { display:inline-flex; align-items:center; gap:.5rem; margin-left:.5rem; cursor:pointer; border:0; font-size:.88rem; font-weight:700; padding:.7rem 1.2rem; border-radius:999px; background:var(--btn-bg); color:var(--btn-ink); box-shadow:var(--btn-shadow); transition:transform .2s var(--ease); }
          .lp-login-btn:hover { transform:translateY(.12rem); }
          .lp-login-btn svg { width:1rem; height:1rem; }
          .lp-toggle { display:none; width:2.75rem; height:2.75rem; border-radius:50%; border:1px solid var(--line); background:transparent; color:var(--head); cursor:pointer; place-items:center; }

          /* Hero */
          .lp-hero { position:relative; isolation:isolate; overflow:hidden; padding:9rem 0 12rem; background:var(--sky); }
          .lp-layers { position:absolute; inset:0; z-index:-1; pointer-events:none; }
          .lp-layer { position:absolute; inset:0 -3rem; will-change:transform; }
          .lp-glow { background:radial-gradient(42rem 30rem at 82% 24%,rgba(255,248,234,.95),rgba(234,217,179,.4) 46%,transparent 72%); }
          .lp[data-theme="dark"] .lp-glow { background:radial-gradient(38rem 26rem at 82% 22%,rgba(200,166,106,.28),rgba(60,70,140,.18) 50%,transparent 72%); }
          .lp-cloud { position:absolute; height:3.4rem; border-radius:3rem; background:#fff; filter:blur(12px); animation:lp-drift 70s ease-in-out infinite alternate; }
          .lp-cloud::before, .lp-cloud::after { content:""; position:absolute; border-radius:50%; background:inherit; }
          .lp-cloud::before { left:16%; top:-60%; width:42%; height:160%; }
          .lp-cloud::after { right:12%; top:-38%; width:34%; height:125%; }
          .lp-cloud.is-near { filter:blur(8px); }
          .lp[data-theme="dark"] .lp-cloud { background:rgba(120,130,200,.25); }
          .lp-scene { top:auto; bottom:3.4rem; height:27rem; }
          .lp-scene-svg { width:100%; height:100%; display:block; opacity:.96; }
          .lp[data-theme="dark"] .lp-scene-svg { filter:brightness(.42) saturate(.85); }
          .lp-wave { position:absolute; left:0; bottom:-1px; width:100%; height:6.5rem; display:block; }
          .lp-wave path { fill:var(--bg); }
          .lp-petals { position:absolute; inset:0; overflow:hidden; }
          .lp-petal { position:absolute; top:-3rem; width:var(--sz); height:var(--sz); border-radius:80% 0 80% 0; background:linear-gradient(135deg,#fff,#f4e3bd); opacity:0; animation:lp-fall linear infinite; will-change:transform,opacity; box-shadow:0 0 .6rem rgba(255,255,255,.6); }
          .lp[data-theme="dark"] .lp-petal { background:linear-gradient(135deg,#ead9b3,#c8a66a); box-shadow:none; }
          @keyframes lp-drift { to { transform:translate3d(7rem,0,0); } }
          @keyframes lp-fall {
            0% { transform:translate3d(0,-4rem,0) rotate(0deg); opacity:0; }
            10% { opacity:.9; }
            85% { opacity:.8; }
            100% { transform:translate3d(9vw,calc(100vh + 6rem),0) rotate(540deg); opacity:0; }
          }
          .lp-hero-grid { position:relative; display:grid; grid-template-columns:1.02fr .98fr; gap:3.5rem; align-items:center; }
          .lp-hero h1 { margin-top:1.3rem; font-size:clamp(2.5rem,4.6vw,4.4rem); line-height:1.06; font-weight:600; }
          .lp-hero h1 .lp-script { display:block; margin-top:.1em; font-size:1.3em; line-height:1; }
          .lp-hero-text { margin:1.5rem 0 0; max-width:30rem; font-size:1.08rem; line-height:1.75; color:var(--text);  border:1.5px solid var(--navy); background:rgba(255,255,255,.85); padding : 15px; border-radius: 26px;}
          .lp[data-theme="light"] .lp-hero-text { color:#2d3350; }
          .lp-hero-actions { display:flex; flex-wrap:wrap; align-items:center; gap:1.4rem; margin-top:2rem; }
          .lp-hero-points { margin:1.8rem 0 0; padding:0; list-style:none; display:flex; flex-wrap:wrap; gap:.6rem; }
          .lp-hero-points li { display:inline-flex; align-items:center; gap:.5rem; padding:.45rem .9rem .45rem .6rem; border-radius:999px; background:var(--glass); border:1px solid var(--glass-line); backdrop-filter:blur(8px); font-size:.83rem; font-weight:600; color:var(--head); }
          .lp-hero-points svg { width:1.05rem; height:1.05rem; color:var(--accent); }

          /* Login hub: frosted glass */
          .lp-hub-wrap { position:relative; transform-style:preserve-3d; }
          .lp-hub-back { position:absolute; inset:1rem -1rem -1rem 1rem; border-radius:2rem; border:1.5px solid rgba(138,90,20,.4); background:rgba(200,166,106,.2); transform:translateZ(-3rem) rotate(2.4deg); }
          .lp[data-theme="dark"] .lp-hub-back { border-color:rgba(234,217,179,.35); background:rgba(200,166,106,.08); }
          .lp-hub { position:relative; padding:2rem; border-radius:2rem; background:var(--glass); border:1px solid var(--glass-line); backdrop-filter:blur(18px) saturate(150%); -webkit-backdrop-filter:blur(18px) saturate(150%); box-shadow:var(--shadow), inset 0 1px 0 rgba(255,255,255,.5); }
          .lp-hub::after { content:""; position:absolute; inset:0; border-radius:inherit; pointer-events:none; background:radial-gradient(22rem circle at var(--gx,70%) var(--gy,0%),rgba(255,255,255,.4),transparent 70%); }
          .lp[data-theme="dark"] .lp-hub::after { background:radial-gradient(22rem circle at var(--gx,70%) var(--gy,0%),rgba(234,217,179,.12),transparent 70%); }
          .lp-hub-top { display:flex; align-items:flex-start; justify-content:space-between; gap:1rem; margin-bottom:1.4rem; }
          .lp-hub h2 { font-size:1.75rem; font-weight:600; line-height:1.12; }
          .lp-hub-top p { margin:.5rem 0 0; font-size:.9rem; color:var(--muted); }
          .lp-hub-badge { flex:none; width:3.1rem; height:3.1rem; border-radius:1rem; display:grid; place-items:center; background:linear-gradient(180deg,var(--gold-l),var(--gold)); color:#191d35; box-shadow:0 .25rem 0 #9d8049; transform:translateZ(2.5rem); }
          .lp-hub-badge svg { width:1.4rem; height:1.4rem; }
          .lp-hub-list { display:grid; gap:.8rem; position:relative; z-index:1; }
          .lp-role { position:relative; display:flex; align-items:center; gap:1rem; padding:1rem 1.1rem; border-radius:1.25rem; background:var(--surface); border:1px solid var(--line); transition:transform .25s var(--ease),box-shadow .25s,border-color .25s; }
          .lp-role:hover { transform:translateX(.4rem) translateZ(1.5rem); border-color:var(--gold); box-shadow:0 1rem 2rem rgba(41,46,77,.16); }
          .lp-role-icon { flex:none; width:3.1rem; height:3.1rem; border-radius:1rem; display:grid; place-items:center; background:linear-gradient(180deg,var(--gold-l),var(--gold)); color:#191d35; box-shadow:0 .25rem 0 #9d8049; }
          .lp-role-icon svg { width:1.45rem; height:1.45rem; }
          .lp-role-copy { flex:1; min-width:0; }
          .lp-role-copy b { display:block; font-family:"Playfair Display",Georgia,serif; font-size:1.08rem; font-weight:600; color:var(--head); }
          .lp-role-copy span { display:block; margin-top:.2rem; font-size:.78rem; line-height:1.45; color:var(--muted); }
          .lp-role-go { flex:none; width:2.3rem; height:2.3rem; border-radius:50%; display:grid; place-items:center; background:var(--navy); color:var(--gold-l); transition:transform .3s var(--ease); }
          .lp[data-theme="dark"] .lp-role-go { background:var(--gold); color:#191d35; }
          .lp-role:hover .lp-role-go { transform:rotate(45deg); }
          .lp-role-go svg { width:1.1rem; height:1.1rem; }
          .lp-hub-foot { position:relative; z-index:1; margin-top:1.2rem; padding-top:1rem; border-top:1px solid var(--line); display:flex; align-items:center; justify-content:space-between; gap:.7rem; flex-wrap:wrap; font-size:.8rem; font-weight:600; color:var(--accent); }
          .lp-hub-foot span { display:inline-flex; align-items:center; gap:.5rem; }
          .lp-hub-foot svg { width:1rem; height:1rem; }
          .lp-hub-foot button { background:none; border:0; padding:0; color:var(--head); font-weight:600; font-size:.8rem; cursor:pointer; text-decoration:underline; text-underline-offset:.2rem; }

          /* Notice ticker */
          .lp-ticker-sec { padding:0 0 1.5rem; margin-top:-1rem; position:relative; z-index:2; }
          .lp-ticker { display:flex; align-items:stretch; border-radius:1.3rem; overflow:hidden; background:linear-gradient(90deg,var(--deep2),var(--deep1)); color:#fff8ea; border:1px solid var(--deepline); box-shadow:var(--shadow); }
          .lp-ticker-label { flex:none; display:flex; align-items:center; gap:.6rem; padding:0 1.6rem; background:linear-gradient(180deg,#f4e3bd,var(--gold)); color:#191d35; font-weight:800; font-size:.9rem; }
          .lp-ticker-label svg { width:1.1rem; height:1.1rem; }
          .lp-ticker-view { flex:1; overflow:hidden; cursor:grab; touch-action:pan-y; user-select:none; -webkit-user-select:none; mask-image:linear-gradient(90deg,transparent,#000 4%,#000 96%,transparent); -webkit-mask-image:linear-gradient(90deg,transparent,#000 4%,#000 96%,transparent); }
          .lp-ticker-view:active { cursor:grabbing; }
          .lp-ticker-track { display:flex; width:max-content; will-change:transform; }
          .lp-ticker-item { display:inline-flex; align-items:center; gap:.7rem; padding:1.15rem 2rem; background:none; border:0; color:#fff8ea; font-size:.95rem; font-weight:600; cursor:pointer; white-space:nowrap; }
          .lp-ticker-item::before { content:""; width:.45rem; height:.45rem; border-radius:50%; background:var(--gold); flex:none; }
          .lp-ticker-item:hover { color:var(--gold-l); text-decoration:underline; text-underline-offset:.25rem; }
          .lp-ticker-btn { flex:none; width:3rem; display:grid; place-items:center; background:rgba(234,217,179,.07); border:0; border-left:1px solid rgba(234,217,179,.2); color:var(--gold-l); cursor:pointer; transition:background .2s,color .2s; }
          .lp-ticker-btn:hover { background:var(--gold); color:#191d35; }
          .lp-ticker-btn svg { width:1.15rem; height:1.15rem; }

          /* Stats */
          .lp-stats-sec { padding:0 0 1rem; }
          .lp-stats { display:grid; grid-template-columns:repeat(4,1fr); border-radius:1.75rem; background:linear-gradient(110deg,var(--deep2),var(--deep1)); border:1px solid var(--deepline); color:#fff; box-shadow:var(--shadow); overflow:hidden; position:relative; }
          .lp-stats::before { content:""; position:absolute; inset:0; pointer-events:none; background:radial-gradient(rgba(234,217,179,.1) 1.2px,transparent 1.4px) 0 0/1.4rem 1.4rem; }
          .lp-stat { position:relative; display:flex; align-items:center; gap:1rem; padding:1.9rem 1.5rem; border-left:1px solid rgba(255,255,255,.12); }
          .lp-stat:first-child { border-left:0; }
          .lp-stat-icon { flex:none; width:3.2rem; height:3.2rem; border-radius:1rem; display:grid; place-items:center; background:linear-gradient(180deg,var(--gold-l),var(--gold)); color:#191d35; box-shadow:0 .25rem 0 #9d8049; }
          .lp-stat-icon svg { width:1.4rem; height:1.4rem; }
          .lp-stat b { display:block; font-family:"Playfair Display",Georgia,serif; font-size:2.2rem; line-height:1; font-weight:600; color:var(--gold-l); }
          .lp-stat div > span { display:block; margin-top:.4rem; font-size:.8rem; color:rgba(255,255,255,.78); font-weight:500; }

          /* About: overlapping image cards */
          .lp-about-grid { display:grid; grid-template-columns:1fr 1fr; gap:4rem; align-items:center; }
          .lp-about-art { position:relative; min-height:25rem; }
          .lp-photo { position:absolute; border-radius:1.6rem; overflow:hidden; border:.35rem solid var(--surface); box-shadow:var(--shadow); background:var(--navy); }
          .lp-photo img { width:100%; height:100%; object-fit:cover; display:block; }
          .lp-photo.is-big { left:0; top:0; width:68%; aspect-ratio:1/1.02; }
          .lp-photo.is-small { right:0; bottom:0; width:48%; aspect-ratio:4/3.4; }
          .lp-leaf { position:absolute; right:2%; top:2%; width:7rem; opacity:.5; color:var(--gold); }
          .lp-about-copy h2 { font-size:clamp(1.9rem,3.2vw,2.8rem); line-height:1.1; font-weight:600; margin:.9rem 0 1rem; }
          .lp-about-copy h2 .lp-script { font-size:1.2em; display:block; }
          .lp-about-copy p { margin:0 0 1.2rem; font-size:1.02rem; line-height:1.75; color:var(--muted); max-width:30rem; }
          .lp-about-list { list-style:none; margin:0 0 1.8rem; padding:0; display:grid; gap:.6rem; }
          .lp-about-list li { display:flex; align-items:center; gap:.6rem; font-weight:600; font-size:.95rem; color:var(--head); }
          .lp-about-list svg { width:1.1rem; height:1.1rem; color:var(--accent); flex:none; }
          .lp-more-link { display:inline-flex; align-items:center; gap:.5rem; font-weight:700; color:var(--head); background:none; border:0; cursor:pointer; padding:0; border-bottom:1.5px solid var(--gold); padding-bottom:.2rem; font-size:.95rem; }
          .lp-more-link svg { width:1rem; height:1rem; transition:transform .25s var(--ease); }
          .lp-more-link:hover svg { transform:translateX(.3rem); }

          /* Services rail */
          .lp-services { background:var(--panel); }
          .lp-rail-wrap { position:relative; }
          .lp-rail { display:flex; gap:1.3rem; overflow-x:auto; padding:1.5rem .2rem 2.2rem; scroll-snap-type:x mandatory; scrollbar-width:none; -webkit-overflow-scrolling:touch; overscroll-behavior-x:contain; }
          .lp-rail::-webkit-scrollbar { display:none; }
          .lp-rail-item { flex:0 0 17.5rem; scroll-snap-align:start; }
          .lp-rail-btn { position:absolute; top:42%; z-index:3; width:3.1rem; height:3.1rem; border-radius:50%; border:1px solid var(--line); background:var(--surface); color:var(--head); display:grid; place-items:center; cursor:pointer; box-shadow:var(--shadow); transition:transform .2s var(--ease),background .2s; }
          .lp-rail-btn:hover { background:var(--gold); color:#191d35; transform:scale(1.08); }
          .lp-rail-btn.is-prev { left:-1.2rem; } .lp-rail-btn.is-next { right:-1.2rem; }
          .lp-rail-btn svg { width:1.3rem; height:1.3rem; }
          .lp-tone-navy, .lp-tone-sky, .lp-tone-violet { --tone:var(--navy); --tone-bg:#ebecf3; --art1:#3b4266; --art2:#191d35; --art-ink:#ead9b3; }
          .lp-tone-gold, .lp-tone-teal, .lp-tone-rose { --tone:var(--bronze); --tone-bg:#f7ecd3; --art1:#f4e3bd; --art2:#c8a66a; --art-ink:#191d35; }
          .lp[data-theme="dark"] .lp-tone-navy, .lp[data-theme="dark"] .lp-tone-sky, .lp[data-theme="dark"] .lp-tone-violet,
          .lp[data-theme="dark"] .lp-tone-gold, .lp[data-theme="dark"] .lp-tone-teal, .lp[data-theme="dark"] .lp-tone-rose { --tone:var(--gold); --tone-bg:rgba(234,217,179,.1); }
          .lp[data-theme="dark"] .lp-tone-navy, .lp[data-theme="dark"] .lp-tone-sky, .lp[data-theme="dark"] .lp-tone-violet { --art1:#1a1f3f; --art2:#05060d; }
          .lp-scard { position:relative; display:flex; flex-direction:column; width:100%; height:100%; text-align:left; cursor:pointer; padding:0; overflow:hidden; border-radius:1.6rem; background:var(--surface); border:1px solid var(--line); color:var(--text); box-shadow:0 .1rem 0 var(--line),0 1.2rem 2.2rem rgba(41,46,77,.1); transition:border-color .25s,box-shadow .25s; }
          .lp-scard:hover { border-color:var(--gold); box-shadow:0 .1rem 0 var(--gold),0 1.6rem 2.8rem rgba(41,46,77,.18); }
          .lp-scard-art { position:relative; height:9.5rem; display:grid; place-items:center; overflow:hidden; background:linear-gradient(145deg,var(--art1),var(--art2)); }
          .lp-scard-art::after { content:""; position:absolute; left:0; right:0; bottom:-1px; height:1.6rem; background:var(--surface); border-radius:50% 50% 0 0/100% 100% 0 0; }
          .lp-scard-ghost { position:absolute; right:-1.5rem; top:-1rem; width:9rem; height:9rem; opacity:.14; stroke-width:1.1; color:var(--art-ink); }
          .lp-scard-icon { position:relative; width:4.2rem; height:4.2rem; border-radius:1.3rem; display:grid; place-items:center; background:rgba(255,255,255,.18); color:var(--art-ink); border:1px solid rgba(255,255,255,.3); backdrop-filter:blur(4px); transform:translateZ(2rem); }
          .lp-scard-icon svg { width:2rem; height:2rem; }
          .lp-scard-body { display:flex; flex-direction:column; flex:1; padding:.4rem 1.5rem 1.5rem; }
          .lp-scard h3 { font-size:1.3rem; font-weight:600; }
          .lp-scard p { margin:.4rem 0 1rem; font-size:.88rem; line-height:1.55; color:var(--muted); }
          .lp-more { margin-top:auto; display:inline-flex; align-items:center; gap:.4rem; font-size:.85rem; font-weight:700; color:var(--tone); }
          .lp-more svg { width:1rem; height:1rem; transition:transform .25s var(--ease); }
          .lp-scard:hover .lp-more svg { transform:translateX(.3rem); }
          .lp-cta-card { height:100%; padding:2rem 1.7rem; border-radius:1.6rem; display:flex; flex-direction:column; justify-content:center; align-items:flex-start; background:linear-gradient(150deg,var(--deep1),var(--deep2)); color:#fff; border:1px solid var(--deepline); box-shadow:var(--shadow); }
          .lp-cta-card h3 { font-size:1.55rem; color:#fff; font-weight:600; }
          .lp-cta-card p { margin:.7rem 0 1.4rem; font-size:.92rem; line-height:1.6; color:rgba(255,255,255,.78); }

          /* Portals */
          .lp-portals { background:linear-gradient(170deg,var(--deep1) 0%,var(--deep2) 100%); color:#fff; overflow:hidden; }
          .lp-portals::before { content:""; position:absolute; inset:0; pointer-events:none; background:radial-gradient(34rem 20rem at 90% 0%,rgba(200,166,106,.22),transparent 70%),radial-gradient(rgba(234,217,179,.08) 1.2px,transparent 1.4px) 0 0/1.6rem 1.6rem; }
          .lp-portals .lp-kicker { color:var(--gold-l); }
          .lp-portals .lp-head h2 { color:#fff; }
          .lp-portals .lp-head p { color:rgba(255,255,255,.72); }
          .lp-portal-grid { position:relative; display:grid; grid-template-columns:repeat(3,1fr); gap:1.6rem; }
          .lp-portal-grid > div, .lp-portal-grid .lp-tilt { height:100%; }
          .lp-portal { position:relative; display:flex; flex-direction:column; height:100%; min-height:24rem; padding:2rem; border-radius:1.9rem; overflow:hidden; background:linear-gradient(160deg,rgba(255,255,255,.15),rgba(255,255,255,.04)); border:1px solid rgba(255,255,255,.2); box-shadow:0 2rem 4rem rgba(0,0,0,.4),inset 0 1px 0 rgba(255,255,255,.12); }
          .lp-portal::before { content:""; position:absolute; inset:0; pointer-events:none; opacity:0; transition:opacity .25s; background:radial-gradient(16rem circle at var(--gx,50%) var(--gy,0%),rgba(234,217,179,.26),transparent 70%); }
          .lp-tilt:hover .lp-portal::before { opacity:1; }
          .lp-portal::after { content:""; position:absolute; left:2rem; top:0; width:5.5rem; height:.3rem; border-radius:0 0 .4rem .4rem; background:linear-gradient(90deg,var(--gold-l),var(--gold)); }
          .lp-portals.is-flash .lp-portal { animation:lp-flash 1.1s ease-out 2; }
          @keyframes lp-flash { 50% { border-color:var(--gold-l); box-shadow:0 0 0 .25rem rgba(234,217,179,.35),0 2rem 4rem rgba(0,0,0,.45); } }
          .lp-portal-top { display:flex; align-items:center; justify-content:space-between; gap:.8rem; margin-bottom:1.4rem; }
          .lp-portal-icon { width:3.8rem; height:3.8rem; border-radius:1.2rem; display:grid; place-items:center; background:linear-gradient(180deg,var(--gold-l),var(--gold)); color:#191d35; box-shadow:0 .4rem 0 #9d8049; transform:translateZ(3rem); }
          .lp-portal-icon svg { width:1.75rem; height:1.75rem; }
          .lp-portal-chip { padding:.35rem .8rem; border-radius:999px; border:1px solid rgba(234,217,179,.5); color:var(--gold-l); font-size:.7rem; font-weight:700; letter-spacing:.14em; text-transform:uppercase; }
          .lp-portal-num { position:absolute; right:1.5rem; top:6rem; font-family:"Playfair Display",Georgia,serif; font-size:6rem; line-height:1; font-weight:700; color:rgba(234,217,179,.07); pointer-events:none; }
          .lp-portal h3 { font-size:1.55rem; font-weight:600; color:#fff; transform:translateZ(1.8rem); }
          .lp-portal p { margin:.6rem 0 1rem; font-size:.9rem; line-height:1.65; color:rgba(255,255,255,.74); }
          .lp-portal ul { margin:0 0 1.4rem; padding:0; list-style:none; display:grid; gap:.5rem; font-size:.84rem; font-weight:500; color:rgba(255,255,255,.9); }
          .lp-portal li { display:flex; align-items:center; gap:.5rem; }
          .lp-portal li svg { width:1rem; height:1rem; color:var(--gold-l); flex:none; }
          .lp-portal-go { margin-top:auto; display:flex; align-items:center; justify-content:space-between; padding:.9rem 1.1rem; border-radius:999px; background:linear-gradient(180deg,var(--gold-l),var(--gold)); color:#191d35; font-weight:700; font-size:.92rem; box-shadow:0 .3rem 0 #9d8049; }
          .lp-portal-go svg { width:1.2rem; height:1.2rem; transition:transform .25s var(--ease); }
          .lp-portal:hover .lp-portal-go svg { transform:translate(.2rem,-.2rem); }
          .lp-steps { position:relative; display:grid; grid-template-columns:repeat(3,1fr); gap:1.4rem; margin-top:3.2rem; }
          .lp-step { display:flex; align-items:flex-start; gap:1rem; padding:1.2rem 1.4rem; border-radius:1.3rem; background:rgba(255,255,255,.06); border:1px dashed rgba(234,217,179,.45); height:100%; }
          .lp-step-n { flex:none; width:2.7rem; height:2.7rem; border-radius:50%; display:grid; place-items:center; font-family:"Playfair Display",Georgia,serif; font-size:1.2rem; font-weight:700; background:linear-gradient(180deg,var(--gold-l),var(--gold)); color:#191d35; box-shadow:0 .25rem 0 #9d8049; }
          .lp-step b { display:block; font-family:"Playfair Display",Georgia,serif; font-size:1.05rem; font-weight:600; color:#fff; }
          .lp-step em { display:block; margin-top:.25rem; font-style:normal; font-size:.84rem; line-height:1.55; color:rgba(255,255,255,.7); }

          /* Campus: photo tiles */
          .lp-tiles { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:1.3rem; }
          .lp-tiles .lp-tilt, .lp-tiles > div { height:100%; }
          .lp-fcard { position:relative; display:block; width:100%; aspect-ratio:4/3.1; border-radius:1.7rem; overflow:hidden; cursor:pointer; padding:0; border:1px solid var(--line); background:var(--navy); color:#fff; text-align:left; box-shadow:var(--shadow); }
          .lp-fcard img { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; transition:transform .9s var(--ease); }
          .lp-fcard:hover img { transform:scale(1.07); }
          .lp-fcard-shade { position:absolute; inset:0; background:linear-gradient(180deg,rgba(25,29,53,.05) 30%,rgba(25,29,53,.88) 100%); }
          .lp-fcard-ico { position:absolute; left:1.1rem; top:1.1rem; width:2.8rem; height:2.8rem; border-radius:.9rem; display:grid; place-items:center; background:rgba(255,255,255,.2); border:1px solid rgba(255,255,255,.4); backdrop-filter:blur(8px); color:#fff; transform:translateZ(2rem); }
          .lp-fcard-ico svg { width:1.3rem; height:1.3rem; }
          .lp-fcard-txt { position:absolute; left:1.4rem; right:4.4rem; bottom:1.2rem; display:block; transform:translateZ(1.4rem); }
          .lp-fcard-txt b { display:block; font-family:"Playfair Display",Georgia,serif; font-size:1.5rem; font-weight:600; }
          .lp-fcard-txt em { display:block; margin-top:.25rem; font-style:normal; font-size:.84rem; color:rgba(255,255,255,.85); }
          .lp-fcard-go { position:absolute; right:1.1rem; bottom:1.1rem; width:2.8rem; height:2.8rem; border-radius:50%; display:grid; place-items:center; background:var(--gold); color:#191d35; transition:transform .3s var(--ease); }
          .lp-fcard:hover .lp-fcard-go { transform:rotate(45deg) scale(1.08); }
          .lp-fcard-go svg { width:1.2rem; height:1.2rem; }

          /* Quote band */
          .lp-quote { position:relative; overflow:hidden; isolation:isolate; padding:7rem 0; background:var(--sky); text-align:center; }
          .lp-quote-bg { position:absolute; inset:-2.5rem 0; z-index:-1; }
          .lp-quote-bg svg, .lp-quote-bg img { width:100%; height:100%; object-fit:cover; display:block; }
          .lp[data-theme="dark"] .lp-quote-bg { filter:brightness(.35); }
          .lp-quote-bg::after { content:""; position:absolute; inset:0; background:linear-gradient(180deg,var(--bg) 0%,transparent 28%,transparent 70%,var(--bg) 100%); }
          .lp-quote blockquote { margin:0 auto; max-width:40rem; padding:2.6rem 2rem; border-radius:2rem; background:var(--glass); border:1px solid var(--glass-line); backdrop-filter:blur(14px); box-shadow:var(--shadow); }
          .lp-quote q { display:block; font-family:Allura,cursive; font-size:clamp(2.3rem,4.4vw,3.6rem); line-height:1.1; color:var(--head); quotes:none; }
          .lp-quote cite { display:block; margin-top:1rem; font-style:normal; font-size:.78rem; font-weight:700; letter-spacing:.24em; text-transform:uppercase; color:var(--accent); }

          /* Help banner + footer */
          .lp-contact { padding:0 0 5rem; }
          .lp-banner { position:relative; display:flex; align-items:center; justify-content:space-between; gap:2rem; padding:3rem 3.2rem; border-radius:2.2rem; overflow:hidden; background:radial-gradient(28rem 16rem at 88% 0%,rgba(200,166,106,.3),transparent 70%),linear-gradient(120deg,var(--deep1),var(--deep2)); border:1px solid var(--deepline); color:#fff; box-shadow:var(--shadow); }
          .lp-banner h2 { font-size:clamp(1.6rem,2.8vw,2.3rem); font-weight:600; color:#fff; }
          .lp-banner p { margin:.7rem 0 0; color:rgba(255,255,255,.78); font-size:1rem; line-height:1.6; max-width:32rem; }
          .lp-banner-actions { display:flex; flex-wrap:wrap; gap:.8rem; }
          .lp-footer { background:linear-gradient(180deg,var(--deep2),#000); color:rgba(255,255,255,.7); padding:4rem 0 1.6rem; border-top:.3rem solid var(--gold); }
          .lp-footer .lp-brand { color:#fff; } .lp-footer .lp-brand-sub { color:rgba(255,255,255,.6); }
          .lp-footer-main { display:grid; grid-template-columns:1.4fr 1fr 1fr 1.2fr; gap:2.5rem; }
          .lp-footer-main > div > p { max-width:21rem; font-size:.9rem; line-height:1.7; margin:1.1rem 0 0; }
          .lp-footer-col { display:grid; gap:.65rem; align-content:start; font-size:.9rem; }
          .lp-footer-col h4 { margin:0 0 .4rem; color:#fff; font-size:.95rem; }
          .lp-footer-col a, .lp-footer-col button { background:none; border:0; padding:0; font:inherit; color:inherit; cursor:pointer; text-align:left; }
          .lp-footer-col a:hover, .lp-footer-col button:hover { color:var(--gold-l); }
          .lp-footer-col .lp-line { display:flex; gap:.6rem; align-items:flex-start; line-height:1.5; }
          .lp-footer-col .lp-line svg { flex:none; width:1rem; height:1rem; margin-top:.2rem; color:var(--gold); }
          .lp-footer-bottom { margin-top:2.5rem; padding-top:1.3rem; border-top:1px solid rgba(255,255,255,.12); font-size:.82rem; }

          /* Floating dock */
          .lp-dock { position:fixed; right:max(1rem,env(safe-area-inset-right)); bottom:max(1rem,env(safe-area-inset-bottom)); z-index:55; display:grid; gap:.6rem; justify-items:end; }
          .lp-dock button { display:inline-flex; align-items:center; gap:.5rem; border:0; cursor:pointer; font-weight:700; font-size:.88rem; border-radius:999px; padding:.8rem 1.1rem; transition:transform .2s var(--ease),opacity .25s; }
          .lp-dock-login { background:linear-gradient(180deg,var(--gold-l),var(--gold)); color:#191d35; box-shadow:0 .25rem 0 #9d8049,0 .9rem 1.6rem rgba(0,0,0,.3); }
          .lp-dock-login:hover { transform:translateY(.1rem); }
          .lp-dock-round { width:2.9rem; height:2.9rem; justify-content:center; padding:0 !important; background:var(--navy); color:#fff; border:1px solid rgba(234,217,179,.35) !important; box-shadow:0 .8rem 1.4rem rgba(0,0,0,.3); }
          .lp[data-theme="dark"] .lp-dock-round { background:#000; color:var(--gold-l); }
          .lp-dock-top { opacity:0; pointer-events:none; } .lp-dock-top.is-on { opacity:1; pointer-events:auto; }
          .lp-dock svg { width:1.15rem; height:1.15rem; }

          /* Modal */
          .lp-modal-back { position:fixed; inset:0; z-index:100; display:grid; place-items:center; padding:1.2rem; background:rgba(8,10,24,.66); backdrop-filter:blur(6px); animation:lp-fade .25s ease; perspective:1200px; }
          @keyframes lp-fade { from { opacity:0; } }
          .lp-modal { position:relative; width:min(35rem,100%); max-height:calc(100vh - 2.4rem); overflow:auto; padding:2.1rem; border-radius:1.8rem; background:var(--surface); border-top:.45rem solid var(--tone); box-shadow:0 3rem 6rem rgba(0,0,0,.5); animation:lp-pop .45s var(--ease); color:var(--text); }
          .lp[data-theme="dark"] .lp-modal { border:1px solid var(--line); border-top:.45rem solid var(--gold); }
          @keyframes lp-pop { from { opacity:0; transform:rotateX(20deg) translateY(2.4rem) scale(.93); } }
          .lp-modal-x { position:absolute; top:.9rem; right:.9rem; width:2.4rem; height:2.4rem; border-radius:.8rem; border:0; background:var(--panel); color:var(--head); cursor:pointer; display:grid; place-items:center; }
          .lp-modal-x:hover { background:var(--tone-bg); color:var(--tone); }
          .lp-modal-head { display:flex; align-items:center; gap:1rem; padding-right:2.2rem; }
          .lp-modal-icon { flex:none; width:3.8rem; height:3.8rem; border-radius:1.2rem; display:grid; place-items:center; background:var(--tone); color:#fff; box-shadow:0 .35rem 0 rgba(0,0,0,.2); }
          .lp[data-theme="dark"] .lp-modal-icon { color:#191d35; }
          .lp-modal-icon svg { width:1.75rem; height:1.75rem; }
          .lp-modal-tag { display:inline-block; margin-bottom:.25rem; padding:.15rem .65rem; border-radius:999px; background:var(--tone-bg); color:var(--tone); font-size:.7rem; font-weight:700; letter-spacing:.06em; text-transform:uppercase; }
          .lp-modal h3 { font-size:1.6rem; font-weight:600; line-height:1.15; }
          .lp-modal-image { position:relative; margin:1.1rem 0 .2rem; border-radius:1.1rem; overflow:hidden; border:1px solid var(--line); background:var(--panel); box-shadow:0 .9rem 1.9rem rgba(25,29,53,.18); }
          .lp-modal-image img { display:block; width:100%; height:12.2rem; object-fit:cover; }
          .lp-modal-intro { margin:1rem 0 .9rem; font-size:1rem; line-height:1.7; color:var(--muted); }
          .lp-modal-list { margin:0; padding:0; list-style:none; display:grid; gap:.6rem; }
          .lp-modal-list li { display:flex; align-items:flex-start; gap:.6rem; padding:.75rem .9rem; border-radius:.9rem; background:var(--tone-bg); font-size:.92rem; font-weight:600; color:var(--head); line-height:1.45; }
          .lp-modal-list svg { flex:none; margin-top:.15rem; color:var(--tone); }
          .lp-modal-actions { display:flex; flex-wrap:wrap; gap:.8rem; margin-top:1.5rem; }

          @media (max-width:1020px) {
            .lp-toggle { display:grid; }
            .lp-links { position:absolute; top:calc(100% + .6rem); left:0; right:0; flex-direction:column; align-items:stretch; gap:.2rem; padding:.9rem; border-radius:1.6rem; background:var(--nav-bg); border:1px solid var(--glass-line); backdrop-filter:blur(16px); -webkit-backdrop-filter:blur(16px); box-shadow:0 1.2rem 2.4rem rgba(0,0,0,.25); display:none; }
            .lp[data-theme="light"] .lp-links { background:rgba(255,248,234,.97); }
            .lp-links.is-open { display:flex; }
            .lp-link { text-align:left; padding:.95rem 1rem; font-size:.95rem; border-radius:.9rem; }
            .lp-link::after { display:none; }
            .lp-link:hover { background:rgba(200,166,106,.16); }
            .lp-login-btn { margin:.4rem 0 0; justify-content:center; padding:.95rem; }
            .lp-hero { padding:7.5rem 0 10rem; }
            .lp-hero-grid { grid-template-columns:1fr; gap:3rem; }
            .lp-about-grid { grid-template-columns:1fr; gap:3rem; }
            .lp-stats { grid-template-columns:repeat(2,1fr); }
            .lp-stat:nth-child(3) { border-left:0; }
            .lp-stat:nth-child(n+3) { border-top:1px solid rgba(255,255,255,.12); }
            .lp-portal-grid { grid-template-columns:1fr 1fr; }
            .lp-steps { grid-template-columns:1fr; }
            .lp-tiles { grid-template-columns:1fr 1fr; }
            .lp-footer-main { grid-template-columns:1fr 1fr; }
            .lp-banner { flex-direction:column; align-items:flex-start; padding:2.2rem 1.8rem; }
            .lp-rail-btn { display:none; }
          }
          @media (max-width:640px) {
            .lp-wrap { width:calc(100% - 2rem); }
            .lp-sec { padding:4rem 0; }
            .lp-brand-sub { display:none; }
            .lp-brand-name { font-size:.95rem; }
            .lp-hero { padding:6.5rem 0 8rem; }
            .lp-hero h1 { font-size:2.4rem; }
            .lp-hero-actions { gap:1rem; }
            .lp-scene { height:17rem; bottom:2.2rem; }
            .lp-wave { height:4rem; }
            .lp-petal:nth-child(n+8) { display:none; }
            .lp-hub { padding:1.4rem 1.1rem; border-radius:1.6rem; }
            .lp-hub h2 { font-size:1.45rem; }
            .lp-role { padding:.85rem; gap:.75rem; }
            .lp-role-icon { width:2.7rem; height:2.7rem; }
            .lp-ticker-label span { display:none; }
            .lp-ticker-label { padding:0 1rem; }
            .lp-ticker-btn { width:2.5rem; }
            .lp-stat { padding:1.1rem .8rem; gap:.6rem; }
            .lp-stat b { font-size:1.6rem; }
            .lp-stat-icon { width:2.6rem; height:2.6rem; }
            .lp-about-art { min-height:21rem; }
            .lp-rail-item { flex-basis:15.5rem; }
            .lp-portal-grid, .lp-tiles { grid-template-columns:1fr; }
            .lp-footer-main { grid-template-columns:1fr; }
            .lp-dock-login span { display:none; }
            .lp-quote { padding:5rem 0; }
            .lp-modal { padding:1.6rem 1.2rem; }
            .lp-modal-image img { height:10.5rem; }
          }
          /* AMOLED phones: pitch-black page, crisp gold borders, brighter accents */
          @media (max-width:820px) {
            .lp[data-theme="dark"] .lp-scard, .lp[data-theme="dark"] .lp-role, .lp[data-theme="dark"] .lp-fcard,
            .lp[data-theme="dark"] .lp-modal { border-color:rgba(234,217,179,.3); box-shadow:none; }
            .lp[data-theme="dark"] .lp-pill { box-shadow:none; }
            .lp[data-theme="dark"] .lp-portals, .lp[data-theme="dark"] .lp-footer { background:#000; }
            .lp[data-theme="dark"] .lp-stats, .lp[data-theme="dark"] .lp-ticker, .lp[data-theme="dark"] .lp-banner { background:#000; }
            .lp[data-theme="dark"] .lp-hub { box-shadow:none; }
          }
          @media (prefers-reduced-motion:reduce) {
            .lp-cloud, .lp-petal, .lp-portals.is-flash .lp-portal { animation:none; }
            .lp-petal { display:none; }
            .lp-tilt, .lp-btn, .lp-login-btn { transition:none; }
          }
        `}</style>

        <Modal item={modal} onClose={closeModal} />

        <header className={`lp-header${scrolled ? " is-scrolled" : ""}`}>
          <div className="lp-pill">
            <Link to="/" className="lp-brand" onClick={() => go("home")}>
              <span className="lp-brand-mark"><GraduationCap /></span>
              <span className="lp-brand-copy">
                <span className="lp-brand-name">DPP Institute of Technology</span>
                <span className="lp-brand-sub">Student Management Portal</span>
              </span>
            </Link>

            <button type="button" className="lp-toggle" aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen} onClick={() => setMenuOpen((o) => !o)}>
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>

            <nav className={`lp-links${menuOpen ? " is-open" : ""}`}>
              {navItems.map((item) =>
                item.to ? (
                  <Link key={item.label} to={item.to} className="lp-link" onClick={() => setMenuOpen(false)}>{item.label}</Link>
                ) : (
                  <button key={item.label} type="button" className="lp-link" onClick={() => go(item.id)}>{item.label}</button>
                )
              )}
              <button type="button" className="lp-login-btn" onClick={() => go("portals")}>
                <LogIn /> Login
              </button>
            </nav>
            <div className="lp-progress"><i style={{ width: `${progress}%` }} /></div>
          </div>
        </header>

        <main>
          <Hero go={go} setModal={setModal} />

          {/* Notices */}
          <section className="lp-ticker-sec">
            <div className="lp-wrap">
              <Reveal y={20}><NoticeTicker items={notices} onOpen={setModal} /></Reveal>
            </div>
          </section>

          {/* Stats */}
          <section className="lp-stats-sec">
            <div className="lp-wrap">
              <Reveal y={20}>
                <div className="lp-stats">
                  {stats.map(({ to, suffix, label, icon: Icon }) => (
                    <div className="lp-stat" key={label}>
                      <span className="lp-stat-icon"><Icon /></span>
                      <div>
                        <b><CountUp to={to} suffix={suffix} /></b>
                        <span>{label}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </Reveal>
            </div>
          </section>

          {/* About: overlapping image cards */}
          <section id="about" className="lp-sec">
            <div className="lp-wrap lp-about-grid">
              <div className="lp-about-art">
                <svg className="lp-leaf" viewBox="0 0 100 120" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
                  <path d="M50 118 C48 80 52 40 76 6 C92 40 84 84 50 118Z" /><path d="M50 118 C54 80 62 52 76 6" />
                  <path d="M50 96 C36 82 22 78 8 74 C14 92 32 100 50 96Z" />
                </svg>
                <Float range={22} className="lp-photo is-big">
                  <img src={facilities[1].image} alt="Library at DPP Institute of Technology" loading="lazy" decoding="async" />
                </Float>
                <Float range={-30} className="lp-photo is-small">
                  <img src={facilities[0].image} alt="Laboratory at DPP Institute of Technology" loading="lazy" decoding="async" />
                </Float>
              </div>
              <Reveal>
                <div className="lp-about-copy">
                  <span className="lp-kicker">About</span>
                  <h2>A campus that runs on <span className="lp-script">clarity</span></h2>
                  <p>
                    From the first login to the final result, the portal keeps students, faculty and administrators
                    on the same page, so everyone spends less time chasing information and more time on learning.
                  </p>
                  <ul className="lp-about-list">
                    <li><CheckCircle2 /> Separate, secure logins for every role</li>
                    <li><CheckCircle2 /> Results, attendance and notices in one place</li>
                    <li><CheckCircle2 /> Built to work on any phone or desktop</li>
                  </ul>
                  <button type="button" className="lp-more-link" onClick={() => go("services")}>Know more <ArrowRight /></button>
                </div>
              </Reveal>
            </div>
          </section>

          {/* Services: scroll-snap rail */}
          <section id="services" className="lp-sec lp-services">
            <div className="lp-wrap">
              <Reveal>
                <div className="lp-head">
                  <span className="lp-kicker">Digital campus</span>
                  <h2>Everything you need, one tap away</h2>
                  <p>Select any service to see what it covers and how the portal helps.</p>
                </div>
              </Reveal>
              <Reveal delay={100}>
                <Rail>
                  {services.map((s) => {
                    const Icon = s.icon;
                    return (
                      <Tilt key={s.title} max={8} className="lp-rail-item">
                        <button type="button" className={`lp-scard lp-tone-${s.tone}`} onClick={() => setModal(s)}>
                          <span className="lp-scard-art">
                            <Icon className="lp-scard-ghost" aria-hidden="true" />
                            <span className="lp-scard-icon"><Icon /></span>
                          </span>
                          <span className="lp-scard-body">
                            <h3>{s.title}</h3>
                            <p>{s.short}</p>
                            <span className="lp-more">Learn more <ArrowRight /></span>
                          </span>
                        </button>
                      </Tilt>
                    );
                  })}
                  <div className="lp-rail-item">
                    <div className="lp-cta-card">
                      <h3>Ready to dive in?</h3>
                      <p>Sign in to see your results, attendance, records and notices in one place.</p>
                      <button type="button" className="lp-btn lp-btn-gold" onClick={() => go("portals")}>Sign in <ArrowRight /></button>
                    </div>
                  </div>
                </Rail>
              </Reveal>
            </div>
          </section>

          {/* Login section (target of the Login button) */}
          <section id="portals" className={`lp-sec lp-portals${flash ? " is-flash" : ""}`}>
            <div className="lp-wrap" style={{ position: "relative" }}>
              <Reveal>
                <div className="lp-head">
                  <span className="lp-kicker">Secure sign in</span>
                  <h2>Sign in to your portal</h2>
                  <p>Choose the portal that matches your role. Each one takes you to its own secure login.</p>
                </div>
              </Reveal>
              <div className="lp-portal-grid">
                {roles.map(({ role, title, to, icon: Icon, tone, description, perks }, i) => (
                  <Reveal key={role} delay={i * 110}>
                    <Tilt max={9}>
                      <Link to={to} className={`lp-portal lp-tone-${tone}`}>
                        <span className="lp-portal-num" aria-hidden="true">0{i + 1}</span>
                        <span className="lp-portal-top">
                          <span className="lp-portal-icon"><Icon /></span>
                          <span className="lp-portal-chip">{role}</span>
                        </span>
                        <h3>{title}</h3>
                        <p>{description}</p>
                        <ul>{perks.map((p) => (<li key={p}><Check />{p}</li>))}</ul>
                        <span className="lp-portal-go">Go to login <ArrowUpRight /></span>
                      </Link>
                    </Tilt>
                  </Reveal>
                ))}
              </div>

              <div className="lp-steps">
                {steps.map((s, i) => (
                  <Reveal key={s.title} delay={i * 100}>
                    <div className="lp-step">
                      <span className="lp-step-n">{i + 1}</span>
                      <div>
                        <b>{s.title}</b>
                        <em>{s.text}</em>
                      </div>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          </section>

          {/* Campus life: photo tiles */}
          <section id="campus" className="lp-sec">
            <div className="lp-wrap">
              <Reveal>
                <div className="lp-head">
                  <span className="lp-kicker">Campus life</span>
                  <h2>More than classrooms</h2>
                  <p>Facilities designed for learning, living and growing together.</p>
                </div>
              </Reveal>
              <div className="lp-tiles">
                {facilities.map((f, i) => {
                  const Icon = f.icon;
                  return (
                    <Reveal key={f.title} delay={(i % 3) * 90}>
                      <Tilt max={6}>
                        <button type="button" className={`lp-fcard lp-tone-${f.tone}`} onClick={() => setModal(f)}>
                          <img src={f.image} alt="" loading="lazy" decoding="async" />
                          <span className="lp-fcard-shade" />
                          <span className="lp-fcard-ico"><Icon /></span>
                          <span className="lp-fcard-txt"><b>{f.title}</b><em>{f.short}</em></span>
                          <span className="lp-fcard-go"><ArrowUpRight /></span>
                        </button>
                      </Tilt>
                    </Reveal>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Quote band over the campus picture (set CAMPUS_PHOTO at the top to use your own photo) */}
          <section className="lp-quote">
            <Float range={26} className="lp-quote-bg">
              {CAMPUS_PHOTO
                ? <img src={CAMPUS_PHOTO} alt="DPP Institute of Technology campus" loading="lazy" />
                : <CampusScene sky />}
            </Float>
            <div className="lp-wrap">
              <Reveal>
                <blockquote>
                  <q>A place to learn, build and belong.</q>
                  <cite>DPP Institute of Technology</cite>
                </blockquote>
              </Reveal>
            </div>
          </section>

          {/* Help banner */}
          <section className="lp-contact">
            <div className="lp-wrap">
              <Reveal>
                <div className="lp-banner">
                  <div>
                    <h2>Need help getting started?</h2>
                    <p>Questions about portal access, admissions or where to find something? The team is happy to help.</p>
                  </div>
                  <div className="lp-banner-actions">
                    <Link to="/contact" className="lp-btn lp-btn-gold">Contact us <ArrowUpRight /></Link>
                    <button type="button" className="lp-btn lp-btn-ghost" onClick={() => go("portals")}>Sign in <LogIn /></button>
                  </div>
                </div>
              </Reveal>
            </div>
          </section>
        </main>

        <footer className="lp-footer">
          <div className="lp-wrap">
            <div className="lp-footer-main">
              <div>
                <div className="lp-brand">
                  <span className="lp-brand-mark"><Building2 /></span>
                  <span className="lp-brand-copy">
                    <span className="lp-brand-name">DPP Institute of Technology</span>
                    <span className="lp-brand-sub">Student Management Portal</span>
                  </span>
                </div>
                <p>A centralised academic platform connecting students, faculty and administrators.</p>
              </div>
              <div className="lp-footer-col">
                <h4>Explore</h4>
                <button type="button" onClick={() => go("home")}>Home</button>
                <button type="button" onClick={() => go("services")}>Services</button>
                <Link to="/programs">Programs</Link>
                <button type="button" onClick={() => go("campus")}>Campus</button>
              </div>
              <div className="lp-footer-col">
                <h4>Login</h4>
                <Link to="/login/student">Student</Link>
                <Link to="/login/faculty">Faculty</Link>
                <Link to="/login/admin">Administrator</Link>
                <Link to="/contact">Contact</Link>
              </div>
              <div className="lp-footer-col">
                <h4>Get in touch</h4>
                <span className="lp-line"><MapPin />{CONTACT.address}</span>
                <span className="lp-line"><Phone />{CONTACT.phone}</span>
                <span className="lp-line"><Mail />{CONTACT.email}</span>
                <span className="lp-line"><Clock />{CONTACT.hours}</span>
              </div>
            </div>
            <div className="lp-footer-bottom">© {new Date().getFullYear()} DPP Institute of Technology. All rights reserved.</div>
          </div>
        </footer>

        {/* Floating quick access */}
        <div className="lp-dock">
          <button type="button" className={`lp-dock-round lp-dock-top${scrolled ? " is-on" : ""}`} aria-label="Back to top" onClick={() => go("home")}><ArrowUp /></button>
          <button type="button" className="lp-dock-login" onClick={() => go("portals")}><LogIn /><span>Login</span></button>
        </div>
      </div>
    </MotionConfig>
  );
}

export default LandingPage;