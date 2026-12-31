// File: src/pages/programs/ProgramsPage.jsx
// Same search + category filtering as before, restyled to match the new landing page
// (navy / gold / cream only), with 3D tilt cards, scroll reveals, a course pop-up,
// and a mobile-first layout built for Android phones (hamburger menu, 44px+ touch
// targets, swipeable filter chips, bottom-sheet pop-up, 16px inputs).
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import LandingFx from "../landing/LandingFx";
import CountUp from "../landing/CountUp";
import {
  ArrowRight,
  ArrowUpRight,
  ArrowUp,
  GraduationCap,
  BookOpen,
  LibraryBig,
  Brain,
  Cloud,
  Code,
  BarChart3,
  Zap,
  Cpu,
  Database,
  ShieldCheck,
  Globe,
  Smartphone,
  Network,
  Search,
  X,
  Menu,
  Clock3,
  Compass,
  Sparkles,
  SlidersHorizontal,
  Info,
  ChevronRight,
  CheckCircle2,
  Building2,
  Tag,
  Layers,
  Hash,
} from "lucide-react";

const courses = [
  {
    code: "MCA",
    name: "Master of Computer Applications",
    duration: "2 Years",
    category: "Computing",
    type: "Postgraduate",
    description:
      "Explore advanced computing, software development, database systems, and application design.",
    image:
      "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=900&q=85",
    icon: LibraryBig,
  },
  {
    code: "CSE",
    name: "Computer Science Engineering",
    duration: "4 Years",
    category: "Engineering",
    type: "Undergraduate",
    description:
      "Learn programming, algorithms, computer architecture, operating systems, and software engineering.",
    image:
      "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=900&q=85",
    icon: BookOpen,
  },
  {
    code: "IT",
    name: "Information Technology",
    duration: "4 Years",
    category: "Engineering",
    type: "Undergraduate",
    description:
      "Focus on software engineering, web technologies, cloud computing, and information security.",
    image:
      "https://images.unsplash.com/photo-1529070538774-1843cb3265df?auto=format&fit=crop&w=900&q=85",
    icon: Cloud,
  },
  {
    code: "CSE-AIML",
    name: "CSE (Artificial Intelligence & Machine Learning)",
    duration: "4 Years",
    category: "Computing",
    type: "Undergraduate",
    description:
      "Explore machine learning, neural networks, deep learning, and intelligent applications.",
    image:
      "https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=900&q=85",
    icon: Brain,
  },
  {
    code: "BCA",
    name: "Bachelor of Computer Applications",
    duration: "3 Years",
    category: "Computing",
    type: "Undergraduate",
    description:
      "Learn programming fundamentals, database management, web development, and computer applications.",
    image:
      "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=900&q=85",
    icon: Code,
  },
  {
    code: "CSE-DS",
    name: "CSE (Data Science)",
    duration: "4 Years",
    category: "Computing",
    type: "Undergraduate",
    description:
      "Study statistics, data analysis, data mining, big data technologies, and predictive modelling.",
    image:
      "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=900&q=85",
    icon: BarChart3,
  },
  {
    code: "EE",
    name: "Electrical Engineering",
    duration: "4 Years",
    category: "Engineering",
    type: "Undergraduate",
    description:
      "Explore electrical circuits, power systems, control engineering, and renewable energy technologies.",
    image:
      "https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?auto=format&fit=crop&w=900&q=85",
    icon: Zap,
  },
  {
    code: "ECE",
    name: "Electronics & Communication Engineering",
    duration: "4 Years",
    category: "Engineering",
    type: "Undergraduate",
    description:
      "Study electronic circuits, communication systems, embedded devices, and digital signal processing.",
    image:
      "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=900&q=85",
    icon: Cpu,
  },
  {
    code: "DS",
    name: "Data Science",
    duration: "3–4 Years",
    category: "Computing",
    type: "Specialisation",
    description:
      "Discover data preparation, statistical analysis, visualisation, and data-driven decision-making.",
    image:
      "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=900&q=85",
    icon: Database,
  },
  {
    code: "CYBER",
    name: "Cybersecurity",
    duration: "3–4 Years",
    category: "Computing",
    type: "Specialisation",
    description:
      "Learn about network security, threat detection, secure systems, and digital risk management.",
    image:
      "https://images.unsplash.com/photo-1510511459019-5dda7724fd87?auto=format&fit=crop&w=900&q=85",
    icon: ShieldCheck,
  },
  {
    code: "WEB",
    name: "Web Development",
    duration: "Course-dependent",
    category: "Technology",
    type: "Specialisation",
    description:
      "Build modern websites and applications using frontend, backend, and database technologies.",
    image:
      "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=900&q=85",
    icon: Globe,
  },
  {
    code: "APP",
    name: "Mobile Application Development",
    duration: "Course-dependent",
    category: "Technology",
    type: "Specialisation",
    description:
      "Explore mobile interfaces, application architecture, API integration, and cross-platform development.",
    image:
      "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&w=900&q=85",
    icon: Smartphone,
  },
  {
    code: "CLOUD",
    name: "Cloud Computing",
    duration: "Course-dependent",
    category: "Technology",
    type: "Specialisation",
    description:
      "Understand cloud platforms, virtualisation, distributed systems, and scalable deployment.",
    image:
      "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=900&q=85",
    icon: Cloud,
  },
  {
    code: "DBMS",
    name: "Database Management",
    duration: "Course-dependent",
    category: "Technology",
    type: "Specialisation",
    description:
      "Learn database design, SQL, data integrity, transaction processing, and database administration.",
    image:
      "https://images.unsplash.com/photo-1544383835-bda2bc66a55d?auto=format&fit=crop&w=900&q=85",
    icon: Database,
  },
  {
    code: "NET",
    name: "Computer Networks",
    duration: "Course-dependent",
    category: "Technology",
    type: "Specialisation",
    description:
      "Explore network architecture, communication protocols, routing, connectivity, and network services.",
    image:
      "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=900&q=85",
    icon: Network,
  },
];

const categories = ["All Areas", "Computing", "Engineering", "Technology"];

/* ------------------------------------------------------------------ helpers */
const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Mouse-only 3D tilt (touch screens ignore it, so scrolling stays smooth on Android). */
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
    <div
      ref={ref}
      className={`pg-tilt ${className}`}
      onPointerMove={move}
      onPointerLeave={reset}
    >
      {children}
    </div>
  );
}

