import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../../services/api";
import { hasRole, clearAuthSession } from "../../services/auth";

import {
  GraduationCap,
  UserRound,
  Bell,
  CheckSquare,
  CalendarDays,
  FileSpreadsheet,
  Users,
  Award,
  LogOut,
  ArrowRight,
  ShieldCheck,
  BookOpen,
  AlertTriangle,
  LockKeyhole,
  Ban,
  Sparkles,
} from "lucide-react";

export default function FacultyDashboard() {
  const navigate = useNavigate();
  const location = useLocation();

  const isVisitingRoute = location.pathname.includes("/visiting/");

  const facultyBase = isVisitingRoute
    ? "/faculty/visiting"
    : "/faculty/permanent";

  const [faculty, setFaculty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showLogout, setShowLogout] = useState(false);
  const [logoutClosing, setLogoutClosing] = useState(false);
  const [showRestricted, setShowRestricted] = useState(false);
  const [restrictedClosing, setRestrictedClosing] = useState(false);

  const [restrictedTitle] = useState("");
  const [restrictedMessage] = useState("");

  function closeLogoutModal() {
    setLogoutClosing(true);
    window.setTimeout(() => {
      setShowLogout(false);
      setLogoutClosing(false);
    }, 170);
  }

  function closeRestrictedModal() {
    setRestrictedClosing(true);
    window.setTimeout(() => {
      setShowRestricted(false);
      setRestrictedClosing(false);
    }, 170);
  }

  const loginPath = "/login/faculty";

  // Current date, formatted using the browser's local date.
  const todayDate = new Intl.DateTimeFormat("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());

  const clearSession = () => {
    clearAuthSession();
  };

  // Intercept browser back navigation so the dashboard doesn't silently return
  // to the landing page; show the existing logout confirmation instead.
  useEffect(() => {
    const marker = { smsGuard: "faculty" };
    window.history.pushState(marker, "", window.location.href);

    function handlePopState() {
      window.history.pushState(marker, "", window.location.href);
      setLogoutClosing(false);
      setShowLogout(true);
    }

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      if (!hasRole("TEACHER")) {
        navigate(loginPath, { replace: true });
        return;
      }

      try {
        const response = await api.get("/faculty/profile");

        if (!active) return;

        const profile = response?.data;

        if (!profile?.facultyType) {
          setError("Faculty type was not returned by the server.");
          return;
        }

        const type = String(profile.facultyType)
          .trim()
          .toUpperCase();

        const visiting = [
          "VISITING",
          "VISITING FACULTY",
        ].includes(type);

        const permanent = [
          "REGULAR",
          "PERMANENT",
          "PERMANENT FACULTY",
        ].includes(type);

        if (!visiting && !permanent) {
          setError(
            "Your faculty type is not recognised. Please contact the administrator."
          );
          return;
        }

        if (
          (isVisitingRoute && !visiting) ||
          (!isVisitingRoute && !permanent)
        ) {
          navigate(
            visiting
              ? "/faculty/visiting/dashboard"
              : "/faculty/permanent/dashboard",
            { replace: true }
          );
          return;
        }

        localStorage.setItem("sms_faculty_type", type);
        setFaculty(profile);
      } catch (err) {
        if (!active) return;

        if ([401, 403].includes(err.response?.status)) {
          clearSession();
          navigate(loginPath, { replace: true });
          return;
        }

        setError(
          err.response?.data?.message ||
            "Unable to load your faculty profile. Please refresh the page."
        );
      } finally {
        if (active) setLoading(false);
      }
    }

    loadProfile();

    return () => {
      active = false;
    };
  }, [navigate, isVisitingRoute]);

  const type = String(faculty?.facultyType || "").toUpperCase();

  const isPermanent = [
    "REGULAR",
    "PERMANENT",
    "PERMANENT FACULTY",
  ].includes(type);

  const displayName = faculty?.name || "Faculty Member";

  const facultyId =
    faculty?.teacherId ||
    localStorage.getItem("sms_teacher_id") ||
    "Faculty ID unavailable";

  const logout = () => {
    clearSession();
    navigate(loginPath, { replace: true });
  };

  const services = [
    {
      id: "ca",
      title: "Internal Result Section",
      description:
        "Upload continuous assessment marks for assigned subjects.",
      icon: FileSpreadsheet,
      tag: "Academic",
      tone: "gold",
    },
    {
      id: "profile",
      title: "Teacher Profile",
      description:
        "View and update your personal and professional details.",
      icon: UserRound,
      tag: "My Account",
      tone: "blue",
    },
    {
      id: "students",
      title: "View All Students",
      description:
        "View department student details and academic information.",
      icon: Users,
      tag: "Department",
      tone: "purple",
      permanentOnly: true,
    },
    {
      id: "results",
      title: "Semester Results",
      description:
        "Access semester-wise academic result information.",
      icon: Award,
      tag: "Academic",
      tone: "green",
      permanentOnly: true,
    },
    {
      id: "routine",
      title: "Class Routine",
      description:
        "Check your weekly teaching schedule and timetable.",
      icon: CalendarDays,
      tag: "Schedule",
      tone: "orange",
    },
    {
      id: "notices",
      title: "Notices",
      description:
        "Read department and academic announcements.",
      icon: Bell,
      tag: "Updates",
      tone: "pink",
    },
    {
      id: "todo",
      title: "To-Do List",
      description:
        "Manage your personal tasks and reminders.",
      icon: CheckSquare,
      tag: "Personal",
      tone: "teal",
    },
  ];

  const availableCount = isPermanent ? 7 : 5;

  const openService = (service) => {
    if (service.permanentOnly && !isPermanent) {
      return;
    }

    if (["profile", "routine", "notices"].includes(service.id)) {
      navigate(`${facultyBase}/${service.id}`);
      return;
    }
    if (service.id === "todo") {
      navigate(`${facultyBase}/todo-list`);
      return;
    }

    if (service.id === "ca") {
      if (isPermanent) {
        navigate("/faculty/permanent/internal-marks");
      } else {
        navigate("/faculty/visiting/internal-marks");
      }
      return;
    }

    if (isPermanent) {
      if (service.id === "students") {
        navigate("/faculty/permanent/students");
        return;
      }

      if (service.id === "results") {
        navigate("/faculty/permanent/semester-results");
        return;
      }
    }
  };

  if (loading) {
    return (
      <div className="fd-loading-screen">
        <div className="fd-loader" />
        <p>Loading your faculty dashboard...</p>

        <style>{`
          .fd-loading-screen {
            min-height: 100vh;
            display: grid;
            place-content: center;
            justify-items: center;
            gap: 16px;
            background: #f6f2e9;
            color: #151c33;
            font: 700 15px Inter, Arial, sans-serif;
          }
          .fd-loader {
            width: 46px;
            height: 46px;
            border: 3px solid rgba(193, 154, 82, 0.28);
            border-top-color: #c19a52;
            border-radius: 50%;
            animation: fdspin .8s linear infinite;
          }
          @keyframes fdspin { to { transform: rotate(360deg); } }
        `}</style>
      </div>
    );
  }

  return (
    <div className="fd-shell">
      <style>{`
        /* Restored original calm Navy / Gold / Slate-Blue palette with zero lag.
           Bento grid layout kept clean & responsive; no backdrop blur or heavy loops. */
        .fd-shell {
          --navy-deep: #151c33;
          --navy: #202945;
          --navy-mid: #303b5d;
          --gold: #c19a52;
          --gold-light: #e6c47f;
          --gold-pale: #fbf4e7;
          --gold-ink: #a27b38;
          --canvas: #f5f6fa;
          --ink: #202945;
          --muted: #4f5a74;
          --rule: #e2d6ba;

          position: relative;
          min-height: 100vh;
          overflow-x: clip;
          color: var(--ink);
          background:
            radial-gradient(ellipse at 8% 8%, #e5eaf5 0%, transparent 40%),
            radial-gradient(ellipse at 93% 15%, #f4ead7 0%, transparent 36%),
            linear-gradient(135deg, #f8f9fc 0%, #f3f5fa 50%, #faf8f3 100%);
        }
        .fd-shell *, .fd-shell *::before, .fd-shell *::after { box-sizing: border-box; }
        .fd-shell button { font-family: inherit; cursor: pointer; }

        .fd-grid-bg {
          display: none;
        }

        .fd-wrap {
          width: 100%;
          max-width: 1640px;
          margin: 0 auto;
          padding: 24px clamp(18px, 3.6vw, 56px) 36px;
        }

        /* Crisp Solid Gradient Topbar — zero backdrop-filter lag */
        .fd-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          flex-wrap: wrap;
          margin-bottom: 28px;
          padding: 16px 24px;
          border-radius: 20px;
          background: linear-gradient(120deg, #1a2240, #2a3558);
          border: 1px solid #ffffff1a;
          box-shadow: 0 12px 28px rgba(32, 41, 69, 0.22);
        }
        .fd-brand { display: flex; align-items: center; gap: 14px; }
        .fd-brand-mark {
          width: 52px;
          height: 52px;
          border-radius: 15px;
          display: grid;
          place-items: center;
          background: rgba(255, 255, 255, 0.08);
          border: 1.5px solid var(--gold);
          color: var(--gold);
        }
        .fd-brand-name { color: #fff; font-size: 16.5px; font-weight: 800; line-height: 1.25; letter-spacing: 0.08em; }
        .fd-brand-sub { color: var(--gold); font-size: 11.5px; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase; margin-top: 2px; }

        .fd-bar-right { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
        .fd-role-pill {
          display: inline-flex;
          align-items: center;
          min-height: 42px;
          padding: 0 18px;
          border-radius: 999px;
          background: var(--gold);
          border: 0;
          color: var(--navy-deep);
          font-size: 11.5px;
          font-weight: 900;
          letter-spacing: 0.09em;
          white-space: nowrap;
        }
        .fd-date-pill {
          display: flex;
          align-items: center;
          gap: 11px;
          padding: 7px 15px 7px 8px;
          border-radius: 14px;
          background: rgba(255, 255, 255, 0.1);
          border: 1px solid rgba(255, 255, 255, 0.16);
        }
        .fd-date-ic {
          width: 38px;
          height: 38px;
          border-radius: 10px;
          display: grid;
          place-items: center;
          background: #fff;
          color: #2a3558;
        }
        .fd-date-lbl { display: block; color: var(--gold); font-size: 10px; font-weight: 800; letter-spacing: 0.12em; }
        .fd-date-val { display: block; color: #fff; font-size: 14.5px; font-weight: 700; white-space: nowrap; }

        .fd-signout {
          display: inline-flex;
          align-items: center;
          gap: 9px;
          min-height: 42px;
          padding: 0 16px;
          border-radius: 12px;
          border: 1.5px solid rgba(255, 255, 255, 0.25);
          background: rgba(255, 255, 255, 0.08);
          color: #fff;
          font-size: 14px;
          font-weight: 800;
          transition: background 0.18s ease, border-color 0.18s ease, color 0.18s ease, transform 0.16s ease;
        }
        .fd-signout:hover {
          background: var(--gold);
          border-color: var(--gold);
          color: var(--navy-deep);
          transform: translateY(-1px);
        }

        /* Editorial Heading */
        .fd-head { margin-bottom: 20px; }
        .fd-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          margin: 0 0 8px;
          color: #4a5780;
          font-size: 12.5px;
          font-weight: 900;
          letter-spacing: 0.18em;
          text-transform: uppercase;
        }
        .fd-eyebrow::before { content: ""; width: 26px; height: 3px; border-radius: 4px; background: var(--gold); }
        .fd-head h1 { margin: 0; color: var(--navy); font-size: clamp(32px, 3.6vw, 48px); font-weight: 800; letter-spacing: -0.025em; }
        .fd-head > p:last-child { margin: 8px 0 0; color: var(--muted); font-size: clamp(15.5px, 1.1vw, 17.5px); line-height: 1.65; }

        .fd-error {
          padding: 18px 22px;
          margin-bottom: 24px;
          border-radius: 16px;
          background: #fff4f2;
          border: 1.5px solid #e7b5ad;
          color: #8f2d25;
          font-size: 16px;
          font-weight: 700;
        }

        /* Welcome Banner — restored original navy + gold left bar */
        .fd-hero {
          position: relative;
          overflow: hidden;
          display: grid;
          grid-template-columns: 1.25fr auto;
          align-items: center;
          gap: 24px;
          padding: clamp(28px, 3.4vw, 42px);
          margin-bottom: 32px;
          border-radius: 24px;
          color: #fff;
          background:
            radial-gradient(circle at 90% 0%, #c19a5228 0%, transparent 45%),
            linear-gradient(115deg, #1a2240 0%, #202945 55%, #303b5d 100%);
          border: 0;
          border-left: 6px solid var(--gold);
          box-shadow: 0 18px 40px rgba(32, 41, 69, 0.24);
        }
        .fd-hero::before { display: none; }
        .fd-hero::after {
          content: "";
          position: absolute;
          width: 300px;
          height: 300px;
          right: 6%;
          top: -175px;
          border-radius: 50%;
          border: 1px solid #ffffff1c;
          box-shadow: 0 0 0 28px #ffffff07, 0 0 0 58px #ffffff04;
          pointer-events: none;
        }
        .fd-hero-tag {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 12px;
          color: var(--gold-light);
          font-size: 12px;
          font-weight: 800;
          letter-spacing: 0.18em;
          text-transform: uppercase;
        }
        .fd-hero h2 { margin: 0; color: #fff; font-size: clamp(26px, 3vw, 42px); font-weight: 800; letter-spacing: -0.02em; }
        .fd-hero p { margin: 12px 0 0; color: rgba(232, 237, 248, 0.86); font-size: clamp(16px, 1.15vw, 19px); line-height: 1.65; }

        .fd-hero-stat {
          position: relative;
          z-index: 1;
          display: flex;
          align-items: center;
          gap: 16px;
          padding: 16px 22px;
          border-radius: 18px;
          background: rgba(255, 255, 255, 0.1);
          border: 1px solid var(--gold);
        }
        .fd-hero-stat-ic {
          width: 56px;
          height: 56px;
          border-radius: 15px;
          display: grid;
          place-items: center;
          background: rgba(255, 255, 255, 0.12);
          border: 1px solid rgba(193, 154, 82, 0.6);
          color: var(--gold);
        }
        .fd-hero-stat b { display: block; font-size: 30px; line-height: 1; font-weight: 800; color: #fff; }
        .fd-hero-stat span { display: block; margin-top: 5px; font-size: 11px; font-weight: 800; letter-spacing: 0.12em; color: var(--gold-light); text-transform: uppercase; }

        /* Section Title */
        .fd-sec-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 14px;
          margin-bottom: 18px;
          padding-bottom: 12px;
          border-bottom: 1px solid var(--rule);
        }
        .fd-sec-head h2 { margin: 0; color: var(--navy); font-size: clamp(21px, 1.7vw, 25px); font-weight: 800; }
        .fd-sec-head span {
          padding: 6px 15px;
          border-radius: 999px;
          background: var(--navy);
          color: #ffffff;
          font-size: 13px;
          font-weight: 800;
        }

        /* Fixed-position 7-option grid with smooth bouncy CSS Grid expansion */
        .fd-bento {
          display: flex;
          flex-direction: column;
          gap: clamp(12px, 1.4vw, 20px);
          margin-bottom: 32px;
        }
        .fd-row {
          display: grid;
          gap: clamp(10px, 1.4vw, 20px);
          width: 100%;
          align-items: stretch;
          transition: grid-template-columns 0.56s cubic-bezier(0.34, 1.38, 0.42, 1);
        }
        .fd-row-1 { grid-template-columns: 1.7fr 1fr 1fr; }
        .fd-row-2 { grid-template-columns: 1fr 1fr 1fr 1fr; }

        .fd-tile {
          position: relative;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          text-align: left;
          min-width: 0;
          min-height: clamp(205px, 21vw, 255px);
          padding: clamp(16px, 1.9vw, 26px);
          border-radius: clamp(15px, 1.5vw, 20px);
          border: 1.5px solid var(--rule);
          background: #ffffff;
          box-shadow: 0 8px 20px rgba(32, 41, 69, 0.06);
          color: var(--ink);
          contain: layout style paint;
          transform: translate3d(0, 0, 0);
          -webkit-tap-highlight-color: transparent;
          touch-action: manipulation;
          transition:
            transform 0.44s cubic-bezier(0.34, 1.48, 0.48, 1),
            border-color 0.24s ease,
            opacity 0.26s ease;
        }
        .fd-tile::before {
          content: "";
          position: absolute;
          left: 0;
          top: 0;
          right: 0;
          height: 5px;
          background: linear-gradient(90deg, #202945, #c19a52);
          opacity: 0.92;
        }

        /* PC Hover (works down to 680px / ~60% PC window width):
           Single-pass bouncy grid-template-columns expansion along exact fixed areas */
        @media (hover: hover) and (pointer: fine) and (min-width: 680px) {
          .fd-row-1:has(> .fd-tile:nth-child(1):not(:disabled):hover) {
            grid-template-columns: 2.4fr 0.72fr 0.72fr;
          }
          .fd-row-1:has(> .fd-tile:nth-child(2):not(:disabled):hover) {
            grid-template-columns: 0.95fr 2.1fr 0.72fr;
          }
          .fd-row-1:has(> .fd-tile:nth-child(3):not(:disabled):hover) {
            grid-template-columns: 0.95fr 0.72fr 2.1fr;
          }
          .fd-row-2:has(> .fd-tile:nth-child(1):not(:disabled):hover) {
            grid-template-columns: 2.1fr 0.7fr 0.7fr 0.7fr;
          }
          .fd-row-2:has(> .fd-tile:nth-child(2):not(:disabled):hover) {
            grid-template-columns: 0.7fr 2.1fr 0.7fr 0.7fr;
          }
          .fd-row-2:has(> .fd-tile:nth-child(3):not(:disabled):hover) {
            grid-template-columns: 0.7fr 0.7fr 2.1fr 0.7fr;
          }
          .fd-row-2:has(> .fd-tile:nth-child(4):not(:disabled):hover) {
            grid-template-columns: 0.7fr 0.7fr 0.7fr 2.1fr;
          }
          .fd-row:has(.fd-tile:not(:disabled):hover) .fd-tile:not(:hover) {
            opacity: 0.8;
            border-color: #dde1ea;
          }
          .fd-tile:not(:disabled):hover {
            transform: translate3d(0, -3px, 0);
            border-color: #c19a52;
            opacity: 1;
          }
          .fd-tile:not(:disabled):active {
            transform: translate3d(0, 0, 0) scale(0.985);
            transition-duration: 0.14s;
          }
        }

        /* Android / Touch View: smooth elastic tap press */
        @media (hover: none), (pointer: coarse), (max-width: 679px) {
          .fd-tile:not(:disabled):active {
            transform: scale(0.975);
            border-color: #c19a52;
            transition-duration: 0.12s;
          }
        }

        .fd-tile:focus-visible { outline: 3px solid var(--gold); outline-offset: 3px; }

        /* Lead card stays crisp with soft original cream-gold tint */
        .fd-tile.is-lead {
          background: linear-gradient(145deg, #ffffff 0%, #fbf4e7 100%);
          border-color: #d8c397;
        }
        .fd-tile.is-lead .fd-tile-tag { background: #fbf4e7; color: #a27b38; border: 1px solid #e2d6ba; }
        .fd-tile.is-lead h3 { font-size: clamp(23px, 1.9vw, 29px); color: #202945; }
        .fd-tile.is-lead p { color: #535b70; font-size: 16px; }

        .fd-tile.is-restricted {
          cursor: not-allowed;
          opacity: 0.78;
          background: #eef0f4;
          border-color: #c9b98f;
          box-shadow: none;
        }
        .fd-tile.is-restricted::before { background: #aab4cb; }
        .fd-tile.is-restricted .fd-tile-ic { background: #e1e4ec; color: #8a93a8; border-color: transparent; }

        .fd-tile-top {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 18px;
        }
        .fd-tile-ic {
          width: 56px;
          height: 56px;
          border-radius: 16px;
          display: grid;
          place-items: center;
          background: #f7f0e3;
          border: 1px solid rgba(193, 154, 82, 0.25);
          color: #a27b38;
          transition: transform 0.18s ease;
        }
        /* Restored original color-coded icon badges */
        .fd-tile-ic.gold   { background: #f7f0e3; color: #a27b38; }
        .fd-tile-ic.blue   { background: #eaf1fc; color: #5276b5; }
        .fd-tile-ic.purple { background: #f0ecfb; color: #8066b8; }
        .fd-tile-ic.green  { background: #e8f5ee; color: #428b63; }
        .fd-tile-ic.orange { background: #fff0e5; color: #c27a42; }
        .fd-tile-ic.pink   { background: #f9ebf1; color: #b45e83; }

        .fd-tile-num { font-size: 13px; font-weight: 800; letter-spacing: 0.12em; color: #9098ad; }
        .fd-tile-tag {
          padding: 4px 11px;
          border-radius: 999px;
          background: #f5f6fa;
          color: #303b5d;
          font-size: 11px;
          font-weight: 900;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          margin-bottom: 10px;
        }
        .fd-tile h3 { margin: 0 0 8px; color: var(--navy-deep); font-size: 21px; font-weight: 800; line-height: 1.25; }
        .fd-tile p { margin: 0 0 20px; color: var(--muted); font-size: 15px; line-height: 1.6; }
        .fd-tile-go {
          margin-top: auto;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-size: 14.5px;
          font-weight: 800;
          color: var(--navy-deep);
        }

        .fd-locked {
          margin-top: auto;
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 7px 13px;
          border-radius: 999px;
          background: rgba(32, 41, 69, 0.08);
          color: #5b6376;
          font-size: 13px;
          font-weight: 800;
        }

        /* Lower Dual Panels: Glass Light + Inverted Deep Navy Account Ledger */
        .fd-lower {
          display: grid;
          grid-template-columns: 1.08fr 0.92fr;
          gap: 22px;
        }
        .fd-panel {
          padding: 30px;
          border-radius: 24px;
          background: rgba(255, 255, 255, 0.94);
          border: 1px solid rgba(32, 41, 69, 0.12);
          box-shadow: 0 18px 40px rgba(20, 28, 51, 0.08);
        }
        .fd-panel h3 {
          display: flex;
          align-items: center;
          gap: 10px;
          margin: 0 0 20px;
          color: var(--navy-deep);
          font-size: 21px;
          font-weight: 800;
        }
        .fd-panel h3 svg { color: var(--gold-ink); }

        .fd-notice {
          display: flex;
          align-items: flex-start;
          gap: 16px;
          padding: 18px;
          border-radius: 18px;
          background: var(--gold-pale);
          border: 1px solid rgba(193, 154, 82, 0.32);
        }
        .fd-notice + .fd-notice { margin-top: 14px; }
        .fd-notice-ic {
          flex: none;
          width: 48px;
          height: 48px;
          border-radius: 14px;
          display: grid;
          place-items: center;
          background: var(--navy-deep);
          color: var(--gold-light);
        }
        .fd-notice strong { display: block; color: var(--navy-deep); font-size: 16.5px; font-weight: 800; }
        .fd-notice p { margin: 5px 0 0; color: var(--muted); font-size: 15px; line-height: 1.55; }

        /* Account Ledger in Inverted Deep Navy */
        .fd-panel.is-dark {
          background:
            radial-gradient(360px circle at 90% 8%, rgba(233, 203, 140, 0.18), transparent 62%),
            linear-gradient(150deg, #1b2440 0%, #11182c 100%);
          border-color: rgba(233, 203, 140, 0.3);
          color: #fff;
        }
        .fd-panel.is-dark h3 { color: #fff; }
        .fd-panel.is-dark h3 svg { color: var(--gold-light); }
        .fd-acc-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          padding: 16px 0;
          border-bottom: 1px solid rgba(255, 255, 255, 0.12);
          font-size: 15.5px;
        }
        .fd-acc-row:last-child { border-bottom: 0; padding-bottom: 0; }
        .fd-acc-row span { color: rgba(226, 232, 244, 0.72); font-weight: 600; }
        .fd-acc-row strong { color: var(--gold-light); font-weight: 800; text-align: right; }

        .fd-footer {
          margin-top: 34px;
          padding-top: 20px;
          border-top: 1px solid var(--rule);
          text-align: center;
          color: var(--muted);
          font-size: 14px;
          font-weight: 600;
        }

        /* Modals — GPU-only scrim + smooth enter/exit without backdrop blur lag */
        .fd-overlay {
          position: fixed;
          inset: 0;
          z-index: 200;
          display: grid;
          place-items: center;
          padding: 20px;
          background: rgba(12, 16, 30, 0.72);
          will-change: opacity;
          animation: fdOverlayIn 0.2s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        .fd-overlay.is-closing {
          animation: fdOverlayOut 0.16s ease-in both;
        }
        .fd-modal {
          width: min(490px, 100%);
          padding: 34px;
          border-radius: 26px;
          background: #fff;
          border: 1.5px solid var(--gold);
          box-shadow: 0 28px 70px rgba(0, 0, 0, 0.42);
          text-align: center;
          transform: translate3d(0, 0, 0);
          will-change: transform, opacity;
          animation: fdModalIn 0.24s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        .fd-modal.is-closing {
          animation: fdModalOut 0.16s ease-in both;
        }
        @keyframes fdOverlayIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes fdOverlayOut { from { opacity: 1; } to { opacity: 0; } }
        @keyframes fdModalIn {
          from { opacity: 0; transform: translate3d(0, 14px, 0) scale(0.95); }
          to { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }
        }
        @keyframes fdModalOut {
          from { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }
          to { opacity: 0; transform: translate3d(0, 8px, 0) scale(0.96); }
        }
        .fd-modal-icon {
          width: 64px;
          height: 64px;
          margin: 0 auto 18px;
          border-radius: 18px;
          display: grid;
          place-items: center;
          background: var(--gold-pale);
          border: 1.5px solid var(--gold);
          color: var(--gold-ink);
        }
        .fd-modal h2 { margin: 0 0 10px; color: var(--navy-deep); font-size: 24px; font-weight: 800; }
        .fd-modal p { margin: 0; color: var(--muted); font-size: 16px; line-height: 1.65; }
        .fd-modal-actions { display: flex; gap: 12px; margin-top: 26px; }
        .fd-modal-actions button {
          flex: 1;
          min-height: 50px;
          border-radius: 13px;
          font-size: 15.5px;
          font-weight: 800;
          border: 1.5px solid var(--gold);
          background: #fff;
          color: var(--navy-deep);
        }
        .fd-modal-actions button.primary { background: var(--navy-deep); border-color: var(--navy-deep); color: var(--gold-light); }
        .fd-modal-actions button.danger { background: #a61b1b; border-color: #841414; color: #fff; }

        /* Responsive: crisp 60% PC window (680px–1120px) + single column phone (<680px) */
        @media (max-width: 1120px) and (min-width: 680px) {
          .fd-bar { padding: 14px 18px; gap: 14px; }
          .fd-brand-mark { width: 44px; height: 44px; border-radius: 13px; }
          .fd-brand-name { font-size: 14.5px; }
          .fd-role-pill { min-height: 36px; padding: 0 13px; font-size: 10.5px; }
          .fd-date-val { font-size: 13px; }
          .fd-signout { min-height: 36px; padding: 0 13px; font-size: 13px; }
          .fd-hero { padding: 24px 26px; gap: 18px; }
          .fd-hero-stat { padding: 12px 16px; gap: 12px; }
          .fd-hero-stat-ic { width: 46px; height: 46px; }
          .fd-hero-stat b { font-size: 24px; }
          .fd-tile-top { margin-bottom: 12px; }
          .fd-tile-ic { width: 42px; height: 42px; border-radius: 12px; }
          .fd-tile-tag { font-size: 9.5px; padding: 3px 8px; margin-bottom: 7px; }
          .fd-tile h3, .fd-tile.is-lead h3 { font-size: clamp(14.5px, 1.5vw, 19px); overflow-wrap: break-word; }
          .fd-tile p, .fd-tile.is-lead p { font-size: clamp(12px, 1.05vw, 14px); margin-bottom: 14px; line-height: 1.48; }
          .fd-tile-go { font-size: 12.5px; }
        }
        @media (max-width: 900px) {
          .fd-lower { grid-template-columns: 1fr; }
          .fd-hero { grid-template-columns: 1fr; }
          .fd-hero-stat { justify-self: start; }
        }
        @media (max-width: 679px) {
          .fd-row-1, .fd-row-2 { grid-template-columns: 1fr; gap: 14px; }
          .fd-tile { min-height: auto; padding: 22px; }
          .fd-bar { padding: 14px; }
          .fd-bar-right { width: 100%; }
          .fd-date-val { white-space: normal; }
          .fd-modal-actions { flex-direction: column; }
        }
        @media (prefers-reduced-motion: reduce) {
          .fd-shell *, .fd-loading-screen * { animation: none !important; transition: none !important; }
        }
      `}</style>

      <div className="fd-grid-bg" aria-hidden="true" />

      <main className="fd-wrap">
        <header className="fd-bar">
          <div className="fd-brand">
            <div className="fd-brand-mark">
              <GraduationCap size={27} />
            </div>
            <div>
              <div className="fd-brand-name">DPP INSTITUTE OF TECHNOLOGY</div>
              <div className="fd-brand-sub">Faculty Portal</div>
            </div>
          </div>

          <div className="fd-bar-right">
            <span className="fd-role-pill">
              {isPermanent ? "PERMANENT FACULTY" : "VISITING FACULTY"}
            </span>

            <div className="fd-date-pill">
              <div className="fd-date-ic">
                <CalendarDays size={19} />
              </div>
              <div>
                <span className="fd-date-lbl">TODAY&apos;S DATE</span>
                <span className="fd-date-val">{todayDate}</span>
              </div>
            </div>

            <button
              className="fd-signout"
              onClick={() => {
                setLogoutClosing(false);
                setShowLogout(true);
              }}
              title="Sign out"
            >
              <LogOut size={16} />
              <span>Sign Out</span>
            </button>
          </div>
        </header>

        <div className="fd-head">
          <p className="fd-eyebrow">FACULTY WORKSPACE</p>
          <h1>Dashboard</h1>
          <p>
            Manage your academic activities and stay connected
            with your department.
          </p>
        </div>

        {error && <div className="fd-error">{error}</div>}

        {!error && (
          <>
            <section className="fd-hero">
              <div>
                <span className="fd-hero-tag">
                  <Sparkles size={14} />
                  {isPermanent ? "PERMANENT FACULTY ACCESS" : "VISITING FACULTY ACCESS"}
                </span>
                <h2>Welcome back, {displayName}!</h2>
                <p>
                  Your faculty workspace is ready.
                  Choose a section below to continue.
                </p>
              </div>

              <div className="fd-hero-stat">
                <div className="fd-hero-stat-ic">
                  <GraduationCap size={28} />
                </div>
                <div>
                  <b>{availableCount}</b>
                  <span>available sections</span>
                </div>
              </div>
            </section>

            <div className="fd-sec-head">
              <h2>Faculty Services</h2>
              <span>{availableCount} available sections</span>
            </div>

            <section className="fd-bento">
              {[services.slice(0, 3), services.slice(3)].map((rowServices, rowIdx) => (
                <div
                  key={rowIdx}
                  className={`fd-row fd-row-${rowIdx + 1}`}
                >
                  {rowServices.map((service, idx) => {
                    const i = rowIdx === 0 ? idx : idx + 3;
                    const Icon = service.icon;
                    const blocked = service.permanentOnly && !isPermanent;
                    const isLead = i === 0;

                    return (
                      <button
                        key={service.id}
                        type="button"
                        disabled={blocked}
                        className={`fd-tile ${isLead ? "fd-bento-lead is-lead" : "fd-bento-reg"} ${
                          blocked ? "is-restricted" : ""
                        }`}
                        onClick={() => openService(service)}
                        title={
                          blocked
                            ? "Not applicable to Visiting Faculty"
                            : `Open ${service.title}`
                        }
                      >
                        <div className="fd-tile-top">
                          <div className={`fd-tile-ic ${service.tone || "gold"}`}>
                            <Icon size={25} />
                          </div>
                          <span className="fd-tile-num">0{i + 1}</span>
                        </div>

                        <span className="fd-tile-tag">{service.tag}</span>
                        <h3>{service.title}</h3>
                        <p>{service.description}</p>

                        {blocked ? (
                          <span className="fd-locked">
                            <Ban size={14} />
                            Not Applicable
                          </span>
                        ) : (
                          <span className="fd-tile-go">
                            Open section
                            <ArrowRight size={16} />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              ))}
            </section>

            <section className="fd-lower">
              <div className="fd-panel">
                <h3>
                  <Bell size={20} />
                  Department Updates
                </h3>

                <div className="fd-notice">
                  <div className="fd-notice-ic">
                    <BookOpen size={21} />
                  </div>
                  <div>
                    <strong>Academic Notice Board</strong>
                    <p>
                      Visit the Notices section to view
                      department announcements and updates.
                    </p>
                  </div>
                </div>

                <div className="fd-notice">
                  <div className="fd-notice-ic">
                    <CalendarDays size={21} />
                  </div>
                  <div>
                    <strong>Teaching Schedule</strong>
                    <p>
                      Open Class Routine to view your
                      weekly timetable.
                    </p>
                  </div>
                </div>
              </div>

              <div className="fd-panel is-dark">
                <h3>
                  <ShieldCheck size={20} />
                  Account Information
                </h3>

                <div className="fd-acc-row">
                  <span>Faculty ID</span>
                  <strong>{facultyId}</strong>
                </div>

                <div className="fd-acc-row">
                  <span>Name</span>
                  <strong>{displayName}</strong>
                </div>

                <div className="fd-acc-row">
                  <span>Department</span>
                  <strong>{faculty?.deptId || "MCA Department"}</strong>
                </div>

                <div className="fd-acc-row">
                  <span>Account type</span>
                  <strong>{isPermanent ? "Permanent" : "Visiting"}</strong>
                </div>
              </div>
            </section>
          </>
        )}

        <footer className="fd-footer">
          © {new Date().getFullYear()} DPP Institute of Technology · Faculty Portal
        </footer>
      </main>

      {showRestricted && (
        <div
          className={`fd-overlay ${restrictedClosing ? "is-closing" : ""}`}
          onClick={closeRestrictedModal}
        >
          <div
            className={`fd-modal ${restrictedClosing ? "is-closing" : ""}`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="fd-modal-icon">
              <LockKeyhole size={26} />
            </div>
            <h2>{restrictedTitle}</h2>
            <p>{restrictedMessage}</p>
            <div className="fd-modal-actions">
              <button className="primary" onClick={closeRestrictedModal}>
                Okay
              </button>
            </div>
          </div>
        </div>
      )}

      {showLogout && (
        <div
          className={`fd-overlay ${logoutClosing ? "is-closing" : ""}`}
          onClick={closeLogoutModal}
        >
          <div
            className={`fd-modal ${logoutClosing ? "is-closing" : ""}`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="fd-modal-icon">
              <AlertTriangle size={26} />
            </div>
            <h2>Sign out?</h2>
            <p>
              Are you sure you want to sign out of your
              faculty account?
            </p>
            <div className="fd-modal-actions">
              <button onClick={closeLogoutModal}>Stay here</button>
              <button className="danger" onClick={logout}>Sign out</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
