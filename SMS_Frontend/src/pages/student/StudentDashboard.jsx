import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Bell,
  BookOpen,
  BookOpenCheck,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  ClipboardList,
  GraduationCap,
  Menu,
  ShieldCheck,
  Sparkles,
  UserRound,
  X,
  Clock3,
  LayoutDashboard,
  CalendarCheck,
  LockKeyhole,
} from "lucide-react";

import { useStudentLayout } from "../../components/layout/StudentLayout";
import { getClassesForDay, SECTION_NAMES } from "./routineData";
import api from "../../services/api";

function getInitials(name = "Student") {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "ST"
  );
}

function formatDate(date, options) {
  return date.toLocaleDateString("en-IN", options);
}

export default function StudentDashboard() {
  const navigate = useNavigate();
  const { openSidebar } = useStudentLayout();

  const [profile, setProfile] = useState(null);
  const [profilePreview, setProfilePreview] = useState(false);
  const [calendarDate, setCalendarDate] = useState(() => new Date());
  const [selectedDate, setSelectedDate] = useState(() => new Date());
  const [showHelp, setShowHelp] = useState(false);

  const today = new Date();

  // =========================================
  // AUTHENTICATION AND PROFILE
  // =========================================

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      const token = localStorage.getItem("sms_token");
      const role = localStorage.getItem("sms_role");

      if (!token || role !== "STUDENT") {
        navigate("/login/student", { replace: true });
        return;
      }

      try {
        const response = await api.get("/student/profile");

        if (active) {
          setProfile(response.data);
        }
      } catch (error) {
        if (!active) return;

        const status = error.response?.status;

        if (status === 401 || status === 403) {
          localStorage.removeItem("sms_token");
          localStorage.removeItem("sms_role");
          localStorage.removeItem("sms_student_id");

          navigate("/login/student", { replace: true });
          return;
        }

        setProfilePreview(true);
      }
    }

    loadProfile();

    return () => {
      active = false;
    };
  }, [navigate]);

  // =========================================
  // STUDENT DETAILS
  // =========================================

  const shownProfile = profile || {
    name: "Student Name",
    studentId:
      localStorage.getItem("sms_student_id") || "STUDENT-XXXX",
    sessionId: "Session details pending",
  };

  const displayName =
    shownProfile.name ||
    shownProfile.studentName ||
    "Student";

  const studentId =
    shownProfile.studentId ||
    shownProfile.studentID ||
    localStorage.getItem("sms_student_id") ||
    "Student ID pending";

  const session =
    shownProfile.sessionId ||
    shownProfile.session ||
    "Session not available";

  const semesterValue =
    shownProfile.currentSemesterName ||
    shownProfile.semesterName ||
    shownProfile.currentSemester ||
    shownProfile.currentSemesterId ||
    shownProfile.semesterId ||
    null;

  const getSemesterLabel = (value) => {
    if (
      value === null ||
      value === undefined ||
      value === ""
    ) {
      return "Semester not assigned";
    }

    if (
      typeof value === "string" &&
      /semester/i.test(value)
    ) {
      return value;
    }

    const semesterNumber = Number(value);

    if (
      !Number.isInteger(semesterNumber) ||
      semesterNumber < 1
    ) {
      return String(value);
    }

    const suffix =
      semesterNumber % 100 >= 11 &&
      semesterNumber % 100 <= 13
        ? "th"
        : semesterNumber % 10 === 1
        ? "st"
        : semesterNumber % 10 === 2
        ? "nd"
        : semesterNumber % 10 === 3
        ? "rd"
        : "th";

    return `${semesterNumber}${suffix} Semester`;
  };

  const currentSemesterLabel =
    getSemesterLabel(semesterValue);

  const courseCode = String(
    shownProfile.courseId ||
      shownProfile.courseCode ||
      shownProfile.course?.courseId ||
      shownProfile.course?.courseCode ||
      ""
  )
    .trim()
    .toUpperCase();

  const courseDetails = {
    MCA: {
      name: "MCA",
      fullName: "Master of Computer Applications",
      department: "MCA DEPARTMENT",
    },
    BCA: {
      name: "BCA",
      fullName: "Bachelor of Computer Applications",
      department: "BCA DEPARTMENT",
    },
  };

  const course = courseDetails[courseCode] || {
    name: courseCode || "Course",
    fullName: "Course details unavailable",
    department: "STUDENT DEPARTMENT",
  };

  const courseDisplay =
    `${course.name} — ${course.fullName}`;

  // =========================================
  // CALENDAR
  // =========================================

  const monthStart = new Date(
    calendarDate.getFullYear(),
    calendarDate.getMonth(),
    1
  );

  const daysInMonth = new Date(
    calendarDate.getFullYear(),
    calendarDate.getMonth() + 1,
    0
  ).getDate();

  const calendarStartDay = monthStart.getDay();

  const changeMonth = (amount) => {
    setCalendarDate(
      new Date(
        calendarDate.getFullYear(),
        calendarDate.getMonth() + amount,
        1
      )
    );
  };

  const goToToday = () => {
    const now = new Date();

    setCalendarDate(now);
    setSelectedDate(now);
  };

  // =========================================
  // TODAY'S CLASSES
  // =========================================

  const getTodayClasses = (section) => {
    return getClassesForDay(
      today.getDay(),
      section,
      courseCode
    );
  };

  const totalClasses = SECTION_NAMES.reduce(
    (total, section) =>
      total + getTodayClasses(section).length,
    0
  );

  // =========================================
  // RENDER
  // =========================================

  return (
    <div className="academic-dashboard">

      <style>{`

        /* =========================================
           DESIGN TOKENS (original navy / gold / cream)
        ========================================= */

        .academic-dashboard {
          --navy: #202945;
          --navy-2: #303b5d;
          --navy-3: #3c4b72;
          --navy-dark: #151c33;

          --gold: #c19a52;
          --gold-dark: #a27b38;
          --gold-soft: #e9cb8c;
          --gold-light: #fbf4e7;

          --mint: #e4f5ed;
          --mint-dark: #2f7d5c;

          --blue-light: #e9efff;
          --blue-dark: #3f5c9e;

          --ink: #202945;
          --muted: #4f5a74;

          --border: #d9dfeb;
          --surface: #ffffff;

          min-height: 100vh;
          width: 100%;
          position: relative;
          isolation: isolate;
          overflow: hidden;

          color: var(--ink);
          font-family: Inter, "Segoe UI", Roboto, Arial, sans-serif;
          font-weight: 500;
          -webkit-font-smoothing: antialiased;
          text-rendering: optimizeLegibility;

          background:
            radial-gradient(circle at 5% 5%, rgba(193,154,82,.16), transparent 30%),
            radial-gradient(circle at 95% 30%, rgba(103,129,190,.16), transparent 32%),
            linear-gradient(135deg, #f0f3fa 0%, #e9eef8 48%, #f7f3ea 100%);
        }

        .academic-dashboard *,
        .academic-dashboard *::before,
        .academic-dashboard *::after {
          box-sizing: border-box;
        }

        .academic-dashboard button,
        .academic-dashboard a,
        .academic-dashboard select {
          font: inherit;
        }

        .academic-dashboard button { cursor: pointer; }
        .academic-dashboard a { text-decoration: none; color: inherit; }

        /* =========================================
           BACKGROUND
        ========================================= */

        .ad-background {
          position: absolute;
          inset: 0;
          z-index: -1;
          pointer-events: none;
          overflow: hidden;
        }

        .ad-background::before {
          content: "";
          position: absolute;
          inset: 0;
          background-image:
            linear-gradient(rgba(48,59,93,.045) 1px, transparent 1px),
            linear-gradient(90deg, rgba(48,59,93,.045) 1px, transparent 1px);
          background-size: 60px 60px;
          mask-image: linear-gradient(to bottom, #000, transparent 75%);
          -webkit-mask-image: linear-gradient(to bottom, #000, transparent 75%);
        }

        .ad-orb {
          position: absolute;
          border-radius: 50%;
          animation: orbFloat 10s ease-in-out infinite;
        }

        .ad-orb-one {
          width: 360px; height: 360px;
          background: rgba(193,154,82,.12);
          top: 100px; left: -190px;
        }

        .ad-orb-two {
          width: 450px; height: 450px;
          background: rgba(101,124,188,.12);
          right: -220px; top: 420px;
          animation-delay: -4s;
        }

        .ad-orb-three {
          width: 220px; height: 220px;
          background: rgba(32,41,69,.07);
          left: 40%; bottom: -120px;
          animation-delay: -7s;
        }

        @keyframes orbFloat {
          0%,100% { transform: translate3d(0,0,0); }
          50% { transform: translate3d(18px,-22px,0); }
        }

        /* =========================================
           LAYOUT
        ========================================= */

        .ad-main {
          width: 100%;
          max-width: 1580px;
          margin: 0 auto;
          min-height: 100vh;
        }

        .ad-content { padding: 25px 36px 35px; }

        /* =========================================
           TOP BAR (navy)
        ========================================= */

        .ad-topbar {
          height: 72px;
          padding: 0 36px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          background: linear-gradient(110deg, var(--navy-dark), var(--navy) 60%, var(--navy-2));
          border-bottom: 3px solid var(--gold);
          box-shadow: 0 8px 24px rgba(32,41,69,.22);
        }

        .ad-top-left,
        .ad-top-right {
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .ad-brand-icon {
          width: 43px; height: 43px;
          display: grid; place-items: center;
          color: var(--gold-soft);
          background: rgba(255,255,255,.1);
          border: 1.5px solid var(--gold);
          border-radius: 14px;
        }

        .ad-brand-copy strong {
          display: block;
          font-size: 14px;
          font-weight: 850;
          color: #fff;
        }

        .ad-brand-copy span {
          display: block;
          margin-top: 3px;
          color: var(--gold-soft);
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 1.2px;
        }

        .ad-breadcrumb {
          display: flex;
          align-items: center;
          gap: 9px;
          margin-left: 20px;
          color: #b9c2dc;
          font-size: 12px;
          font-weight: 600;
        }

        .ad-breadcrumb strong { color: #fff; font-weight: 800; }

        .ad-menu-button,
        .ad-notification,
        .ad-avatar {
          display: grid;
          place-items: center;
          border: 1.5px solid rgba(255,255,255,.28);
          color: #fff;
          background: rgba(255,255,255,.08);
          transition: .25s ease;
        }

        .ad-menu-button { width: 40px; height: 40px; border-radius: 12px; }

        .ad-menu-button:hover,
        .ad-notification:hover {
          background: var(--gold);
          border-color: var(--gold);
          color: var(--navy-dark);
        }

        .ad-notification {
          width: 42px; height: 42px;
          position: relative;
          border-radius: 14px;
        }

        .ad-notification:hover { transform: translateY(-3px); }

        .ad-notification-dot {
          position: absolute;
          top: 8px; right: 9px;
          width: 9px; height: 9px;
          border: 2px solid var(--navy);
          background: #e5484d;
          border-radius: 50%;
        }

        .ad-avatar {
          width: 43px; height: 43px;
          font-size: 13px;
          font-weight: 850;
          color: var(--navy-dark);
          background: linear-gradient(140deg, var(--gold-soft), var(--gold));
          border-color: var(--gold-soft);
          border-radius: 15px;
        }

        .ad-avatar:hover { transform: rotate(-5deg) scale(1.06); }

        .ad-secure {
          display: flex;
          align-items: center;
          gap: 7px;
          color: #9fe0bf;
          font-size: 11px;
          font-weight: 800;
        }

        /* =========================================
           PREVIEW NOTICE
        ========================================= */

        .ad-preview {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 13px 17px;
          margin-bottom: 20px;
          border: 1.5px solid #c9a24f;
          border-left: 5px solid var(--gold);
          border-radius: 13px;
          background: #fff6dd;
          color: #5a3f0c;
          font-size: 12px;
          font-weight: 700;
        }

        /* =========================================
           HERO (the bold navy moment)
        ========================================= */

        .ad-hero {
          position: relative;
          isolation: isolate;
          overflow: hidden;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 30px;
          min-height: 265px;
          padding: 40px 48px;
          color: #fff;
          background:
            radial-gradient(circle at 78% 30%, rgba(193,154,82,.26), transparent 26%),
            linear-gradient(115deg, #151c33 0%, #202945 52%, #344365 100%);
          border: 1px solid rgba(255,255,255,.14);
          border-left: 6px solid var(--gold);
          border-radius: 27px;
          box-shadow: 0 22px 46px rgba(32,41,69,.28), inset 0 1px rgba(255,255,255,.12);
          animation: heroEnter .75s cubic-bezier(.2,.8,.2,1) both;
        }

        @keyframes heroEnter {
          from { opacity: 0; transform: translateY(22px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .ad-hero::before {
          content: "";
          position: absolute;
          z-index: -1;
          width: 430px; height: 430px;
          right: 5%; top: -280px;
          border: 1px solid rgba(255,255,255,.12);
          border-radius: 50%;
          box-shadow:
            0 0 0 30px rgba(255,255,255,.025),
            0 0 0 65px rgba(255,255,255,.025),
            0 0 0 100px rgba(255,255,255,.02);
        }

        .ad-hero::after {
          content: "✦";
          position: absolute;
          right: 34%; top: 24%;
          color: var(--gold-soft);
          font-size: 26px;
          opacity: .75;
          animation: sparkle 3s ease-in-out infinite;
        }

        @keyframes sparkle {
          0%,100% { opacity: .45; transform: scale(.8) rotate(0); }
          50% { opacity: 1; transform: scale(1.25) rotate(35deg); }
        }

        .ad-hero-copy { max-width: 730px; position: relative; z-index: 2; }

        .ad-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 9px;
          padding: 8px 13px;
          border: 1.5px solid rgba(233,203,140,.45);
          border-radius: 30px;
          background: rgba(255,255,255,.1);
          color: var(--gold-soft);
          font-size: 10px;
          font-weight: 850;
          letter-spacing: 1.7px;
        }

        .ad-hero h1 {
          margin: 22px 0 9px;
          font-size: clamp(31px, 4vw, 47px);
          line-height: 1.12;
          font-weight: 850;
          letter-spacing: -1.6px;
          color: #fff;
        }

        .ad-hero h1 span { color: var(--gold-soft); }

        .ad-hero-description {
          margin: 0;
          max-width: 590px;
          color: #dde3f2;
          font-size: 13px;
          line-height: 1.8;
        }

        .ad-hero-meta {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          margin-top: 23px;
        }

        .ad-meta-pill {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 9px 13px;
          border: 1.5px solid rgba(255,255,255,.28);
          border-radius: 30px;
          background: rgba(255,255,255,.1);
          color: #fff;
          font-size: 11px;
          font-weight: 700;
        }

        .ad-meta-pill svg { color: var(--gold-soft); }

        .ad-hero-art {
          position: relative;
          flex-shrink: 0;
          width: 185px; height: 185px;
          display: grid;
          place-items: center;
        }

        .ad-hero-ring {
          position: absolute;
          border: 1px solid rgba(233,203,140,.5);
          border-radius: 50%;
          animation: ringRotate 17s linear infinite;
        }

        .ad-hero-ring.one { inset: 0; }
        .ad-hero-ring.two { inset: 18px; border-style: dashed; animation-direction: reverse; }

        @keyframes ringRotate { to { transform: rotate(360deg); } }

        .ad-hero-book {
          width: 105px; height: 105px;
          display: grid;
          place-items: center;
          color: #f6dea5;
          border: 1px solid rgba(255,255,255,.3);
          border-radius: 30px;
          background: linear-gradient(145deg, #485b82, #202945);
          box-shadow: 0 12px 35px rgba(0,0,0,.28), inset 0 1px rgba(255,255,255,.3);
          transform: rotate(-8deg);
          animation: bookFloat 4s ease-in-out infinite;
        }

        @keyframes bookFloat {
          0%,100% { transform: translateY(0) rotate(-8deg); }
          50% { transform: translateY(-10px) rotate(-3deg); }
        }

        .ad-hero-ribbon {
          position: absolute;
          top: 0; right: 34px;
          padding: 10px 17px;
          border-radius: 0 0 12px 12px;
          color: var(--navy-dark);
          background: var(--gold-soft);
          font-size: 9px;
          font-weight: 900;
          letter-spacing: 1px;
        }

        /* =========================================
           SECTION TITLES
        ========================================= */

        .ad-section-title {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 15px;
          margin-bottom: 18px;
        }

        .ad-section-title > div > span {
          display: inline-block;
          margin-bottom: 8px;
          padding-left: 34px;
          position: relative;
          color: var(--gold-dark);
          font-size: 10px;
          font-weight: 900;
          letter-spacing: 1.6px;
        }

        .ad-section-title > div > span::before {
          content: "";
          position: absolute;
          left: 0; top: 50%;
          width: 24px; height: 3px;
          border-radius: 4px;
          background: var(--gold);
        }

        .ad-section-title h2 {
          margin: 0;
          color: var(--navy);
          font-size: 24px;
          font-weight: 850;
          letter-spacing: -.6px;
        }

        .ad-section-title p {
          margin: 6px 0 0;
          color: var(--muted);
          font-size: 12px;
          line-height: 1.6;
        }

        .ad-text-link {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          flex-shrink: 0;
          padding: 9px 15px;
          border-radius: 30px;
          color: #fff;
          background: white;
          font-size: 12px;
          font-weight: 800;
          transition: .25s ease;
          box-shadow: 0 8px 22px rgba(13, 25, 63, 0.1);
        }

        .ad-text-link:hover {
          gap: 12px;
          color: white;
          background: var(--navy);
          box-shadow: 0 8px 22px rgba(32,41,69,.10);
        }

        /* =========================================
           OVERVIEW CARDS
        ========================================= */

        .ad-overview {
          display: grid;
          grid-template-columns: repeat(3, minmax(0,1fr));
          gap: 17px;
          margin: 23px 0 34px;
        }

        .ad-overview-card {
          position: relative;
          overflow: hidden;
          min-height: 124px;
          padding: 21px;
          display: flex;
          align-items: center;
          gap: 16px;
          border: 1.5px solid var(--border);
          border-bottom: 4px solid var(--navy);
          border-radius: 20px;
          background: #fff;
          box-shadow: 0 8px 22px rgba(32,41,69,.10);
          transition: transform .35s cubic-bezier(.2,.8,.2,1), box-shadow .35s ease, border-color .35s ease;
          animation: cardEnter .65s both;
        }

        .ad-overview-card:nth-child(2) { animation-delay: .1s; }
        .ad-overview-card:nth-child(3) { animation-delay: .2s; }

        @keyframes cardEnter {
          from { opacity: 0; transform: translateY(17px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .ad-overview-card:hover {
          transform: translateY(-6px);
          border-color: var(--gold);
          border-bottom-color: var(--gold);
          box-shadow: 0 16px 32px rgba(32,41,69,.16);
        }

        .ad-overview-icon {
          width: 53px; height: 53px;
          flex-shrink: 0;
          display: grid;
          place-items: center;
          border-radius: 17px;
        }

        .ad-overview-icon.gold { color: #8a6422; background: var(--gold-light); }
        .ad-overview-icon.blue { color: var(--blue-dark); background: var(--blue-light); }
        .ad-overview-icon.mint { color: var(--mint-dark); background: var(--mint); }

        .ad-overview-copy { min-width: 0; }

        .ad-overview-copy span {
          display: block;
          margin-bottom: 6px;
          color: var(--muted);
          font-size: 11px;
          font-weight: 800;
        }

        .ad-overview-copy strong {
          display: block;
          color: var(--navy);
          font-size: 18px;
          font-weight: 850;
          line-height: 1.3;
          overflow-wrap: anywhere;
        }

        .ad-overview-copy small {
          display: block;
          margin-top: 5px;
          color: var(--muted);
          font-size: 10px;
          font-weight: 600;
          line-height: 1.5;
        }

        .ad-overview-check {
          position: absolute;
          top: 15px; right: 15px;
          color: #2f9a68;
        }

        /* =========================================
           WORKSPACE
        ========================================= */

        .ad-workspace {
          display: grid;
          grid-template-columns: minmax(0, 1.65fr) minmax(290px, .8fr);
          gap: 23px;
          align-items: start;
        }

        .ad-primary-column,
        .ad-side-column {
          display: flex;
          flex-direction: column;
          gap: 28px;
          min-width: 0;
        }

        .ad-panel {
          min-width: 0;
          padding: 24px;
          border: 1.5px solid var(--border);
          border-radius: 21px;
          background: #fff;
          box-shadow: 0 8px 24px rgba(32,41,69,.09);
          transition: box-shadow .3s ease, border-color .3s ease;
        }

        .ad-panel:hover {
          border-color: #c5cede;
          box-shadow: 0 14px 30px rgba(32,41,69,.13);
        }

        /* =========================================
           TODAY'S TIMETABLE
        ========================================= */

        .ad-routine-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 12px;
          margin-bottom: 19px;
        }

        .ad-routine-date {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 9px 14px;
          color: #fff;
          background: var(--navy);
          border-radius: 30px;
          font-size: 11px;
          font-weight: 800;
        }

        .ad-routine-date svg { color: var(--gold-soft); }

        .ad-routine-heading .ad-routine-date:last-child {
          color: var(--navy);
          background: var(--gold-light);
          border: 1.5px solid #d9bf86;
        }

        .ad-routine-heading .ad-routine-date:last-child svg { color: var(--gold-dark); }

        .ad-routine-sections {
          display: grid;
          grid-template-columns: repeat(2, minmax(0,1fr));
          gap: 14px;
        }

        .ad-section-card {
          min-width: 0;
          padding: 17px;
          border: 1.5px solid var(--border);
          border-radius: 17px;
          background: linear-gradient(145deg, #ffffff, #f4f6fb);
          transition: .3s ease;
        }

        .ad-section-card:hover {
          transform: translateY(-3px);
          border-color: var(--gold);
          box-shadow: 0 10px 22px rgba(32,41,69,.11);
        }

        .ad-section-card-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 8px;
          padding: 10px 12px;
          margin: -4px -4px 8px;
          border-radius: 11px;
          background: var(--navy);
        }

        .ad-section-card-header strong {
          color: #fff;
          font-size: 13px;
          font-weight: 850;
        }

        .ad-class-count {
          padding: 5px 10px;
          border-radius: 30px;
          color: var(--navy-dark);
          background: var(--gold-soft);
          font-size: 9px;
          font-weight: 850;
          white-space: nowrap;
        }

        .ad-class-list { display: flex; flex-direction: column; }

        .ad-class-item {
          display: grid;
          grid-template-columns: 73px minmax(0,1fr);
          gap: 12px;
          padding: 15px 0;
          border-bottom: 1.5px solid #e3e8f2;
        }

        .ad-class-item:last-child { border-bottom: none; padding-bottom: 2px; }

        .ad-class-time {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 5px;
          color: var(--gold-dark);
          font-size: 10px;
          font-weight: 850;
        }

        .ad-class-time small { color: var(--muted); font-size: 9px; font-weight: 700; }

        .ad-class-details { min-width: 0; }

        .ad-class-details strong {
          display: block;
          color: var(--navy);
          font-size: 12px;
          font-weight: 850;
        }

        .ad-class-details p {
          margin: 5px 0;
          color: var(--muted);
          font-size: 11px;
          font-weight: 600;
          line-height: 1.5;
        }

        .ad-class-details small {
          display: inline-block;
          padding: 5px 8px;
          border-radius: 7px;
          color: #14532d;
          background: #e1f3e8;
          border: 1px solid #a4d4b6;
          font-size: 9px;
          font-weight: 800;
          line-height: 1.5;
        }

        .ad-empty-classes {
          display: flex;
          align-items: center;
          gap: 10px;
          min-height: 100px;
          color: var(--muted);
          font-size: 11px;
          font-weight: 600;
          line-height: 1.7;
        }

        .ad-empty-classes svg { flex-shrink: 0; color: var(--gold); }

        /* =========================================
           DATE WIDGET
        ========================================= */

        .ad-date-widget {
          position: relative;
          overflow: hidden;
          padding: 24px;
          border: 1.5px solid #d9bf86;
          border-radius: 21px;
          background:
            radial-gradient(circle at 100% 0%, rgba(193,154,82,.22), transparent 42%),
            linear-gradient(145deg, #fffdf8, #f9ecd0);
          box-shadow: 0 10px 26px rgba(32,41,69,.11);
          transition: .3s ease;
        }

        .ad-date-widget:hover {
          transform: translateY(-4px);
          box-shadow: 0 16px 30px rgba(32,41,69,.16);
        }

        .ad-date-widget-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .ad-date-widget-top > span {
          color: #7a5513;
          font-size: 10px;
          font-weight: 900;
          letter-spacing: 1.5px;
        }

        .ad-date-widget-icon {
          width: 42px; height: 42px;
          display: grid;
          place-items: center;
          color: var(--gold-soft);
          background: var(--navy);
          border-radius: 14px;
        }

        .ad-date-main {
          display: flex;
          align-items: center;
          gap: 17px;
          margin-top: 20px;
        }

        .ad-date-number {
          width: 78px; height: 83px;
          flex-shrink: 0;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          gap: 5px;
          color: #fff;
          background: linear-gradient(145deg, var(--navy-2), var(--navy-dark));
          border-bottom: 4px solid var(--gold);
          border-radius: 16px;
          box-shadow: 0 8px 18px rgba(32,41,69,.26);
        }

        .ad-date-number strong { font-size: 34px; line-height: 1; font-weight: 900; }

        .ad-date-number span {
          color: var(--gold-soft);
          font-size: 10px;
          font-weight: 850;
          letter-spacing: 1.5px;
          text-transform: uppercase;
        }

        .ad-date-copy h3 {
          margin: 0 0 6px;
          color: var(--navy);
          font-size: 18px;
          font-weight: 850;
        }

        .ad-date-copy p {
          margin: 0 0 5px;
          color: var(--muted);
          font-size: 10px;
          font-weight: 600;
          line-height: 1.5;
        }

        .ad-date-footer {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-top: 20px;
          padding-top: 15px;
          border-top: 1.5px solid #e2d0a6;
          color: #1f6b47;
          font-size: 10px;
          font-weight: 800;
        }

        /* =========================================
           CALENDAR
        ========================================= */

        .ad-calendar-panel {
          padding: 22px;
          border: 1.5px solid var(--border);
          border-top: 5px solid var(--navy);
          border-radius: 21px;
          background: #fff;
          box-shadow: 0 8px 24px rgba(32,41,69,.09);
        }

        .ad-calendar-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
          margin-bottom: 18px;
        }

        .ad-calendar-header span {
          display: block;
          margin-bottom: 5px;
          color: var(--gold-dark);
          font-size: 9px;
          font-weight: 900;
          letter-spacing: 1.4px;
        }

        .ad-calendar-header h3 {
          margin: 0;
          color: var(--navy);
          font-size: 19px;
          font-weight: 850;
        }

        .ad-today-button {
          padding: 8px 13px;
          border: 1.5px solid var(--navy);
          border-radius: 30px;
          color: var(--navy);
          background: #fff;
          font-size: 10px;
          font-weight: 850;
          transition: .2s ease;
        }

        .ad-today-button:hover { color: #fff; background: var(--navy); }

        .ad-calendar-controls {
          display: grid;
          grid-template-columns: 34px minmax(0,1fr) minmax(0,.8fr) 34px;
          gap: 7px;
          margin-bottom: 17px;
        }

        .ad-calendar-controls button {
          width: 34px; height: 34px;
          display: grid;
          place-items: center;
          border: 1.5px solid var(--navy);
          border-radius: 10px;
          color: #fff;
          background: var(--navy);
          transition: .2s ease;
        }

        .ad-calendar-controls button:hover {
          color: var(--navy-dark);
          background: var(--gold);
          border-color: var(--gold);
        }

        .ad-calendar-controls select {
          width: 100%;
          min-width: 0;
          padding: 0 7px;
          border: 1.5px solid #c9d1e3;
          border-radius: 9px;
          color: var(--navy);
          background: #f5f7fc;
          font-size: 10px;
          font-weight: 750;
          outline: none;
        }

        .ad-calendar-controls select:focus { border-color: var(--gold); }

        .ad-calendar-grid {
          display: grid;
          grid-template-columns: repeat(7, minmax(0,1fr));
          gap: 5px;
        }

        .ad-calendar-weekdays { margin-bottom: 8px; }

        .ad-calendar-weekdays span {
          display: grid;
          place-items: center;
          height: 28px;
          color: var(--gold-dark);
          font-size: 9px;
          font-weight: 900;
        }

        .ad-calendar-days button,
        .ad-calendar-blank {
          width: 100%;
          aspect-ratio: 1;
          min-width: 0;
          display: grid;
          place-items: center;
          border-radius: 10px;
        }

        .ad-calendar-days button {
          border: 1.5px solid transparent;
          color: #2e3956;
          background: #f5f7fc;
          font-size: 10px;
          font-weight: 700;
          transition: .2s ease;
        }

        .ad-calendar-days button:hover {
          color: var(--navy);
          background: var(--gold-light);
          border-color: #d9bf86;
          transform: scale(1.07);
        }

        .ad-calendar-days button.is-today {
          border: 1.5px solid var(--gold);
          color: #6b4a0f;
          background: var(--gold-light);
          font-weight: 900;
        }

        .ad-calendar-days button.is-selected {
          color: #fff;
          background: var(--navy);
          border-color: var(--navy);
          box-shadow: 0 5px 12px rgba(32,41,69,.28);
        }

        .ad-calendar-days button.is-selected:hover { color: #fff; background: var(--navy-2); }

        .ad-selected-date {
          margin-top: 17px;
          padding: 13px 15px;
          border-radius: 13px;
          background: linear-gradient(110deg, var(--navy), var(--navy-2));
          border-left: 4px solid var(--gold);
        }

        .ad-selected-date span {
          display: block;
          margin-bottom: 6px;
          color: var(--gold-soft);
          font-size: 9px;
          font-weight: 900;
          letter-spacing: 1px;
        }

        .ad-selected-date strong {
          color: #fff;
          font-size: 11px;
          font-weight: 800;
          line-height: 1.6;
        }

        /* =========================================
           MARKS
        ========================================= */

        .ad-marks-section { margin-top: 31px; }

        .ad-marks-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0,1fr));
          gap: 17px;
        }

        .ad-mark-card {
          position: relative;
          overflow: hidden;
          min-height: 230px;
          padding: 24px;
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          text-align: left;
          border: 1.5px solid var(--border);
          border-radius: 21px;
          background: #fff;
          box-shadow: 0 8px 22px rgba(32,41,69,.09);
          transition: transform .35s cubic-bezier(.2,.8,.2,1), box-shadow .35s ease, border-color .35s ease;
        }

        .ad-mark-card::after {
          content: "";
          position: absolute;
          width: 150px; height: 150px;
          right: -65px; bottom: -85px;
          border-radius: 50%;
          background: rgba(193,154,82,.12);
          transition: .4s ease;
        }

        .ad-mark-card:hover {
          transform: translateY(-7px);
          border-color: var(--navy);
          box-shadow: 0 18px 34px rgba(32,41,69,.18);
        }

        .ad-mark-card:hover::after { transform: scale(1.7); }

        .ad-mark-card.ca {
          border-top: 5px solid var(--gold);
          background: linear-gradient(145deg, #fffdf6, #fbf0d6);
        }

        .ad-mark-card.university {
          border-top: 5px solid var(--navy);
          background: linear-gradient(145deg, #ffffff, #e9eefb);
        }

        .ad-mark-icon {
          width: 52px; height: 52px;
          display: grid;
          place-items: center;
          margin-bottom: 19px;
          border-radius: 17px;
        }

        .ad-mark-card.ca .ad-mark-icon { color: #6b4a0f; background: #f7e6bd; }
        .ad-mark-card.university .ad-mark-icon { color: var(--gold-soft); background: var(--navy); }

        .ad-mark-kicker {
          color: var(--gold-dark);
          font-size: 9px;
          font-weight: 900;
          letter-spacing: 1.2px;
        }

        .ad-mark-card > strong {
          margin-top: 8px;
          color: var(--navy);
          font-size: 21px;
          font-weight: 900;
        }

        .ad-mark-card > p {
          margin: 9px 0 19px;
          color: var(--muted);
          font-size: 11px;
          font-weight: 600;
          line-height: 1.7;
        }

        .ad-mark-action {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          margin-top: auto;
          padding: 9px 15px;
          border-radius: 12px;
          color: #fff;
          background: var(--navy);
          font-size: 11px;
          font-weight: 850;
          transition: .25s ease;
        }

        .ad-mark-card:hover .ad-mark-action {
          gap: 13px;
          color: var(--navy-dark);
          background: var(--gold);
        }

        .ad-disclaimer {
          display: flex;
          align-items: flex-start;
          gap: 8px;
          margin: 14px 0 0;
          color: var(--muted);
          font-size: 10px;
          font-weight: 600;
          line-height: 1.7;
        }

        .ad-disclaimer svg { flex-shrink: 0; color: var(--mint-dark); }

        /* =========================================
           SECURITY STRIP
        ========================================= */

        .ad-security {
          display: flex;
          align-items: center;
          gap: 18px;
          margin-top: 30px;
          padding: 22px 25px;
          border-left: 6px solid var(--gold);
          border-radius: 19px;
          background:
            radial-gradient(circle at 100% 0%, rgba(193,154,82,.2), transparent 40%),
            linear-gradient(110deg, #151c33, #202945 60%, #303b5d);
          color: #fff;
          box-shadow: 0 12px 28px rgba(32,41,69,.24);
          transition: .3s ease;
        }

        .ad-security:hover { transform: translateY(-3px); box-shadow: 0 18px 34px rgba(32,41,69,.30); }

        .ad-security-icon {
          width: 51px; height: 51px;
          flex-shrink: 0;
          display: grid;
          place-items: center;
          color: var(--gold-soft);
          background: rgba(255,255,255,.1);
          border: 1.5px solid rgba(233,203,140,.5);
          border-radius: 16px;
        }

        .ad-security-copy strong { display: block; color: #fff; font-size: 13px; font-weight: 850; }

        .ad-security-copy p {
          margin: 6px 0 0;
          color: #d3daec;
          font-size: 10px;
          font-weight: 500;
          line-height: 1.7;
        }

        .ad-security-badge {
          margin-left: auto;
          flex-shrink: 0;
          display: flex;
          align-items: center;
          gap: 7px;
          padding: 9px 13px;
          color: #fff;
          background: #1f7a50;
          border: 1.5px solid #4aae7e;
          border-radius: 30px;
          font-size: 10px;
          font-weight: 800;
        }

        /* =========================================
           FOOTER
        ========================================= */

        .ad-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 15px;
          margin-top: 27px;
          padding: 19px 5px 5px;
          border-top: 1.5px solid rgba(32,41,69,.16);
          color: var(--muted);
          font-size: 10px;
          font-weight: 600;
        }

        .ad-footer button {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 9px 15px;
          color: #fff;
          background: var(--navy);
          border: 1.5px solid var(--navy);
          border-radius: 30px;
          font-size: 10px;
          font-weight: 800;
          transition: .25s ease;
        }

        .ad-footer button:hover {
          color: var(--navy-dark);
          background: var(--gold);
          border-color: var(--gold);
          transform: translateY(-2px);
        }

        /* =========================================
           HELP PANEL
        ========================================= */

        .ad-help-panel {
          position: fixed;
          z-index: 100;
          right: 25px; bottom: 25px;
          width: min(350px, calc(100vw - 30px));
          padding: 0 21px 21px;
          overflow: hidden;
          border: 1.5px solid var(--gold);
          border-radius: 19px;
          background: #fff;
          box-shadow: 0 22px 60px rgba(32,41,69,.34);
          animation: helpEnter .3s ease both;
        }

        @keyframes helpEnter {
          from { opacity: 0; transform: translateY(15px) scale(.96); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }

        .ad-help-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          margin: 0 -21px;
          padding: 16px 21px;
          background: linear-gradient(110deg, var(--navy-dark), var(--navy));
          border-bottom: 3px solid var(--gold);
        }

        .ad-help-header h3 { margin: 0; color: #fff; font-size: 18px; font-weight: 850; }

        .ad-help-close {
          width: 34px; height: 34px;
          display: grid;
          place-items: center;
          color: #fff;
          background: rgba(255,255,255,.12);
          border: 1.5px solid rgba(255,255,255,.3);
          border-radius: 10px;
        }

        .ad-help-close:hover { color: var(--navy-dark); background: var(--gold); border-color: var(--gold); }

        .ad-help-panel p {
          margin: 16px 0;
          color: var(--muted);
          font-size: 12px;
          font-weight: 500;
          line-height: 1.8;
        }

        .ad-help-done {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 10px 16px;
          color: #fff;
          background: var(--navy);
          border: none;
          border-radius: 30px;
          font-size: 11px;
          font-weight: 800;
          transition: .2s ease;
        }

        .ad-help-done:hover { color: var(--navy-dark); background: var(--gold); }

        /* =========================================
           ACCESSIBILITY
        ========================================= */

        .academic-dashboard button:focus-visible,
        .academic-dashboard a:focus-visible,
        .academic-dashboard select:focus-visible {
          outline: 3px solid var(--gold);
          outline-offset: 3px;
        }

        /* =========================================
           DESKTOP: larger type and spacing
        ========================================= */

        @media (min-width: 901px) {
          .academic-dashboard svg { zoom: 1.35; }

          .ad-main { max-width: 2200px; }
          .ad-content { padding: 36px 54px 50px; }

          .ad-topbar { height: 96px; padding: 0 54px; }
          .ad-top-left, .ad-top-right { gap: 22px; }
          .ad-brand-icon { width: 62px; height: 62px; border-radius: 20px; }
          .ad-brand-copy strong { font-size: 20px; }
          .ad-brand-copy span { font-size: 13px; margin-top: 4px; }
          .ad-breadcrumb { font-size: 17px; margin-left: 28px; }
          .ad-menu-button { width: 56px; height: 56px; border-radius: 17px; }
          .ad-notification { width: 58px; height: 58px; border-radius: 19px; }
          .ad-avatar { width: 60px; height: 60px; font-size: 19px; border-radius: 21px; }
          .ad-notification-dot { width: 12px; height: 12px; top: 11px; right: 12px; }
          .ad-secure { font-size: 15px; gap: 10px; }

          .ad-preview { padding: 18px 24px; font-size: 17px; border-radius: 18px; }

          .ad-hero { min-height: 380px; padding: 58px 70px; border-radius: 38px; gap: 44px; }
          .ad-hero-copy { max-width: 1050px; }
          .ad-eyebrow { padding: 11px 19px; font-size: 14px; gap: 12px; }
          .ad-hero h1 { margin: 30px 0 14px; font-size: clamp(46px, 5.4vw, 68px); }
          .ad-hero-description { max-width: 860px; font-size: 19px; }
          .ad-hero-meta { gap: 14px; margin-top: 32px; }
          .ad-meta-pill { padding: 13px 19px; font-size: 16px; gap: 12px; }
          .ad-hero-art { width: 265px; height: 265px; }
          .ad-hero-ring.two { inset: 26px; }
          .ad-hero-book { width: 150px; height: 150px; border-radius: 42px; }
          .ad-hero-ribbon { right: 50px; padding: 14px 24px; font-size: 14px; border-radius: 0 0 17px 17px; }
          .ad-hero::after { font-size: 38px; }

          .ad-section-title { margin-bottom: 26px; }
          .ad-section-title > div > span { font-size: 14px; padding-left: 40px; margin-bottom: 10px; }
          .ad-section-title > div > span::before { width: 30px; }
          .ad-section-title h2 { font-size: 35px; }
          .ad-section-title p { font-size: 17px; margin-top: 8px; }
          .ad-text-link { font-size: 17px; padding: 13px 22px; gap: 10px; }

          .ad-overview { gap: 25px; margin: 34px 0 50px; }
          .ad-overview-card { min-height: 180px; padding: 30px; gap: 23px; border-radius: 28px; }
          .ad-overview-icon { width: 76px; height: 76px; border-radius: 24px; }
          .ad-overview-copy span { font-size: 15px; margin-bottom: 9px; }
          .ad-overview-copy strong { font-size: 26px; }
          .ad-overview-copy small { font-size: 14px; margin-top: 7px; }
          .ad-overview-check { top: 20px; right: 20px; }

          .ad-workspace { grid-template-columns: minmax(0, 1.65fr) minmax(430px, .8fr); gap: 34px; }
          .ad-primary-column, .ad-side-column { gap: 42px; }
          .ad-panel { padding: 36px; border-radius: 30px; }

          .ad-routine-heading { margin-bottom: 28px; gap: 16px; }
          .ad-routine-date { padding: 12px 19px; font-size: 15px; gap: 11px; }
          .ad-routine-sections { gap: 21px; }
          .ad-section-card { padding: 24px; border-radius: 24px; }
          .ad-section-card-header { padding: 14px 18px; margin: -8px -8px 10px; border-radius: 16px; }
          .ad-section-card-header strong { font-size: 19px; }
          .ad-class-count { padding: 8px 14px; font-size: 14px; }
          .ad-class-item { grid-template-columns: 108px minmax(0,1fr); gap: 18px; padding: 22px 0; }
          .ad-class-time { font-size: 15px; gap: 7px; }
          .ad-class-time small { font-size: 14px; }
          .ad-class-details strong { font-size: 18px; }
          .ad-class-details p { font-size: 16px; margin: 8px 0; }
          .ad-class-details small { font-size: 14px; padding: 7px 12px; border-radius: 10px; }
          .ad-empty-classes { min-height: 150px; font-size: 16px; gap: 14px; }

          .ad-date-widget { padding: 36px; border-radius: 30px; }
          .ad-date-widget-top > span { font-size: 14px; }
          .ad-date-widget-icon { width: 62px; height: 62px; border-radius: 20px; }
          .ad-date-main { gap: 25px; margin-top: 30px; }
          .ad-date-number { width: 115px; height: 122px; border-radius: 24px; gap: 7px; }
          .ad-date-number strong { font-size: 50px; }
          .ad-date-number span { font-size: 14px; }
          .ad-date-copy h3 { font-size: 26px; margin-bottom: 9px; }
          .ad-date-copy p { font-size: 15px; margin-bottom: 7px; }
          .ad-date-footer { font-size: 15px; margin-top: 30px; padding-top: 22px; gap: 12px; }

          .ad-calendar-panel { padding: 32px; border-radius: 30px; }
          .ad-calendar-header { margin-bottom: 26px; }
          .ad-calendar-header span { font-size: 14px; }
          .ad-calendar-header h3 { font-size: 27px; }
          .ad-today-button { padding: 11px 18px; font-size: 14px; }
          .ad-calendar-controls { grid-template-columns: 50px minmax(0,1fr) minmax(0,.8fr) 50px; gap: 10px; margin-bottom: 25px; }
          .ad-calendar-controls button { width: 50px; height: 50px; border-radius: 15px; }
          .ad-calendar-controls select { font-size: 15px; padding: 0 10px; border-radius: 13px; }
          .ad-calendar-grid { gap: 7px; }
          .ad-calendar-weekdays span { height: 40px; font-size: 14px; }
          .ad-calendar-days button, .ad-calendar-blank { border-radius: 15px; }
          .ad-calendar-days button { font-size: 15px; }
          .ad-selected-date { margin-top: 25px; padding: 19px 22px; border-radius: 18px; }
          .ad-selected-date span { font-size: 14px; margin-bottom: 8px; }
          .ad-selected-date strong { font-size: 16px; }

          .ad-marks-section { margin-top: 46px; }
          .ad-marks-grid { gap: 25px; }
          .ad-mark-card { min-height: 340px; padding: 36px; border-radius: 30px; }
          .ad-mark-card::after { width: 225px; height: 225px; right: -95px; bottom: -125px; }
          .ad-mark-icon { width: 76px; height: 76px; margin-bottom: 28px; border-radius: 24px; }
          .ad-mark-kicker { font-size: 14px; }
          .ad-mark-card > strong { font-size: 31px; margin-top: 12px; }
          .ad-mark-card > p { font-size: 16px; margin: 13px 0 28px; }
          .ad-mark-action { font-size: 16px; padding: 13px 22px; border-radius: 16px; gap: 12px; }
          .ad-disclaimer { font-size: 15px; gap: 12px; margin-top: 21px; }

          .ad-security { gap: 26px; margin-top: 44px; padding: 32px 38px; border-radius: 28px; }
          .ad-security-icon { width: 76px; height: 76px; border-radius: 24px; }
          .ad-security-copy strong { font-size: 20px; }
          .ad-security-copy p { font-size: 15px; margin-top: 9px; }
          .ad-security-badge { font-size: 15px; padding: 13px 20px; gap: 10px; }

          .ad-footer { gap: 22px; margin-top: 40px; padding: 28px 8px 8px; font-size: 15px; }
          .ad-footer button { font-size: 15px; padding: 13px 22px; gap: 10px; }

          .ad-help-panel { right: 36px; bottom: 36px; width: min(780px, calc(100vw - 72px)); max-height: 80vh; overflow-y: auto; padding: 0 40px 38px; border-radius: 28px; }
          .ad-help-header { margin: 0 -40px; padding: 26px 40px; }
          .ad-help-header h3 { font-size: 29px; }
          .ad-help-close { width: 50px; height: 50px; border-radius: 15px; }
          .ad-help-panel p { font-size: 19px; margin: 26px 0; }
          .ad-help-done { font-size: 16px; padding: 14px 24px; gap: 10px; }
        }

        @media (min-width: 901px) and (max-width: 1100px) {
          .ad-content { padding: 30px 30px 42px; }
          .ad-topbar { padding: 0 30px; }
          .ad-workspace { grid-template-columns: minmax(0,1fr) minmax(360px,.8fr); gap: 24px; }
          .ad-hero { padding: 46px; }
          .ad-hero-art { width: 210px; height: 210px; }
          .ad-hero-book { width: 125px; height: 125px; }
          .ad-panel { padding: 26px; }
        }

        /* =========================================
           TABLET
        ========================================= */

        @media (max-width: 1050px) and (min-width: 601px) {
          .ad-content { padding: 23px 23px 30px; }
          .ad-topbar { padding: 0 23px; }
          .ad-hero { padding: 35px; }
          .ad-hero-art { width: 145px; height: 145px; }
          .ad-hero-book { width: 85px; height: 85px; }
        }

        @media (max-width: 820px) {
          .ad-workspace { grid-template-columns: 1fr; }

          .ad-side-column {
            display: grid;
            grid-template-columns: repeat(2, minmax(0,1fr));
            align-items: start;
          }

          .ad-calendar-panel { grid-column: span 2; }
          .ad-date-widget { min-height: 100%; }
          .ad-overview { gap: 11px; }
          .ad-overview-card { padding: 15px; gap: 11px; }
          .ad-overview-icon { width: 44px; height: 44px; }
          .ad-overview-copy strong { font-size: 15px; }
        }

        /* =========================================
           MOBILE
        ========================================= */

        @media (max-width: 600px) {
          .ad-content { padding: 17px 13px 25px; }
          .ad-topbar { height: 64px; padding: 0 13px; }
          .ad-top-left, .ad-top-right { gap: 9px; }
          .ad-brand-icon { width: 37px; height: 37px; }
          .ad-brand-copy strong { font-size: 12px; }
          .ad-brand-copy span { font-size: 8px; }
          .ad-breadcrumb, .ad-secure { display: none; }
          .ad-avatar, .ad-notification { width: 37px; height: 37px; }

          .ad-hero { min-height: 0; padding: 27px 21px; border-radius: 20px; }
          .ad-hero h1 { margin-top: 19px; font-size: 32px; }
          .ad-hero-description { font-size: 11px; }
          .ad-hero-art { display: none; }
          .ad-hero-ribbon { right: 13px; font-size: 8px; }
          .ad-hero-meta { margin-top: 17px; gap: 8px; }
          .ad-meta-pill { padding: 8px 10px; font-size: 9px; }

          .ad-overview { grid-template-columns: 1fr; gap: 10px; margin: 17px 0 27px; }
          .ad-overview-card { min-height: 91px; padding: 15px; border-radius: 16px; }
          .ad-overview-copy strong { font-size: 16px; }

          .ad-section-title h2 { font-size: 21px; }
          .ad-section-title p { font-size: 11px; }
          .ad-text-link { padding: 8px 12px; font-size: 11px; }

          .ad-workspace { gap: 22px; }
          .ad-primary-column, .ad-side-column { gap: 22px; }
          .ad-panel { padding: 16px; border-radius: 17px; }

          .ad-routine-heading { align-items: flex-start; flex-direction: column; }
          .ad-routine-sections { grid-template-columns: 1fr; }
          .ad-section-card { padding: 15px; }

          .ad-side-column { display: flex; }
          .ad-calendar-panel { width: 100%; }
          .ad-date-widget { padding: 20px; }

          .ad-marks-section { margin-top: 26px; }
          .ad-marks-grid { grid-template-columns: 1fr; gap: 12px; }
          .ad-mark-card { min-height: 205px; padding: 20px; }

          .ad-security { align-items: flex-start; padding: 17px; gap: 12px; }
          .ad-security-icon { width: 42px; height: 42px; }
          .ad-security-badge { display: none; }

          .ad-footer { justify-content: center; text-align: center; flex-direction: column; gap: 12px; }
          .ad-help-panel { right: 15px; bottom: 15px; }
        }

        @media (max-width: 360px) {
          .ad-content { padding-left: 10px; padding-right: 10px; }
          .ad-hero h1 { font-size: 28px; }
          .ad-hero { padding: 25px 16px; }
          .ad-calendar-controls { grid-template-columns: 30px minmax(0,1fr) minmax(0,.8fr) 30px; gap: 4px; }
          .ad-calendar-controls button { width: 30px; }
          .ad-calendar-grid { gap: 3px; }
        }

        @media (prefers-reduced-motion: reduce) {
          .academic-dashboard *,
          .academic-dashboard *::before,
          .academic-dashboard *::after {
            animation-duration: .01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: .01ms !important;
            scroll-behavior: auto !important;
          }
        }
      `}</style>

      {/* BACKGROUND */}
      <div className="ad-background" aria-hidden="true">
        <div className="ad-orb ad-orb-one" />
        <div className="ad-orb ad-orb-two" />
        <div className="ad-orb ad-orb-three" />
      </div>

      <main className="ad-main">

        {/* =====================================
            TOP NAVIGATION
        ===================================== */}

        <header className="ad-topbar">

          <div className="ad-top-left">

            <button
              type="button"
              className="ad-menu-button"
              onClick={openSidebar}
              aria-label="Open navigation"
            >
              <Menu size={20} />
            </button>

            <div className="ad-brand-icon">
              <GraduationCap size={23} />
            </div>

            <div className="ad-brand-copy">
              <strong>Student Portal</strong>
              <span>ACADEMIC MANAGEMENT</span>
            </div>

            <div className="ad-breadcrumb">
              <ChevronRight size={14} />
              <strong>Dashboard</strong>
            </div>

          </div>

          <div className="ad-top-right">

            <span className="ad-secure">
              <ShieldCheck size={16} />
              Secure Access
            </span>

            <button
              type="button"
              className="ad-notification"
              aria-label="Open announcements"
              onClick={() => navigate("/student/notices")}
              title="Announcements"
            >
              <Bell size={18} />
              <span className="ad-notification-dot" />
            </button>

            <button
              type="button"
              className="ad-avatar"
              onClick={() => navigate("/student/profile")}
              aria-label="Open my profile"
              title="My Profile"
            >
              {getInitials(displayName)}
            </button>

          </div>

        </header>

        <div className="ad-content">

          {/* =====================================
              PROFILE PREVIEW NOTICE
          ===================================== */}

          {profilePreview && (
            <div className="ad-preview" role="status">
              <ShieldCheck size={17} />

              Live profile details are unavailable right now.
              Preview information is shown where needed.
            </div>
          )}

          {/* =====================================
              HERO
          ===================================== */}

          <section className="ad-hero">

            <div className="ad-hero-copy">

              <span className="ad-eyebrow">
                <Sparkles size={14} />
                YOUR ACADEMIC SPACE
              </span>

              <h1>
                Welcome back,
                <br />
                <span>{displayName}</span>
              </h1>

              <p className="ad-hero-description">
                Everything you need for your {course.name} journey,
                thoughtfully brought together in one place.
              </p>

              <div className="ad-hero-meta">

                <span className="ad-meta-pill">
                  <UserRound size={14} />
                  {studentId}
                </span>

                <span className="ad-meta-pill">
                  <GraduationCap size={15} />
                  {courseDisplay}
                </span>

              </div>

            </div>

            <div className="ad-hero-art" aria-hidden="true">

              <div className="ad-hero-ring one" />
              <div className="ad-hero-ring two" />

              <div className="ad-hero-book">
                <BookOpen size={48} />
              </div>

            </div>

            <div className="ad-hero-ribbon">
              ✦ {course.department}
            </div>

          </section>

          {/* =====================================
              OVERVIEW CARDS
          ===================================== */}

          <section
            className="ad-overview"
            aria-label="Student overview"
          >

            <article className="ad-overview-card">

              <div className="ad-overview-icon gold">
                <GraduationCap size={25} />
              </div>

              <div className="ad-overview-copy">
                <span>Current semester</span>
                <strong>{currentSemesterLabel}</strong>
                <small>{course.fullName}</small>
              </div>

              <CheckCircle2
                className="ad-overview-check"
                size={17}
              />

            </article>

            <article className="ad-overview-card">

              <div className="ad-overview-icon blue">
                <CalendarDays size={24} />
              </div>

              <div className="ad-overview-copy">
                <span>Academic session</span>
                <strong>{session}</strong>
                <small>Department registration</small>
              </div>

            </article>

            <article className="ad-overview-card">

              <div className="ad-overview-icon mint">
                <CheckCircle2 size={24} />
              </div>

              <div className="ad-overview-copy">
                <span>Portal status</span>
                <strong>Signed in</strong>
                <small>Student account session</small>
              </div>

              <CheckCircle2
                className="ad-overview-check"
                size={17}
              />

            </article>

          </section>

          {/* =====================================
              MAIN WORKSPACE
          ===================================== */}

          <div className="ad-workspace">

            {/* LEFT COLUMN */}

            <div className="ad-primary-column">

              {/* =================================
                  TODAY'S ROUTINE
              ================================= */}

              <section className="ad-section-block">

                <div className="ad-section-title">

                  <div>
                    <span>YOUR TIMETABLE</span>

                    <h2>Today's classes</h2>

                    <p>
                      Your daily academic schedule and classroom details.
                    </p>
                  </div>

                  <Link
                    className="ad-text-link"
                    to="/student/routine"
                  >
                    Full routine <ArrowRight size={16} />
                  </Link>

                </div>

                <div className="ad-panel">

                  <div className="ad-routine-heading">

                    <div className="ad-routine-date">
                      <CalendarCheck size={15} />

                      {formatDate(today, {
                        weekday: "long",
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })}
                    </div>

                    <div className="ad-routine-date">
                      <Clock3 size={14} />
                      {totalClasses}{" "}
                      {totalClasses === 1 ? "Class" : "Classes"} Today
                    </div>

                  </div>

                  <div className="ad-routine-sections">

                    {SECTION_NAMES.map((section) => {
                      const classes = getTodayClasses(section);

                      return (
                        <section
                          className="ad-section-card"
                          key={section}
                        >

                          <div className="ad-section-card-header">

                            <strong>{section}</strong>

                            <span className="ad-class-count">
                              {classes.length}{" "}
                              {classes.length === 1
                                ? "class"
                                : "classes"}
                            </span>

                          </div>

                          {classes.length ? (

                            <div className="ad-class-list">

                              {classes.map((item) => (

                                <article
                                  className="ad-class-item"
                                  key={`${section}-${item.start}-${item.code}`}
                                >

                                  <div className="ad-class-time">
                                    {item.start}

                                    <small>{item.end}</small>
                                  </div>

                                  <div className="ad-class-details">

                                    <strong>{item.code}</strong>

                                    <p>{item.name}</p>

                                    <small>
                                      {item.faculty} · Room {item.room}
                                    </small>

                                  </div>

                                </article>

                              ))}

                            </div>

                          ) : (

                            <div className="ad-empty-classes">
                              <CalendarDays size={20} />

                              No classes scheduled for today.
                            </div>

                          )}

                        </section>
                      );
                    })}

                  </div>

                </div>

              </section>

              {/* =================================
                  MARKS SECTION
              ================================= */}

              <section className="ad-marks-section">

                <div className="ad-section-title">

                  <div>
                    <span>ACADEMIC RECORDS</span>

                    <h2>Academic performance</h2>

                    <p>
                      Access your internal assessment and university
                      examination records separately.
                    </p>
                  </div>

                </div>

                <div className="ad-marks-grid">

                  {/* Internal MARKS */}

                  <button
                    type="button"
                    className="ad-mark-card ca"
                    onClick={() => navigate("/student/ca-marks")}
                  >

                    <span className="ad-mark-icon">
                      <ClipboardList size={25} />
                    </span>

                    <span className="ad-mark-kicker">
                      CONTINUOUS ASSESSMENT
                    </span>

                    <strong>Internal Marks</strong>

                    <p>
                      View your internal assessment marks
                      subject by subject.
                    </p>

                    <span className="ad-mark-action">
                      Explore Internal marks
                      <ArrowRight size={17} />
                    </span>

                  </button>

                  {/* UNIVERSITY MARKS */}

                  <button
                    type="button"
                    className="ad-mark-card university"
                    onClick={() =>
                      navigate("/student/university-marks")
                    }
                  >

                    <span className="ad-mark-icon">
                      <BookOpenCheck size={25} />
                    </span>

                    <span className="ad-mark-kicker">
                      UNIVERSITY EXAMINATION
                    </span>

                    <strong>University Marks</strong>

                    <p>
                      View your university examination marks
                      and result status.
                    </p>

                    <span className="ad-mark-action">
                      Explore university marks
                      <ArrowRight size={17} />
                    </span>

                  </button>

                </div>

                <p className="ad-disclaimer">
                  <ShieldCheck size={15} />

                  No real marks or CGPA are displayed here.
                  Marks will be shown when student-specific data
                  is connected.
                </p>

              </section>

            </div>

            {/* RIGHT COLUMN */}

            <aside className="ad-side-column">

              {/* =================================
                  DATE CARD
              ================================= */}

              <section className="ad-date-widget">

                <div className="ad-date-widget-top">

                  <span>TODAY'S DATE</span>

                  <div className="ad-date-widget-icon">
                    <CalendarDays size={21} />
                  </div>

                </div>

                <div className="ad-date-main">

                  <div className="ad-date-number">

                    <strong>{today.getDate()}</strong>

                    <span>
                      {formatDate(today, {
                        month: "short",
                      })}
                    </span>

                  </div>

                  <div className="ad-date-copy">

                    <h3>
                      {formatDate(today, {
                        weekday: "long",
                      })}
                    </h3>

                    <p>
                      {formatDate(today, {
                        month: "long",
                        year: "numeric",
                      })}
                    </p>

                    <p>
                      {formatDate(today, {
                        weekday: "long",
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </p>

                  </div>

                </div>

                <div className="ad-date-footer">
                  <CheckCircle2 size={16} />
                  Your dashboard is ready for today
                </div>

              </section>

              {/* =================================
                  CALENDAR
              ================================= */}

              <section
                className="ad-calendar-panel"
                aria-label="Interactive calendar"
              >

                <div className="ad-calendar-header">

                  <div>
                    <span>CALENDAR</span>
                    <h3>Explore dates</h3>
                  </div>

                  <button
                    type="button"
                    className="ad-today-button"
                    onClick={goToToday}
                  >
                    Today
                  </button>

                </div>

                <div className="ad-calendar-controls">

                  <button
                    type="button"
                    aria-label="Previous month"
                    onClick={() => changeMonth(-1)}
                  >
                    <ChevronLeft size={17} />
                  </button>

                  <select
                    aria-label="Select month"
                    value={calendarDate.getMonth()}
                    onChange={(event) =>
                      setCalendarDate(
                        new Date(
                          calendarDate.getFullYear(),
                          Number(event.target.value),
                          1
                        )
                      )
                    }
                  >

                    {Array.from(
                      { length: 12 },
                      (_, month) => (
                        <option key={month} value={month}>
                          {new Date(2000, month, 1).toLocaleDateString(
                            "en-IN",
                            { month: "long" }
                          )}
                        </option>
                      )
                    )}

                  </select>

                  <select
                    aria-label="Select year"
                    value={calendarDate.getFullYear()}
                    onChange={(event) =>
                      setCalendarDate(
                        new Date(
                          Number(event.target.value),
                          calendarDate.getMonth(),
                          1
                        )
                      )
                    }
                  >

                    {Array.from(
                      { length: 81 },
                      (_, index) =>
                        new Date().getFullYear() - 40 + index
                    ).map((year) => (

                      <option key={year} value={year}>
                        {year}
                      </option>

                    ))}

                  </select>

                  <button
                    type="button"
                    aria-label="Next month"
                    onClick={() => changeMonth(1)}
                  >
                    <ChevronRight size={17} />
                  </button>

                </div>

                <div className="ad-calendar-grid ad-calendar-weekdays">

                  {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map(
                    (day) => (
                      <span key={day}>{day}</span>
                    )
                  )}

                </div>

                <div className="ad-calendar-grid ad-calendar-days">

                  {Array.from(
                    { length: calendarStartDay },
                    (_, index) => (
                      <span
                        className="ad-calendar-blank"
                        key={`blank-${index}`}
                      />
                    )
                  )}

                  {Array.from(
                    { length: daysInMonth },
                    (_, index) => {
                      const day = index + 1;

                      const date = new Date(
                        calendarDate.getFullYear(),
                        calendarDate.getMonth(),
                        day
                      );

                      const isToday =
                        date.toDateString() ===
                        today.toDateString();

                      const isSelected =
                        date.toDateString() ===
                        selectedDate.toDateString();

                      return (
                        <button
                          type="button"
                          key={day}
                          className={`
                            ${isToday ? "is-today" : ""}
                            ${isSelected ? "is-selected" : ""}
                          `}
                          aria-pressed={isSelected}
                          onClick={() => setSelectedDate(date)}
                        >
                          {day}
                        </button>
                      );
                    }
                  )}

                </div>

                <div className="ad-selected-date">

                  <span>SELECTED DATE</span>

                  <strong>
                    {formatDate(selectedDate, {
                      weekday: "long",
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </strong>

                </div>

              </section>

            </aside>

          </div>

          {/* =====================================
              SECURITY STRIP
          ===================================== */}

          <section className="ad-security">

            <div className="ad-security-icon">
              <LockKeyhole size={24} />
            </div>

            <div className="ad-security-copy">

              <strong>Your student records stay protected</strong>

              <p>
                Never share your password or login token.
                Your academic information should only be
                accessible to your authenticated account.
              </p>

            </div>

            <div className="ad-security-badge">
              <ShieldCheck size={15} />
              Secure Portal
            </div>

          </section>

          {/* =====================================
              FOOTER
          ===================================== */}

          <footer className="ad-footer">

            <span>
              © {today.getFullYear()} DPP Institute
            </span>

            <span>
              {course.name} Department Student Portal
            </span>

            <button
              type="button"
              onClick={() => setShowHelp(true)}
            >
              <CircleHelp size={15} />
              Need help?
            </button>

          </footer>

        </div>

      </main>

      {/* =====================================
          HELP PANEL
      ===================================== */}

      {showHelp && (

        <div
          className="ad-help-panel"
          role="dialog"
          aria-modal="false"
          aria-labelledby="ad-help-title"
        >

          <div className="ad-help-header">

            <h3 id="ad-help-title">
              Need help?
            </h3>

            <button
              type="button"
              className="ad-help-close"
              aria-label="Close help"
              onClick={() => setShowHelp(false)}
            >
              <X size={17} />
            </button>

          </div>

          <p>
            For account support, profile issues, or student
            record questions, please contact your department
            administrator.
          </p>

          <button
            type="button"
            className="ad-help-done"
            onClick={() => setShowHelp(false)}
          >
            Got it <ArrowRight size={15} />
          </button>

        </div>

      )}

    </div>
  );
}