/* Fade + rise into view once. */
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
      className={`pg-reveal${shown ? " is-in" : ""} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

function SectionLabel({ children, light = false }) {
  return (
    <div className={`pg-section-label${light ? " pg-section-label-light" : ""}`}>
      <span className="pg-label-line" />
      <span>{children}</span>
    </div>
  );
}

function CourseCard({ course, index, onOpen }) {
  const CourseIcon = course.icon;

  return (
    <Tilt max={7}>
      <article
        className="pg-course-card"
        onClick={() => onOpen(course)}
      >
        <div className="pg-course-image">
          <img
            src={course.image}
            alt=""
            loading="lazy"
            decoding="async"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
          />
          <div className="pg-course-image-overlay" />

          <div className="pg-course-image-top">
            <span className="pg-course-icon">
              <CourseIcon />
            </span>

            <span className="pg-course-code">{course.code}</span>
          </div>

          <span className="pg-course-index">
            {String(index + 1).padStart(2, "0")}
          </span>
        </div>

        <div className="pg-course-body">
          <div className="pg-course-tags">
            <span className="pg-course-category">{course.category}</span>
            <span className="pg-course-type">{course.type}</span>
          </div>

          <h3>{course.name}</h3>

          <p className="pg-course-description">{course.description}</p>

          <div className="pg-course-duration">
            <Clock3 />
            <span>{course.duration}</span>
          </div>

          <div className="pg-course-footer">
            <button
              type="button"
              className="pg-course-open"
              aria-label={`View details for ${course.name}`}
            >
              Explore study area
            </button>
            <span className="pg-course-arrow">
              <ArrowRight />
            </span>
          </div>
        </div>
      </article>
    </Tilt>
  );
}

/* Course details pop-up. A bottom sheet on phones, a centred 3D card on larger screens. */
function CourseModal({ course, onClose }) {
  const closeRef = useRef(null);

  useEffect(() => {
    if (!course) return undefined;
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [course, onClose]);

  if (!course) return null;
  const CourseIcon = course.icon;

  return (
    <div className="pg-modal-back" onClick={onClose}>
      <div
        className="pg-modal"
        role="dialog"
        aria-modal="true"
        aria-label={course.name}
        onClick={(e) => e.stopPropagation()}
      >
        <span className="pg-modal-grab" aria-hidden="true" />
        <button
          ref={closeRef}
          type="button"
          className="pg-modal-x"
          onClick={onClose}
          aria-label="Close"
        >
          <X />
        </button>

        <div className="pg-modal-head">
          <span className="pg-modal-icon">
            <CourseIcon />
          </span>
          <div>
            <span className="pg-modal-tag">{course.type}</span>
            <h3>{course.name}</h3>
          </div>
        </div>

        <p className="pg-modal-intro">{course.description}</p>

        <div className="pg-modal-facts">
          <div>
            <Hash />
            <span>Code</span>
            <strong>{course.code}</strong>
          </div>
          <div>
            <Clock3 />
            <span>Duration</span>
            <strong>{course.duration}</strong>
          </div>
          <div>
            <Layers />
            <span>Level</span>
            <strong>{course.type}</strong>
          </div>
          <div>
            <Tag />
            <span>Area</span>
            <strong>{course.category}</strong>
          </div>
        </div>

        <div className="pg-modal-note">
          <Info />
          <span>
            This entry is illustrative. Confirm availability, eligibility,
            fees and duration with the institute before applying.
          </span>
        </div>

        <div className="pg-modal-actions">
          <Link to="/contact" className="pg-btn pg-btn-navy" onClick={onClose}>
            Ask about this area <ArrowRight />
          </Link>
          <button type="button" className="pg-btn pg-btn-ghost" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

/* --------------------------------------------------------------------- page */
export default function ProgramsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("All Areas");
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);
  const [selected, setSelected] = useState(null);
  const closeModal = useCallback(() => setSelected(null), []);

  const filteredCourses = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return courses.filter((course) => {
      const matchesCategory =
        activeCategory === "All Areas" || course.category === activeCategory;

      const searchableText = [
        course.name,
        course.code,
        course.description,
        course.category,
        course.type,
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch = !query || searchableText.includes(query);

      return matchesCategory && matchesSearch;
    });
  }, [searchQuery, activeCategory]);

  const clearFilters = () => {
    setSearchQuery("");
    setActiveCategory("All Areas");
  };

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

  const scrollTo = (id) => {
    setMenuOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="pg-page fx-page">
      <LandingFx theme="forest" />
      <style>{`
        :root {
          --pg-navy: #163832;
          --pg-navy-dark: #0f2622;
          --pg-navy-light: #235347;
          --pg-gold: #c9a86a;
          --pg-gold-light: #efe1c0;
          --pg-bronze: #8c621b;
          --pg-cream: #f4f5ee;
          --pg-background: #f6f8f3;
          --pg-text: #1c2c27;
          --pg-muted: #4a5d56;
          --pg-border: #dce2d6;
        }

        .pg-page {
          min-height: 100vh;
          overflow-x: clip;
          color: var(--pg-text);
          background: var(--pg-background);
          font-family: var(--app-font, "Book Antiqua", Palatino, "Palatino Linotype", serif);
          -webkit-tap-highlight-color: transparent;
          -webkit-text-size-adjust: 100%;
        }
        .pg-page *, .pg-page *::before, .pg-page *::after { box-sizing: border-box; }
        .pg-page a { color: inherit; text-decoration: none; }
        .pg-page button, .pg-page input { font-family: inherit; touch-action: manipulation; }
        .pg-page h1, .pg-page h2, .pg-page h3 { font-family: var(--app-font, "Book Antiqua", Palatino, serif); margin: 0; letter-spacing: -0.01em; }
        .pg-page :focus-visible { outline: 3px solid var(--pg-gold); outline-offset: 3px; border-radius: 8px; }
        .pg-container { width: min(clamp(1320px, 92vw, 1500px), calc(100% - 64px)); margin: 0 auto; }

        /* ---------- reveal ---------- */
        .pg-reveal { opacity: 0; transform: translateY(26px) scale(.98); transition: opacity .7s ease, transform .7s cubic-bezier(.2,.7,.2,1); }
        .pg-reveal.is-in { opacity: 1; transform: none; }

        /* ---------- buttons ---------- */
        .pg-btn { display: inline-flex; align-items: center; justify-content: center; gap: 11px; min-height: 58px; padding: 0 28px;
          border-radius: 16px; border: 0; cursor: pointer; font-size: clamp(16px, 1.18vw, 19.5px); font-weight: 800; transition: transform .15s, box-shadow .15s, background .2s; }
        .pg-btn svg { width: 18px; height: 18px; flex: none; }
        .pg-page .pg-btn-navy { background: var(--pg-navy); color: #fff; box-shadow: 0 6px 0 var(--pg-navy-dark); }
        .pg-page .pg-btn-navy:hover { transform: translateY(3px); box-shadow: 0 3px 0 var(--pg-navy-dark); }
        .pg-page .pg-btn-gold { background: linear-gradient(180deg, var(--pg-gold-light), var(--pg-gold)); color: var(--pg-navy-dark); box-shadow: 0 6px 0 #9d8049; }
        .pg-page .pg-btn-gold:hover { transform: translateY(3px); box-shadow: 0 3px 0 #9d8049; }
        .pg-page .pg-btn-ghost { background: #fff; color: var(--pg-navy); border: 1.5px solid var(--pg-gold); }
        .pg-page .pg-btn-ghost:hover { background: var(--pg-cream); }

        /* ---------- top bar + nav ---------- */
        .pg-utility { background: var(--pg-navy-dark); color: rgba(255,255,255,.85); font-size: clamp(12px, 0.94vw, 16.8px); font-weight: 700; letter-spacing: .06em; }
        .pg-utility-inner { min-height: 38px; display: flex; align-items: center; justify-content: space-between; gap: 16px; }
        .pg-utility-left, .pg-utility-right { display: flex; align-items: center; gap: 9px; }
        .pg-utility-dot { width: 7px; height: 7px; border-radius: 50%; background: var(--pg-gold); flex: none; }
        .pg-utility-right { color: var(--pg-gold-light); }
        .pg-utility-right svg { width: 15px; height: 15px; }

        .pg-header { position: sticky; top: 0; z-index: 60; }
        .pg-navbar { position: relative; background: rgba(244,246,240,.92); backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);
          border-bottom: 1px solid rgba(22,56,50,.14); transition: background .25s, box-shadow .25s; }
        .pg-header.is-scrolled .pg-navbar { background: rgba(15,38,34,.95); box-shadow: 0 10px 30px rgba(8,24,20,.38); border-bottom-color: transparent; }
        .pg-nav-inner { min-height: 82px; display: flex; align-items: center; justify-content: space-between; gap: 24px; }
        .pg-brand { display: inline-flex; align-items: center; gap: 14px; min-width: 0; color: var(--pg-navy-dark); }
        .pg-header.is-scrolled .pg-brand { color: #fff; }
        .pg-brand-mark { width: 52px; height: 52px; flex: none; display: grid; place-items: center; border-radius: 15px;
          background: linear-gradient(145deg, var(--pg-gold-light), var(--pg-gold)); color: var(--pg-navy-dark); box-shadow: 0 4px 0 #9d8049, 0 12px 22px rgba(0,0,0,.22); }
        .pg-brand-mark svg { width: 26px; height: 26px; }
        .pg-brand-copy { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
        .pg-brand-name { font-size: clamp(17.5px, 1.24vw, 22px); font-weight: 800; line-height: 1.15; }
        .pg-brand-subtitle { font-size: clamp(11.5px, 0.85vw, 14px); font-weight: 700; letter-spacing: .14em; text-transform: uppercase; opacity: .68; }

        .pg-nav-links { display: flex; align-items: center; gap: 6px; }
        .pg-nav-link { padding: 12px 17px; border-radius: 12px; font-size: clamp(15.5px, 1.12vw, 18.5px); font-weight: 700; color: var(--pg-navy); transition: background .2s, color .2s; }
        .pg-nav-link:hover { background: rgba(41,46,77,.08); }
        .pg-nav-link-active { color: var(--pg-bronze); background: rgba(200,166,106,.22); }
        .pg-header.is-scrolled .pg-nav-link { color: rgba(255,255,255,.88); }
        .pg-header.is-scrolled .pg-nav-link:hover { background: rgba(255,255,255,.1); color: #fff; }
        .pg-header.is-scrolled .pg-nav-link-active { color: var(--pg-gold-light); background: rgba(234,217,179,.16); }
        .pg-page .pg-nav-cta { display: inline-flex; align-items: center; gap: 9px; margin-left: 10px; min-height: 52px; padding: 0 22px; border-radius: 14px;
          background: linear-gradient(180deg, var(--pg-gold-light), var(--pg-gold)); color: var(--pg-navy-dark); font-size: clamp(15px, 1.08vw, 18px); font-weight: 800;
          box-shadow: 0 4px 0 #9d8049; transition: transform .15s, box-shadow .15s; }
        .pg-page .pg-nav-cta:hover { transform: translateY(2px); box-shadow: 0 2px 0 #9d8049; }
        .pg-nav-cta svg { width: 16px; height: 16px; }
        .pg-toggle { display: none; width: 48px; height: 48px; border-radius: 12px; border: 1px solid rgba(41,46,77,.25);
          background: rgba(255,255,255,.7); color: var(--pg-navy-dark); cursor: pointer; place-items: center; }
        .pg-header.is-scrolled .pg-toggle { border-color: rgba(255,255,255,.22); background: rgba(255,255,255,.08); color: #fff; }
        .pg-progress { position: absolute; left: 0; bottom: 0; height: 3px; width: 0; background: linear-gradient(90deg, var(--pg-gold), var(--pg-bronze), var(--pg-navy)); }

        /* ---------- 3D bits ---------- */
        .pg-tilt { --rx: 0deg; --ry: 0deg; transform: perspective(1100px) rotateX(var(--rx)) rotateY(var(--ry)); transform-style: preserve-3d; transition: transform .18s ease-out; }
        .pg-bg3d { position: absolute; inset: 0; perspective: 900px; pointer-events: none; }
        .pg-floor { position: absolute; left: -20%; right: -20%; bottom: -12%; height: 55%;
          background-image: linear-gradient(rgba(138,90,20,.16) 1px, transparent 1px), linear-gradient(90deg, rgba(138,90,20,.16) 1px, transparent 1px);
          background-size: 60px 60px; transform: perspective(520px) rotateX(62deg); transform-origin: top;
          mask-image: linear-gradient(to bottom, #000, transparent 85%); -webkit-mask-image: linear-gradient(to bottom, #000, transparent 85%); }
        .pg-orb { position: absolute; border-radius: 50%; animation: pg-float 9s ease-in-out infinite; }
        .pg-cube { position: absolute; width: var(--s); height: var(--s); transform-style: preserve-3d; animation: pg-spin 22s linear infinite, pg-float 8s ease-in-out infinite; }
        .pg-cube i { position: absolute; inset: 0; border: 1.5px solid rgba(138,90,20,.5); background: linear-gradient(145deg, rgba(234,217,179,.45), rgba(200,166,106,.12)); }
        .pg-cube i:nth-child(1) { transform: translateZ(calc(var(--s) / 2)); }
        .pg-cube i:nth-child(2) { transform: rotateY(90deg) translateZ(calc(var(--s) / 2)); }
        .pg-cube i:nth-child(3) { transform: rotateY(180deg) translateZ(calc(var(--s) / 2)); }
        .pg-cube i:nth-child(4) { transform: rotateY(-90deg) translateZ(calc(var(--s) / 2)); }
        .pg-cube i:nth-child(5) { transform: rotateX(90deg) translateZ(calc(var(--s) / 2)); }
        .pg-cube i:nth-child(6) { transform: rotateX(-90deg) translateZ(calc(var(--s) / 2)); }
        @keyframes pg-spin { from { transform: rotateX(20deg) rotateY(0deg); } to { transform: rotateX(380deg) rotateY(360deg); } }
        @keyframes pg-float { 50% { translate: 0 -14px; } }

        /* ---------- hero ---------- */
        .pg-hero { position: relative; padding: 76px 0 72px; overflow: hidden;
          background:
            radial-gradient(700px 480px at 85% 25%, rgba(200,166,106,.35), transparent 70%),
            radial-gradient(520px 380px at 5% 90%, rgba(41,46,77,.10), transparent 70%),
            linear-gradient(160deg, #fffdf7 0%, var(--pg-cream) 55%, #f6e9cc 100%); }
        .pg-hero-grid { position: relative; z-index: 1; display: grid; grid-template-columns: minmax(0, 1.05fr) minmax(0, .95fr); align-items: center; gap: 56px; }
        .pg-eyebrow { display: inline-flex; align-items: center; gap: 10px; margin-bottom: 20px; padding: 7px 14px 7px 8px; border-radius: 999px;
          background: rgba(255,255,255,.75); border: 1px solid rgba(138,90,20,.3); color: var(--pg-navy-dark); font-size: clamp(12px, 0.94vw, 16.8px); font-weight: 800; letter-spacing: .12em; text-transform: uppercase; }
        .pg-eyebrow-icon { width: 24px; height: 24px; display: grid; place-items: center; border-radius: 50%; background: var(--pg-gold-light); color: var(--pg-bronze); }
        .pg-eyebrow-icon svg { width: 14px; height: 14px; }
        .pg-hero h1 { font-size: clamp(40px, 4.7vw, 76px); line-height: 1.05; font-weight: 700; color: var(--pg-navy-dark); letter-spacing: -0.02em; }
        .pg-hero h1 em { font-style: italic; color: var(--pg-bronze); }
        .pg-hero-description { max-width: 600px; margin: 22px 0 0; color: var(--pg-muted); font-size: clamp(18px, 1.32vw, 22px); line-height: 1.75; }
        .pg-hero-actions { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 28px; }
        .pg-breadcrumb { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; margin-top: 26px; color: var(--pg-muted); font-size: clamp(14px, 1.09vw, 19.6px); font-weight: 600; }
        .pg-breadcrumb a { color: var(--pg-navy); font-weight: 800; }
        .pg-breadcrumb svg { width: 15px; height: 15px; }

        .pg-hub-wrap { position: relative; transform-style: preserve-3d; }
        .pg-hub-back { position: absolute; inset: 14px -14px -14px 14px; border-radius: 30px; border: 2px solid rgba(138,90,20,.45); background: rgba(200,166,106,.18); transform: translateZ(-50px) rotate(2.4deg); }
        .pg-hero-card { position: relative; padding: 38px; border-radius: 32px; color: #fff; overflow: hidden;
          background: linear-gradient(155deg, var(--pg-navy-light) 0%, var(--pg-navy) 45%, var(--pg-navy-dark) 100%);
          box-shadow: 0 50px 90px rgba(25,29,53,.4), 0 0 0 1px rgba(234,217,179,.4), 0 0 60px rgba(200,166,106,.3); animation: pg-glow 4s ease-in-out infinite; }
        @keyframes pg-glow { 50% { box-shadow: 0 50px 90px rgba(25,29,53,.4), 0 0 0 1px rgba(234,217,179,.7), 0 0 90px rgba(200,166,106,.55); } }
        .pg-hero-card::before { content: ""; position: absolute; left: 30px; top: 0; width: 110px; height: 5px; border-radius: 0 0 6px 6px; background: linear-gradient(90deg, var(--pg-gold-light), var(--pg-gold)); }
        .pg-hero-card::after { content: ""; position: absolute; inset: 0; pointer-events: none; background: radial-gradient(340px circle at var(--gx, 70%) var(--gy, 0%), rgba(234,217,179,.2), transparent 70%); }
        .pg-hero-card-top { position: relative; z-index: 1; display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; margin-bottom: 18px; }
        .pg-hero-card-top small { display: block; margin-bottom: 8px; color: var(--pg-gold-light); font-size: clamp(12px, 0.94vw, 16.8px); font-weight: 800; letter-spacing: .14em; text-transform: uppercase; }
        .pg-hero-card-top h2 { font-size: clamp(27px, 2.11vw, 37.8px); font-weight: 600; line-height: 1.12; color: #fff; }
        .pg-hero-card-icon { flex: none; width: 54px; height: 54px; display: grid; place-items: center; border-radius: 16px; background: linear-gradient(180deg, var(--pg-gold-light), var(--pg-gold)); color: var(--pg-navy-dark); box-shadow: 0 5px 0 #9d8049; transform: translateZ(40px); }
        .pg-hero-card-icon svg { width: 26px; height: 26px; }
        .pg-hero-stat { position: relative; z-index: 1; display: flex; align-items: center; gap: 15px; padding: 14px 0; border-top: 1px solid rgba(255,255,255,.16); }
        .pg-hero-stat-icon { flex: none; width: 46px; height: 46px; display: grid; place-items: center; border-radius: 13px; background: rgba(234,217,179,.14); border: 1px solid rgba(234,217,179,.3); color: var(--pg-gold-light); }
        .pg-hero-stat-icon svg { width: 22px; height: 22px; }
        .pg-hero-stat-copy strong { display: block; font-size: clamp(15.5px, 1.21vw, 21.7px); font-weight: 800; color: #fff; }
        .pg-hero-stat-copy span { display: block; margin-top: 3px; font-size: clamp(13px, 1.02vw, 18.2px); line-height: 1.45; color: rgba(255,255,255,.76); font-weight: 500; }
        .pg-hero-card-note { position: relative; z-index: 1; display: flex; align-items: flex-start; gap: 10px; margin-top: 8px; padding: 13px 14px; border-radius: 12px; background: rgba(234,217,179,.12); border: 1px solid rgba(234,217,179,.28); color: var(--pg-gold-light); font-size: clamp(13px, 1.02vw, 18.2px); line-height: 1.6; font-weight: 600; }
        .pg-hero-card-note svg { flex: none; width: 17px; height: 17px; margin-top: 2px; }

        /* ---------- highlights strip ---------- */
        .pg-highlights { background: linear-gradient(90deg, var(--pg-navy) 0%, var(--pg-navy-light) 100%); color: #fff; border-top: 3px solid var(--pg-gold); }
        .pg-highlights-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); }
        .pg-highlight { display: flex; align-items: center; gap: 16px; padding: 26px 26px; border-left: 1px solid rgba(255,255,255,.16); }
        .pg-highlight:first-child { border-left: 0; padding-left: 0; }
        .pg-highlight-icon { flex: none; width: 50px; height: 50px; display: grid; place-items: center; border-radius: 14px; background: rgba(234,217,179,.14); border: 1px solid rgba(234,217,179,.35); color: var(--pg-gold-light); }
        .pg-highlight-icon svg { width: 24px; height: 24px; }
        .pg-highlight-copy strong { display: block; font-size: clamp(16px, 1.25vw, 22.4px); font-weight: 800; }
        .pg-highlight-copy span { display: block; margin-top: 4px; font-size: clamp(13.5px, 1.05vw, 18.9px); color: rgba(255,255,255,.78); font-weight: 500; line-height: 1.45; }

        /* ---------- shared section bits ---------- */
        .pg-section-label { display: flex; align-items: center; gap: 12px; margin-bottom: 14px; color: var(--pg-bronze); font-size: clamp(12px, 0.94vw, 16.8px); font-weight: 800; letter-spacing: .15em; text-transform: uppercase; }
        .pg-label-line { width: 30px; height: 3px; flex: none; border-radius: 3px; background: var(--pg-gold); }
        .pg-section-label-light { color: var(--pg-gold-light); }
        .pg-section-heading { font-size: clamp(29px, 3.4vw, 57.2px); line-height: 1.12; font-weight: 600; color: var(--pg-navy-dark); }
        .pg-section-heading em { font-style: normal; color: var(--pg-bronze); }
        .pg-section-description { max-width: 560px; margin: 14px 0 0; color: var(--pg-muted); font-size: clamp(16px, 1.25vw, 22.4px); line-height: 1.75; }

        /* ---------- catalogue ---------- */
        .pg-catalog-section { padding: 80px 0 90px; scroll-margin-top: 80px; background: linear-gradient(180deg, #fff 0%, var(--pg-cream) 100%); }
        .pg-catalog-heading { display: flex; align-items: flex-end; justify-content: space-between; gap: 28px; margin-bottom: 30px; }
        .pg-result-count { display: inline-flex; align-items: center; gap: 9px; flex: none; padding: 12px 16px; border-radius: 12px; background: var(--pg-navy); color: var(--pg-gold-light); font-size: clamp(14px, 1.09vw, 19.6px); font-weight: 800; box-shadow: 0 5px 0 var(--pg-navy-dark); }
        .pg-result-count svg { width: 18px; height: 18px; }

        .pg-filter-panel { margin-bottom: 26px; padding: 22px; border-radius: 22px; background: #fff; border: 1px solid var(--pg-border); box-shadow: 0 2px 0 var(--pg-border), 0 22px 40px rgba(41,46,77,.08); }
        .pg-filter-top { display: flex; align-items: center; justify-content: space-between; gap: 18px; margin-bottom: 16px; }
        .pg-filter-title { display: flex; align-items: center; gap: 10px; color: var(--pg-navy-dark); font-size: clamp(16px, 1.25vw, 22.4px); font-weight: 800; }
        .pg-filter-title svg { width: 19px; height: 19px; color: var(--pg-bronze); }
        .pg-clear-button { display: inline-flex; align-items: center; gap: 6px; min-height: 40px; padding: 0 12px; border: 1.5px solid var(--pg-gold); border-radius: 10px; background: var(--pg-cream); color: var(--pg-navy); font-size: clamp(13.5px, 1.05vw, 18.9px); font-weight: 800; cursor: pointer; }
        .pg-clear-button:hover { background: var(--pg-gold-light); }
        .pg-clear-button svg { width: 16px; height: 16px; }
        .pg-filter-controls { display: flex; align-items: center; gap: 18px; }
        .pg-search-wrap { position: relative; min-width: 220px; flex: 1; }
        .pg-search-icon { position: absolute; top: 50%; left: 16px; width: 19px; height: 19px; color: var(--pg-muted); transform: translateY(-50%); pointer-events: none; }
        .pg-search-input { width: 100%; height: 62px; padding: 0 50px; border: 1.5px solid #cfd8c8; border-radius: 16px; outline: none; background: var(--pg-cream); color: var(--pg-navy-dark); font-size: clamp(17px, 1.2vw, 19.5px); font-weight: 600; transition: border-color .2s, background .2s, box-shadow .2s; -webkit-appearance: none; appearance: none; }
        .pg-search-input::placeholder { color: #6b6f80; opacity: 1; font-weight: 500; }
        .pg-search-input:focus { border-color: var(--pg-bronze); background: #fff; box-shadow: 0 0 0 4px rgba(200,166,106,.28); }
        .pg-search-input::-webkit-search-cancel-button { display: none; }
        .pg-search-clear { position: absolute; top: 50%; right: 9px; width: 38px; height: 38px; display: grid; place-items: center; border: 0; border-radius: 50%; background: var(--pg-gold-light); color: var(--pg-navy-dark); cursor: pointer; transform: translateY(-50%); }
        .pg-search-clear svg { width: 18px; height: 18px; }

        .pg-category-filters { display: flex; align-items: center; flex-wrap: wrap; gap: 10px; }
        .pg-filter-chip { min-height: 54px; display: inline-flex; align-items: center; justify-content: center; gap: 10px; padding: 0 20px; border: 1.5px solid #cfd8c8; border-radius: 14px; background: #fff; color: var(--pg-navy); font-size: clamp(15px, 1.08vw, 17.5px); font-weight: 800; cursor: pointer; white-space: nowrap; transition: background .2s, color .2s, border-color .2s, transform .15s; }
        .pg-filter-chip:hover { border-color: var(--pg-bronze); background: var(--pg-cream); }
        .pg-filter-chip-active, .pg-filter-chip-active:hover { border-color: var(--pg-navy); background: var(--pg-navy); color: #fff; box-shadow: 0 4px 0 var(--pg-navy-dark); }
        .pg-filter-chip-count { min-width: 24px; height: 24px; display: inline-flex; align-items: center; justify-content: center; padding: 0 6px; border-radius: 7px; background: rgba(41,46,77,.1); font-size: clamp(12px, 0.94vw, 16.8px); }
        .pg-filter-chip-active .pg-filter-chip-count { background: rgba(234,217,179,.25); color: var(--pg-gold-light); }

        .pg-catalog-meta { display: flex; align-items: center; justify-content: space-between; gap: 15px; margin: 0 0 18px; color: var(--pg-muted); font-size: clamp(14.5px, 1.13vw, 20.3px); font-weight: 600; }
        .pg-catalog-meta strong { color: var(--pg-navy-dark); font-weight: 800; }
        .pg-catalog-meta-note { display: inline-flex; align-items: center; gap: 7px; }
        .pg-catalog-meta-note svg { width: 16px; height: 16px; color: var(--pg-bronze); }

        .pg-course-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 24px; }

        /* course card */
        .pg-course-card { position: relative; display: flex; flex-direction: column; height: 100%; min-width: 0; overflow: hidden; cursor: pointer;
          border-radius: 22px; background: #fff; border: 1px solid var(--pg-border);
          box-shadow: 0 2px 0 var(--pg-border), 0 18px 34px rgba(41,46,77,.1); transition: border-color .25s, box-shadow .25s; }
        .pg-course-card::after { content: ""; position: absolute; inset: 0; pointer-events: none; opacity: 0; transition: opacity .25s; background: radial-gradient(260px circle at var(--gx, 50%) var(--gy, 0%), rgba(234,217,179,.4), transparent 70%); }
        .pg-tilt:hover .pg-course-card { border-color: var(--pg-gold); box-shadow: 0 2px 0 var(--pg-gold), 0 28px 48px rgba(41,46,77,.18); }
        .pg-tilt:hover .pg-course-card::after { opacity: 1; }
        .pg-course-image { position: relative; height: 224px; overflow: hidden; background: linear-gradient(150deg, var(--pg-navy-light), var(--pg-navy-dark)); transform-style: preserve-3d; }
        .pg-course-image img { width: 100%; height: 100%; object-fit: cover; display: block; transition: transform .5s ease; }
        .pg-course-card:hover .pg-course-image img { transform: scale(1.06); }
        .pg-course-image-overlay { position: absolute; inset: 0; background: linear-gradient(180deg, rgba(25,29,53,.45) 0%, rgba(25,29,53,.05) 42%, rgba(25,29,53,.55) 100%); }
        .pg-course-image-top { position: absolute; top: 14px; right: 14px; left: 14px; display: flex; align-items: center; justify-content: space-between; gap: 12px; }
        .pg-course-icon { width: 46px; height: 46px; display: grid; place-items: center; border-radius: 13px; background: linear-gradient(180deg, var(--pg-gold-light), var(--pg-gold)); color: var(--pg-navy-dark); box-shadow: 0 4px 0 #9d8049; transform: translateZ(40px); }
        .pg-course-icon svg { width: 22px; height: 22px; }
        .pg-course-code { display: inline-flex; align-items: center; min-height: 32px; padding: 0 12px; border-radius: 9px; border: 1px solid rgba(234,217,179,.55); background: rgba(25,29,53,.82); color: var(--pg-gold-light); font-size: clamp(12px, 0.94vw, 16.8px); font-weight: 800; letter-spacing: .08em; }
        .pg-course-index { position: absolute; right: 16px; bottom: 12px; color: #fff; font-family: Fraunces, Georgia, serif; font-size: clamp(22px, 1.72vw, 30.8px); font-weight: 600; text-shadow: 0 2px 8px rgba(0,0,0,.6); }
        .pg-course-body { position: relative; z-index: 1; display: flex; flex: 1; flex-direction: column; padding: 28px; }
        .pg-course-tags { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; margin-bottom: 13px; }
        .pg-course-category, .pg-course-type { display: inline-flex; align-items: center; min-height: 28px; padding: 0 11px; border-radius: 8px; font-size: clamp(12px, 0.94vw, 16.8px); font-weight: 800; }
        .pg-course-category { background: #efe8d4; color: var(--pg-bronze); border: 1px solid #dfd2b0; }
        .pg-course-type { background: #e4ede9; color: var(--pg-navy); border: 1px solid #c6d8d1; }
        .pg-course-body h3 { min-height: 54px; font-size: clamp(20px, 1.56vw, 28px); font-weight: 600; line-height: 1.3; color: var(--pg-navy-dark); transform: translateZ(20px); }
        .pg-course-description { min-height: 72px; margin: 10px 0 16px; color: var(--pg-muted); font-size: clamp(14.5px, 1.13vw, 20.3px); line-height: 1.65; }
        .pg-course-duration { display: flex; align-items: center; gap: 9px; padding: 13px 0; border-top: 1px dashed #dccfae; color: var(--pg-navy); font-size: clamp(14px, 1.09vw, 19.6px); font-weight: 700; }
        .pg-course-duration svg { width: 18px; height: 18px; color: var(--pg-bronze); }
        .pg-course-footer { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-top: auto; padding-top: 14px; border-top: 1px dashed #dccfae; }
        .pg-course-open { min-height: 44px; padding: 0; border: 0; background: none; color: var(--pg-navy); font-size: clamp(14.5px, 1.13vw, 20.3px); font-weight: 800; cursor: pointer; text-align: left; }
        .pg-course-arrow { width: 40px; height: 40px; display: grid; place-items: center; border-radius: 50%; background: var(--pg-gold-light); color: var(--pg-navy-dark); transition: transform .2s, background .2s, color .2s; flex: none; }
        .pg-course-arrow svg { width: 18px; height: 18px; }
        .pg-course-card:hover .pg-course-arrow { transform: translateX(3px); background: var(--pg-navy); color: var(--pg-gold-light); }

        .pg-course-grid > .pg-reveal, .pg-course-grid > .pg-reveal > .pg-tilt { height: 100%; }
        .pg-empty-state { grid-column: 1 / -1; padding: 56px 24px; border: 2px dashed #d9cfb7; border-radius: 22px; background: #fff; text-align: center; }
        .pg-empty-icon { width: 60px; height: 60px; display: grid; place-items: center; margin: 0 auto 16px; border-radius: 50%; background: var(--pg-gold-light); color: var(--pg-navy-dark); }
        .pg-empty-icon svg { width: 26px; height: 26px; }
        .pg-empty-state h3 { font-size: clamp(22px, 1.72vw, 30.8px); font-weight: 600; color: var(--pg-navy-dark); }
        .pg-empty-state p { margin: 10px auto 20px; max-width: 420px; color: var(--pg-muted); font-size: clamp(15px, 1.17vw, 21px); line-height: 1.7; }

        .pg-notice { display: flex; align-items: flex-start; gap: 16px; margin-top: 30px; padding: 20px 22px; border-radius: 18px; background: #fff; border: 1.5px solid var(--pg-gold); box-shadow: 0 8px 0 rgba(200,166,106,.25); }
        .pg-notice-icon { flex: none; width: 42px; height: 42px; display: grid; place-items: center; border-radius: 12px; background: var(--pg-navy); color: var(--pg-gold-light); }
        .pg-notice-icon svg { width: 20px; height: 20px; }
        .pg-notice strong { display: block; margin-bottom: 5px; color: var(--pg-navy-dark); font-size: clamp(15px, 1.17vw, 21px); font-weight: 800; }
        .pg-notice p { margin: 0; color: var(--pg-muted); font-size: clamp(13.5px, 1.05vw, 18.9px); line-height: 1.75; }

        /* ---------- guidance ---------- */
        .pg-explore-section { position: relative; padding: 80px 0; background: #fff; overflow: hidden; }
        .pg-explore-grid { position: relative; display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, .85fr); align-items: center; gap: 60px; }
        .pg-explore-copy { max-width: 600px; }
        .pg-explore-copy p { max-width: 550px; margin: 16px 0 0; color: var(--pg-muted); font-size: clamp(16px, 1.25vw, 22.4px); line-height: 1.8; }
        .pg-explore-copy .pg-btn { margin-top: 26px; }
        .pg-explore-points { display: flex; flex-direction: column; gap: 14px; }
        .pg-explore-point { display: flex; align-items: flex-start; gap: 15px; padding: 18px; border-radius: 18px; background: var(--pg-cream); border: 1px solid #ecdcb4; box-shadow: 0 6px 0 rgba(200,166,106,.2); transition: transform .2s; }
        .pg-explore-point:hover { transform: translateX(6px); }
        .pg-explore-point-icon { flex: none; width: 46px; height: 46px; display: grid; place-items: center; border-radius: 13px; background: var(--pg-navy); color: var(--pg-gold-light); box-shadow: 0 4px 0 var(--pg-navy-dark); }
        .pg-explore-point-icon svg { width: 22px; height: 22px; }
        .pg-explore-point strong { display: block; color: var(--pg-navy-dark); font-size: clamp(16.5px, 1.29vw, 23.1px); font-weight: 800; }
        .pg-explore-point p { margin: 5px 0 0; color: var(--pg-muted); font-size: clamp(14px, 1.09vw, 19.6px); line-height: 1.65; }

        /* ---------- contact banner ---------- */
        .pg-contact-section { padding: 0 0 80px; background: #fff; }
        .pg-contact-banner { position: relative; display: flex; align-items: center; justify-content: space-between; gap: 30px; padding: 44px 48px; overflow: hidden; border-radius: 28px;
          background: linear-gradient(120deg, var(--pg-navy) 0%, var(--pg-navy-light) 100%); color: #fff; box-shadow: 0 10px 0 var(--pg-navy-dark), 0 34px 54px rgba(25,29,53,.3); }
        .pg-contact-copy { position: relative; z-index: 1; max-width: 620px; }
        .pg-contact-copy h2 { font-size: clamp(25px, 3vw, 46.8px); font-weight: 600; line-height: 1.15; color: #fff; }
        .pg-contact-copy p { margin: 12px 0 0; color: rgba(255,255,255,.8); font-size: clamp(15.5px, 1.21vw, 21.7px); line-height: 1.7; }
        .pg-contact-banner .pg-btn { position: relative; z-index: 1; flex: none; }

        /* ---------- footer ---------- */
        .pg-footer { padding: 52px 0 24px; background: var(--pg-navy-dark); border-top: 4px solid var(--pg-gold); color: #fff; }
        .pg-footer .pg-brand { color: #fff; }
        .pg-footer-main { display: flex; align-items: flex-start; justify-content: space-between; gap: 40px; padding-bottom: 32px; }
        .pg-footer-brand { max-width: 380px; }
        .pg-footer-brand p { margin: 16px 0 0; color: rgba(255,255,255,.72); font-size: clamp(14px, 1.09vw, 19.6px); line-height: 1.8; }
        .pg-footer-links-wrap { display: flex; flex-wrap: wrap; gap: 64px; }
        .pg-footer-column h4 { margin: 0 0 12px; color: var(--pg-gold-light); font-size: clamp(13px, 1.02vw, 18.2px); font-weight: 800; letter-spacing: .12em; text-transform: uppercase; }
        .pg-footer-column a { display: block; padding: 7px 0; color: rgba(255,255,255,.75); font-size: clamp(14.5px, 1.13vw, 20.3px); font-weight: 600; transition: color .2s; }
        .pg-footer-column a:hover { color: var(--pg-gold-light); }
        .pg-footer-bottom { display: flex; align-items: center; justify-content: space-between; gap: 18px; padding-top: 20px; border-top: 1px solid rgba(255,255,255,.14); color: rgba(255,255,255,.62); font-size: clamp(13px, 1.02vw, 18.2px); }
        .pg-footer-bottom span:last-child { display: inline-flex; align-items: center; gap: 7px; }
        .pg-footer-bottom svg { width: 15px; height: 15px; color: var(--pg-gold); }

        /* ---------- back to top ---------- */
        .pg-top { position: fixed; right: max(18px, env(safe-area-inset-right)); bottom: max(18px, env(safe-area-inset-bottom)); z-index: 55; width: 50px; height: 50px; display: grid; place-items: center;
          border: 0; border-radius: 14px; background: var(--pg-navy); color: var(--pg-gold-light); cursor: pointer; box-shadow: 0 4px 0 var(--pg-navy-dark), 0 14px 26px rgba(0,0,0,.28);
          opacity: 0; pointer-events: none; transform: translateY(10px); transition: opacity .25s, transform .25s; }
        .pg-top.is-on { opacity: 1; pointer-events: auto; transform: none; }
        .pg-top svg { width: 22px; height: 22px; }

        /* ---------- modal ---------- */
        .pg-modal-back { position: fixed; inset: 0; z-index: 100; display: grid; place-items: center; padding: 20px; background: rgba(15,18,38,.66); backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px); animation: pg-fade .25s ease; perspective: 1200px; }
        @keyframes pg-fade { from { opacity: 0; } }
        .pg-modal { position: relative; width: min(650px, 100%); max-height: calc(100dvh - 48px); overflow: auto; overscroll-behavior: contain; padding: 38px; border-radius: 30px; background: #fff; border-top: 6px solid var(--pg-gold);
          box-shadow: 0 56px 110px rgba(0,0,0,.48); animation: pg-pop .45s cubic-bezier(.2,.8,.2,1); color: var(--pg-text); }
        @keyframes pg-pop { from { opacity: 0; transform: rotateX(22deg) translateY(40px) scale(.92); } }
        .pg-modal-grab { display: none; }
        .pg-modal-x { position: absolute; top: 14px; right: 14px; width: 46px; height: 46px; border-radius: 13px; border: 0; background: var(--pg-cream); color: var(--pg-navy); cursor: pointer; display: grid; place-items: center; }
        .pg-modal-x:hover { background: var(--pg-gold-light); }
        .pg-modal-x svg { width: 22px; height: 22px; }
        .pg-modal-head { display: flex; align-items: center; gap: 16px; padding-right: 52px; }
        .pg-modal-icon { flex: none; width: 62px; height: 62px; display: grid; place-items: center; border-radius: 18px; background: var(--pg-navy); color: var(--pg-gold-light); box-shadow: 0 6px 0 var(--pg-navy-dark); }
        .pg-modal-icon svg { width: 28px; height: 28px; }
        .pg-modal-tag { display: inline-block; margin-bottom: 5px; padding: 3px 11px; border-radius: 999px; background: var(--pg-gold-light); color: var(--pg-navy-dark); font-size: clamp(11.5px, 0.9vw, 16.1px); font-weight: 800; letter-spacing: .06em; text-transform: uppercase; }
        .pg-modal h3 { font-size: clamp(24px, 1.88vw, 33.6px); font-weight: 600; line-height: 1.2; color: var(--pg-navy-dark); }
        .pg-modal-intro { margin: 20px 0 16px; font-size: clamp(16px, 1.25vw, 22.4px); line-height: 1.7; color: var(--pg-muted); }
        .pg-modal-facts { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
        .pg-modal-facts div { display: grid; grid-template-columns: auto 1fr; column-gap: 10px; align-items: center; padding: 12px 14px; border-radius: 14px; background: var(--pg-cream); border: 1px solid #ecdcb4; }
        .pg-modal-facts svg { grid-row: span 2; width: 20px; height: 20px; color: var(--pg-bronze); }
        .pg-modal-facts span { font-size: clamp(11.5px, 0.9vw, 16.1px); font-weight: 800; letter-spacing: .08em; text-transform: uppercase; color: var(--pg-muted); }
        .pg-modal-facts strong { font-size: clamp(14.5px, 1.13vw, 20.3px); font-weight: 800; color: var(--pg-navy-dark); }
        .pg-modal-note { display: flex; align-items: flex-start; gap: 10px; margin-top: 14px; padding: 12px 14px; border-radius: 14px; background: #e8eee9; color: var(--pg-navy); font-size: clamp(13.5px, 1.05vw, 18.9px); line-height: 1.6; font-weight: 600; }
        .pg-modal-note svg { flex: none; width: 18px; height: 18px; margin-top: 2px; }
        .pg-modal-actions { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 22px; }

        /* ---------- big screens: scale the whole page like 125-150% browser zoom ---------- */

        /* ---------- tablets ---------- */
        @media (max-width: 1000px) {
          .pg-hero-grid { grid-template-columns: 1fr; gap: 44px; }
          .pg-course-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
          .pg-explore-grid { grid-template-columns: 1fr; gap: 36px; }
          .pg-footer-links-wrap { gap: 40px; }
        }

        /* ---------- phones (Android first) ---------- */
        @media (max-width: 900px) {
          .pg-header { position: sticky; top: 0; z-index: 9999; }
          .pg-navbar { position: relative; z-index: 9999; overflow: visible; }
          .pg-toggle { display: grid; position: relative; z-index: 10001; }

          /* The menu uses a fully solid background so page content cannot show through. */
          .pg-page .pg-nav-links {
            position: absolute;
            top: 100%;
            left: 0;
            right: 0;
            z-index: 10000;
            display: none;
            flex-direction: column;
            align-items: stretch;
            gap: 4px;
            padding: 14px 20px calc(20px + env(safe-area-inset-bottom));
            margin: 0;
            background: #0f2622 !important;
            background-image: none !important;
            border-top: 1px solid rgba(255,255,255,.16);
            box-shadow: 0 24px 40px rgba(10,12,28,.4);
            opacity: 1 !important;
            visibility: visible;
            filter: none !important;
            backdrop-filter: none !important;
            -webkit-backdrop-filter: none !important;
            isolation: isolate;
          }

          .pg-page .pg-nav-links.is-open {
            display: flex !important;
            opacity: 1 !important;
            visibility: visible !important;
          }

          /* Force every navigation link state to stay clearly readable. */
          .pg-page .pg-nav-links .pg-nav-link,
          .pg-page .pg-nav-links .pg-nav-link:link,
          .pg-page .pg-nav-links .pg-nav-link:visited,
          .pg-page .pg-nav-links .pg-nav-link:hover,
          .pg-page .pg-nav-links .pg-nav-link:active,
          .pg-page .pg-header.is-scrolled .pg-nav-links .pg-nav-link {
            width: 100%;
            min-height: 52px;
            display: flex;
            align-items: center;
            padding: 0 16px;
            border-radius: 10px;
            color: #ffffff !important;
            -webkit-text-fill-color: #ffffff;
            opacity: 1 !important;
            visibility: visible !important;
            filter: none !important;
            text-shadow: none !important;
            font-size: clamp(16px, 1.25vw, 22.4px);
            font-weight: 800;
            background: transparent;
          }

          .pg-page .pg-nav-links .pg-nav-link:hover,
          .pg-page .pg-nav-links .pg-nav-link:focus-visible {
            color: #ffffff !important;
            -webkit-text-fill-color: #ffffff;
            background: rgba(255,255,255,.12) !important;
          }

          .pg-page .pg-nav-links .pg-nav-link-active,
          .pg-page .pg-nav-links .pg-nav-link-active:link,
          .pg-page .pg-nav-links .pg-nav-link-active:visited,
          .pg-page .pg-header.is-scrolled .pg-nav-links .pg-nav-link-active {
            color: #efe1c0 !important;
            -webkit-text-fill-color: #efe1c0;
            background: rgba(239,225,192,.16) !important;
          }

          .pg-page .pg-nav-links .pg-nav-cta {
            width: 100%;
            margin: 8px 0 0;
            min-height: 54px;
            justify-content: center;
            font-size: clamp(16px, 1.25vw, 22.4px);
            opacity: 1 !important;
          }
          .pg-utility-right { display: none; }
        }

        @media (max-width: 760px) {
          .pg-container { width: min(100% - 32px, 620px); }
          .pg-utility { display: none; }
          .pg-nav-inner { min-height: 66px; }
          .pg-brand-mark { width: 42px; height: 42px; }
          .pg-brand-name { font-size: clamp(14.5px, 1.13vw, 20.3px); }
          .pg-brand-subtitle { font-size: clamp(9.5px, 0.74vw, 13.3px); }
          .pg-hero { padding: 40px 0 56px; }
          .pg-hero h1 { font-size: clamp(33px, 9.4vw, 57.2px); }
          .pg-hero-description { font-size: clamp(15.5px, 1.21vw, 21.7px); }
          .pg-hero-actions .pg-btn { flex: 1 1 100%; min-height: 54px; }
          .pg-hero-card { padding: 24px 20px; }
          .pg-hero-card-top h2 { font-size: clamp(23px, 1.8vw, 32.2px); }
          .pg-bg3d .pg-cube, .pg-bg3d .pg-orb { display: none; }
          .pg-highlights-grid { grid-template-columns: 1fr; }
          .pg-highlight, .pg-highlight:first-child { padding: 18px 0; border-left: 0; border-bottom: 1px solid rgba(255,255,255,.14); }
          .pg-highlight:last-child { border-bottom: 0; }
          .pg-catalog-section { padding: 56px 0 64px; }
          .pg-explore-section { padding: 56px 0; }
          .pg-catalog-heading { align-items: flex-start; flex-direction: column; gap: 18px; }
          .pg-filter-panel { padding: 16px; border-radius: 18px; }
          .pg-filter-controls { align-items: stretch; flex-direction: column; gap: 14px; }
          .pg-search-wrap { min-width: 0; }
          .pg-category-filters { flex-wrap: nowrap; overflow-x: auto; margin: 0 -16px; padding: 2px 16px 8px; scroll-snap-type: x proximity; -webkit-overflow-scrolling: touch; scrollbar-width: none; }
          .pg-category-filters::-webkit-scrollbar { display: none; }
          .pg-filter-chip { flex: none; scroll-snap-align: start; }
          .pg-catalog-meta { align-items: flex-start; flex-direction: column; gap: 8px; }
          .pg-course-grid { grid-template-columns: 1fr; gap: 18px; }
          .pg-course-image { height: 190px; }
          .pg-course-body h3, .pg-course-description { min-height: 0; }
          .pg-course-body h3 { font-size: clamp(19px, 1.48vw, 26.6px); }
          .pg-contact-section { padding-bottom: 56px; }
          .pg-contact-banner { align-items: flex-start; flex-direction: column; gap: 22px; padding: 30px 24px; border-radius: 22px; }
          .pg-contact-banner .pg-btn { width: 100%; min-height: 54px; }
          .pg-explore-copy .pg-btn { width: 100%; min-height: 54px; }
          .pg-footer-main { flex-direction: column; gap: 28px; }
          .pg-footer-links-wrap { width: 100%; display: grid; grid-template-columns: 1fr 1fr; gap: 24px; }
          .pg-footer-bottom { align-items: flex-start; flex-direction: column; gap: 10px; }
          .pg-notice { padding: 16px; gap: 12px; }

          /* pop-up becomes a bottom sheet */
          .pg-modal-back { place-items: end center; padding: 0; }
          .pg-modal { width: 100%; max-height: 90vh; max-height: 90dvh; padding: 22px 20px calc(24px + env(safe-area-inset-bottom)); border-radius: 26px 26px 0 0; animation: pg-sheet .35s cubic-bezier(.2,.8,.2,1); }
          @keyframes pg-sheet { from { transform: translateY(100%); } }
          .pg-modal-grab { display: block; width: 44px; height: 5px; margin: -6px auto 14px; border-radius: 5px; background: #d9cfb7; }
          .pg-modal-x { top: 18px; }
          .pg-modal h3 { font-size: clamp(21px, 1.64vw, 29.4px); }
          .pg-modal-icon { width: 54px; height: 54px; }
          .pg-modal-actions .pg-btn { flex: 1 1 100%; min-height: 54px; }
        }

        @media (max-width: 400px) {
          .pg-modal-facts { grid-template-columns: 1fr; }
          .pg-footer-links-wrap { grid-template-columns: 1fr; }
        }

        @media (prefers-reduced-motion: reduce) {
          .pg-cube, .pg-orb, .pg-hero-card { animation: none; }
          .pg-reveal { opacity: 1; transform: none; transition: none; }
          .pg-tilt, .pg-btn { transition: none; }
          .pg-modal, .pg-modal-back { animation: none; }
        }
      `}</style>

      <CourseModal course={selected} onClose={closeModal} />

      {/* Utility bar */}
      <div className="pg-utility">
        <div className="pg-container pg-utility-inner">
          <div className="pg-utility-left">
            <span className="pg-utility-dot" />
            <span>STUDENT MANAGEMENT SYSTEM</span>
          </div>

          <div className="pg-utility-right">
            <ShieldCheck />
            <span>Explore academic opportunities</span>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <header className={`pg-header${scrolled ? " is-scrolled" : ""}`}>
        <div className="pg-navbar">
          <div className="pg-container pg-nav-inner">
            <Link to="/" className="pg-brand">
              <span className="pg-brand-mark">
                <GraduationCap />
              </span>

              <span className="pg-brand-copy">
                <span className="pg-brand-name">Student Management</span>
                <span className="pg-brand-subtitle">Academic Portal</span>
              </span>
            </Link>

            <button
              type="button"
              className="pg-toggle"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>

            <nav
              className={`pg-nav-links${menuOpen ? " is-open" : ""}`}
              aria-label="Main navigation"
            >
              <Link to="/" className="pg-nav-link" onClick={() => setMenuOpen(false)}>
                Home
              </Link>

              <Link
                to="/programs"
                className="pg-nav-link pg-nav-link-active"
                aria-current="page"
                onClick={() => setMenuOpen(false)}
              >
                Programs
              </Link>

              <Link to="/contact" className="pg-nav-link" onClick={() => setMenuOpen(false)}>
                Contact
              </Link>

              <Link to="/login/student" className="pg-nav-cta" onClick={() => setMenuOpen(false)}>
                Student Portal <ArrowUpRight />
              </Link>
            </nav>
          </div>
        </div>
        <div className="pg-progress" style={{ width: `${progress}%` }} />
      </header>

      <main>
        {/* Hero */}
        <section className="pg-hero">
          <div className="pg-bg3d" aria-hidden="true">
            <div className="pg-floor" />
            <div
              className="pg-orb"
              style={{
                width: 130,
                height: 130,
                left: "46%",
                top: "14%",
                background: "radial-gradient(circle at 30% 30%, #fff, rgba(41,46,77,.22))",
              }}
            />
            <div
              className="pg-orb"
              style={{
                width: 90,
                height: 90,
                left: "5%",
                top: "62%",
                animationDelay: "-3s",
                background: "radial-gradient(circle at 30% 30%, #fff, rgba(201,168,106,.4))",
              }}
            />
          </div>

          <div className="pg-container pg-hero-grid">
            <Reveal>
              <div className="pg-hero-copy">
                <div className="pg-eyebrow">
                  <span className="pg-eyebrow-icon">
                    <Sparkles />
                  </span>
                  Explore your possibilities
                </div>

                <h1>
                  Discover your future.
                  <br />
                  Find your <em>direction.</em>
                </h1>

                <p className="pg-hero-description">
                  Explore study areas across computing, engineering, and
                  emerging technologies. Discover subjects that interest you,
                  learn what they cover, and start thinking about your next
                  academic step.
                </p>

                <div className="pg-hero-actions">
                  <button
                    type="button"
                    className="pg-btn pg-btn-navy"
                    onClick={() => scrollTo("catalogue")}
                  >
                    Browse study areas <ArrowRight />
                  </button>
                  <Link to="/contact" className="pg-btn pg-btn-ghost">
                    Contact us <ArrowUpRight />
                  </Link>
                </div>

                <div className="pg-breadcrumb">
                  <Link to="/">Home</Link>
                  <ChevronRight />
                  <span>Programs</span>
                </div>
              </div>
            </Reveal>

            <Reveal delay={150}>
              <Tilt max={7}>
                <div className="pg-hub-wrap">
                  <div className="pg-hub-back" aria-hidden="true" />
                  <aside className="pg-hero-card">
                    <div className="pg-hero-card-top">
                      <div>
                        <small>Your next chapter</small>
                        <h2>Explore the possibilities</h2>
                      </div>

                      <span className="pg-hero-card-icon">
                        <Compass />
                      </span>
                    </div>

                    <div className="pg-hero-stat">
                      <span className="pg-hero-stat-icon">
                        <BookOpen />
                      </span>

                      <span className="pg-hero-stat-copy">
                        <strong><CountUp to={courses.length} /> study areas</strong>
                        <span>Explore a range of academic subjects</span>
                      </span>
                    </div>

                    <div className="pg-hero-stat">
                      <span className="pg-hero-stat-icon">
                        <Building2 />
                      </span>

                      <span className="pg-hero-stat-copy">
                        <strong>Multiple disciplines</strong>
                        <span>Computing, engineering, and technology</span>
                      </span>
                    </div>

                    <div className="pg-hero-stat">
                      <span className="pg-hero-stat-icon">
                        <Search />
                      </span>

                      <span className="pg-hero-stat-copy">
                        <strong>Find what interests you</strong>
                        <span>Search by name, subject, or category</span>
                      </span>
                    </div>

                    <div className="pg-hero-card-note">
                      <Info />
                      <span>
                        This catalogue is illustrative. Confirm actual
                        offerings and admission details with the institute.
                      </span>
                    </div>
                  </aside>
                </div>
              </Tilt>
            </Reveal>
          </div>
        </section>

        {/* Highlights */}
        <section className="pg-highlights" aria-label="Catalogue features">
          <div className="pg-container pg-highlights-grid">
            <div className="pg-highlight">
              <span className="pg-highlight-icon">
                <Search />
              </span>

              <span className="pg-highlight-copy">
                <strong>Easy discovery</strong>
                <span>Search subjects and specialisations</span>
              </span>
            </div>

            <div className="pg-highlight">
              <span className="pg-highlight-icon">
                <SlidersHorizontal />
              </span>

              <span className="pg-highlight-copy">
                <strong>Simple filtering</strong>
                <span>Browse by study area</span>
              </span>
            </div>

            <div className="pg-highlight">
              <span className="pg-highlight-icon">
                <GraduationCap />
              </span>

              <span className="pg-highlight-copy">
                <strong>Plan your next step</strong>
                <span>Compare topics and indicative durations</span>
              </span>
            </div>
          </div>
        </section>

        {/* Catalogue */}
        <section className="pg-catalog-section" id="catalogue">
          <div className="pg-container">
            <Reveal>
              <div className="pg-catalog-heading">
                <div>
                  <SectionLabel>Academic catalogue</SectionLabel>

                  <h2 className="pg-section-heading">
                    Find your area of
                    <br />
                    <em>interest.</em>
                  </h2>

                  <p className="pg-section-description">
                    Browse the study areas below. Use the search box or
                    category filters to narrow the list, then tap a card for
                    more details.
                  </p>
                </div>

                <div className="pg-result-count">
                  <BookOpen />
                  {filteredCourses.length} of {courses.length} areas
                </div>
              </div>
            </Reveal>

            {/* Search and filters */}
            <div className="pg-filter-panel">
              <div className="pg-filter-top">
                <div className="pg-filter-title">
                  <SlidersHorizontal />
                  Find a study area
                </div>

                {(searchQuery || activeCategory !== "All Areas") && (
                  <button
                    type="button"
                    className="pg-clear-button"
                    onClick={clearFilters}
                  >
                    <X />
                    Clear filters
                  </button>
                )}
              </div>

              <div className="pg-filter-controls">
                <div className="pg-search-wrap">
                  <Search className="pg-search-icon" />

                  <input
                    className="pg-search-input"
                    type="search"
                    inputMode="search"
                    enterKeyHint="search"
                    autoComplete="off"
                    placeholder="Search programs, subjects, or keywords..."
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                    aria-label="Search study areas"
                  />

                  {searchQuery && (
                    <button
                      type="button"
                      className="pg-search-clear"
                      onClick={() => setSearchQuery("")}
                      aria-label="Clear search"
                    >
                      <X />
                    </button>
                  )}
                </div>

                <div className="pg-category-filters" aria-label="Filter by category">
                  {categories.map((category) => {
                    const count =
                      category === "All Areas"
                        ? courses.length
                        : courses.filter(
                            (course) => course.category === category
                          ).length;

                    return (
                      <button
                        type="button"
                        key={category}
                        className={`pg-filter-chip${
                          activeCategory === category
                            ? " pg-filter-chip-active"
                            : ""
                        }`}
                        onClick={() => setActiveCategory(category)}
                        aria-pressed={activeCategory === category}
                      >
                        {category}
                        <span className="pg-filter-chip-count">{count}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="pg-catalog-meta" aria-live="polite">
              <span>
                Showing <strong>{filteredCourses.length}</strong>{" "}
                {filteredCourses.length === 1 ? "result" : "results"}
                {activeCategory !== "All Areas" ? ` in ${activeCategory}` : ""}
              </span>

              <span className="pg-catalog-meta-note">
                <Info />
                Course details are illustrative
              </span>
            </div>

            {/* Course cards */}
            <div className="pg-course-grid">
              {filteredCourses.length > 0 ? (
                filteredCourses.map((course, i) => (
                  <Reveal key={course.code} delay={(i % 3) * 70}>
                    <CourseCard
                      course={course}
                      onOpen={setSelected}
                      index={courses.findIndex(
                        (item) => item.code === course.code
                      )}
                    />
                  </Reveal>
                ))
              ) : (
                <div className="pg-empty-state">
                  <span className="pg-empty-icon">
                    <Search />
                  </span>

                  <h3>No matching study areas</h3>

                  <p>
                    Try another keyword or select a different category to
                    see more results.
                  </p>

                  <button
                    type="button"
                    className="pg-btn pg-btn-navy"
                    onClick={clearFilters}
                  >
                    <X />
                    Clear search and filters
                  </button>
                </div>
              )}
            </div>

            {/* Important disclaimer */}
            <aside className="pg-notice">
              <span className="pg-notice-icon">
                <Info />
              </span>

              <div>
                <strong>Important course information</strong>

                <p>
                  These 15 entries demonstrate the catalogue design and are
                  not a verified list of institute offerings. Program names,
                  availability, durations, eligibility requirements, and
                  admissions details must be confirmed with the institute.
                  Category labels are for browsing convenience only.
                </p>
              </div>
            </aside>
          </div>
        </section>

        {/* Explore guidance */}
        <section className="pg-explore-section">
          <div className="pg-container pg-explore-grid">
            <Reveal>
              <div className="pg-explore-copy">
                <SectionLabel>Make an informed choice</SectionLabel>

                <h2 className="pg-section-heading">
                  Start with curiosity.
                  <br />
                  Choose with <em>confidence.</em>
                </h2>

                <p>
                  A study area is a starting point for exploring what you
                  enjoy and where you want to grow. Read about the topics,
                  compare potential pathways, and check official course
                  details before making an academic decision.
                </p>

                <Link to="/contact" className="pg-btn pg-btn-navy">
                  Contact Us for Guidance <ArrowRight />
                </Link>
              </div>
            </Reveal>

            <div className="pg-explore-points">
              {[
                {
                  icon: CheckCircle2,
                  title: "Explore the subject",
                  text: "Review the topics and skills associated with an area of study.",
                },
                {
                  icon: Compass,
                  title: "Consider your interests",
                  text: "Think about the kinds of problems and projects you enjoy.",
                },
                {
                  icon: GraduationCap,
                  title: "Verify official details",
                  text: "Confirm availability, eligibility, fees, and duration before applying.",
                },
              ].map(({ icon: PointIcon, title, text }, i) => (
                <Reveal key={title} delay={i * 100}>
                  <div className="pg-explore-point">
                    <span className="pg-explore-point-icon">
                      <PointIcon />
                    </span>

                    <div>
                      <strong>{title}</strong>
                      <p>{text}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* Contact callout */}
        <section className="pg-contact-section">
          <div className="pg-container">
            <Reveal>
              <div className="pg-contact-banner">
                <div className="pg-contact-copy">
                  <SectionLabel light>Need more information?</SectionLabel>

                  <h2>Your next step starts with a conversation.</h2>

                  <p>
                    Reach out for assistance navigating the portal or finding
                    the right information about academic offerings.
                  </p>
                </div>

                <Link to="/contact" className="pg-btn pg-btn-gold">
                  Contact Us <ArrowUpRight />
                </Link>
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="pg-footer">
        <div className="pg-container">
          <div className="pg-footer-main">
            <div className="pg-footer-brand">
              <Link to="/" className="pg-brand">
                <span className="pg-brand-mark">
                  <GraduationCap />
                </span>

                <span className="pg-brand-copy">
                  <span className="pg-brand-name">Student Management</span>
                  <span className="pg-brand-subtitle">Academic Portal</span>
                </span>
              </Link>

              <p>
                A centralised academic platform connecting students, faculty,
                and administrators through a simpler digital experience.
              </p>
            </div>

            <div className="pg-footer-links-wrap">
              <div className="pg-footer-column">
                <h4>Explore</h4>
                <Link to="/">Home</Link>
                <Link to="/programs">Programs</Link>
                <Link to="/contact">Contact</Link>
              </div>

              <div className="pg-footer-column">
                <h4>Portals</h4>
                <Link to="/login/student">Student</Link>
                <Link to="/login/admin">Administrator</Link>
                <Link to="/login/permanent-faculty">Permanent Faculty</Link>
                <Link to="/login/visiting-faculty">Visiting Faculty</Link>
              </div>
            </div>
          </div>

          <div className="pg-footer-bottom">
            <span>
              © {new Date().getFullYear()} Student Management System. All
              rights reserved.
            </span>

            <span>
              Explore. Learn. Grow. <GraduationCap />
            </span>
          </div>
        </div>
      </footer>

      <button
        type="button"
        className={`pg-top${scrolled ? " is-on" : ""}`}
        aria-label="Back to top"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      >
        <ArrowUp />
      </button>
    </div>
  );
}