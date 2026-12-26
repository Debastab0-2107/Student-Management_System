// File: src/pages/landing/LandingPage.jsx
// Polished, futuristic-editorial college landing page for DPP Institute of Technology.
// Keeps every existing section, text, image link, click action, and colour variable,
// paired with a fixed 3D background of architectural book structures (BooksScene3D via LandingFx).
// Only needs: react, react-router-dom, lucide-react, three (already in your project).
import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import LandingFx from "./LandingFx";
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
  email: "dpp202526@gmail.com",
  hours: "Mon – Sat, 9:30 AM – 5:00 PM",
};

/* OPTIONAL: path to a real photo of your college (e.g. put campus.jpg in /public and use "/campus.jpg").
   Leave empty "" to show the drawn campus picture instead. */
const CAMPUS_PHOTO = "";

/* Online college photo behind the login panel (free Unsplash photo). Swap the link to change it.
   If it cannot load, the drawn campus design behind it is shown. */
const HERO_PHOTO = "https://images.unsplash.com/photo-1650225541654-69c6a9bf5dae?auto=format&fit=crop&w=2000&q=80";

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

/* Colour pattern for the campus tiles (navy / paper / gold, checkerboard feel) */
const tileVariants = ["is-navy", "is-paper", "is-gold", "is-gold", "is-navy", "is-paper"];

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

// Where each stat card leads (same order as stats)
const statTargets = ["portals", "services", "/programs", "portals"];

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

/* Pointer-driven 3D tilt (rAF-throttled, GPU-only — mouse only). */
function Tilt({ children, className = "", max = 10, as: Tag = "div" }) {
  const ref = useRef(null);
  const rafRef = useRef(0);
  const nextRef = useRef({ rx: 0, ry: 0 });
  useEffect(() => () => cancelAnimationFrame(rafRef.current), []);
  const move = (e) => {
    if (e.pointerType !== "mouse" || !ref.current || reduced()) return;
    const r = ref.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    nextRef.current = {
      rx: (-y * max).toFixed(2),
      ry: (x * max).toFixed(2),
    };
    if (!rafRef.current) {
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = 0;
        if (!ref.current) return;
        ref.current.style.setProperty("--rx", `${nextRef.current.rx}deg`);
        ref.current.style.setProperty("--ry", `${nextRef.current.ry}deg`);
      });
    }
  };
  const reset = () => {
    cancelAnimationFrame(rafRef.current);
    rafRef.current = 0;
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
    if (!el || typeof IntersectionObserver === "undefined") { setShown(true); return undefined; }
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
  const skipAnim = reduced() || typeof IntersectionObserver === "undefined";
  const [n, setN] = useState(skipAnim ? to : 0);
  useEffect(() => {
    const el = ref.current;
    if (!el || skipAnim) return undefined;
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
  }, [to, skipAnim]);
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

      {/* lawn + path */}
      <rect x="0" y="386" width="1200" height="34" fill="#7d9a73" opacity={sky ? 1 : 0.55} />
      <polygon points="560,386 640,386 720,420 480,420" fill="#e2cf9f" />

      {/* outer wings */}
      <rect x="120" y="300" width="150" height="86" fill="url(#cs-wall)" stroke="#8a5a14" strokeOpacity=".35" />
      <rect x="930" y="300" width="150" height="86" fill="url(#cs-wall)" stroke="#8a5a14" strokeOpacity=".35" />
      <rect x="112" y="292" width="166" height="10" fill="#292e4d" />
      <rect x="922" y="292" width="166" height="10" fill="#292e4d" />
      <CampusWindows x={146} y={318} cols={3} rows={1} />
      <CampusWindows x={956} y={318} cols={3} rows={1} />

      {/* inner wings */}
      <rect x="260" y="238" width="250" height="148" fill="url(#cs-wall)" stroke="#8a5a14" strokeOpacity=".35" />
      <rect x="690" y="238" width="250" height="148" fill="url(#cs-wall)" stroke="#8a5a14" strokeOpacity=".35" />
      <rect x="250" y="226" width="270" height="14" fill="#292e4d" />
      <rect x="680" y="226" width="270" height="14" fill="#292e4d" />
      <rect x="250" y="240" width="270" height="4" fill="#c8a66a" />
      <rect x="680" y="240" width="270" height="4" fill="#c8a66a" />
      <CampusWindows x={284} y={262} cols={5} rows={2} />
      <CampusWindows x={714} y={262} cols={5} rows={2} />

      {/* central block + pediment */}
      <rect x="500" y="196" width="200" height="190" fill="url(#cs-wall)" stroke="#8a5a14" strokeOpacity=".4" />
      <polygon points="486,196 600,128 714,196" fill="#f3e6c8" stroke="#8a5a14" strokeOpacity=".5" strokeWidth="2" />
      <polygon points="514,192 600,141 686,192" fill="none" stroke="#c8a66a" strokeWidth="3" />
      <circle cx="600" cy="176" r="10" fill="#292e4d" />
      <circle cx="600" cy="176" r="4" fill="#ead9b3" />

      {/* columns */}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <g key={i}>
          <rect x={516 + i * 33} y="200" width="14" height="168" fill="#fff8ea" stroke="#8a5a14" strokeOpacity=".35" />
          <rect x={512 + i * 33} y="196" width="22" height="8" fill="#c8a66a" />
          <rect x={512 + i * 33} y="364" width="22" height="8" fill="#c8a66a" />
        </g>
      ))}
      {/* door */}
      <path d="M580 386 V318 a20 20 0 0 1 40 0 V386 Z" fill="#191d35" />
      <path d="M600 298 V386" stroke="#c8a66a" strokeWidth="2" />

      {/* steps */}
      <rect x="486" y="372" width="228" height="8" fill="#e2cf9f" />
      <rect x="474" y="380" width="252" height="8" fill="#ead9b3" />

      {/* clock tower + dome + flag */}
      <rect x="566" y="78" width="68" height="56" fill="#f3e6c8" stroke="#8a5a14" strokeOpacity=".5" />
      <rect x="560" y="72" width="80" height="8" fill="#292e4d" />
      <circle cx="600" cy="106" r="17" fill="#fff" stroke="#292e4d" strokeWidth="3" />
      <path d="M600 106 V95 M600 106 L608 111" stroke="#292e4d" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M568 72 a32 32 0 0 1 64 0 Z" fill="url(#cs-dome)" stroke="#8a5a14" strokeOpacity=".5" />
      <path d="M600 40 V14" stroke="#292e4d" strokeWidth="3" />
      <path d="M600 14 L632 24 L600 34 Z" fill="#c8a66a" stroke="#8a5a14" strokeOpacity=".6" />

      {/* trees */}
      <CampusTree x={70} s={0.95} />
      <CampusTree x={200} s={0.8} />
      <CampusTree x={1000} s={0.8} />
      <CampusTree x={1130} s={0.95} />
    </svg>
  );
}

