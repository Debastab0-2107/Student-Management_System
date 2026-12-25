import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Bell,
  BookOpen,
  BookOpenCheck,
  CalendarDays,
  CheckCircle2,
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
  CalendarCheck,
  LockKeyhole,
} from "lucide-react";

import { useStudentLayout } from "../../components/layout/StudentLayout";
import { getClassesForDay, SECTION_NAMES } from "./routineData";
import api from "../../services/api";
import { hasRole, clearAuthSession } from "../../services/auth";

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

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      if (!hasRole("STUDENT")) {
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
          clearAuthSession();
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

  const shownProfile = profile || {
    name: "Student Name",
    studentId: localStorage.getItem("sms_student_id") || "STUDENT-XXXX",
    sessionId: "Session details pending",
  };

  const displayName =
    shownProfile.name || shownProfile.studentName || "Student";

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
    if (value === null || value === undefined || value === "") {
      return "Semester not assigned";
    }
    if (typeof value === "string" && /semester/i.test(value)) {
      return value;
    }
    const semesterNumber = Number(value);
    if (!Number.isInteger(semesterNumber) || semesterNumber < 1) {
      return String(value);
    }
    const suffix =
      semesterNumber % 100 >= 11 && semesterNumber % 100 <= 13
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

  const currentSemesterLabel = getSemesterLabel(semesterValue);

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

  const courseDisplay = `${course.name} — ${course.fullName}`;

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

  const getTodayClasses = (section) =>
    getClassesForDay(today.getDay(), section, courseCode);

  const totalClasses = SECTION_NAMES.reduce(
    (total, section) => total + getTodayClasses(section).length,
    0
  );

  return (
    <div className="sd-shell">
      <style>{`
        /* Reshuffled palette: same Navy / Gold / Cream family,
           inverted into a luminous Cream-Gold daylight hero + Deep Navy obsidian anchors.
           Motion language inspired by Motionsites-AI/claude-skill. */
        .sd-shell {
          --navy-deep: #12182d;
          --navy: #202945;
          --navy-mid: #303b5d;
          --gold: #c19a52;
          --gold-light: #e9cb8c;
          --gold-pale: #fbf3e2;
          --gold-ink: #7a5818;
          --mint: #e4f5ed;
          --mint-dark: #256e50;
          --ink: #161f38;
          --muted: #505b74;
          --rule: rgba(32, 41, 69, 0.12);

          min-height: 100vh;
          width: 100%;
          position: relative;
          isolation: isolate;
          overflow-x: clip;
          color: var(--ink);
          background:
            radial-gradient(ellipse at 6% 8%, rgba(193, 154, 82, 0.16), transparent 36%),
            radial-gradient(ellipse at 92% 24%, rgba(48, 59, 93, 0.1), transparent 38%),
            linear-gradient(155deg, #fbf9f4 0%, #f1f3f8 52%, #f8f2e6 100%);
        }
        .sd-shell *, .sd-shell *::before, .sd-shell *::after { box-sizing: border-box; }
        .sd-shell button, .sd-shell a, .sd-shell select { font: inherit; }
        .sd-shell button { cursor: pointer; }
        .sd-shell a { text-decoration: none; color: inherit; }

        .sd-grid-bg {
          display: none;
        }

        @keyframes sdRise {
          from { opacity: 0; transform: translateY(16px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes sdSpin { to { transform: rotate(360deg); } }

        /* Sticky Obsidian Topbar — zero backdrop-filter lag */
        .sd-bar {
          position: sticky;
          top: 0;
          z-index: 40;
          height: 76px;
          padding: 0 clamp(16px, 3vw, 40px);
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          background: rgba(18, 24, 45, 0.97);
          border-bottom: 2px solid var(--gold);
          box-shadow: 0 10px 26px rgba(18, 24, 45, 0.22);
        }
        .sd-bar-left, .sd-bar-right { display: flex; align-items: center; gap: 14px; }
        .sd-menu-btn, .sd-bell {
          width: 44px;
          height: 44px;
          border-radius: 13px;
          display: grid;
          place-items: center;
          border: 1px solid rgba(255, 255, 255, 0.22);
          background: rgba(255, 255, 255, 0.08);
          color: #fff;
          position: relative;
          transition: background 0.2s, color 0.2s, border-color 0.2s, transform 0.18s;
        }
        .sd-menu-btn:hover, .sd-bell:hover {
          background: var(--gold);
          border-color: var(--gold);
          color: var(--navy-deep);
          transform: translateY(-2px);
        }
        .sd-bell-dot {
          position: absolute;
          top: 9px;
          right: 9px;
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #e5484d;
          border: 2px solid var(--navy-deep);
        }
        .sd-brand-ic {
          width: 44px;
          height: 44px;
          border-radius: 13px;
          display: grid;
          place-items: center;
          background: linear-gradient(145deg, var(--gold-light), var(--gold));
          color: var(--navy-deep);
        }
        .sd-brand-txt strong { display: block; color: #fff; font-size: 16.5px; font-weight: 800; line-height: 1.15; }
        .sd-brand-txt span { display: block; margin-top: 2px; color: var(--gold-light); font-size: 10.5px; font-weight: 800; letter-spacing: 0.14em; }
        .sd-crumb { display: inline-flex; align-items: center; gap: 8px; margin-left: 10px; color: rgba(255, 255, 255, 0.56); font-size: 14.5px; }
        .sd-crumb strong { color: #fff; }
        .sd-secure {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 7px 14px;
          border-radius: 999px;
          background: rgba(159, 224, 191, 0.14);
          border: 1px solid rgba(159, 224, 191, 0.36);
          color: #a8e6c6;
          font-size: 13px;
          font-weight: 800;
        }
        .sd-avatar {
          width: 44px;
          height: 44px;
          border-radius: 14px;
          border: 1.5px solid var(--gold-light);
          background: linear-gradient(145deg, var(--gold-light), var(--gold));
          color: var(--navy-deep);
          font-size: 15.5px;
          font-weight: 800;
          display: grid;
          place-items: center;
          transition: transform 0.2s ease;
        }
        .sd-avatar:hover { transform: scale(1.06) rotate(-4deg); }

        .sd-main {
          width: 100%;
          max-width: 1560px;
          margin: 0 auto;
          padding: 28px clamp(16px, 3.2vw, 40px) 42px;
        }

        .sd-preview {
          display: flex;
          align-items: center;
          gap: 11px;
          padding: 13px 18px;
          margin-bottom: 22px;
          border-radius: 14px;
          background: #fff6de;
          border: 1px solid #d9b45e;
          border-left: 5px solid var(--gold);
          color: #5a3f0c;
          font-size: 15px;
          font-weight: 700;
        }

        /* Reshuffled Split Hero Bento:
           Left: Warm Champagne-Cream Daylight Hero Card (instead of heavy dark block)
           Right: Inverted Deep Navy Live Date Focus Tile */
        .sd-hero-grid {
          display: grid;
          grid-template-columns: 1.48fr 0.52fr;
          gap: 22px;
          margin-bottom: 24px;
        }

        .sd-hero {
          position: relative;
          overflow: hidden;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 28px;
          padding: clamp(30px, 3.6vw, 46px);
          border-radius: 28px;
          background:
            radial-gradient(460px 260px at 90% 18%, rgba(193, 154, 82, 0.26), transparent 64%),
            linear-gradient(135deg, #fffdf8 0%, #f8f0df 58%, #f1e3c4 100%);
          border: 1px solid rgba(193, 154, 82, 0.44);
          box-shadow: 0 22px 46px rgba(20, 28, 51, 0.1), inset 0 1px 0 #fff;
          transform: translate3d(0, 0, 0);
          transition: transform 0.34s cubic-bezier(0.34, 1.38, 0.48, 1), border-color 0.22s ease;
          animation: sdRise 0.55s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        .sd-hero:hover { transform: translate3d(0, -4px, 0); border-color: var(--gold); }
        .sd-ribbon {
          position: absolute;
          top: 0;
          right: 30px;
          padding: 8px 16px;
          border-radius: 0 0 12px 12px;
          background: var(--navy-deep);
          color: var(--gold-light);
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 0.14em;
        }
        .sd-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 7px 14px;
          border-radius: 999px;
          background: var(--navy-deep);
          color: var(--gold-light);
          font-size: 11.5px;
          font-weight: 800;
          letter-spacing: 0.16em;
        }
        .sd-hero h1 {
          margin: 18px 0 10px;
          color: var(--navy-deep);
          font-size: clamp(32px, 3.8vw, 52px);
          line-height: 1.08;
          font-weight: 800;
          letter-spacing: -0.025em;
        }
        .sd-hero h1 span { color: var(--gold-ink); }
        .sd-hero-desc {
          margin: 0;
          max-width: 560px;
          color: #464e62;
          font-size: clamp(16px, 1.15vw, 18.5px);
          line-height: 1.65;
        }
        .sd-pills { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 22px; }
        .sd-pill {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 9px 15px;
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.9);
          border: 1px solid rgba(32, 41, 69, 0.14);
          color: var(--navy-deep);
          font-size: 14px;
          font-weight: 700;
          transform: translate3d(0, 0, 0);
          transition: transform 0.28s cubic-bezier(0.34, 1.45, 0.48, 1), border-color 0.2s ease;
        }
        .sd-pill:hover { transform: translate3d(0, -3px, 0) scale(1.03); border-color: var(--gold); }
        .sd-pill:nth-child(1) svg { color: #2558a8; }
        .sd-pill:nth-child(2) svg { color: #a06b14; }

        .sd-hero-art {
          position: relative;
          flex-shrink: 0;
          width: 156px;
          height: 156px;
          display: grid;
          place-items: center;
        }
        .sd-ring {
          position: absolute;
          inset: 0;
          border-radius: 50%;
          border: 1.5px solid rgba(193, 154, 82, 0.55);
          animation: sdSpin 22s linear infinite;
        }
        .sd-ring.inner { inset: 16px; border-style: dashed; border-color: rgba(37, 88, 168, 0.42); animation-direction: reverse; }
        .sd-book-ic {
          width: 88px;
          height: 88px;
          border-radius: 26px;
          display: grid;
          place-items: center;
          background: linear-gradient(145deg, #25407a, var(--navy-deep));
          color: #ffd98a;
          box-shadow: 0 16px 32px rgba(18, 24, 45, 0.28);
          transform: rotate(-7deg);
          transition: transform 0.34s cubic-bezier(0.34, 1.48, 0.48, 1);
        }
        .sd-hero:hover .sd-book-ic { transform: rotate(0deg) scale(1.07); }

        /* Integrated Deep Navy Date Tile */
        .sd-date-tile {
          position: relative;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          padding: 28px;
          border-radius: 28px;
          color: #fff;
          background:
            radial-gradient(280px circle at 90% 10%, rgba(233, 203, 140, 0.24), transparent 62%),
            linear-gradient(155deg, #1b2440 0%, #11172a 100%);
          border: 1px solid rgba(233, 203, 140, 0.34);
          box-shadow: 0 22px 46px rgba(17, 23, 42, 0.24);
          transform: translate3d(0, 0, 0);
          transition: transform 0.34s cubic-bezier(0.34, 1.38, 0.48, 1), border-color 0.22s ease;
          animation: sdRise 0.58s 0.05s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        .sd-date-tile:hover { transform: translate3d(0, -4px, 0); border-color: var(--gold-light); }
        .sd-date-top { display: flex; align-items: center; justify-content: space-between; }
        .sd-date-top span { color: var(--gold-light); font-size: 11.5px; font-weight: 800; letter-spacing: 0.16em; }
        .sd-date-ic {
          width: 44px;
          height: 44px;
          border-radius: 13px;
          display: grid;
          place-items: center;
          background: rgba(255, 196, 118, 0.18);
          border: 1px solid rgba(255, 212, 148, 0.44);
          color: #ffd59e;
          transition: transform 0.3s cubic-bezier(0.34, 1.5, 0.48, 1);
        }
        .sd-date-tile:hover .sd-date-ic { transform: scale(1.1) rotate(-6deg); }
        .sd-date-mid { display: flex; align-items: center; gap: 18px; margin: 18px 0; }
        .sd-date-big {
          min-width: 80px;
          height: 84px;
          border-radius: 20px;
          display: grid;
          place-content: center;
          text-align: center;
          background: linear-gradient(145deg, var(--gold-light), var(--gold));
          color: var(--navy-deep);
        }
        .sd-date-big strong { font-size: 36px; line-height: 1; font-weight: 800; }
        .sd-date-big span { font-size: 12px; font-weight: 800; letter-spacing: 0.1em; text-transform: uppercase; margin-top: 2px; }
        .sd-date-copy h3 { margin: 0; font-size: 23px; font-weight: 800; color: #fff; }
        .sd-date-copy p { margin: 4px 0 0; font-size: 14px; color: rgba(232, 237, 248, 0.78); }
        .sd-date-foot {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding-top: 14px;
          border-top: 1px solid rgba(255, 255, 255, 0.14);
          color: #a8e6c6;
          font-size: 13.5px;
          font-weight: 700;
        }

        /* 3-Column Overview Strip */
        .sd-overview {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 18px;
          margin-bottom: 30px;
        }
        .sd-ov-card {
          display: flex;
          align-items: center;
          gap: 16px;
          padding: 22px 24px;
          border-radius: 22px;
          background: rgba(255, 255, 255, 0.96);
          border: 1px solid var(--rule);
          box-shadow: 0 12px 28px rgba(20, 28, 51, 0.06);
          transform: translate3d(0, 0, 0);
          transition:
            transform 0.32s cubic-bezier(0.34, 1.48, 0.48, 1),
            border-color 0.22s ease;
          animation: sdRise 0.56s 0.08s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        .sd-ov-card:hover { transform: translate3d(0, -6px, 0) scale(1.015); border-color: var(--gold); }
        .sd-ov-ic {
          flex: none;
          width: 56px;
          height: 56px;
          border-radius: 16px;
          display: grid;
          place-items: center;
          transition: transform 0.32s cubic-bezier(0.34, 1.56, 0.48, 1);
        }
        .sd-ov-card:hover .sd-ov-ic { transform: scale(1.1) rotate(-5deg); }
        .sd-ov-ic.gold { background: linear-gradient(145deg, #fff3d4, #f4d895); color: #8c5a10; border: 1px solid rgba(193, 154, 82, 0.5); }
        .sd-ov-ic.navy { background: linear-gradient(145deg, #e5effd, #c7dcfb); color: #21519e; border: 1px solid rgba(37, 88, 168, 0.28); }
        .sd-ov-ic.mint { background: linear-gradient(145deg, #e1f8ed, #bfead4); color: #1b7349; border: 1px solid rgba(37, 130, 86, 0.28); }
        .sd-ov-copy { flex: 1; min-width: 0; }
        .sd-ov-copy span { display: block; font-size: 12px; font-weight: 800; letter-spacing: 0.1em; text-transform: uppercase; color: var(--muted); }
        .sd-ov-copy strong { display: block; margin-top: 4px; font-size: 20px; font-weight: 800; color: var(--navy-deep); overflow-wrap: break-word; }
        .sd-ov-copy small { display: block; margin-top: 3px; font-size: 13.5px; color: var(--muted); }

        /* Main Workspace Split */
        .sd-work {
          display: grid;
          grid-template-columns: 1.42fr 0.58fr;
          gap: 24px;
          align-items: start;
        }
        .sd-sec-head {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 16px;
          flex-wrap: wrap;
          margin-bottom: 16px;
        }
        .sd-sec-head > div > span {
          display: inline-block;
          color: var(--gold-ink);
          font-size: 11.5px;
          font-weight: 800;
          letter-spacing: 0.16em;
          margin-bottom: 6px;
        }
        .sd-sec-head h2 { margin: 0; color: var(--navy-deep); font-size: 26px; font-weight: 800; }
        .sd-sec-head p { margin: 5px 0 0; color: var(--muted); font-size: 15px; }
        .sd-link-pill {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 10px 18px;
          border-radius: 999px;
          background: var(--navy-deep);
          color: var(--gold-light);
          font-size: 14px;
          font-weight: 800;
          transition: transform 0.2s, background 0.2s;
        }
        .sd-link-pill:hover { transform: translateY(-2px); background: var(--navy-mid); }

        /* Routine Panel */
        .sd-panel {
          padding: 26px;
          border-radius: 26px;
          background: rgba(255, 255, 255, 0.94);
          border: 1px solid var(--rule);
          box-shadow: 0 18px 40px rgba(20, 28, 51, 0.08);
          margin-bottom: 30px;
        }
        .sd-routine-meta {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 12px;
          padding-bottom: 16px;
          margin-bottom: 18px;
          border-bottom: 1px dashed rgba(32, 41, 69, 0.18);
        }
        .sd-r-chip {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 7px 14px;
          border-radius: 999px;
          background: var(--gold-pale);
          border: 1px solid rgba(193, 154, 82, 0.38);
          color: var(--navy-deep);
          font-size: 13.5px;
          font-weight: 700;
          transition: transform 0.25s cubic-bezier(0.34, 1.48, 0.48, 1);
        }
        .sd-r-chip:hover { transform: translate3d(0, -2px, 0) scale(1.03); }
        .sd-r-chip:nth-child(1) { background: #ebf2fd; border-color: rgba(37, 88, 168, 0.28); }
        .sd-r-chip:nth-child(1) svg { color: #2558a8; }
        .sd-r-chip:nth-child(2) { background: #f2edfb; border-color: rgba(99, 70, 176, 0.28); }
        .sd-r-chip:nth-child(2) svg { color: #6346b0; }
        .sd-routine-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 16px; }
        .sd-sec-card {
          padding: 18px;
          border-radius: 18px;
          background: #f8f9fc;
          border: 1px solid var(--rule);
          transform: translate3d(0, 0, 0);
          transition: transform 0.3s cubic-bezier(0.34, 1.42, 0.48, 1), border-color 0.2s ease;
        }
        .sd-sec-card:hover { transform: translate3d(0, -4px, 0); border-color: var(--gold); }
        .sd-sec-card-h {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 12px;
        }
        .sd-sec-card-h strong { color: var(--navy-deep); font-size: 16px; font-weight: 800; }
        .sd-count {
          padding: 4px 10px;
          border-radius: 999px;
          background: var(--navy-deep);
          color: var(--gold-light);
          font-size: 12px;
          font-weight: 800;
        }
        .sd-class-list { display: grid; gap: 10px; }
        .sd-class-item {
          display: flex;
          gap: 12px;
          padding: 12px;
          border-radius: 14px;
          background: #fff;
          border: 1px solid rgba(32, 41, 69, 0.1);
          border-left: 4px solid var(--gold);
          transform: translate3d(0, 0, 0);
          transition: transform 0.26s cubic-bezier(0.34, 1.45, 0.48, 1), border-color 0.2s ease;
        }
        .sd-class-item:nth-child(4n+2) { border-left-color: #2f66bd; }
        .sd-class-item:nth-child(4n+3) { border-left-color: #278a61; }
        .sd-class-item:nth-child(4n+4) { border-left-color: #7c58b8; }
        .sd-class-item:hover { transform: translate3d(5px, -1px, 0); border-color: rgba(193, 154, 82, 0.6); }
        .sd-class-time {
          min-width: 64px;
          font-size: 13px;
          font-weight: 800;
          color: var(--navy-deep);
        }
        .sd-class-time small { display: block; color: var(--muted); font-weight: 600; margin-top: 2px; }
        .sd-class-det strong { display: block; color: var(--gold-ink); font-size: 13px; font-weight: 800; }
        .sd-class-det p { margin: 2px 0; color: var(--navy-deep); font-size: 14.5px; font-weight: 700; }
        .sd-class-det small { color: var(--muted); font-size: 12.5px; }
        .sd-empty {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 18px;
          border-radius: 14px;
          background: #fff;
          border: 1px dashed rgba(32, 41, 69, 0.22);
          color: var(--muted);
          font-size: 14.5px;
          font-weight: 600;
        }
        .sd-empty svg { color: #a85c74; flex-shrink: 0; }

        /* Reshuffled Academic Performance Bento Pair:
           Internal Marks -> Deep Navy Obsidian
           University Marks -> Satin Champagne Gold */
        .sd-marks-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 20px; }
        .sd-mark-card {
          position: relative;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          text-align: left;
          min-height: 255px;
          padding: 30px;
          border-radius: 26px;
          border: 1px solid transparent;
          transform: translate3d(0, 0, 0);
          transition: transform 0.34s cubic-bezier(0.34, 1.48, 0.48, 1), border-color 0.22s ease;
        }
        .sd-mark-card:hover { transform: translate3d(0, -7px, 0) scale(1.018); }
        .sd-mark-card:active { transform: translate3d(0, -2px, 0) scale(0.99); transition-duration: 0.12s; }
        .sd-mark-card.ca {
          background:
            radial-gradient(280px circle at 90% 10%, rgba(233, 203, 140, 0.24), transparent 64%),
            linear-gradient(150deg, #1b2440 0%, #11172a 100%);
          color: #fff;
          border-color: rgba(233, 203, 140, 0.3);
          box-shadow: 0 22px 46px rgba(17, 23, 42, 0.24);
        }
        .sd-mark-card.uni {
          background: linear-gradient(150deg, #fbf1d8 0%, #ebd19a 64%, #d6b26f 100%);
          color: var(--navy-deep);
          border-color: rgba(122, 88, 24, 0.32);
          box-shadow: 0 22px 46px rgba(145, 108, 42, 0.2);
        }
        .sd-mark-ic {
          width: 56px;
          height: 56px;
          border-radius: 16px;
          display: grid;
          place-items: center;
          margin-bottom: 18px;
          transition: transform 0.32s cubic-bezier(0.34, 1.56, 0.48, 1);
        }
        .sd-mark-card:hover .sd-mark-ic { transform: scale(1.1) rotate(-5deg); }
        .sd-mark-card.ca .sd-mark-ic { background: linear-gradient(145deg, #ffe9b5, #e2ab4f); color: #162040; }
        .sd-mark-card.uni .sd-mark-ic { background: linear-gradient(145deg, #2b4c94, #172347); color: #fae0a0; }
        .sd-mark-k { font-size: 11px; font-weight: 800; letter-spacing: 0.14em; opacity: 0.8; }
        .sd-mark-card strong { margin: 6px 0 8px; font-size: 26px; font-weight: 800; }
        .sd-mark-card p { margin: 0 0 20px; font-size: 15.5px; line-height: 1.55; opacity: 0.86; }
        .sd-mark-go {
          margin-top: auto;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-size: 14.5px;
          font-weight: 800;
        }
        .sd-mark-card.ca .sd-mark-go { color: var(--gold-light); }
        .sd-mark-card.uni .sd-mark-go { color: var(--navy-deep); }
        .sd-mark-card:hover .sd-mark-go svg { transform: translateX(4px); }
        .sd-mark-go svg { transition: transform 0.2s ease; }

        .sd-disclaimer {
          display: flex;
          align-items: center;
          gap: 8px;
          margin: 16px 0 0;
          color: var(--muted);
          font-size: 13.5px;
          font-weight: 600;
        }
        .sd-disclaimer svg { color: #217a5f; flex-shrink: 0; }

        /* Calendar Card */
        .sd-cal {
          padding: 24px;
          border-radius: 26px;
          background: rgba(255, 255, 255, 0.97);
          border: 1px solid rgba(193, 154, 82, 0.36);
          box-shadow: 0 18px 40px rgba(20, 28, 51, 0.08);
          transform: translate3d(0, 0, 0);
          transition: transform 0.32s cubic-bezier(0.34, 1.42, 0.48, 1), border-color 0.22s ease;
        }
        .sd-cal:hover { transform: translate3d(0, -4px, 0); border-color: var(--gold); }
        .sd-cal-h { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px; }
        .sd-cal-h span { display: block; color: var(--gold-ink); font-size: 11px; font-weight: 800; letter-spacing: 0.16em; }
        .sd-cal-h h3 { margin: 2px 0 0; color: var(--navy-deep); font-size: 21px; font-weight: 800; }
        .sd-today-btn {
          padding: 8px 15px;
          border-radius: 999px;
          border: 1px solid var(--gold);
          background: var(--gold-pale);
          color: var(--navy-deep);
          font-size: 13px;
          font-weight: 800;
        }
        .sd-today-btn:hover { background: var(--gold); }
        .sd-cal-ctrl {
          display: grid;
          grid-template-columns: 36px 1fr 84px 36px;
          gap: 8px;
          margin-bottom: 14px;
        }
        .sd-cal-ctrl button, .sd-cal-ctrl select {
          height: 40px;
          border-radius: 10px;
          border: 1px solid var(--rule);
          background: #f8f9fc;
          color: var(--navy-deep);
          font-size: 13.5px;
          font-weight: 700;
          padding: 0 6px;
        }
        .sd-cal-ctrl button { display: grid; place-items: center; padding: 0; }
        .sd-cal-grid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 6px; text-align: center; }
        .sd-cal-wd { margin-bottom: 6px; font-size: 11.5px; font-weight: 800; color: var(--muted); }
        .sd-cal-days button {
          aspect-ratio: 1;
          border-radius: 10px;
          border: 0;
          background: transparent;
          color: var(--navy-deep);
          font-size: 13.5px;
          font-weight: 700;
          transition: transform 0.2s cubic-bezier(0.34, 1.56, 0.48, 1), background 0.16s ease, color 0.16s ease;
        }
        .sd-cal-days button:hover { background: var(--gold-pale); transform: scale(1.1); }
        .sd-cal-days button.is-today { border: 1.5px solid var(--gold); color: var(--gold-ink); }
        .sd-cal-days button.is-selected { background: var(--navy-deep); color: var(--gold-light); }
        .sd-cal-sel {
          margin-top: 16px;
          padding: 13px 15px;
          border-radius: 14px;
          background: var(--gold-pale);
          border: 1px solid rgba(193, 154, 82, 0.34);
        }
        .sd-cal-sel span { display: block; color: var(--gold-ink); font-size: 10.5px; font-weight: 800; letter-spacing: 0.14em; }
        .sd-cal-sel strong { display: block; margin-top: 3px; color: var(--navy-deep); font-size: 14.5px; font-weight: 800; }

        /* Security Strip & Footer */
        .sd-security {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 18px;
          flex-wrap: wrap;
          margin-top: 32px;
          padding: 22px 26px;
          border-radius: 22px;
          background: rgba(18, 24, 45, 0.96);
          border: 1px solid rgba(233, 203, 140, 0.32);
          color: #fff;
          transform: translate3d(0, 0, 0);
          transition: transform 0.3s cubic-bezier(0.34, 1.42, 0.48, 1), border-color 0.22s ease;
        }
        .sd-security:hover { transform: translate3d(0, -4px, 0); border-color: rgba(125, 227, 181, 0.55); }
        .sd-sec-ic {
          flex: none;
          width: 52px;
          height: 52px;
          border-radius: 15px;
          display: grid;
          place-items: center;
          background: rgba(72, 199, 142, 0.16);
          border: 1px solid rgba(125, 227, 181, 0.45);
          color: #7de3b5;
          transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.48, 1);
        }
        .sd-security:hover .sd-sec-ic { transform: scale(1.08) rotate(-5deg); }
        .sd-sec-copy { flex: 1; min-width: 220px; }
        .sd-sec-copy strong { display: block; font-size: 17px; color: #fff; }
        .sd-sec-copy p { margin: 4px 0 0; font-size: 14px; color: rgba(232, 237, 248, 0.78); }
        .sd-sec-badge {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 9px 16px;
          border-radius: 999px;
          background: linear-gradient(135deg, #d7f8e6, #8ee0ba);
          color: #103a28;
          font-size: 13px;
          font-weight: 800;
        }

        .sd-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 14px;
          margin-top: 24px;
          padding-top: 18px;
          border-top: 1px solid var(--rule);
          color: var(--muted);
          font-size: 14px;
          font-weight: 600;
        }
        .sd-footer button {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          border: 1px solid rgba(193, 154, 82, 0.45);
          background: #fff;
          color: var(--navy-deep);
          padding: 8px 15px;
          border-radius: 999px;
          font-size: 13.5px;
          font-weight: 800;
          transition: transform 0.24s cubic-bezier(0.34, 1.48, 0.48, 1), border-color 0.2s ease;
        }
        .sd-footer button:hover { transform: translate3d(0, -3px, 0); border-color: #2558a8; }
        .sd-footer button svg { color: #2558a8; }

        /* Help Panel */
        .sd-help {
          position: fixed;
          right: 22px;
          bottom: 22px;
          z-index: 90;
          width: min(360px, calc(100vw - 32px));
          padding: 22px;
          border-radius: 22px;
          background: #fff;
          border: 1.5px solid var(--gold);
          box-shadow: 0 28px 64px rgba(18, 24, 45, 0.28);
        }
        .sd-help-h { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; }
        .sd-help-h h3 { margin: 0; font-size: 19px; color: var(--navy-deep); }
        .sd-help-x { width: 36px; height: 36px; border-radius: 10px; border: 0; background: #f2f3f7; display: grid; place-items: center; color: var(--navy-deep); }
        .sd-help p { margin: 0 0 16px; color: var(--muted); font-size: 14.5px; line-height: 1.6; }
        .sd-help-done {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 10px 18px;
          border: 0;
          border-radius: 12px;
          background: var(--navy-deep);
          color: var(--gold-light);
          font-size: 14px;
          font-weight: 800;
        }

        /* Responsive */
        @media (max-width: 1120px) {
          .sd-hero-grid { grid-template-columns: 1fr; }
          .sd-work { grid-template-columns: 1fr; }
        }
        @media (max-width: 820px) {
          .sd-overview { grid-template-columns: 1fr; }
          .sd-marks-grid { grid-template-columns: 1fr; }
          .sd-crumb, .sd-secure { display: none; }
          .sd-hero-art { display: none; }
        }
        @media (max-width: 520px) {
          .sd-bar { height: 68px; }
          .sd-brand-txt span { display: none; }
          .sd-hero { padding: 26px 20px; }
          .sd-ribbon { display: none; }
        }
        @media (prefers-reduced-motion: reduce) {
          .sd-shell *, .sd-shell *::before, .sd-shell *::after {
            animation: none !important;
            transition: none !important;
          }
        }
      `}</style>

      <div className="sd-grid-bg" aria-hidden="true" />

      <header className="sd-bar">
        <div className="sd-bar-left">
          <button
            type="button"
            className="sd-menu-btn"
            onClick={openSidebar}
            aria-label="Open navigation"
          >
            <Menu size={20} />
          </button>

          <div className="sd-brand-ic">
            <GraduationCap size={23} />
          </div>

          <div className="sd-brand-txt">
            <strong>Student Portal</strong>
            <span>ACADEMIC MANAGEMENT</span>
          </div>

          <div className="sd-crumb">
            <ChevronRight size={14} />
            <strong>Dashboard</strong>
          </div>
        </div>

        <div className="sd-bar-right">
          <span className="sd-secure">
            <ShieldCheck size={16} />
            Secure Access
          </span>

          <button
            type="button"
            className="sd-bell"
            aria-label="Open announcements"
            onClick={() => navigate("/student/notices")}
            title="Announcements"
          >
            <Bell size={18} />
            <span className="sd-bell-dot" />
          </button>

          <button
            type="button"
            className="sd-avatar"
            onClick={() => navigate("/student/profile")}
            aria-label="Open my profile"
            title="My Profile"
          >
            {getInitials(displayName)}
          </button>
        </div>
      </header>

      <main className="sd-main">
        {profilePreview && (
          <div className="sd-preview" role="status">
            <ShieldCheck size={18} />
            Live profile details are unavailable right now.
            Preview information is shown where needed.
          </div>
        )}

        <div className="sd-hero-grid">
          <section className="sd-hero">
            <div>
              <span className="sd-eyebrow">
                <Sparkles size={14} />
                YOUR ACADEMIC SPACE
              </span>

              <h1>
                Welcome back,
                <br />
                <span>{displayName}</span>
              </h1>

              <p className="sd-hero-desc">
                Everything you need for your {course.name} journey,
                thoughtfully brought together in one place.
              </p>

              <div className="sd-pills">
                <span className="sd-pill">
                  <UserRound size={15} />
                  {studentId}
                </span>
                <span className="sd-pill">
                  <GraduationCap size={16} />
                  {courseDisplay}
                </span>
              </div>
            </div>

            <div className="sd-hero-art" aria-hidden="true">
              <div className="sd-ring" />
              <div className="sd-ring inner" />
              <div className="sd-book-ic">
                <BookOpen size={40} />
              </div>
            </div>

            <div className="sd-ribbon">✦ {course.department}</div>
          </section>

          <section className="sd-date-tile">
            <div className="sd-date-top">
              <span>TODAY&apos;S DATE</span>
              <div className="sd-date-ic">
                <CalendarDays size={20} />
              </div>
            </div>

            <div className="sd-date-mid">
              <div className="sd-date-big">
                <strong>{today.getDate()}</strong>
                <span>{formatDate(today, { month: "short" })}</span>
              </div>
              <div className="sd-date-copy">
                <h3>{formatDate(today, { weekday: "long" })}</h3>
                <p>{formatDate(today, { month: "long", year: "numeric" })}</p>
              </div>
            </div>

            <div className="sd-date-foot">
              <CheckCircle2 size={16} />
              Your dashboard is ready for today
            </div>
          </section>
        </div>

        <section className="sd-overview" aria-label="Student overview">
          <article className="sd-ov-card">
            <div className="sd-ov-ic gold">
              <GraduationCap size={25} />
            </div>
            <div className="sd-ov-copy">
              <span>Current semester</span>
              <strong>{currentSemesterLabel}</strong>
              <small>{course.fullName}</small>
            </div>
          </article>

          <article className="sd-ov-card">
            <div className="sd-ov-ic navy">
              <CalendarDays size={24} />
            </div>
            <div className="sd-ov-copy">
              <span>Academic session</span>
              <strong>{session}</strong>
              <small>Department registration</small>
            </div>
          </article>

          <article className="sd-ov-card">
            <div className="sd-ov-ic mint">
              <CheckCircle2 size={24} />
            </div>
            <div className="sd-ov-copy">
              <span>Portal status</span>
              <strong>Signed in</strong>
              <small>Student account session</small>
            </div>
          </article>
        </section>

        <div className="sd-work">
          <div>
            <section>
              <div className="sd-sec-head">
                <div>
                  <span>YOUR TIMETABLE</span>
                  <h2>Today&apos;s classes</h2>
                  <p>Your daily academic schedule and classroom details.</p>
                </div>

                <Link className="sd-link-pill" to="/student/routine">
                  Full routine <ArrowRight size={16} />
                </Link>
              </div>

              <div className="sd-panel">
                <div className="sd-routine-meta">
                  <div className="sd-r-chip">
                    <CalendarCheck size={16} />
                    {formatDate(today, {
                      weekday: "long",
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </div>
                  <div className="sd-r-chip">
                    <Clock3 size={15} />
                    {totalClasses} {totalClasses === 1 ? "Class" : "Classes"} Today
                  </div>
                </div>

                <div className="sd-routine-grid">
                  {SECTION_NAMES.map((section) => {
                    const classes = getTodayClasses(section);
                    return (
                      <section className="sd-sec-card" key={section}>
                        <div className="sd-sec-card-h">
                          <strong>{section}</strong>
                          <span className="sd-count">
                            {classes.length} {classes.length === 1 ? "class" : "classes"}
                          </span>
                        </div>

                        {classes.length ? (
                          <div className="sd-class-list">
                            {classes.map((item) => (
                              <article
                                className="sd-class-item"
                                key={`${section}-${item.start}-${item.code}`}
                              >
                                <div className="sd-class-time">
                                  {item.start}
                                  <small>{item.end}</small>
                                </div>
                                <div className="sd-class-det">
                                  <strong>{item.code}</strong>
                                  <p>{item.name}</p>
                                  <small>{item.faculty} · Room {item.room}</small>
                                </div>
                              </article>
                            ))}
                          </div>
                        ) : (
                          <div className="sd-empty">
                            <CalendarDays size={19} />
                            No classes scheduled for today.
                          </div>
                        )}
                      </section>
                    );
                  })}
                </div>
              </div>
            </section>

            <section>
              <div className="sd-sec-head">
                <div>
                  <span>ACADEMIC RECORDS</span>
                  <h2>Academic performance</h2>
                  <p>
                    Access your internal assessment and university
                    examination records separately.
                  </p>
                </div>
              </div>

              <div className="sd-marks-grid">
                <button
                  type="button"
                  className="sd-mark-card ca"
                  onClick={() => navigate("/student/internal-marks")}
                >
                  <span className="sd-mark-ic">
                    <ClipboardList size={26} />
                  </span>
                  <span className="sd-mark-k">CONTINUOUS ASSESSMENT</span>
                  <strong>Internal Marks</strong>
                  <p>
                    View your internal assessment marks subject by subject.
                  </p>
                  <span className="sd-mark-go">
                    Explore Internal marks <ArrowRight size={17} />
                  </span>
                </button>

                <button
                  type="button"
                  className="sd-mark-card uni"
                  onClick={() => navigate("/student/university-marks")}
                >
                  <span className="sd-mark-ic">
                    <BookOpenCheck size={26} />
                  </span>
                  <span className="sd-mark-k">UNIVERSITY EXAMINATION</span>
                  <strong>University Marks</strong>
                  <p>
                    View your university examination marks and result status.
                  </p>
                  <span className="sd-mark-go">
                    Explore university marks <ArrowRight size={17} />
                  </span>
                </button>
              </div>

              <p className="sd-disclaimer">
                <ShieldCheck size={16} />
                No real marks or CGPA are displayed here. Marks will be shown
                when student-specific data is connected.
              </p>
            </section>
          </div>

          <aside className="sd-cal" aria-label="Interactive calendar">
            <div className="sd-cal-h">
              <div>
                <span>CALENDAR</span>
                <h3>Explore dates</h3>
              </div>
              <button type="button" className="sd-today-btn" onClick={goToToday}>
                Today
              </button>
            </div>

            <div className="sd-cal-ctrl">
              <button type="button" aria-label="Previous month" onClick={() => changeMonth(-1)}>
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
                {Array.from({ length: 12 }, (_, month) => (
                  <option key={month} value={month}>
                    {new Date(2000, month, 1).toLocaleDateString("en-IN", { month: "long" })}
                  </option>
                ))}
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
                  (_, index) => new Date().getFullYear() - 40 + index
                ).map((year) => (
                  <option key={year} value={year}>{year}</option>
                ))}
              </select>

              <button type="button" aria-label="Next month" onClick={() => changeMonth(1)}>
                <ChevronRight size={17} />
              </button>
            </div>

            <div className="sd-cal-grid sd-cal-wd">
              {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((day) => (
                <span key={day}>{day}</span>
              ))}
            </div>

            <div className="sd-cal-grid sd-cal-days">
              {Array.from({ length: calendarStartDay }, (_, index) => (
                <span key={`blank-${index}`} />
              ))}

              {Array.from({ length: daysInMonth }, (_, index) => {
                const day = index + 1;
                const date = new Date(
                  calendarDate.getFullYear(),
                  calendarDate.getMonth(),
                  day
                );
                const isToday = date.toDateString() === today.toDateString();
                const isSelected = date.toDateString() === selectedDate.toDateString();

                return (
                  <button
                    type="button"
                    key={day}
                    className={`${isToday ? "is-today" : ""} ${isSelected ? "is-selected" : ""}`}
                    aria-pressed={isSelected}
                    onClick={() => setSelectedDate(date)}
                  >
                    {day}
                  </button>
                );
              })}
            </div>

            <div className="sd-cal-sel">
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
          </aside>
        </div>

        <section className="sd-security">
          <div className="sd-sec-ic">
            <LockKeyhole size={24} />
          </div>
          <div className="sd-sec-copy">
            <strong>Your student records stay protected</strong>
            <p>
              Never share your password or login token. Your academic
              information should only be accessible to your authenticated account.
            </p>
          </div>
          <div className="sd-sec-badge">
            <ShieldCheck size={16} />
            Secure Portal
          </div>
        </section>

        <footer className="sd-footer">
          <span>© {today.getFullYear()} DPP Institute</span>
          <span>{course.name} Department Student Portal</span>
          <button type="button" onClick={() => setShowHelp(true)}>
            <CircleHelp size={15} />
            Need help?
          </button>
        </footer>
      </main>

      {showHelp && (
        <div
          className="sd-help"
          role="dialog"
          aria-modal="false"
          aria-labelledby="sd-help-title"
        >
          <div className="sd-help-h">
            <h3 id="sd-help-title">Need help?</h3>
            <button
              type="button"
              className="sd-help-x"
              aria-label="Close help"
              onClick={() => setShowHelp(false)}
            >
              <X size={17} />
            </button>
          </div>
          <p>
            For account support, profile issues, or student record questions,
            please contact your department administrator.
          </p>
          <button
            type="button"
            className="sd-help-done"
            onClick={() => setShowHelp(false)}
          >
            Got it <ArrowRight size={15} />
          </button>
        </div>
      )}
    </div>
  );
}
