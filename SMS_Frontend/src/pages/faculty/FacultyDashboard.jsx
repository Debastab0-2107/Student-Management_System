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
  const [showRestricted, setShowRestricted] = useState(false);

  const [restrictedTitle, setRestrictedTitle] = useState("");
  const [restrictedMessage, setRestrictedMessage] = useState("");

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
  // Visiting Faculty cannot access Permanent Faculty-only services.
  if (service.permanentOnly && !isPermanent) {
    return;
  }

    // Common services available to both faculty types.
  if (["profile", "routine", "notices"].includes(service.id)) {
    navigate(`${facultyBase}/${service.id}`);
    return;
  }
  if (service.id === "todo") {
    navigate(`${facultyBase}/todo-list`);
    return;
  }

  // CA Result Upload is available to BOTH faculty types.
  if (service.id === "ca") {
    if (isPermanent) {
      navigate("/faculty/permanent/internal-marks");
    } else {
      navigate("/faculty/visiting/internal-marks");
    }
    return;
  }

  // Permanent Faculty-only services.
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
            background: #f5f6fa;
            color: #303b5d;
            font: 600 14px Inter, Arial, sans-serif;
          }

          .fd-loader {
            width: 44px;
            height: 44px;
            border: 3px solid #c19a5230;
            border-top-color: #c19a52;
            border-radius: 50%;
            animation: fdspin .8s linear infinite;
          }

          @keyframes fdspin {
            to { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  return (
    <div className="fd-page">
      <style>{`
        /* ==========================================================
           DESIGN TOKENS
           Navy carries structure and contrast, gold marks actions,
           soft blue-grey keeps the canvas calm.
        ========================================================== */

        .fd-page {
          --navy-950: #151c33;
          --navy-900: #202945;
          --navy-800: #2a3558;
          --navy-700: #303b5d;
          --navy-600: #4a5780;
          --navy-100: #e6e9f2;
          --navy-50: #f5f6fa;
          --gold-500: #c19a52;
          --gold-600: #a27b38;
          --gold-100: #fbf4e7;
          --ink: #202945;
          --muted: #4f5a74;
          --line: #e2d6ba;
          --canvas: #f5f6fa;
        }

        .fd-page,
        .fd-page * {
          box-sizing: border-box;
        }

        .fd-page {
          position: relative;
          isolation: isolate;
          min-height: 100vh;
          overflow: hidden;
          background:
            radial-gradient(ellipse at 8% 8%, #e5eaf5 0%, transparent 38%),
            radial-gradient(ellipse at 93% 15%, #f4ead7 0%, transparent 34%),
            radial-gradient(ellipse at 80% 92%, #e6edf7 0%, transparent 38%),
            linear-gradient(135deg, #f8f9fc 0%, #f3f5fa 48%, #faf8f3 100%);
          color: var(--ink);
          font-family: "Inter", "Segoe UI", Roboto, Arial, sans-serif;
          -webkit-font-smoothing: antialiased;
          text-rendering: optimizeLegibility;
        }

        .fd-page button {
          font-family: inherit;
        }

        /* ==========================================================
           BACKGROUND
        ========================================================== */

        .fd-background {
          position: absolute;
          z-index: -1;
          inset: 0;
          overflow: hidden;
          pointer-events: none;
        }

        .fd-background-grid {
          position: absolute;
          inset: 0;
          background-image:
            linear-gradient(#303b5d0a 1px, transparent 1px),
            linear-gradient(90deg, #303b5d0a 1px, transparent 1px);
          background-size: 56px 56px;
          mask-image: linear-gradient(to bottom, #000 0%, transparent 70%);
          -webkit-mask-image: linear-gradient(to bottom, #000 0%, transparent 70%);
        }

        .fd-orb {
          position: absolute;
          border-radius: 50%;
          filter: blur(90px);
          animation: fdFloat 24s ease-in-out infinite alternate;
        }

        .fd-orb-one {
          width: 420px;
          height: 420px;
          top: -160px;
          left: -120px;
          background: #cbd7ec;
          opacity: .65;
        }

        .fd-orb-two {
          width: 340px;
          height: 340px;
          top: 20%;
          right: -150px;
          background: #e9d3a9;
          opacity: .42;
          animation-delay: -5s;
        }

        .fd-orb-three {
          width: 440px;
          height: 440px;
          bottom: -220px;
          left: 32%;
          background: #d4dfef;
          opacity: .55;
          animation-delay: -8s;
        }

        .fd-orb-four {
          width: 200px;
          height: 200px;
          bottom: 25%;
          left: -100px;
          background: #ead8b8;
          opacity: .38;
          animation-delay: -3s;
        }

        .fd-abstract-ring {
          position: absolute;
          border: 1px solid #0f255714;
          border-radius: 50%;
        }

        .fd-ring-one {
          width: 650px;
          height: 650px;
          top: -330px;
          right: 5%;
          box-shadow: 0 0 0 40px #0f255706, 0 0 0 90px #0f255704;
        }

        .fd-ring-two {
          width: 480px;
          height: 480px;
          bottom: -300px;
          left: 12%;
          box-shadow: 0 0 0 30px #0f255706, 0 0 0 65px #0f255704;
        }

        @keyframes fdFloat {
          from { transform: translate3d(0, 0, 0) scale(1); }
          to { transform: translate3d(30px, -26px, 0) scale(1.1); }
        }

        /* ==========================================================
           MAIN CONTAINER
        ========================================================== */

        .fd-main {
          position: relative;
          z-index: 1;
          width: 100%;
          max-width: 1640px;
          margin: auto;
          padding: 26px clamp(18px, 4vw, 64px) 26px;
        }

        /* ==========================================================
           TOP BAR
        ========================================================== */

        .fd-topbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          margin-bottom: 32px;
          padding: 16px 22px;
          border-radius: 22px;
          background: linear-gradient(120deg, #1a2240, #2a3558);
          border: 1px solid #ffffff14;
          box-shadow: 0 14px 34px #20294530;
        }

        .fd-brand {
          display: flex;
          align-items: center;
          gap: 14px;
          flex-shrink: 0;
        }

        .fd-brand-icon {
          width: 54px;
          height: 54px;
          display: grid;
          place-items: center;
          border: 1.5px solid var(--gold-500);
          border-radius: 16px;
          background: #ffffff10;
          color: var(--gold-500);
          box-shadow: inset 0 0 0 1px #ffffff10;
        }

        .fd-brand-name {
          color: #ffffff;
          font-size: 17px;
          font-weight: 900;
          line-height: 1.45;
          letter-spacing: 1.2px;
        }

        .fd-brand-sub {
          margin-top: 3px;
          color: var(--gold-500);
          font-size: 11px;
          font-weight: 700;
          letter-spacing: .8px;
        }

        .fd-top-right {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 10px;
          min-width: 0;
        }

        .fd-logout {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          min-height: 40px;
          padding: 0 16px;
          border: 1.5px solid #ffffff30;
          border-radius: 12px;
          background: #ffffff0f;
          color: #ffffff;
          font-size: 14px;
          font-weight: 800;
          cursor: pointer;
          transition: background .18s ease, border-color .18s ease, color .18s ease, transform .18s ease;
        }

        .fd-logout:hover {
          border-color: var(--gold-500);
          background: var(--gold-500);
          color: var(--navy-950);
          transform: translateY(-2px);
        }

        .fd-top-meta {
          display: flex;
          align-items: center;
          justify-content: flex-end;
          gap: 12px;
        }

        .fd-role {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          min-height: 46px;
          padding: 0 18px;
          border-radius: 30px;
          background: var(--gold-500);
          color: var(--navy-950);
          font-size: 11px;
          font-weight: 900;
          letter-spacing: .9px;
          white-space: nowrap;
        }

        .fd-date-card {
          display: flex;
          align-items: center;
          gap: 11px;
          min-height: 58px;
          padding: 8px 15px 8px 9px;
          border: 1px solid #ffffff22;
          border-radius: 16px;
          background: #ffffff12;
        }

        .fd-date-icon {
          width: 40px;
          height: 40px;
          display: grid;
          place-items: center;
          flex-shrink: 0;
          border-radius: 12px;
          background: #ffffff;
          color: var(--navy-800);
        }

        .fd-date-content {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .fd-date-label {
          color: var(--gold-500);
          font-size: 10px;
          font-weight: 900;
          letter-spacing: 1.2px;
        }

        .fd-date-value {
          color: #ffffff;
          font-size: 17px;
          font-weight: 800;
          white-space: nowrap;
        }

        /* ==========================================================
           PAGE HEADING
        ========================================================== */

        .fd-heading {
          margin-bottom: 24px;
        }

        .fd-eyebrow {
          display: flex;
          align-items: center;
          gap: 10px;
          margin: 0 0 10px;
          color: var(--navy-600);
          font-size: 14px;
          font-weight: 900;
          letter-spacing: 2px;
        }

        .fd-eyebrow:before {
          content: "";
          width: 28px;
          height: 3px;
          border-radius: 5px;
          background: var(--gold-500);
        }

        .fd-heading h1 {
          margin: 0;
          color: var(--navy-900);
          font-size: clamp(32px, 4vw, 50px);
          font-weight: 850;
          letter-spacing: -1.4px;
        }

        .fd-heading p {
          max-width: 620px;
          margin: 10px 0 0;
          color: var(--muted);
          font-size: 17px;
          font-weight: 500;
          line-height: 1.7;
        }

        .fd-heading p.fd-eyebrow {
          margin: 0 0 10px;
          color: var(--navy-600);
          font-size: 14px;
          font-weight: 900;
          line-height: 1.4;
        }

        /* ==========================================================
           WELCOME BANNER (the one bold navy moment)
        ========================================================== */

        .fd-welcome {
          position: relative;
          overflow: hidden;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 24px;
          margin-bottom: 36px;
          padding: 38px 42px;
          border-radius: 26px;
          background:
            radial-gradient(circle at 90% 0%, #c19a5230 0%, transparent 45%),
            linear-gradient(115deg, #1a2240 0%, #202945 55%, #303b5d 100%);
          box-shadow: 0 24px 50px #20294538;
          border-left: 6px solid var(--gold-500);
        }

        .fd-welcome:before {
          content: "";
          position: absolute;
          width: 320px;
          height: 320px;
          right: 8%;
          top: -190px;
          border: 1px solid #ffffff1c;
          border-radius: 50%;
          box-shadow:
            0 0 0 28px #ffffff07,
            0 0 0 60px #ffffff05,
            0 0 0 95px #ffffff03;
        }

        .fd-welcome-content {
          position: relative;
          z-index: 1;
        }

        .fd-welcome h2 {
          margin: 0;
          color: #ffffff;
          font-size: clamp(22px, 2.6vw, 32px);
          font-weight: 850;
          letter-spacing: -.5px;
        }

        .fd-welcome p {
          margin: 10px 0 0;
          color: #cdd3e6;
          font-size: 17px;
          font-weight: 500;
          line-height: 1.7;
        }

        .fd-welcome-icon {
          position: relative;
          z-index: 1;
          width: 76px;
          height: 76px;
          display: grid;
          place-items: center;
          flex-shrink: 0;
          border: 1.5px solid var(--gold-500);
          border-radius: 22px;
          background: #ffffff12;
          color: var(--gold-500);
        }

        /* ==========================================================
           SECTION HEADING
        ========================================================== */

        .fd-section-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 18px;
        }

        .fd-section-heading h2 {
          margin: 0;
          color: var(--navy-900);
          font-size: 22px;
          font-weight: 850;
          letter-spacing: -.3px;
        }

        .fd-section-heading span {
          padding: 6px 14px;
          border-radius: 20px;
          background: var(--navy-900);
          color: #ffffff;
          font-size: 14px;
          font-weight: 800;
        }

        /* ==========================================================
           SERVICE GRID
        ========================================================== */

        .fd-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr));
          gap: 20px;
          width: 100%;
          align-items: stretch;
        }

        .fd-card {
          position: relative;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          width: 100%;
          min-width: 0;
          min-height: 250px;
          padding: 26px;
          border: 1.5px solid var(--line);
          border-radius: 22px;
          background: #ffffff;
          box-shadow: 0 10px 26px #2029450f;
          text-align: left;
          cursor: pointer;
          transition: transform .18s ease, box-shadow .18s ease, border-color .18s ease, background .18s ease;
        }

        .fd-card:before {
          content: "";
          position: absolute;
          left: 0;
          top: 0;
          width: 100%;
          height: 5px;
          background: linear-gradient(90deg, #202945, #c19a52);
        }

        .fd-card:after {
          content: "";
          position: absolute;
          width: 150px;
          height: 150px;
          bottom: -95px;
          right: -70px;
          border: 1px solid #0f25571a;
          border-radius: 50%;
          box-shadow: 0 0 0 20px #0f25570a;
          pointer-events: none;
          transition: border-color .25s, box-shadow .25s;
        }

        .fd-card:not(:disabled):hover {
          transform: translateY(-6px);
          border-color: var(--navy-700);
          box-shadow: 0 22px 44px #20294530;
        }

        .fd-card:not(:disabled):hover:after {
          border-color: #c19a5266;
          box-shadow: 0 0 0 20px #c19a5214;
        }

        .fd-card:focus-visible {
          outline: 3px solid var(--gold-500);
          outline-offset: 3px;
        }

        .fd-card.restricted {
          background: #eef0f4;
          border-color: #c9b98f;
          opacity: .8;
          cursor: not-allowed;
          box-shadow: none;
        }

        .fd-card.restricted:before {
          background: #aab4cb;
        }

        .fd-card-icon {
          width: 58px;
          height: 58px;
          display: grid;
          place-items: center;
          flex-shrink: 0;
          margin: 6px 0 18px;
          border-radius: 17px;
          border: 1px solid #c19a5240;
        }

        .fd-card-icon.gold   { background: #f7f0e3; color: #a27b38; }
        .fd-card-icon.blue   { background: #eaf1fc; color: #5276b5; }
        .fd-card-icon.purple { background: #f0ecfb; color: #8066b8; }
        .fd-card-icon.green  { background: #e8f5ee; color: #428b63; }
        .fd-card-icon.orange { background: #fff0e5; color: #c27a42; }
        .fd-card-icon.pink   { background: #f9ebf1; color: #b45e83; }

        .fd-card.restricted .fd-card-icon {
          background: #e1e4ec;
          color: #8a93a8;
        }

        .fd-card-tag {
          padding: 4px 11px;
          border-radius: 20px;
          background: var(--navy-50);
          color: var(--navy-700);
          font-size: 11px;
          font-weight: 900;
          letter-spacing: .6px;
        }

        .fd-card h3 {
          margin: 12px 0 8px;
          color: var(--navy-900);
          font-size: 20px;
          font-weight: 850;
          letter-spacing: -.3px;
        }

        .fd-card p {
          flex: 1;
          width: 100%;
          min-height: 40px;
          margin: 0;
          color: var(--muted);
          font-size: 17px;
          font-weight: 500;
          line-height: 1.65;
        }

        .fd-card-action {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          margin-top: 18px;
          padding: 9px 16px;
          border-radius: 12px;
          background: var(--navy-900);
          color: #ffffff;
          font-size: 17px;
          font-weight: 800;
          transition: background .18s ease, color .18s ease, gap .18s ease;
        }

        .fd-card:not(:disabled):hover .fd-card-action {
          background: var(--gold-500);
          color: var(--navy-950);
          gap: 12px;
        }

        .fd-restricted-label {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          margin-top: 18px;
          padding: 8px 13px;
          border: 1px solid #c9b98f;
          border-radius: 20px;
          background: #e9e5dc;
          color: #5b6682;
          font-size: 14px;
          font-weight: 800;
        }

        /* ==========================================================
           LOWER PANELS
        ========================================================== */

        .fd-lower {
          display: grid;
          grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr);
          gap: 20px;
          margin-top: 30px;
        }

        .fd-panel {
          min-width: 0;
          padding: 26px;
          border: 1.5px solid var(--line);
          border-radius: 22px;
          background: #ffffff;
          box-shadow: 0 10px 26px #2029450d;
        }

        .fd-panel h3 {
          display: flex;
          align-items: center;
          gap: 11px;
          margin: 0 0 16px;
          color: var(--navy-900);
          font-size: 18px;
          font-weight: 850;
        }

        .fd-panel h3 svg {
          color: var(--gold-600);
        }

        .fd-notice {
          display: flex;
          gap: 15px;
          margin-top: 12px;
          padding: 16px;
          border: 1px solid var(--line);
          border-radius: 16px;
          background: var(--navy-50);
          transition: border-color .18s ease, background .18s ease;
        }

        .fd-notice:hover {
          border-color: var(--navy-600);
          background: #fbf4e7;
        }

        .fd-notice-icon {
          width: 46px;
          height: 46px;
          display: grid;
          place-items: center;
          flex-shrink: 0;
          border-radius: 13px;
          background: var(--navy-900);
          color: var(--gold-500);
        }

        .fd-notice strong {
          display: block;
          color: var(--navy-900);
          font-size: 17px;
          font-weight: 850;
        }

        .fd-notice p {
          margin: 5px 0 0;
          color: var(--muted);
          font-size: 13.5px;
          font-weight: 500;
          line-height: 1.65;
        }

        /* Account panel: deep navy for contrast */

        .fd-panel:last-child {
          border: none;
          background:
            radial-gradient(circle at 100% 0%, #c19a5230 0%, transparent 50%),
            linear-gradient(150deg, #1a2240, #2a3558);
          box-shadow: 0 20px 44px #20294538;
        }

        .fd-panel:last-child h3 {
          color: #ffffff;
        }

        .fd-panel:last-child h3 svg {
          color: var(--gold-500);
        }

        .fd-account-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          padding: 14px 0;
          border-top: 1px solid #ffffff1c;
          font-size: 17px;
        }

        .fd-account-row span {
          color: #b9c2dc;
          font-weight: 600;
        }

        .fd-account-row strong {
          color: #ffffff;
          font-weight: 800;
          overflow-wrap: anywhere;
          text-align: right;
        }

        /* ==========================================================
           ERROR AND FOOTER
        ========================================================== */

        .fd-error {
          padding: 16px 20px;
          border: 1px solid #e9bcbc;
          border-left: 5px solid #b23a3a;
          border-radius: 14px;
          background: #fff1f1;
          color: #9c3030;
          font-size: 17px;
          font-weight: 600;
          line-height: 1.7;
        }

        .fd-footer {
          margin-top: 34px;
          padding: 16px 0 4px;
          border-top: 1px solid var(--line);
          color: var(--muted);
          font-size: 14px;
          font-weight: 600;
          text-align: center;
          letter-spacing: .3px;
        }

        /* ==========================================================
           MODALS
        ========================================================== */

        .fd-overlay {
          position: fixed;
          z-index: 1000;
          inset: 0;
          display: grid;
          place-items: center;
          padding: 20px;
          background: #20294588;
          backdrop-filter: blur(10px);
          animation: fdfade .18s ease-out;
        }

        .fd-modal {
          width: 100%;
          max-width: 460px;
          padding: 32px;
          border-top: 6px solid var(--gold-500);
          border-radius: 24px;
          background: #ffffff;
          box-shadow: 0 30px 80px #00000055;
          animation: fdmodal .2s ease-out;
        }

        .fd-modal-icon {
          width: 60px;
          height: 60px;
          display: grid;
          place-items: center;
          margin-bottom: 18px;
          border-radius: 17px;
          background: var(--navy-900);
          color: var(--gold-500);
        }

        .fd-modal h2 {
          margin: 0;
          color: var(--navy-900);
          font-size: 24px;
          font-weight: 850;
        }

        .fd-modal p {
          margin: 12px 0 24px;
          color: var(--muted);
          font-size: 17px;
          font-weight: 500;
          line-height: 1.7;
        }

        .fd-modal-actions {
          display: flex;
          justify-content: flex-end;
          gap: 10px;
        }

        .fd-modal-actions button {
          min-height: 46px;
          padding: 0 22px;
          border: 1.5px solid var(--line);
          border-radius: 12px;
          background: #ffffff;
          color: var(--navy-800);
          font-size: 17px;
          font-weight: 800;
          cursor: pointer;
          transition: transform .12s ease, background .18s ease;
        }

        .fd-modal-actions button:hover {
          background: var(--navy-50);
          transform: translateY(-1px);
        }

        .fd-modal-actions .primary {
          border-color: var(--navy-900);
          background: var(--navy-900);
          color: #ffffff;
        }

        .fd-modal-actions .primary:hover {
          background: var(--navy-700);
        }

        .fd-modal-actions .danger {
          border-color: #a83f3f;
          background: #a83f3f;
          color: #ffffff;
        }

        .fd-modal-actions .danger:hover {
          background: #8e3232;
        }

        .fd-logout:focus-visible,
        .fd-modal-actions button:focus-visible {
          outline: 3px solid var(--gold-500);
          outline-offset: 3px;
        }

        @keyframes fdfade {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes fdmodal {
          from { opacity: 0; transform: translateY(12px) scale(.98); }
          to { opacity: 1; transform: none; }
        }

        /* ==========================================================
           LARGE SCREENS
        ========================================================== */

        @media (min-width: 1200px) {
          .fd-main { max-width: 1760px; }
          .fd-brand-icon { width: 62px; height: 62px; }
          .fd-brand-name { font-size: 17px; }
          .fd-brand-sub { font-size: 17px; }
          .fd-role { min-height: 52px; font-size: 17px; padding: 0 22px; }
          .fd-date-card { min-height: 66px; }
          .fd-date-value { font-size: 17px; }
          .fd-logout { min-height: 46px; font-size: 17px; padding: 0 22px; }
          .fd-heading p { font-size: 17px; }
          .fd-welcome { padding: 42px 46px; }
          .fd-welcome p { font-size: 17px; }
          .fd-welcome-icon { width: 92px; height: 92px; }
          .fd-section-heading h2 { font-size: 26px; }
          .fd-grid { grid-template-columns: repeat(auto-fit, minmax(min(100%, 340px), 1fr)); gap: 24px; }
          .fd-card { min-height: 280px; padding: 30px; }
          .fd-card-icon { width: 66px; height: 66px; }
          .fd-card h3 { font-size: 23px; }
          .fd-card p { font-size: 17px; }
          .fd-card-action { font-size: 17px; }
          .fd-panel { padding: 30px; }
          .fd-panel h3 { font-size: 21px; }
          .fd-notice strong { font-size: 17px; }
          .fd-notice p { font-size: 17px; }
          .fd-account-row { font-size: 17px; padding: 17px 0; }
          .fd-modal { max-width: 560px; padding: 38px; }
        }

        /* ==========================================================
           RESPONSIVE LAYOUT
        ========================================================== */

        @media (max-width: 900px) {
          .fd-lower { grid-template-columns: 1fr; }
        }

        @media (max-width: 650px) {
          .fd-main { padding: 18px 14px; }

          .fd-topbar {
            align-items: flex-start;
            margin-bottom: 26px;
            padding: 14px;
            border-radius: 18px;
          }

          .fd-brand-icon { width: 44px; height: 44px; }
          .fd-top-meta { gap: 7px; }
          .fd-role { min-height: 38px; padding: 0 11px; font-size: 10px; }
          .fd-date-card { min-height: 50px; gap: 8px; padding: 6px 10px 6px 7px; }
          .fd-date-icon { width: 34px; height: 34px; }
          .fd-date-value { font-size: 11px; }
          .fd-date-label { font-size: 9px; }
          .fd-logout { min-height: 36px; padding: 0 12px; font-size: 11px; }
          .fd-welcome { padding: 24px 22px; border-radius: 20px; }
          .fd-welcome-icon { width: 54px; height: 54px; border-radius: 16px; }
          .fd-card { min-height: 220px; padding: 22px; }
        }

        @media (max-width: 480px) {
          .fd-topbar { flex-direction: column; gap: 16px; }
          .fd-top-right { width: 100%; align-items: stretch; }
          .fd-logout { align-self: flex-end; }

          .fd-top-meta {
            display: grid;
            grid-template-columns: auto minmax(0, 1fr);
            align-items: center;
          }

          .fd-role { white-space: normal; text-align: center; line-height: 1.5; }
          .fd-date-card { min-width: 0; }
          .fd-date-value { white-space: normal; line-height: 1.4; }
          .fd-welcome { padding: 20px; }
          .fd-welcome h2 { font-size: 20px; }
          .fd-section-heading h2 { font-size: 18px; }
          .fd-modal { padding: 24px; }
        }

        @media (max-width: 340px) {
          .fd-top-meta { grid-template-columns: 1fr; }
          .fd-role { justify-self: start; }
          .fd-date-card { width: 100%; }
        }

        @media (prefers-reduced-motion: reduce) {
          .fd-page *,
          .fd-loading-screen * {
            animation: none !important;
            transition: none !important;
          }
        }
      `}</style>

      {/* ABSTRACT BACKGROUND */}

      <div className="fd-background">
        <div className="fd-background-grid" />

        <div className="fd-orb fd-orb-one" />
        <div className="fd-orb fd-orb-two" />
        <div className="fd-orb fd-orb-three" />
        <div className="fd-orb fd-orb-four" />

        <div className="fd-abstract-ring fd-ring-one" />
        <div className="fd-abstract-ring fd-ring-two" />
      </div>

      <main className="fd-main">

        {/* TOP BAR */}

        <header className="fd-topbar">

          <div className="fd-brand">
            <div className="fd-brand-icon">
              <GraduationCap size={26} />
            </div>

            <div>
              <div className="fd-brand-name">
                DPP INSTITUTE
                <br />
                OF TECHNOLOGY
              </div>

              <div className="fd-brand-sub">
                Faculty Portal
              </div>
            </div>
          </div>

          <div className="fd-top-right">

            {/* SIGN OUT ON TOP */}

            <button
              className="fd-logout"
              onClick={() => setShowLogout(true)}
              title="Sign out"
            >
              <LogOut size={16} />
              <span>Sign Out</span>
            </button>

            {/* FACULTY TYPE AND DATE ALIGNED BELOW */}

            <div className="fd-top-meta">

              <span className="fd-role">
                {isPermanent
                  ? "PERMANENT FACULTY"
                  : "VISITING FACULTY"}
              </span>

              <div className="fd-date-card">
                <div className="fd-date-icon">
                  <CalendarDays size={20} />
                </div>

                <div className="fd-date-content">
                  <span className="fd-date-label">
                    TODAY'S DATE
                  </span>

                  <span className="fd-date-value">
                    {todayDate}
                  </span>
                </div>
              </div>

            </div>
          </div>

        </header>

        {/* PAGE HEADING */}

        <div className="fd-heading">
          <p className="fd-eyebrow">
            FACULTY WORKSPACE
          </p>

          <h1>Dashboard</h1>

          <p>
            Manage your academic activities and stay connected
            with your department.
          </p>
        </div>

        {error && (
          <div className="fd-error">
            {error}
          </div>
        )}

        {!error && (
          <>

            {/* WELCOME */}

            <section className="fd-welcome">

              <div className="fd-welcome-content">
                <h2>
                  Welcome back, {displayName}!
                </h2>

                <p>
                  Your faculty workspace is ready.
                  Choose a section below to continue.
                </p>
              </div>

              <div className="fd-welcome-icon">
                <GraduationCap size={34} />
              </div>

            </section>

            {/* SERVICES */}

            <div className="fd-section-heading">
              <h2>Faculty Services</h2>

              <span>
                {availableCount} available sections
              </span>
            </div>

            <section className="fd-grid">

              {services.map((service) => {
                const Icon = service.icon;

                const blocked =
                  service.permanentOnly && !isPermanent;

                return (
                  <button
                    key={service.id}
                    type="button"
                    disabled={blocked}
                    className={`fd-card ${
                      blocked ? "restricted" : ""
                    }`}
                    onClick={() => openService(service)}
                    title={
                      blocked
                        ? "Not applicable to Visiting Faculty"
                        : `Open ${service.title}`
                    }
                  >

                    <div className={`fd-card-icon ${service.tone}`}>
                      <Icon size={26} />
                    </div>

                    <span className="fd-card-tag">
                      {service.tag}
                    </span>

                    <h3>{service.title}</h3>

                    <p>{service.description}</p>

                    {blocked ? (
                      <span className="fd-restricted-label">
                        <Ban size={14} />
                        Not Applicable
                      </span>
                    ) : (
                      <span className="fd-card-action">
                        Open section
                        <ArrowRight size={15} />
                      </span>
                    )}

                  </button>
                );
              })}

            </section>

            {/* LOWER PANELS */}

            <section className="fd-lower">

              <div className="fd-panel">

                <h3>
                  <Bell size={20} />
                  Department Updates
                </h3>

                <div className="fd-notice">

                  <div className="fd-notice-icon">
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

                  <div className="fd-notice-icon">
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

              {/* ACCOUNT INFORMATION */}

              <div className="fd-panel">

                <h3>
                  <ShieldCheck size={20} />
                  Account Information
                </h3>

                <div className="fd-account-row">
                  <span>Faculty ID</span>
                  <strong>{facultyId}</strong>
                </div>

                <div className="fd-account-row">
                  <span>Name</span>
                  <strong>{displayName}</strong>
                </div>

                <div className="fd-account-row">
                  <span>Department</span>
                  <strong>
                    {faculty?.deptId || "MCA Department"}
                  </strong>
                </div>

                <div className="fd-account-row">
                  <span>Account type</span>
                  <strong>
                    {isPermanent ? "Permanent" : "Visiting"}
                  </strong>
                </div>

              </div>

            </section>

          </>
        )}

        <footer className="fd-footer">
          Â© {new Date().getFullYear()} DPP Institute of Technology
          Â· Faculty Portal
        </footer>

      </main>

      {/* RESTRICTED MODULE NOTICE */}

      {showRestricted && (
        <div
          className="fd-overlay"
          onClick={() => setShowRestricted(false)}
        >
          <div
            className="fd-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="fd-modal-icon">
              <LockKeyhole size={26} />
            </div>

            <h2>{restrictedTitle}</h2>

            <p>{restrictedMessage}</p>

            <div className="fd-modal-actions">
              <button
                className="primary"
                onClick={() => setShowRestricted(false)}
              >
                Okay
              </button>
            </div>

          </div>
        </div>
      )}

      {/* LOGOUT CONFIRMATION */}

      {showLogout && (
        <div
          className="fd-overlay"
          onClick={() => setShowLogout(false)}
        >
          <div
            className="fd-modal"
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

              <button
                onClick={() => setShowLogout(false)}
              >
                Stay here
              </button>

              <button
                className="danger"
                onClick={logout}
              >
                Sign out
              </button>

            </div>

          </div>
        </div>
      )}

    </div>
  );
}