/* Framed banner. Shows your real photo when CAMPUS_PHOTO is set, otherwise the drawn campus. */
function CampusBanner({ photo = "" }) {
  const [failed, setFailed] = useState(false);
  return (
    <figure className="rp-campusbanner">
      {photo && !failed ? (
        <img src={photo} alt="DPP Institute of Technology campus" loading="lazy" onError={() => setFailed(true)} />
      ) : (
        <CampusScene sky />
      )}
      <figcaption>
        <span>Our campus</span>
        <b>DPP Institute of Technology</b>
        <p>A place to learn, build and belong.</p>
      </figcaption>
    </figure>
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
    let w = 0;
    const still = reduced();
    const measure = () => {
      if (trackRef.current) w = trackRef.current.scrollWidth / 3;
    };
    measure();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : null;
    if (ro && trackRef.current) ro.observe(trackRef.current);

    const loop = (t) => {
      const s = st.current;
      const track = trackRef.current;
      if (track) {
        if (!w) measure();
        const dt = s.last ? Math.min(t - s.last, 50) : 16;
        s.last = t;
        if (!still && !s.paused && !s.hover && !s.drag) s.off += 0.07 * dt;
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
    return () => {
      cancelAnimationFrame(raf);
      if (ro) ro.disconnect();
    };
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
      try { viewRef.current?.setPointerCapture(e.pointerId); } catch { /* ignore */ }
    }
    if (s.drag) s.off = s.startOff - dx;
  };
  const up = () => { st.current.down = false; st.current.drag = false; };
  const clickCapture = (e) => {
    if (st.current.moved) { e.preventDefault(); e.stopPropagation(); st.current.moved = false; }
  };
  const nudge = (d) => { st.current.kick += d; };
  const toggle = () => { st.current.paused = !st.current.paused; setPaused(st.current.paused); };
  const holdOn = () => { st.current.hover = true; };
  const holdOff = () => { st.current.hover = false; };

  const copies = [0, 1, 2];
  return (
    <div className="rp-ticker" role="region" aria-label="Latest notices">
      <div className="rp-ticker-label"><Megaphone /><span>Latest notices</span></div>
      <button type="button" className="rp-ticker-btn" aria-label="Previous notices" onClick={() => nudge(-380)}><ChevronLeft /></button>
      <div ref={viewRef} className="rp-ticker-view" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
        onMouseEnter={holdOn} onMouseLeave={holdOff} onFocus={holdOn} onBlur={holdOff} onClickCapture={clickCapture}>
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

/* Pop-up used for services, facilities, and notices. */
function Modal({ item, onClose }) {
  const [failedSrc, setFailedSrc] = useState("");
  useEffect(() => {
    if (!item) return undefined;
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = prev; };
  }, [item, onClose]);
  if (!item) return null;
  const Icon = item.icon;
  const imgFailed = Boolean(item.image && failedSrc === item.image);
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
        {item.image && (
          <div className="rp-modal-image">
            {!imgFailed ? (
              <img src={item.image} alt={`${item.title} at DPP Institute of Technology`} loading="lazy" onError={() => setFailedSrc(item.image)} />
            ) : (
              <Icon className="fx-photo-fallback" aria-hidden="true" />
            )}
          </div>
        )}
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

/* Facility tile with photo zoom on hover + gradient & icon fallback if image fails */
function FacilityTile({ f, i, onOpen }) {
  const [failed, setFailed] = useState(false);
  const Icon = f.icon;
  return (
    <button type="button" className={`rp-tile rp-tone-${f.tone} ${tileVariants[i % tileVariants.length]}`} onClick={() => onOpen(f)}>
      <span className="fx-photo">
        {!failed ? (
          <img src={f.image} alt="" loading="lazy" onError={() => setFailed(true)} />
        ) : (
          <Icon className="fx-photo-fallback" aria-hidden="true" />
        )}
      </span>
      <span className="rp-tile-num" aria-hidden="true">0{i + 1}</span>
      <span className="rp-tile-icon"><Icon /></span>
      <h3>{f.title}</h3>
      <p>{f.short}</p>
      <span className="rp-tile-more">Details <ArrowUpRight /></span>
    </button>
  );
}

/* ---------------------------------------------------------------------------
   Page
--------------------------------------------------------------------------- */
function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const progressRef = useRef(null);
  const [flash, setFlash] = useState(false);
  const [modal, setModal] = useState(null);
  const [heroFailed, setHeroFailed] = useState(false);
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

  const navigate = useNavigate();

  // Makes a non-button element work with mouse, touch and keyboard.
  const clickable = (action) => ({
    role: "button",
    tabIndex: 0,
    onClick: action,
    onKeyDown: (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); action(); }
    },
  });
  const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });

  // Lets other pages link to "/#portals" and land on the login section.
  useEffect(() => {
    if (hash) setTimeout(() => go(hash.slice(1)), 60);
  }, [hash]);

  useEffect(() => {
    let maxScroll = Math.max(document.documentElement.scrollHeight - document.documentElement.clientHeight, 0);
    let wasScrolled = window.scrollY > 24;
    let raf = 0;

    const update = () => {
      raf = 0;
      const y = window.scrollY;
      const nextScrolled = y > 24;
      if (nextScrolled !== wasScrolled) {
        wasScrolled = nextScrolled;
        setScrolled(nextScrolled);
      }
      if (progressRef.current) {
        const ratio = maxScroll > 0 ? Math.min(Math.max(y / maxScroll, 0), 1) : 0;
        progressRef.current.style.transform = `scaleX(${ratio.toFixed(4)})`;
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    const onResize = () => {
      maxScroll = Math.max(document.documentElement.scrollHeight - document.documentElement.clientHeight, 0);
      onScroll();
    };
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(onResize) : null;
    if (ro) ro.observe(document.body);

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      if (ro) ro.disconnect();
    };
  }, []);

  return (
    <div className="rp-page fx-page">
      <LandingFx />
      <style>{`
        :root {
          --rp-navy: var(--navy, #292e4d);
          --rp-navy-dark: var(--navy-dark, #191d35);
          --rp-navy-light: var(--navy-light, #3b4266);
          --rp-gold: var(--gold, #c8a66a);
          --rp-gold-light: var(--gold-light, #ead9b3);
          --rp-bronze: #8a5a14;
          --rp-gold-soft: #f7ecd3;
          --rp-cream: #fff8ea;
          --rp-ink: #191d35;
          --rp-bg: var(--background, #fbf8f2);
          --rp-text: var(--text, #292e3c);
          --rp-muted: var(--muted, #6b7083);
          --rp-border: var(--border, #e5e2d8);
          --rp-line: rgba(41, 46, 77, .12);
        }
        /* Every "tone" stays strictly inside the navy / gold / cream palette */
        .rp-tone-navy, .rp-tone-sky, .rp-tone-violet { --tone: var(--rp-navy); --tone-bg: #ebecf3; }
        .rp-tone-gold, .rp-tone-teal, .rp-tone-rose { --tone: var(--rp-bronze); --tone-bg: #f7ecd3; }

        .rp-page { min-height: 100vh; overflow-x: clip; color: var(--rp-text);
          background:
            radial-gradient(circle at 1px 1px, rgba(138,90,20,.07) 1px, transparent 0) 0 0 / 22px 22px,
            linear-gradient(180deg, #fffdf8 0%, var(--rp-bg) 38%, #f8f1e4 100%);
          font-family: var(--app-font, "Book Antiqua", Palatino, "Palatino Linotype", serif); }
        .rp-page *, .rp-page *::before, .rp-page *::after { box-sizing: border-box; }
        .rp-page a { color: inherit; text-decoration: none; }
        .rp-page button { font-family: inherit; }
        .rp-page h1, .rp-page h2, .rp-page h3 { font-family: var(--app-font, "Book Antiqua", Palatino, serif); margin: 0; letter-spacing: -0.01em; }
        .rp-page :focus-visible { outline: 3px solid var(--rp-gold); outline-offset: 3px; border-radius: 8px; }
        /* Desktop ~125% premium editorial scale (pure responsive sizing, zero CSS zoom) */
        .rp-container { width: min(clamp(1320px, 92vw, 1500px), calc(100% - 64px)); margin: 0 auto; }
        .rp-section { scroll-margin-top: 96px; padding: clamp(76px, 8vw, 118px) 0; position: relative; }
        .rp-eyebrow { display: inline-flex; align-items: center; gap: 9px; font-size: clamp(13px, 0.96vw, 15.5px); font-weight: 800; letter-spacing: .16em;
          text-transform: uppercase; color: var(--rp-bronze); }
        .rp-eyebrow svg { width: 18px; height: 18px; }
        .rp-head { max-width: 780px; margin: 0 auto 56px; text-align: center; }
        .rp-head h2 { font-size: clamp(32px, 3.6vw, 56px); line-height: 1.1; font-weight: 700; color: var(--rp-navy-dark); margin-top: 12px; letter-spacing: -0.02em; }
        .rp-head h2::after { content: ""; display: block; width: 84px; height: 4px; border-radius: 4px; margin: 20px auto 0;
          background: linear-gradient(90deg, var(--rp-gold-light), var(--rp-gold), var(--rp-bronze)); }
        .rp-head p { margin: 16px 0 0; font-size: clamp(17.5px, 1.32vw, 22px); line-height: 1.7; color: var(--rp-muted); }

        /* Reveal */
        .rp-reveal { opacity: 0; transform: translateY(24px); transition: opacity .65s ease, transform .65s cubic-bezier(.2,.7,.2,1); }
        .rp-reveal.is-in { opacity: 1; transform: none; }

        /* Header: top bar + nav */
        .rp-header { position: fixed; inset: 0 0 auto 0; z-index: 60; }
        .rp-progress { position: absolute; left: 0; right: 0; bottom: 0; height: 3px; background: linear-gradient(90deg, var(--rp-gold), var(--rp-bronze), var(--rp-navy)); transform: scaleX(0); transform-origin: left; will-change: transform; z-index: 2; }
        .rp-topbar { background: var(--rp-navy-dark); color: rgba(255,255,255,.86); font-size: clamp(13.5px, 0.96vw, 15.5px); font-weight: 600;
          max-height: 44px; overflow: hidden; transition: max-height .3s, opacity .3s; }
        .rp-header.is-scrolled .rp-topbar { max-height: 0; opacity: 0; }
        .rp-topbar-in { height: 44px; display: flex; align-items: center; justify-content: space-between; gap: 18px; }
        .rp-topbar span { display: inline-flex; align-items: center; gap: 8px; margin-right: 24px; }
        .rp-topbar svg { width: 15px; height: 15px; color: var(--rp-gold); }
        .rp-topbar a:hover { color: var(--rp-gold-light); }
        .rp-navbar { transition: background .25s, border-color .25s;
          background: rgba(255,249,237,.95); border-bottom: 1px solid rgba(138,90,20,.18); }
        .rp-header.is-scrolled .rp-navbar { background: rgba(20,24,46,.97); border-bottom-color: rgba(234,217,179,.2); box-shadow: 0 12px 28px rgba(8,10,24,.3); }
        .rp-nav-inner { height: 82px; display: flex; align-items: center; justify-content: space-between; gap: 24px; }
        .rp-brand { display: flex; align-items: center; gap: 14px; color: var(--rp-navy-dark); }
        .rp-header.is-scrolled .rp-brand { color: #fff; }
        .rp-brand-mark { width: 50px; height: 50px; border-radius: 15px; display: grid; place-items: center;
          background: linear-gradient(145deg, #f6e7c5, var(--rp-gold)); color: var(--rp-ink);
          box-shadow: 0 4px 0 #9d8049, 0 14px 26px rgba(25,29,53,.2), inset 0 1px 0 rgba(255,255,255,.75); }
        .rp-brand-mark svg { width: 25px; height: 25px; }
        .rp-brand-copy { display: grid; line-height: 1.15; }
        .rp-brand-name { font-weight: 800; font-size: clamp(17px, 1.24vw, 22px); letter-spacing: -0.01em; }
        .rp-brand-sub { font-size: clamp(12.5px, 0.88vw, 14.5px); opacity: .68; letter-spacing: 0.04em; }
        .rp-links { display: flex; align-items: center; gap: 4px; }
        .rp-link { position: relative; background: none; border: 0; cursor: pointer; font-size: clamp(15.5px, 1.12vw, 18.5px); font-weight: 700; color: var(--rp-navy);
          padding: 12px 16px; border-radius: 12px; transition: color .2s, background .2s; }
        .rp-link::after { content: ""; position: absolute; left: 16px; right: 16px; bottom: 7px; height: 2px; border-radius: 2px;
          background: var(--rp-gold); transform: scaleX(0); transform-origin: left; transition: transform .2s ease; }
        .rp-link:hover { background: rgba(41,46,77,.07); }
        .rp-link:hover::after { transform: scaleX(1); }
        .rp-header.is-scrolled .rp-link { color: rgba(255,255,255,.88); }
        .rp-header.is-scrolled .rp-link:hover { color: #fff; background: rgba(255,255,255,.1); }
        .rp-login-btn { position: relative; overflow: hidden; display: inline-flex; align-items: center; gap: 9px; margin-left: 14px; cursor: pointer; border: 0;
          font-size: clamp(15.5px, 1.1vw, 18px); font-weight: 800; padding: 13px 22px; border-radius: 14px;
          background: linear-gradient(180deg, #f3e4c0, var(--rp-gold)); color: var(--rp-navy-dark);
          box-shadow: 0 4px 0 #9d8049, 0 12px 24px rgba(25,29,53,.18), inset 0 1px 0 rgba(255,255,255,.65); transition: transform .15s, box-shadow .15s; }
        .rp-login-btn::after { content: ""; position: absolute; inset: 0; pointer-events: none;
          background: linear-gradient(115deg, transparent 35%, rgba(255,255,255,.45) 50%, transparent 65%); transform: translateX(-120%); transition: transform .5s ease; }
        .rp-login-btn:hover { transform: translateY(2px); box-shadow: 0 2px 0 #9d8049, 0 8px 16px rgba(25,29,53,.18); }
        .rp-login-btn:hover::after { transform: translateX(120%); }
        .rp-login-btn svg { width: 18px; height: 18px; }
        .rp-toggle { display: none; width: 48px; height: 48px; border-radius: 13px; border: 1px solid rgba(41,46,77,.25);
          background: rgba(255,255,255,.72); color: var(--rp-navy-dark); cursor: pointer; place-items: center; }
        .rp-header.is-scrolled .rp-toggle { border-color: rgba(255,255,255,.24); background: rgba(255,255,255,.08); color: #fff; }

        /* Hero: grand 125%-feel login hub showcase */
        .rp-hero { position: relative; padding: 184px 0 0; color: var(--rp-ink); overflow: hidden;
          background:
            radial-gradient(860px 580px at 88% 22%, rgba(200,166,106,.4), transparent 68%),
            radial-gradient(620px 460px at 6% 88%, rgba(41,46,77,.12), transparent 72%),
            linear-gradient(155deg, #fffdf8 0%, var(--rp-cream) 52%, #f2e2bd 100%); }
        .rp-hero::before { content: ""; position: absolute; inset: 0; pointer-events: none;
          background-image: linear-gradient(rgba(138,90,20,.055) 1px, transparent 1px), linear-gradient(90deg, rgba(138,90,20,.055) 1px, transparent 1px);
          background-size: 44px 44px; mask-image: linear-gradient(to bottom, transparent, #000 30%, transparent 92%); -webkit-mask-image: linear-gradient(to bottom, transparent, #000 30%, transparent 92%); }
        .rp-bg3d { position: absolute; inset: 0; perspective: 900px; pointer-events: none; }
        .rp-floor { position: absolute; left: -20%; right: -20%; bottom: -10%; height: 55%; pointer-events: none;
          background-image: linear-gradient(rgba(138,90,20,.16) 1px, transparent 1px), linear-gradient(90deg, rgba(138,90,20,.16) 1px, transparent 1px);
          background-size: 60px 60px; transform: perspective(520px) rotateX(62deg); transform-origin: top;
          mask-image: linear-gradient(to bottom, #000, transparent 85%); -webkit-mask-image: linear-gradient(to bottom, #000, transparent 85%); }
        .rp-orb { position: absolute; border-radius: 50%; pointer-events: none; will-change: transform; animation: rp-float 9s ease-in-out infinite; }
        @keyframes rp-float { 50% { transform: translate3d(0, -14px, 0); } }

        /* Campus picture: faded skyline in the hero + framed banner in the Campus section */
        .rp-hero-photo, .rp-hero-shade { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
        .rp-hero-photo { object-fit: cover; object-position: center; }
        .rp-hero-draw { background: linear-gradient(180deg, #bfc6e0, #f6e9cc 60%, #fff8ea); }
        .rp-hero-draw svg { position: absolute; left: 0; bottom: 60px; width: 100%; height: auto; min-height: 260px; }
        .rp-hero-shade { background: linear-gradient(90deg, rgba(255,248,234,.94) 0%, rgba(255,248,234,.84) 40%, rgba(255,248,234,.32) 62%, rgba(25,29,53,.2) 100%); }
        @media (max-width: 1020px) {
          .rp-hero-shade { background: linear-gradient(180deg, rgba(255,248,234,.92) 0%, rgba(255,248,234,.82) 45%, rgba(255,248,234,.25) 100%); }
        }
        .rp-campusbanner { position: relative; margin: 0 0 28px; border-radius: 28px; overflow: hidden; min-height: 280px;
          border: 1px solid rgba(138,90,20,.35); background: #f6e9cc;
          box-shadow: 0 8px 0 var(--rp-navy-dark), 0 30px 50px rgba(25,29,53,.25); }
        .rp-campusbanner svg, .rp-campusbanner img { display: block; width: 100%; height: 100%; min-height: 280px; max-height: 420px; object-fit: cover; }
        .rp-campusbanner::after { content: ""; position: absolute; inset: 0; pointer-events: none;
          background: linear-gradient(90deg, rgba(25,29,53,.82) 0%, rgba(25,29,53,.38) 42%, transparent 70%); }
        .rp-campusbanner figcaption { position: absolute; z-index: 1; left: 32px; bottom: 28px; max-width: 440px; color: #fff;
          padding: 18px 22px; border-radius: 20px; background: rgba(25,29,53,.56); border: 1px solid rgba(234,217,179,.35);
          box-shadow: 0 16px 34px rgba(0,0,0,.28); backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px); }
        .rp-campusbanner figcaption span { font-size: clamp(12px, 0.94vw, 15px); font-weight: 800; letter-spacing: .14em; text-transform: uppercase; color: var(--rp-gold-light); }
        .rp-campusbanner figcaption b { display: block; margin-top: 6px; font-size: clamp(22px, 2.8vw, 38px); font-weight: 600; line-height: 1.15; }
        .rp-campusbanner figcaption p { margin: 8px 0 0; font-size: clamp(15px, 1.1vw, 18.5px); color: rgba(255,255,255,.86); }

        .rp-hero-grid { position: relative; z-index: 1; display: grid; grid-template-columns: .9fr 1.1fr; align-items: center; gap: clamp(36px, 4.5vw, 68px); padding-bottom: 84px; }
        .rp-pill { display: inline-flex; align-items: center; gap: 11px; padding: 8px 18px 8px 9px; border-radius: 999px;
          background: rgba(255,255,255,.9); border: 1px solid rgba(138,90,20,.3); box-shadow: 0 10px 26px rgba(41,46,77,.1);
          font-size: clamp(12.5px, 0.94vw, 15px); font-weight: 800; letter-spacing: .14em; text-transform: uppercase; }
        .rp-pill span { width: 28px; height: 28px; border-radius: 50%; display: grid; place-items: center;
          background: linear-gradient(180deg, var(--rp-gold-light), var(--rp-gold)); color: var(--rp-bronze); }
        .rp-pill svg { width: 15px; height: 15px; }
        .rp-hero h1 { margin-top: 22px; font-size: clamp(40px, 4.7vw, 76px); line-height: 1.05; font-weight: 700; color: var(--rp-navy-dark); letter-spacing: -0.025em; }
        .rp-hero h1 em { font-style: italic; color: var(--rp-bronze); background: linear-gradient(transparent 72%, rgba(200,166,106,.34) 72%); }
        .rp-hero-text { margin: 22px 0 0; max-width: 560px; font-size: clamp(18.5px, 1.38vw, 23px); line-height: 1.72; color: var(--rp-navy); }
        .rp-hero-actions { display: flex; flex-wrap: wrap; gap: 14px; margin-top: 34px; }
        .rp-hero-points { margin: 30px 0 0; padding: 0; list-style: none; display: flex; flex-wrap: wrap; gap: 12px 18px; font-size: clamp(14.5px, 1.06vw, 17.5px); font-weight: 700; color: var(--rp-navy); }
        .rp-hero-points li { display: inline-flex; align-items: center; gap: 10px;
          padding: 10px 17px 10px 10px; border-radius: 999px; background: rgba(255,250,240,.94);
          border: 1px solid rgba(138,90,20,.34); box-shadow: 0 8px 20px rgba(41,46,77,.09); }
        .rp-hero-points svg { width: 19px; height: 19px; color: #fff; background: var(--rp-bronze); border-radius: 50%; padding: 3px; box-sizing: content-box; }

        .rp-btn { display: inline-flex; align-items: center; justify-content: center; gap: 11px; padding: 17px 28px; border-radius: 16px; font-weight: 800;
          font-size: clamp(16px, 1.15vw, 19.5px); border: 0; cursor: pointer; transition: transform .15s, box-shadow .15s, background .2s; }
        .rp-btn svg { width: 20px; height: 20px; }
        .rp-page .rp-btn-navy, .rp-page a.rp-btn-navy { color: #fff; }
        .rp-page .rp-btn-gold, .rp-page a.rp-btn-gold { color: var(--rp-navy-dark); }
        .rp-page .rp-btn-ghost, .rp-page a.rp-btn-ghost { color: var(--rp-navy); }
        .rp-btn-navy { background: linear-gradient(180deg, var(--rp-navy-light), var(--rp-navy)); color: #fff; box-shadow: 0 4px 0 var(--rp-navy-dark), 0 14px 28px rgba(25,29,53,.24), inset 0 1px 0 rgba(255,255,255,.18); }
        .rp-btn-navy:hover { transform: translateY(2px); box-shadow: 0 2px 0 var(--rp-navy-dark), 0 8px 18px rgba(25,29,53,.2); }
        .rp-btn-gold { background: linear-gradient(180deg, #f5e6c3, var(--rp-gold)); color: var(--rp-navy-dark); box-shadow: 0 4px 0 #9d8049, 0 14px 26px rgba(138,90,20,.26), inset 0 1px 0 rgba(255,255,255,.65); }
        .rp-btn-gold:hover { transform: translateY(2px); box-shadow: 0 2px 0 #9d8049, 0 8px 18px rgba(138,90,20,.2); }
        .rp-btn-ghost { background: rgba(255,255,255,.94); color: var(--rp-navy); border: 1.5px solid var(--rp-gold); box-shadow: 0 8px 20px rgba(41,46,77,.07); }
        .rp-btn-ghost:hover { background: var(--rp-cream); }

        /* Tilt — smooth GPU perspective without nested blur thrash */
        .rp-tilt { --rx: 0deg; --ry: 0deg; transform: perspective(1200px) rotateX(var(--rx)) rotateY(var(--ry)); transition: transform .22s cubic-bezier(.22, 1, .36, 1); will-change: transform; }

        /* Login hub (commanding executive hero card — zero backdrop-filter lag!) */
        .rp-hub-wrap { position: relative; }
        .rp-hub-back { position: absolute; inset: 16px -16px -16px 16px; border-radius: 34px; border: 2px solid rgba(138,90,20,.42);
          background: rgba(200,166,106,.16); transform: rotate(2deg); }
        .rp-hub-back::before { content: ""; position: absolute; inset: -16px; border-radius: 42px; pointer-events: none;
          background: radial-gradient(closest-side, rgba(200,166,106,.34), transparent); }
        .rp-hub { position: relative; padding: clamp(32px, 3vw, 44px); border-radius: 34px; color: #fff; overflow: hidden;
          background: linear-gradient(155deg, rgba(46,54,88,.96) 0%, rgba(28,33,58,.97) 52%, rgba(16,20,40,.98) 100%);
          box-shadow: 0 40px 80px rgba(18,22,42,.44), 0 0 0 1px rgba(234,217,179,.46), inset 0 1px 0 rgba(255,255,255,.22), 0 0 60px rgba(200,166,106,.22); }
        .rp-hub::before { content: ""; position: absolute; left: 40px; top: 0; width: 160px; height: 5px; border-radius: 0 0 6px 6px; background: linear-gradient(90deg, var(--rp-gold-light), var(--rp-gold)); }
        .rp-hub::after { content: ""; position: absolute; inset: 0; pointer-events: none;
          background: radial-gradient(420px circle at 82% 8%, rgba(234,217,179,.16), transparent 68%); }
        .rp-hub-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 18px; margin-bottom: 28px; position: relative; z-index: 1; }
        .rp-hub h2 { font-size: clamp(32px, 2.65vw, 44px); font-weight: 700; line-height: 1.08; color: #fff; }
        .rp-hub-top p { margin: 10px 0 0; font-size: clamp(16px, 1.15vw, 19.5px); color: rgba(255,255,255,.8); }
        .rp-hub-badge { flex: none; width: 64px; height: 64px; border-radius: 19px; display: grid; place-items: center;
          background: linear-gradient(180deg, #f6e7c5, var(--rp-gold)); color: var(--rp-navy-dark);
          box-shadow: 0 4px 0 #9d8049, inset 0 1px 0 rgba(255,255,255,.68); }
        .rp-hub-badge svg { width: 29px; height: 29px; }
        .rp-hub-list { display: grid; gap: 16px; position: relative; z-index: 1; }
        .rp-role { position: relative; display: flex; align-items: center; gap: 18px; padding: 20px 22px; border-radius: 22px;
          background: rgba(255,255,255,.09); border: 1px solid rgba(255,255,255,.18);
          transform: translate3d(0, 0, 0);
          transition: transform .2s cubic-bezier(.22, 1, .36, 1), background .18s ease, border-color .18s ease; }
        .rp-role::before { content: ""; position: absolute; left: 0; top: 16px; bottom: 16px; width: 3.5px; border-radius: 3px;
          background: var(--rp-gold); opacity: 0; transition: opacity .18s ease; }
        .rp-role:hover { transform: translate3d(6px, 0, 0); background: rgba(255,255,255,.15); border-color: var(--rp-gold-light); }
        .rp-role:hover::before { opacity: 1; }
        .rp-role-icon { flex: none; width: 60px; height: 60px; border-radius: 17px; display: grid; place-items: center;
          background: linear-gradient(180deg, #f6e7c5, var(--rp-gold)); color: var(--rp-navy-dark);
          box-shadow: 0 4px 0 #9d8049, inset 0 1px 0 rgba(255,255,255,.65); }
        .rp-role-icon svg { width: 27px; height: 27px; }
        .rp-role-copy { flex: 1; min-width: 0; }
        .rp-role-copy b { display: block; font-size: clamp(20px, 1.44vw, 24.5px); font-weight: 700; }
        .rp-role-copy span { display: block; margin-top: 4px; font-size: clamp(14.5px, 1.05vw, 17px); line-height: 1.5; color: rgba(255,255,255,.78); }
        .rp-role-go { flex: none; width: 44px; height: 44px; border-radius: 50%; display: grid; place-items: center;
          background: var(--rp-gold); color: var(--rp-navy-dark); box-shadow: 0 6px 16px rgba(0,0,0,.24); transition: transform .2s cubic-bezier(.22, 1, .36, 1); }
        .rp-role:hover .rp-role-go { transform: rotate(45deg); }
        .rp-role-go svg { width: 20px; height: 20px; }
        .rp-hub-foot { position: relative; z-index: 1; margin-top: 24px; padding-top: 18px; border-top: 1px solid rgba(255,255,255,.18);
          display: flex; align-items: center; justify-content: space-between; gap: 14px; flex-wrap: wrap; font-size: clamp(14px, 1.02vw, 17px); font-weight: 700; color: var(--rp-gold-light); }
        .rp-hub-foot span { display: inline-flex; align-items: center; gap: 9px; }
        .rp-hub-foot svg { width: 18px; height: 18px; }
        .rp-hub-foot button { background: none; border: 0; padding: 0; color: #fff; font-weight: 700; font-size: inherit; cursor: pointer; text-decoration: underline; text-underline-offset: 4px; }

        /* Notice strip (navy / gold / cream only) */
        .rp-ticker { position: relative; z-index: 1; display: flex; align-items: stretch; background: var(--rp-navy-dark); color: var(--rp-cream); border-top: 4px solid var(--rp-gold); }
        .rp-ticker-label { flex: none; display: flex; align-items: center; gap: 11px; padding: 0 34px;
          background: linear-gradient(180deg, #f5e6c3, var(--rp-gold)); color: var(--rp-ink); font-weight: 800; font-size: clamp(16px, 1.15vw, 19.5px); }
        .rp-ticker-label svg { width: 20px; height: 20px; }
        .rp-ticker-view { flex: 1; overflow: hidden; cursor: grab; touch-action: pan-y; user-select: none; -webkit-user-select: none;
          mask-image: linear-gradient(90deg, transparent, #000 4%, #000 96%, transparent); -webkit-mask-image: linear-gradient(90deg, transparent, #000 4%, #000 96%, transparent); }
        .rp-ticker-view:active { cursor: grabbing; }
        .rp-ticker-track { display: flex; width: max-content; will-change: transform; }
        .rp-ticker-item { display: inline-flex; align-items: center; gap: 13px; padding: 23px 38px; background: none; border: 0; color: var(--rp-cream); font-size: clamp(17px, 1.22vw, 21px); font-weight: 700; cursor: pointer; white-space: nowrap; }
        .rp-ticker-item::before { content: ""; width: 9px; height: 9px; border-radius: 50%; background: var(--rp-gold); flex: none; }
        .rp-ticker-item:hover { color: var(--rp-gold-light); text-decoration: underline; text-underline-offset: 4px; }
        .rp-ticker-btn { flex: none; width: 58px; display: grid; place-items: center; background: rgba(234,217,179,.08); border: 0; border-left: 1px solid rgba(234,217,179,.22); color: var(--rp-gold-light); cursor: pointer; transition: background .2s, color .2s; }
        .rp-ticker-btn:hover { background: var(--rp-gold); color: var(--rp-navy-dark); }
        .rp-ticker-btn svg { width: 22px; height: 22px; }

        /* Stats band */
        .rp-stats { padding: 0; background: linear-gradient(90deg, var(--rp-navy-dark) 0%, var(--rp-navy) 55%, var(--rp-navy-light) 100%);
          color: #fff; position: relative; overflow: hidden; border-block: 4px solid var(--rp-gold); }
        .rp-stats::before { content: ""; position: absolute; inset: 0; pointer-events: none;
          background: radial-gradient(rgba(234,217,179,.12) 1.2px, transparent 1.4px) 0 0 / 22px 22px; }
        .rp-stats-grid { position: relative; display: grid; grid-template-columns: repeat(4, 1fr); }
        .rp-stat { display: flex; align-items: center; gap: 22px; padding: 48px 28px; border-left: 1px solid rgba(255,255,255,.15); }
        .rp-stat:first-child { border-left: 0; }
        .rp-stat-icon { flex: none; width: 66px; height: 66px; border-radius: 19px; display: grid; place-items: center;
          background: linear-gradient(180deg, #f6e7c5, var(--rp-gold)); color: var(--rp-navy-dark);
          box-shadow: 0 4px 0 #9d8049, inset 0 1px 0 rgba(255,255,255,.68); }
        .rp-stat-icon svg { width: 29px; height: 29px; }
        .rp-stat b { display: block; font-size: clamp(42px, 3.2vw, 56px); line-height: 1; font-weight: 700; color: var(--rp-gold-light); }
        .rp-stat div > span { display: block; margin-top: 8px; font-size: clamp(15px, 1.08vw, 18.5px); color: rgba(255,255,255,.84); font-weight: 600; }

        /* Services: spacious bento grid */
        .rp-services { background:
          radial-gradient(rgba(138,90,20,.16) 1.2px, transparent 1.4px) 0 0 / 24px 24px,
          linear-gradient(180deg, #fff 0%, var(--rp-cream) 100%); }
        .rp-bento { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 26px; }
        .rp-span2 { grid-column: span 2; }
        .rp-bento .rp-reveal, .rp-bento .rp-tilt { height: 100%; }
        .rp-bcard { position: relative; display: flex; flex-direction: column; align-items: flex-start; width: 100%; height: 100%; min-height: 256px;
          padding: 32px; text-align: left; cursor: pointer; color: var(--rp-navy-dark); background: rgba(255,255,255,.96); border: 1px solid var(--rp-border); border-radius: 28px; overflow: hidden;
          box-shadow: 0 2px 0 var(--rp-border), 0 22px 44px rgba(41,46,77,.09), inset 0 1px 0 #fff; transition: transform .25s, box-shadow .25s, border-color .25s; }
        .rp-bcard:hover { transform: translateY(-5px); }
        .rp-bcard::before { content: ""; position: absolute; left: 0; right: 0; top: 0; height: 5px; background: linear-gradient(90deg, var(--rp-gold-light), var(--tone)); }
        .rp-bcard > * { position: relative; z-index: 1; }
        .rp-bcard:hover { border-color: var(--tone); box-shadow: 0 2px 0 var(--tone), 0 30px 52px rgba(41,46,77,.16); }
        .rp-bcard-icon { width: 60px; height: 60px; border-radius: 17px; display: grid; place-items: center; margin-bottom: 20px; background: var(--tone-bg); color: var(--tone); transform: translateZ(36px); transition: background .2s, color .2s; }
        .rp-bcard:hover .rp-bcard-icon { background: var(--tone); color: #fff; }
        .rp-bcard-icon svg { width: 28px; height: 28px; }
        .rp-bcard h3 { font-size: clamp(22px, 1.56vw, 27px); font-weight: 700; color: var(--rp-navy-dark); transform: translateZ(22px); }
        .rp-bcard p { margin: 9px 0 18px; font-size: clamp(15.5px, 1.12vw, 18.5px); line-height: 1.6; color: var(--rp-muted); }
        .rp-bcard-more { margin-top: auto; display: inline-flex; align-items: center; gap: 7px; font-size: clamp(15px, 1.05vw, 17.5px); font-weight: 800; color: var(--tone); }
        .rp-bcard-more svg { width: 18px; height: 18px; transition: transform .2s; }
        .rp-bcard:hover .rp-bcard-more svg { transform: translateX(4px); }
        .rp-bcard.is-big { min-height: 360px; padding: 40px; }
        .rp-bcard.is-big::before { display: none; }
        .rp-bcard.is-big h3 { font-size: clamp(32px, 2.4vw, 42px); }
        .rp-bcard.is-big p { font-size: clamp(17px, 1.24vw, 21px); margin-bottom: 22px; }
        .rp-bcard-points { list-style: none; margin: 0 0 26px; padding: 0; display: grid; gap: 11px; font-size: clamp(15.5px, 1.12vw, 18.5px); font-weight: 600; }
        .rp-bcard-points li { display: flex; align-items: center; gap: 10px; }
        .rp-bcard-points svg { width: 18px; height: 18px; flex: none; }
        .rp-bcard .rp-bcard-ghost { position: absolute; z-index: 0; right: -20px; bottom: -26px; width: 230px; height: 230px; opacity: .09; stroke-width: 1.1; }
        .rp-bcard.is-navy { background: linear-gradient(150deg, var(--rp-navy-light) 0%, var(--rp-navy-dark) 100%); border-color: rgba(234,217,179,.22); color: #fff;
          box-shadow: 0 6px 0 var(--rp-navy-dark), 0 34px 60px rgba(25,29,53,.36), inset 0 1px 0 rgba(255,255,255,.16); }
        .rp-bcard.is-navy h3 { color: #fff; }
        .rp-bcard.is-navy p { color: rgba(255,255,255,.82); }
        .rp-bcard.is-navy .rp-bcard-icon, .rp-bcard.is-navy:hover .rp-bcard-icon { background: linear-gradient(180deg, #f6e7c5, var(--rp-gold)); color: var(--rp-navy-dark); box-shadow: 0 4px 0 #9d8049; }
        .rp-bcard.is-navy .rp-bcard-points svg, .rp-bcard.is-navy .rp-bcard-more { color: var(--rp-gold-light); }
        .rp-bcard.is-gold { background: linear-gradient(150deg, #fdf6e3 0%, var(--rp-gold-light) 65%, #dcc28a 100%); border-color: rgba(138,90,20,.32);
          box-shadow: 0 6px 0 #b79a60, 0 34px 58px rgba(138,90,20,.24), inset 0 1px 0 rgba(255,255,255,.7); }
        .rp-bcard.is-gold p { color: #544927; }
        .rp-bcard.is-gold .rp-bcard-icon, .rp-bcard.is-gold:hover .rp-bcard-icon { background: var(--rp-navy); color: var(--rp-gold-light); box-shadow: 0 4px 0 var(--rp-navy-dark); }
        .rp-bcard.is-gold .rp-bcard-points svg { color: var(--rp-bronze); }
        .rp-bcard.is-gold .rp-bcard-more { color: var(--rp-navy); }
        .rp-cta-tile { height: 100%; min-height: 256px; padding: 38px; border-radius: 28px; display: flex; flex-direction: column; align-items: flex-start; justify-content: center; gap: 6px;
          background: linear-gradient(150deg, rgba(255,253,247,.96), rgba(247,236,211,.94)); border: 2px dashed rgba(138,90,20,.52); color: var(--rp-navy-dark);
          box-shadow: inset 0 0 0 8px rgba(255,255,255,.55); }
        .rp-cta-tile h3 { font-size: clamp(28px, 2.1vw, 36px); font-weight: 700; }
        .rp-cta-tile p { margin: 10px 0 22px; font-size: clamp(16.5px, 1.18vw, 20px); line-height: 1.65; color: var(--rp-muted); max-width: 420px; }

        /* Portals */
        .rp-portals { background: linear-gradient(170deg, var(--rp-navy) 0%, var(--rp-navy-dark) 100%); color: #fff; overflow: hidden; }
        .rp-portals::before { content: ""; position: absolute; inset: 0; pointer-events: none;
          background: radial-gradient(620px 360px at 90% 0%, rgba(200,166,106,.26), transparent 70%), radial-gradient(rgba(234,217,179,.09) 1.2px, transparent 1.4px) 0 0 / 26px 26px; }
        .rp-portals .rp-eyebrow { color: var(--rp-gold-light); }
        .rp-portals .rp-head h2 { color: #fff; }
        .rp-portals .rp-head p { color: rgba(255,255,255,.78); }
        .rp-portal-grid { position: relative; display: grid; grid-template-columns: repeat(3, 1fr); gap: 30px; }
        .rp-portal { position: relative; display: flex; flex-direction: column; height: 100%; min-height: 440px; padding: 38px; border-radius: 32px;
          background: linear-gradient(160deg, rgba(255,255,255,.15), rgba(255,255,255,.04)); border: 1px solid rgba(255,255,255,.22);
          box-shadow: 0 38px 72px rgba(6,8,20,.48), inset 0 1px 0 rgba(255,255,255,.18); overflow: hidden; }
        .rp-portal::before { content: ""; position: absolute; inset: 0; pointer-events: none; opacity: 0; transition: opacity .25s;
          background: radial-gradient(300px circle at var(--gx, 50%) var(--gy, 0%), rgba(234,217,179,.3), transparent 70%); }
        .rp-portal::after { content: ""; position: absolute; left: 36px; top: 0; width: 100px; height: 5px; border-radius: 0 0 6px 6px; background: linear-gradient(90deg, var(--rp-gold-light), var(--rp-gold)); }
        .rp-tilt:hover .rp-portal::before { opacity: 1; }
        .rp-portals.is-flash .rp-portal { animation: rp-flash 1.1s ease-out 2; }
        @keyframes rp-flash { 50% { border-color: var(--rp-gold-light); box-shadow: 0 0 0 4px rgba(234,217,179,.38), 0 34px 66px rgba(8,10,24,.48); } }
        .rp-portal-top { display: flex; align-items: center; justify-content: space-between; gap: 14px; margin-bottom: 26px; }
        .rp-portal-icon { width: 70px; height: 70px; border-radius: 21px; display: grid; place-items: center;
          background: linear-gradient(180deg, #f6e7c5, var(--rp-gold)); color: var(--rp-navy-dark);
          box-shadow: 0 5px 0 #9d8049, inset 0 1px 0 rgba(255,255,255,.68); transform: translateZ(50px); }
        .rp-portal-icon svg { width: 32px; height: 32px; }
        .rp-portal-chip { padding: 7px 15px; border-radius: 999px; border: 1px solid rgba(234,217,179,.55); color: var(--rp-gold-light); font-size: clamp(12px, 0.9vw, 14.5px); font-weight: 800; letter-spacing: .16em; text-transform: uppercase; }
        .rp-portal-num { position: absolute; right: 28px; top: 106px; font-size: clamp(100px, 7.6vw, 136px); line-height: 1; font-weight: 700; color: rgba(234,217,179,.08); pointer-events: none; }
        .rp-portal h3 { font-size: clamp(27px, 2vw, 35px); font-weight: 700; transform: translateZ(30px); }
        .rp-portal p { margin: 12px 0 20px; font-size: clamp(16px, 1.15vw, 19px); line-height: 1.65; color: rgba(255,255,255,.8); }
        .rp-portal ul { margin: 0 0 26px; padding: 0; list-style: none; display: grid; gap: 10px; font-size: clamp(15px, 1.06vw, 18px); font-weight: 600; color: rgba(255,255,255,.92); }
        .rp-portal li { display: flex; align-items: center; gap: 10px; }
        .rp-portal li svg { width: 18px; height: 18px; color: var(--rp-gold-light); flex: none; }
        .rp-portal-go { margin-top: auto; display: flex; align-items: center; justify-content: space-between; padding: 17px 20px; border-radius: 16px;
          background: linear-gradient(180deg, #f6e7c5, var(--rp-gold)); color: var(--rp-navy-dark); font-weight: 800; font-size: clamp(16px, 1.12vw, 19px); box-shadow: 0 4px 0 #9d8049, inset 0 1px 0 rgba(255,255,255,.65); }
        .rp-portal-go svg { width: 22px; height: 22px; transition: transform .2s; }
        .rp-portal:hover .rp-portal-go svg { transform: translate(3px, -3px); }
        .rp-steps { position: relative; display: grid; grid-template-columns: repeat(3, 1fr); gap: 26px; margin-top: 58px; }
        .rp-step { position: relative; display: flex; align-items: flex-start; gap: 18px; padding: 26px 28px; border-radius: 24px;
          background: rgba(255,255,255,.07); border: 1px dashed rgba(234,217,179,.48); }
        .rp-step-n { flex: none; width: 52px; height: 52px; border-radius: 50%; display: grid; place-items: center; font-size: clamp(22px, 1.6vw, 27px); font-weight: 700;
          background: linear-gradient(180deg, #f6e7c5, var(--rp-gold)); color: var(--rp-navy-dark); box-shadow: 0 4px 0 #9d8049; }
        .rp-step b { display: block; font-size: clamp(19px, 1.35vw, 23px); font-weight: 700; color: #fff; }
        .rp-step em { display: block; margin-top: 5px; font-style: normal; font-size: clamp(15px, 1.06vw, 17.5px); line-height: 1.58; color: rgba(255,255,255,.78); }

        /* Campus */
        .rp-campus { background: linear-gradient(180deg, var(--rp-cream) 0%, #fff 100%); }
        .rp-campusbanner { position: relative; margin: 0 0 34px; border-radius: 32px; overflow: hidden; min-height: 360px;
          border: 1px solid rgba(138,90,20,.36); background: #f6e9cc;
          box-shadow: 0 6px 0 var(--rp-navy-dark), 0 34px 58px rgba(25,29,53,.26); }
        .rp-campusbanner svg, .rp-campusbanner img { display: block; width: 100%; height: 100%; min-height: 360px; max-height: 490px; object-fit: cover; }
        .rp-campusbanner figcaption { position: absolute; z-index: 1; left: 38px; bottom: 34px; max-width: 500px; color: #fff;
          padding: 24px 28px; border-radius: 24px; background: rgba(20,24,46,.82); border: 1px solid rgba(234,217,179,.4);
          box-shadow: 0 20px 40px rgba(0,0,0,.3); }
        .rp-campusbanner figcaption span { font-size: clamp(12.5px, 0.96vw, 15.5px); font-weight: 800; letter-spacing: .16em; text-transform: uppercase; color: var(--rp-gold-light); }
        .rp-campusbanner figcaption b { display: block; margin-top: 8px; font-size: clamp(26px, 3vw, 44px); font-weight: 700; line-height: 1.12; }
        .rp-campusbanner figcaption p { margin: 10px 0 0; font-size: clamp(16.5px, 1.18vw, 20px); color: rgba(255,255,255,.88); }

        .rp-tiles { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 26px; }
        .rp-tiles .rp-reveal, .rp-tiles .rp-tilt { height: 100%; }
        .rp-tile { position: relative; display: flex; flex-direction: column; align-items: flex-start; width: 100%; height: 100%; min-height: 256px; padding: 32px;
          text-align: left; cursor: pointer; border-radius: 28px; overflow: hidden; border: 1px solid var(--rp-border); background: #fff; color: var(--rp-navy-dark);
          box-shadow: 0 2px 0 var(--rp-border), 0 22px 44px rgba(41,46,77,.09); transition: transform .25s, box-shadow .25s, border-color .25s; }
        .rp-tile::after { content: ""; position: absolute; left: 0; right: 0; top: 0; height: 5px; background: linear-gradient(90deg, var(--rp-gold-light), var(--tone)); }
        .rp-tile:hover { transform: translateY(-5px); }
        .rp-tile > * { position: relative; z-index: 1; }
        .fx-photo { display: grid; place-items: center; align-self: stretch; height: 196px; margin: -32px -32px 24px; overflow: hidden;
          background: linear-gradient(135deg, var(--rp-navy-light), var(--rp-gold)); color: rgba(234,217,179,.55); }
        .fx-photo-fallback { width: 48px; height: 48px; }
        .rp-tile-num { position: absolute !important; z-index: 0 !important; right: 24px; top: 200px; font-size: clamp(78px, 5.8vw, 104px); line-height: 1; font-weight: 700; opacity: .1; pointer-events: none; }
        .rp-tile-icon { width: 60px; height: 60px; border-radius: 18px; display: grid; place-items: center; margin-bottom: 20px; transform: translateZ(36px); }
        .rp-tile-icon svg { width: 28px; height: 28px; }
        .rp-tile h3 { font-size: clamp(24px, 1.75vw, 31px); font-weight: 700; transform: translateZ(22px); }
        .rp-tile p { margin: 8px 0 18px; font-size: clamp(15.5px, 1.12vw, 18.5px); line-height: 1.6; }
        .rp-tile-more { margin-top: auto; display: inline-flex; align-items: center; gap: 7px; font-size: clamp(15px, 1.05vw, 17.5px); font-weight: 800; }
        .rp-tile-more svg { width: 18px; height: 18px; transition: transform .2s; }
        .rp-tile:hover .rp-tile-more svg { transform: translate(3px, -3px); }
        .rp-tile.is-paper .rp-tile-icon { background: var(--tone-bg); color: var(--tone); }
        .rp-tile.is-paper p { color: var(--rp-muted); }
        .rp-tile.is-paper .rp-tile-more { color: var(--tone); }
        .rp-tile.is-paper:hover { border-color: var(--tone); box-shadow: 0 2px 0 var(--tone), 0 28px 48px rgba(41,46,77,.16); }
        .rp-tile.is-navy { background: linear-gradient(150deg, var(--rp-navy-light) 0%, var(--rp-navy-dark) 100%); border-color: rgba(234,217,179,.22); color: #fff;
          box-shadow: 0 5px 0 var(--rp-navy-dark), 0 28px 46px rgba(25,29,53,.32); }
        .rp-tile.is-navy .rp-tile-icon { background: linear-gradient(180deg, #f6e7c5, var(--rp-gold)); color: var(--rp-navy-dark); box-shadow: 0 4px 0 #9d8049; }
        .rp-tile.is-navy p { color: rgba(255,255,255,.8); }
        .rp-tile.is-navy .rp-tile-more { color: var(--rp-gold-light); }
        .rp-tile.is-gold { background: linear-gradient(150deg, #fdf6e3 0%, var(--rp-gold-light) 70%, #dcc28a 100%); border-color: rgba(138,90,20,.32);
          box-shadow: 0 5px 0 #b79a60, 0 28px 46px rgba(138,90,20,.22); }
        .rp-tile.is-gold .rp-tile-icon { background: var(--rp-navy); color: var(--rp-gold-light); box-shadow: 0 4px 0 var(--rp-navy-dark); }
        .rp-tile.is-gold p { color: #544927; }
        .rp-tile.is-gold .rp-tile-more { color: var(--rp-navy); }

        /* Help banner + footer */
        .rp-contact { padding: 0 0 92px; background: #fff; }
        .rp-banner { position: relative; display: flex; align-items: center; justify-content: space-between; gap: 36px; padding: 56px 60px; border-radius: 34px; overflow: hidden;
          background: radial-gradient(480px 260px at 88% 0%, rgba(200,166,106,.32), transparent 70%), linear-gradient(120deg, var(--rp-navy) 0%, var(--rp-navy-light) 100%);
          color: #fff; box-shadow: 0 8px 0 var(--rp-navy-dark), 0 40px 68px rgba(25,29,53,.32), inset 0 1px 0 rgba(255,255,255,.16); }
        .rp-banner h2 { font-size: clamp(28px, 3vw, 46px); font-weight: 700; }
        .rp-banner p { margin: 12px 0 0; color: rgba(255,255,255,.84); font-size: clamp(17.5px, 1.26vw, 21.5px); line-height: 1.65; max-width: 580px; }
        .rp-banner-actions { display: flex; flex-wrap: wrap; gap: 14px; position: relative; z-index: 1; }
        .rp-footer { background: var(--rp-navy-dark); color: rgba(255,255,255,.76); padding: 78px 0 32px; border-top: 5px solid var(--rp-gold); }
        .rp-footer .rp-brand { color: #fff; }
        .rp-footer-main { display: grid; grid-template-columns: 1.4fr 1fr 1fr 1.2fr; gap: 48px; }
        .rp-footer-main > div > p { max-width: 380px; font-size: clamp(15.5px, 1.1vw, 18.5px); line-height: 1.75; margin: 20px 0 0; }
        .rp-footer-col { display: grid; gap: 12px; align-content: start; font-size: clamp(15.5px, 1.1vw, 18.5px); }
        .rp-footer-col h4 { margin: 0 0 8px; color: #fff; font-size: clamp(16.5px, 1.18vw, 20px); }
        .rp-footer-col a, .rp-footer-col button { background: none; border: 0; padding: 0; font: inherit; color: inherit; cursor: pointer; text-align: left; }
        .rp-footer-col a:hover, .rp-footer-col button:hover { color: var(--rp-gold-light); }
        .rp-footer-col .rp-line { display: flex; gap: 11px; align-items: flex-start; line-height: 1.55; }
        .rp-footer-col .rp-line svg { flex: none; width: 18px; height: 18px; margin-top: 4px; color: var(--rp-gold); }
        .rp-footer-bottom { margin-top: 48px; padding-top: 26px; border-top: 1px solid rgba(255,255,255,.14); font-size: clamp(14.5px, 1vw, 17px); }

        /* Floating dock */
        .rp-dock { position: fixed; right: 24px; bottom: 24px; z-index: 55; display: grid; gap: 12px; justify-items: end; }
        .rp-dock button { display: inline-flex; align-items: center; gap: 9px; border: 0; cursor: pointer; font-weight: 800; font-size: clamp(15px, 1.08vw, 18px); border-radius: 16px; padding: 14px 20px; transition: transform .15s, box-shadow .15s, opacity .25s; }
        .rp-dock-login { background: linear-gradient(180deg, #f5e6c3, var(--rp-gold)); color: var(--rp-navy-dark); box-shadow: 0 4px 0 #9d8049, 0 16px 30px rgba(0,0,0,.3), inset 0 1px 0 rgba(255,255,255,.65); }
        .rp-dock-login:hover { transform: translateY(2px); box-shadow: 0 2px 0 #9d8049, 0 8px 16px rgba(0,0,0,.3); }
        .rp-dock-top { background: var(--rp-navy); color: #fff; width: 54px; height: 54px; justify-content: center; padding: 0 !important; box-shadow: 0 4px 0 var(--rp-navy-dark), 0 16px 30px rgba(0,0,0,.28); opacity: 0; pointer-events: none; }
        .rp-dock-top.is-on { opacity: 1; pointer-events: auto; }
        .rp-dock svg { width: 20px; height: 20px; }

        /* Modal (generous executive proportions, zero CSS zoom hack) */
        .rp-modal-back { position: fixed; inset: 0; z-index: 100; display: grid; place-items: center; padding: 24px; background: rgba(15,18,38,.74); animation: rp-fade .22s ease; perspective: 1200px; }
        @keyframes rp-fade { from { opacity: 0; } }
        .rp-modal { position: relative; width: min(650px, 100%); max-height: calc(100dvh - 48px); overflow: auto; padding: 40px; border-radius: 32px;
          background: linear-gradient(180deg, #fff 0%, var(--rp-cream) 100%);
          border-top: 7px solid var(--tone); box-shadow: 0 56px 110px rgba(0,0,0,.48); animation: rp-pop .45s cubic-bezier(.2,.8,.2,1); color: var(--rp-text); }
        @keyframes rp-pop { from { opacity: 0; transform: rotateX(22deg) translateY(40px) scale(.92); } }
        .rp-modal-x { position: absolute; top: 18px; right: 18px; width: 44px; height: 44px; border-radius: 14px; border: 0; background: var(--rp-bg); color: var(--rp-navy); cursor: pointer; display: grid; place-items: center; }
        .rp-modal-x:hover { background: var(--tone-bg); color: var(--tone); }
        .rp-modal-head { display: flex; align-items: center; gap: 18px; padding-right: 44px; }
        .rp-modal-icon { flex: none; width: 68px; height: 68px; border-radius: 21px; display: grid; place-items: center; background: var(--tone); color: #fff;
          box-shadow: 0 5px 0 rgba(0,0,0,.2), inset 0 1px 0 rgba(255,255,255,.35); }
        .rp-modal-icon svg { width: 32px; height: 32px; }
        .rp-modal-tag { display: inline-block; margin-bottom: 5px; padding: 4px 12px; border-radius: 999px; background: var(--tone-bg); color: var(--tone); font-size: 12.5px; font-weight: 800; letter-spacing: .08em; text-transform: uppercase; }
        .rp-modal h3 { font-size: clamp(27px, 2.2vw, 36px); font-weight: 700; color: var(--rp-navy-dark); line-height: 1.15; }
        .rp-modal-image { position: relative; display: grid; place-items: center; margin: 22px 0 6px; border-radius: 20px; overflow: hidden; min-height: 210px;
          border: 1px solid rgba(138,90,20,.28); background: linear-gradient(135deg, var(--rp-navy-light), var(--rp-gold)); color: rgba(234,217,179,.55); box-shadow: 0 16px 34px rgba(25,29,53,.18); }
        .rp-modal-image img { display: block; width: 100%; height: 228px; object-fit: cover; }
        .rp-modal-image::after { content: ""; position: absolute; inset: 0; pointer-events: none;
          background: linear-gradient(180deg, transparent 58%, rgba(25,29,53,.18)); }
        .rp-modal-intro { margin: 18px 0 16px; font-size: clamp(17px, 1.24vw, 20.5px); line-height: 1.72; color: var(--rp-muted); }
        .rp-modal-list { margin: 0; padding: 0; list-style: none; display: grid; gap: 12px; }
        .rp-modal-list li { display: flex; align-items: flex-start; gap: 12px; padding: 14px 16px; border-radius: 15px; background: var(--tone-bg); font-size: clamp(15.5px, 1.1vw, 18.5px); font-weight: 600; color: var(--rp-navy-dark); line-height: 1.48; }
        .rp-modal-list svg { flex: none; margin-top: 3px; color: var(--tone); }
        .rp-modal-actions { display: flex; flex-wrap: wrap; gap: 14px; margin-top: 28px; }

        @media (max-width: 1020px) {
          .rp-toggle { display: grid; }
          .rp-links {
            position: absolute; top: 100%; left: 0; right: 0;
            flex-direction: column; align-items: stretch; gap: 4px;
            padding: 14px 24px 22px;
            background: #191d35;
            border-top: 1px solid rgba(255,255,255,.14);
            display: none;
            z-index: 100;
          }
          .rp-links.is-open { display: flex; }
          .rp-links .rp-link, .rp-links a.rp-link, .rp-links button.rp-link {
            display: flex; align-items: center; width: 100%; text-align: left;
            padding: 14px; border-radius: 10px; color: #fff; font-size: 16px; font-weight: 700;
          }
          .rp-links .rp-link::after { display: none; }
          .rp-links .rp-link:hover { color: var(--rp-gold-light); background: rgba(255,255,255,.12); }
          .rp-login-btn { margin: 8px 0 0; justify-content: center; }
          .rp-topbar-in .rp-hide-sm { display: none; }
          .rp-hero { padding-top: 140px; }
          .rp-hero-grid { grid-template-columns: 1fr; gap: 44px; }
          .rp-stats-grid { grid-template-columns: repeat(2, 1fr); }
          .rp-stat:nth-child(3) { border-left: 0; }
          .rp-bento { grid-template-columns: repeat(2, minmax(0, 1fr)); }
          .rp-tiles, .rp-portal-grid { grid-template-columns: 1fr 1fr; }
          .rp-steps { grid-template-columns: 1fr; }
          .rp-footer-main { grid-template-columns: 1fr 1fr; }
          .rp-banner { flex-direction: column; align-items: flex-start; padding: 32px 26px; }
        }
        @media (max-width: 640px) {
          .rp-container { width: min(1200px, calc(100% - 32px)); }
          .rp-section { padding: 56px 0; }
          .rp-bento, .rp-tiles, .rp-portal-grid { grid-template-columns: 1fr; }
          .rp-span2 { grid-column: auto; }
          .rp-bcard.is-big { min-height: 0; padding: 26px; }
          .rp-hub { padding: 24px 20px; }
          .rp-hub h2 { font-size: clamp(24px, 6vw, 32px); }
          .rp-brand-sub { display: none; }
          .rp-topbar { display: none; }
          .rp-hero { padding-top: 104px; }
          .rp-footer-main { grid-template-columns: 1fr; }
          .rp-ticker-label span { display: none; }
          .rp-stat { padding: 20px 14px; gap: 10px; }
          .rp-stat b { font-size: clamp(26px, 7vw, 34px); }
          .rp-stat-icon { width: 44px; height: 44px; }
          .rp-dock-login span { display: none; }
          .rp-campusbanner figcaption { left: 18px; bottom: 18px; right: 18px; }
          .rp-modal { padding: 26px 20px; }
          .rp-modal-image img { height: 168px; }
        }
        @media (prefers-reduced-motion: reduce) {
          .rp-orb, .rp-hub-back::before, .rp-portals.is-flash .rp-portal { animation: none; }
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

            <nav className={`rp-links${menuOpen ? " is-open" : ""}`} aria-label="Main navigation">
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
        <div ref={progressRef} className="rp-progress" />
      </header>

      <main>
        {/* ---------------- Hero: login hub gets the spotlight ---------------- */}
        <section id="home" className="rp-hero">
          <div className="rp-bg3d" aria-hidden="true">
            <div className="rp-floor" />
            <div className="rp-orb" style={{ width: 140, height: 140, left: "44%", top: "18%", background: "radial-gradient(circle at 30% 30%, #fff, rgba(41,46,77,.25))" }} />
            <div className="rp-orb" style={{ width: 90, height: 90, left: "6%", top: "58%", animationDelay: "-3s", background: "radial-gradient(circle at 30% 30%, #fff, rgba(200,166,106,.4))" }} />
          </div>

          {/* Drawn campus underneath (shown while loading or if the photo fails), photo on top */}
          <div className="rp-hero-photo rp-hero-draw" aria-hidden="true">
            <CampusScene />
          </div>
          {!heroFailed && (
            <img className="rp-hero-photo" src={HERO_PHOTO} alt="" onError={() => setHeroFailed(true)} />
          )}
          <div className="rp-hero-shade" aria-hidden="true" />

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

        {/* ---------------- Stats band ---------------- */}
        <section className="rp-stats" aria-label="Institute highlights">
          <div className="rp-container">
            <div className="rp-stats-grid">
              {stats.map(({ to, suffix, label, icon: Icon }, i) => (
                <div className="rp-stat" key={label}
                  {...clickable(() => (statTargets[i].startsWith("/") ? (navigate(statTargets[i]), window.scrollTo(0, 0)) : go(statTargets[i])))}>
                  <span className="rp-stat-icon"><Icon /></span>
                  <div>
                    <b><CountUp to={to} suffix={suffix} /></b>
                    <span>{label}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ---------------- Services: bento grid ---------------- */}
        <section id="services" className="rp-section rp-services">
          <div className="rp-container">
            <Reveal className="rp-head">
              <span className="rp-eyebrow"><Sparkles /> Digital campus</span>
              <h2>Everything you need, one tap away</h2>
              <p>Select any service to see what it covers and how the portal helps.</p>
            </Reveal>
            <div className="rp-bento">
              {services.map((s, i) => {
                const Icon = s.icon;
                const big = i < 2;
                return (
                  <Reveal key={s.title} delay={(i % 4) * 70} className={big ? "rp-span2" : ""}>
                    <Tilt max={big ? 5 : 9}>
                      <button type="button"
                        className={`rp-bcard rp-tone-${s.tone}${big ? ` is-big ${i === 0 ? "is-navy" : "is-gold"}` : ""}`}
                        onClick={() => setModal(s)}>
                        {big && <Icon className="rp-bcard-ghost" aria-hidden="true" />}
                        <span className="rp-bcard-icon"><Icon /></span>
                        <h3>{s.title}</h3>
                        <p>{s.short}</p>
                        {big && (
                          <ul className="rp-bcard-points">
                            {s.points.map((p) => (<li key={p}><Check />{p}</li>))}
                          </ul>
                        )}
                        <span className="rp-bcard-more">Learn more <ArrowRight /></span>
                      </button>
                    </Tilt>
                  </Reveal>
                );
              })}
              <Reveal className="rp-span2" delay={140}>
                <div className="rp-cta-tile">
                  <h3>Ready to dive in?</h3>
                  <p>Sign in to see your results, attendance, records and notices in one place.</p>
                  <button type="button" className="rp-btn rp-btn-navy" onClick={() => go("portals")}>Sign in <ArrowRight /></button>
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        {/* ---------------- Login section (target of the Login button) ---------------- */}
        <section id="portals" className={`rp-section rp-portals${flash ? " is-flash" : ""}`}>
          <div className="rp-container" style={{ position: "relative" }}>
            <Reveal className="rp-head">
              <span className="rp-eyebrow"><Lock /> Secure sign in</span>
              <h2>Sign in to your portal</h2>
              <p>Choose the portal that matches your role. Each one takes you to its own secure login.</p>
            </Reveal>
            <div className="rp-portal-grid" id="portal-cards">
              {roles.map(({ role, title, to, icon: Icon, tone, description, perks }, i) => (
                <Reveal key={role} delay={i * 110}>
                  <Tilt max={9}>
                    <Link to={to} className={`rp-portal rp-tone-${tone}`}>
                      <span className="rp-portal-num" aria-hidden="true">0{i + 1}</span>
                      <span className="rp-portal-top">
                        <span className="rp-portal-icon"><Icon /></span>
                        <span className="rp-portal-chip">{role}</span>
                      </span>
                      <h3>{title}</h3>
                      <p>{description}</p>
                      <ul>{perks.map((p) => (<li key={p}><Check />{p}</li>))}</ul>
                      <span className="rp-portal-go">Go to login <ArrowUpRight /></span>
                    </Link>
                  </Tilt>
                </Reveal>
              ))}
            </div>

            <div className="rp-steps">
              {steps.map((s, i) => (
                <Reveal key={s.title} delay={i * 100}>
                  <div className="rp-step" {...clickable(() => scrollTo("portal-cards"))}>
                    <span className="rp-step-n">{i + 1}</span>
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

        {/* ---------------- Campus life ---------------- */}
        <section id="campus" className="rp-section rp-campus">
          <div className="rp-container">
            <Reveal className="rp-head">
              <span className="rp-eyebrow"><Building2 /> Campus life</span>
              <h2>More than classrooms</h2>
              <p>Facilities designed for learning, living and growing together.</p>
            </Reveal>

            {/* College campus picture (set CAMPUS_PHOTO at the top of this file to use your own photo) */}
            <Reveal>
              <div className="rp-banner-link" aria-label="Show campus facilities" {...clickable(() => scrollTo("facility-tiles"))}>
                <CampusBanner photo={CAMPUS_PHOTO} />
              </div>
            </Reveal>

            <div className="rp-tiles" id="facility-tiles">
              {facilities.map((f, i) => (
                <Reveal key={f.title} delay={(i % 3) * 80}>
                  <Tilt max={7}>
                    <FacilityTile f={f} i={i} onOpen={setModal} />
                  </Tilt>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ---------------- Help banner ---------------- */}
        <section className="rp-contact">
          <div className="rp-container">
            <Reveal>
              <div className="rp-banner">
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
