import { Fragment, useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  Award,
  BookOpen,
  CheckCircle2,
  GraduationCap,
  Printer,
  RefreshCw,
  XCircle,
} from "lucide-react";
import api from "../../services/api";

const asText = (value, fallback = "—") =>
  value === null || value === undefined || String(value).trim() === ""
    ? fallback
    : String(value);

const formatSemester = (value) => {
  const raw = String(value ?? "").trim();
  const match = raw.match(/(?:SEM(?:ESTER)?\s*)?(\d+)/i);
  return match ? `Semester ${match[1]}` : raw || "Semester";
};

const isFailed = (status) => {
  const value = String(status ?? "").trim().toUpperCase();
  return value === "F" || value.startsWith("F(") || value.includes("FAIL");
};

const displayStatus = (status) => {
  if (isFailed(status)) return "NOT PASSED";
  if (String(status ?? "").trim().toUpperCase() === "P") return "PASSED";
  return asText(status, "NOT AVAILABLE");
};

const numberOrDash = (value) =>
  value === null || value === undefined || value === "" ? "—" : value;

/* ---- COURSE NAME -----------------------------------------------------------
   The course is read from the API (result.courseId, falling back to
   profile.courseId). Add more programmes here to show their full name;
   unknown codes are shown as-is. If the API ever sends courseName,
   that is used instead. */
const COURSE_NAMES = {
  BCA: "Bachelor of Computer Applications",
  MCA: "Master of Computer Applications",
  BBA: "Bachelor of Business Administration",
  MBA: "Master of Business Administration",
  BTECH: "Bachelor of Technology",
  MTECH: "Master of Technology",
  BSC: "Bachelor of Science",
  MSC: "Master of Science",
};

const formatCourse = (courseId, courseName) => {
  const code = String(courseId ?? "").trim();
  const name =
    String(courseName ?? "").trim() ||
    COURSE_NAMES[code.toUpperCase().replace(/[^A-Z]/g, "")];
  if (code && name) return `${code} — ${name}`;
  return code || name || "—";
};

/* ---- FULL MARKS (display only) -------------------------------------------
   The API does not send full marks, so these defaults are used
   (Theory 50, Practical 30, CA 20 = 100).
   If your API ever sends subject.fullMarks = { theory, practical, ca, total }
   (or theoryFullMarks, practicalFullMarks, caFullMarks, totalFullMarks),
   those values are used automatically. */
const DEFAULT_FULL_MARKS = { theory: 50, practical: 30, ca: 20 };

const hasMark = (value) => value !== null && value !== undefined && value !== "";

const fullMarkOf = (subject, key) => {
  const fromApi = subject?.fullMarks?.[key] ?? subject?.[`${key}FullMarks`];
  const n = Number(fromApi);
  return hasMark(fromApi) && Number.isFinite(n) ? n : DEFAULT_FULL_MARKS[key];
};

const fullTotalOf = (subject) => {
  const fromApi = subject?.fullMarks?.total ?? subject?.totalFullMarks;
  const n = Number(fromApi);
  if (hasMark(fromApi) && Number.isFinite(n)) return n;
  return ["theory", "practical", "ca"].reduce(
    (sum, key) => sum + (hasMark(subject?.[key]) ? fullMarkOf(subject, key) : 0),
    0
  );
};

export default function StudentSemesterResults() {
  const [result, setResult] = useState(null);
  const [profile, setProfile] = useState(null);
  const [selectedSemester, setSelectedSemester] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadResults = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [resultResponse, profileResponse] = await Promise.all([
        api.get("/student/results"),
        api.get("/student/profile").catch(() => null),
      ]);
      setResult(resultResponse.data || null);
      setProfile(profileResponse?.data || null);
    } catch (err) {
      const status = err?.response?.status;
      const message =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        (status === 401
          ? "Your session has expired. Please log in again."
          : "Unable to load your semester results. Please try again.");
      setError(message);
      setResult(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadResults();
  }, [loadResults]);

  const semesters = useMemo(
    () => (Array.isArray(result?.semesterResults) ? result.semesterResults : []),
    [result]
  );

  useEffect(() => {
    if (semesters.length && !semesters.some((s) => String(s.semester) === selectedSemester)) {
      setSelectedSemester(String(semesters[0].semester));
    }
  }, [semesters, selectedSemester]);

  const activeSemester = semesters.find(
    (semester) => String(semester.semester) === selectedSemester
  );

  const subjects = Array.isArray(activeSemester?.subjects)
    ? activeSemester.subjects
    : [];

  const failedCount = subjects.filter((subject) => isFailed(subject.status)).length;
  const semesterPassed = subjects.length > 0 && failedCount === 0;
  const totalMarks = subjects.reduce(
    (sum, subject) => sum + (Number(subject.total) || 0),
    0
  );
  const totalFull = subjects.reduce((sum, subject) => sum + fullTotalOf(subject), 0);
  const studentName = result?.name || profile?.name || "Student";
  const studentId = result?.studentId || profile?.studentId;
  const courseLabel = formatCourse(
    result?.courseId || profile?.courseId,
    result?.courseName || profile?.courseName
  );
  const sgpa = activeSemester?.sgpa;

  const handlePrint = () => window.print();

  return (
    <main className="semester-results-page">
      <style>{`
        .semester-results-page {
          --sr-navy: #202945;
          --sr-navy-2: #303b5d;
          --sr-gold: #b68b43;
          --sr-gold-light: #fbf4e7;
          --sr-ink: #252c43;
          --sr-muted: #778198;
          --sr-line: #e5e9f0;
          --sr-green: #24704e;
          --sr-red: #a83f48;
          min-height: 100%;
          padding: 28px;
          color: var(--sr-ink);
          background:
            radial-gradient(circle at 5% 0%, rgba(193,154,82,.13), transparent 28%),
            #f5f7fb;
          font-family: Inter, "Segoe UI", Arial, sans-serif;
        }
        .sr-shell { max-width: 1180px; margin: 0 auto; }
        .sr-topbar { display:flex; justify-content:space-between; align-items:center; gap:14px; margin-bottom:22px; }
        .sr-back { display:inline-flex; align-items:center; gap:8px; color:#59647c; text-decoration:none; font-weight:700; font-size:13px; }
        .sr-actions { display:flex; gap:10px; align-items:center; }
        .sr-btn { display:inline-flex; align-items:center; justify-content:center; gap:8px; border:1px solid #dce2ec; border-radius:11px; padding:11px 15px; background:#fff; color:var(--sr-navy); font-weight:750; cursor:pointer; transition:.2s ease; }
        .sr-btn:hover { transform:translateY(-1px); box-shadow:0 7px 18px rgba(32,41,69,.09); }
        .sr-btn.primary { background:var(--sr-navy); border-color:var(--sr-navy); color:white; }
        .sr-page-heading { margin:0 0 5px; color:var(--sr-navy); font-size:27px; font-weight:850; letter-spacing:-.5px; }
        .sr-subheading { margin:0 0 20px; color:var(--sr-muted); font-size:14px; }
        .sr-sheet { overflow:hidden; background:#fff; border:1px solid #e4e8ef; border-radius:20px; box-shadow:0 14px 40px rgba(32,41,69,.08); }
        .sr-sheet-head { position:relative; padding:27px 32px 24px; background:linear-gradient(120deg,#202945,#303b5d); color:#fff; }
        .sr-brand { display:flex; align-items:center; justify-content:center; gap:14px; text-align:left; }
        .sr-seal { width:58px; height:58px; flex:0 0 58px; display:grid; place-items:center; border:2px solid #d7b978; border-radius:50%; color:#f0d69e; background:rgba(255,255,255,.07); box-shadow:inset 0 0 0 4px rgba(215,185,120,.12); }
        .sr-institution { font-size:19px; line-height:1.25; font-weight:900; letter-spacing:1.15px; }
        .sr-department { margin-top:4px; color:#e3d4b4; font-size:11px; font-weight:800; letter-spacing:2px; text-transform:uppercase; }
        .sr-document-title { margin-top:23px; text-align:center; }
        .sr-document-title h2 { margin:0; color:#fff; font-size:22px; letter-spacing:1.7px; font-weight:900; }
        .sr-document-title p { margin:7px 0 0; color:#dce2ee; font-size:11px; letter-spacing:1.5px; font-weight:700; }
        .sr-gold-rule { height:3px; background:linear-gradient(90deg,transparent,#d7b978,transparent); margin-top:21px; }
        .sr-sheet-body { padding:25px 30px 28px; }
        .sr-student-grid { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:0; border:1px solid var(--sr-line); border-radius:13px; overflow:hidden; margin-bottom:25px; }
        .sr-student-field { min-width:0; padding:13px 15px; border-right:1px solid var(--sr-line); border-bottom:1px solid var(--sr-line); }
        .sr-student-field:nth-child(3n) { border-right:0; }
        .sr-student-field:nth-last-child(-n+3) { border-bottom:0; }
        .sr-field-label { display:block; margin-bottom:5px; color:#8790a3; font-size:9px; font-weight:850; letter-spacing:1px; text-transform:uppercase; }
        .sr-field-value { display:block; color:var(--sr-navy); font-size:13px; font-weight:800; overflow-wrap:anywhere; }
        .sr-section-title { display:flex; justify-content:space-between; align-items:center; gap:12px; margin:0 0 12px; color:var(--sr-navy); font-size:14px; font-weight:900; }
        .sr-section-title span { display:flex; align-items:center; gap:8px; }
        .sr-semester-select { min-width:170px; padding:10px 34px 10px 12px; border:1px solid #dce2ec; border-radius:10px; background:#fff; color:var(--sr-navy); font-weight:750; }
        .sr-table-wrap { width:100%; overflow-x:auto; border:1px solid var(--sr-line); border-radius:12px; }
        .sr-table { width:100%; border-collapse:collapse; min-width:720px; }
        .sr-table th { padding:13px 11px; background:#f1f3f8; color:#58637a; text-align:left; font-size:10px; letter-spacing:.55px; text-transform:uppercase; white-space:nowrap; }
        .sr-table td { padding:14px 11px; border-top:1px solid #edf0f5; color:#39445b; font-size:12px; font-weight:650; }
        .sr-table tbody tr:hover { background:#fcfaf5; }
        .sr-table .numeric { text-align:center; font-variant-numeric:tabular-nums; }
        .sr-subject-code { display:block; color:var(--sr-navy); font-weight:900; }
        .sr-subject-name { display:block; max-width:220px; margin-top:3px; color:#8790a3; font-size:10px; font-weight:600; }
        .sr-grade { display:inline-flex; min-width:36px; justify-content:center; padding:5px 8px; border-radius:7px; background:#f4f0e7; color:#8a672d; font-weight:900; }
        .sr-status { display:inline-flex; align-items:center; gap:5px; white-space:nowrap; font-size:10px; font-weight:900; letter-spacing:.3px; }
        .sr-status.pass { color:var(--sr-green); }
        .sr-status.fail { color:var(--sr-red); }
        .sr-summary { display:grid; grid-template-columns:1fr 1fr 1.3fr; gap:12px; margin-top:18px; }
        .sr-summary-card { padding:16px 18px; border:1px solid var(--sr-line); border-radius:13px; background:#fbfcfe; }
        .sr-summary-label { color:#8790a3; font-size:9px; font-weight:900; letter-spacing:1px; text-transform:uppercase; }
        .sr-summary-value { margin-top:7px; color:var(--sr-navy); font-size:24px; font-weight:900; font-variant-numeric:tabular-nums; }
        .sr-summary-value.small { font-size:15px; }
        .sr-summary-card.highlight { border-color:#e8d8b8; background:var(--sr-gold-light); }
        .sr-summary-card.highlight .sr-summary-value { color:#8d682c; }
        .sr-remarks { display:flex; justify-content:space-between; align-items:center; gap:12px; margin-top:17px; padding:14px 16px; border-radius:11px; background:#f5f7fa; }
        .sr-remarks-label { color:#6e7890; font-size:11px; font-weight:800; }
        .sr-overall { display:inline-flex; align-items:center; gap:7px; font-size:12px; font-weight:950; letter-spacing:.5px; }
        .sr-overall.pass { color:var(--sr-green); }
        .sr-overall.fail { color:var(--sr-red); }
        .sr-empty { padding:48px 20px; text-align:center; color:#78839a; }
        .sr-empty-icon { width:54px; height:54px; margin:0 auto 13px; display:grid; place-items:center; border-radius:16px; background:#f1f3f8; color:#6d7890; }
        .sr-empty h3 { margin:0 0 7px; color:var(--sr-navy); font-size:17px; }
        .sr-empty p { max-width:440px; margin:0 auto; font-size:13px; line-height:1.6; }
        .sr-error { display:flex; gap:10px; align-items:flex-start; padding:15px; border:1px solid #f0c9cd; border-radius:12px; background:#fff5f5; color:#963c45; font-size:13px; line-height:1.5; }
        .sr-loading { display:grid; place-items:center; min-height:300px; color:#68738a; font-weight:700; }
        @media(max-width:760px) {
          .semester-results-page { padding:17px 12px; }
          .sr-topbar { align-items:flex-start; flex-direction:column; }
          .sr-actions { width:100%; }
          .sr-actions .sr-btn { flex:1; }
          .sr-page-heading { font-size:23px; }
          .sr-sheet { border-radius:14px; }
          .sr-sheet-head { padding:22px 15px 18px; }
          .sr-seal { width:46px; height:46px; flex-basis:46px; }
          .sr-institution { font-size:14px; }
          .sr-department { font-size:9px; letter-spacing:1.2px; }
          .sr-document-title h2 { font-size:17px; }
          .sr-sheet-body { padding:17px 13px 20px; }
          .sr-student-grid { grid-template-columns:repeat(2,minmax(0,1fr)); }
          .sr-student-field:nth-child(3n) { border-right:1px solid var(--sr-line); }
          .sr-student-field:nth-child(2n) { border-right:0; }
          .sr-student-field:nth-last-child(-n+3) { border-bottom:1px solid var(--sr-line); }
          .sr-student-field:nth-last-child(-n+2) { border-bottom:0; }
          .sr-section-title { align-items:flex-start; flex-direction:column; }
          .sr-semester-select { width:100%; }
          .sr-summary { grid-template-columns:1fr 1fr; }
          .sr-summary-card:last-child { grid-column:1/-1; }
        }
        @media print {
          @page { size:A4 portrait; margin:12mm; }
          body { background:#fff !important; }
          .semester-results-page { min-height:0 !important; padding:0 !important; background:#fff !important; color:#111 !important; }
          .sr-shell { max-width:none !important; }
          .sr-topbar, .sr-page-heading, .sr-subheading, .sr-screen-only { display:none !important; }
          .sr-print-semester { display:block !important; color:#202945; font-size:12px; }
          .sr-sheet { border:1px solid #aeb4bf !important; border-radius:0 !important; box-shadow:none !important; overflow:visible !important; }
          .sr-sheet-head { padding:16px 20px 13px !important; background:#202945 !important; print-color-adjust:exact; -webkit-print-color-adjust:exact; }
          .sr-sheet-body { padding:17px 20px !important; }
          .sr-student-grid, .sr-table-wrap, .sr-summary-card, .sr-remarks { break-inside:avoid; }
          .sr-table { min-width:0 !important; }
          .sr-table th { background:#e9edf4 !important; print-color-adjust:exact; -webkit-print-color-adjust:exact; }
          .sr-table th, .sr-table td { padding:8px 6px !important; font-size:9px !important; }
          .sr-grade, .sr-summary-card.highlight, .sr-remarks { print-color-adjust:exact; -webkit-print-color-adjust:exact; }
          a { color:inherit !important; text-decoration:none !important; }
        }

        /* ================= UI UPGRADE ================= */
        /* Change ONE number to resize everything: --sr-s (1.2 = 120%). */
        .semester-results-page {
          --sr-s: 1.2;
          --sr-navy: #202945;
          --sr-navy-2: #2f3b63;
          --sr-gold: #c19a52;
          --sr-gold-dark: #7a5416;
          --sr-gold-light: #fbf1dc;
          --sr-cream: #fffaf0;
          --sr-head: #141d38;
          --sr-ink: #44506a;
          --sr-muted: #44506a;
          --sr-line: #b4bdd0;
          --sr-green: #1b6b45;
          --sr-red: #a3222f;
        }
        @media screen {
          .semester-results-page,
          .semester-results-page button,
          .semester-results-page input,
          .semester-results-page select {
            font-family: Inter, "Segoe UI", Roboto, Arial, sans-serif;
          }
          .semester-results-page {
            padding: calc(28px * var(--sr-s));
            color: var(--sr-ink);
            font-weight: 500;
            background:
              radial-gradient(circle at 5% 0%, rgba(193,154,82,.22), transparent 30%),
              #f6f1e5;
          }
          .sr-shell { max-width: calc(1180px * var(--sr-s)); }
          .sr-topbar { margin-bottom: calc(22px * var(--sr-s)); gap: calc(14px * var(--sr-s)); }
          .sr-back { color: var(--sr-head); font-size: calc(13px * var(--sr-s)); font-weight: 800; gap: calc(8px * var(--sr-s)); }
          .sr-back svg { width: calc(17px * var(--sr-s)); height: calc(17px * var(--sr-s)); }
          .sr-actions { gap: calc(10px * var(--sr-s)); }
          .sr-btn {
            padding: calc(11px * var(--sr-s)) calc(15px * var(--sr-s));
            border: 2px solid var(--sr-gold);
            border-radius: calc(11px * var(--sr-s));
            background: #fff; color: var(--sr-head);
            font-size: calc(13px * var(--sr-s)); font-weight: 800;
            gap: calc(8px * var(--sr-s));
            box-shadow: 0 4px 12px rgba(32,41,69,.12);
          }
          .sr-btn svg { width: calc(16px * var(--sr-s)); height: calc(16px * var(--sr-s)); }
          .sr-btn:hover { box-shadow: 0 10px 24px rgba(32,41,69,.2); }
          .sr-btn.primary { background: var(--sr-navy); border-color: var(--sr-navy); color: #fff; }
          .sr-btn:disabled { opacity: .6; cursor: not-allowed; }
          .sr-page-heading { color: var(--sr-head); font-size: calc(27px * var(--sr-s)); font-weight: 850; }
          .sr-subheading { color: var(--sr-ink); font-size: calc(14px * var(--sr-s)); font-weight: 600; margin-bottom: calc(20px * var(--sr-s)); }

          .sr-sheet { background: #fff; border: 2px solid var(--sr-navy); border-radius: calc(20px * var(--sr-s)); box-shadow: 0 18px 46px rgba(32,41,69,.2); }
          .sr-sheet-head { padding: calc(27px * var(--sr-s)) calc(32px * var(--sr-s)) calc(24px * var(--sr-s)); background: linear-gradient(120deg, #2b3762, #3b4977); }
          .sr-seal { width: calc(58px * var(--sr-s)); height: calc(58px * var(--sr-s)); flex-basis: calc(58px * var(--sr-s)); border-color: var(--sr-gold); color: #f6dfa8; }
          .sr-seal svg { width: calc(31px * var(--sr-s)); height: calc(31px * var(--sr-s)); }
          .sr-brand { gap: calc(14px * var(--sr-s)); }
          .sr-institution { color: #fff; font-size: calc(26px * var(--sr-s)); font-weight: 900; }
          .sr-department { color: #f3e4c0; font-size: calc(15px * var(--sr-s)); font-weight: 800; }
          .sr-student-field:nth-child(5) .sr-field-value { font-size: calc(16px * var(--sr-s)); }
          .sr-document-title { margin-top: calc(23px * var(--sr-s)); }
          .sr-document-title h2 { font-size: calc(22px * var(--sr-s)); font-weight: 900; }
          .sr-document-title p { color: #f1f4fb; font-size: calc(11px * var(--sr-s)); font-weight: 800; }
          .sr-gold-rule { background: linear-gradient(90deg, transparent, var(--sr-gold), transparent); }
          .sr-sheet-body { padding: calc(25px * var(--sr-s)) calc(30px * var(--sr-s)) calc(28px * var(--sr-s)); background: var(--sr-cream); }

          .sr-student-grid { background: #fff; border: 2px solid var(--sr-line); border-radius: calc(13px * var(--sr-s)); margin-bottom: calc(25px * var(--sr-s)); }
          .sr-student-field { padding: calc(13px * var(--sr-s)) calc(15px * var(--sr-s)); border-right: 1.5px solid var(--sr-line); border-bottom: 1.5px solid var(--sr-line); }
          .sr-field-label { color: var(--sr-ink); font-size: calc(9.5px * var(--sr-s)); font-weight: 900; }
          .sr-field-value { color: var(--sr-head); font-size: calc(13px * var(--sr-s)); font-weight: 800; }
          .sr-section-title { color: var(--sr-head); font-size: calc(14px * var(--sr-s)); font-weight: 900; }
          .sr-section-title svg { width: calc(17px * var(--sr-s)); height: calc(17px * var(--sr-s)); color: var(--sr-gold-dark); }
          .sr-semester-select {
            min-width: calc(170px * var(--sr-s));
            padding: calc(10px * var(--sr-s)) calc(34px * var(--sr-s)) calc(10px * var(--sr-s)) calc(12px * var(--sr-s));
            border: 2px solid var(--sr-gold); border-radius: calc(10px * var(--sr-s));
            background: #fff; color: var(--sr-head);
            font-size: calc(13px * var(--sr-s)); font-weight: 800;
          }

          /* ---- grade-sheet style table (one block per subject) ---- */
          .sr-table-wrap { background: #fff; border: 2px solid var(--sr-navy); border-radius: calc(12px * var(--sr-s)); }
          .sr-table { min-width: calc(640px * var(--sr-s)); }
          .sr-table th, .sr-table td { border: 1.5px solid var(--sr-line); vertical-align: middle; }
          .sr-table th {
            padding: calc(11px * var(--sr-s)) calc(10px * var(--sr-s));
            background: #e7ebf5; color: var(--sr-head);
            font-size: calc(10.5px * var(--sr-s)); font-weight: 900; text-align: center;
          }
          .sr-table thead th:first-child, .sr-table thead th:nth-child(2) { text-align: left; }
          .sr-table td { padding: calc(10px * var(--sr-s)) calc(10px * var(--sr-s)); color: var(--sr-ink); font-size: calc(12px * var(--sr-s)); font-weight: 600; }
          .sr-table td strong { color: var(--sr-head); font-weight: 900; }
          .sr-subject-cell { min-width: calc(190px * var(--sr-s)); background: #fff; }
          .sr-component { color: var(--sr-head); font-weight: 700; white-space: nowrap; }
          .sr-total-row td { background: var(--sr-gold-light); border-bottom: 2px solid var(--sr-navy); color: var(--sr-head); font-weight: 900; }
          .sr-total-row td.sr-component { text-align: right; text-transform: uppercase; letter-spacing: .5px; }
          .sr-table tbody tr:hover td:not(.sr-subject-cell):not([rowspan]) { background: #fff6e2; }
          .sr-subject-code { color: var(--sr-head); font-weight: 900; }
          .sr-subject-name { color: var(--sr-ink); font-size: calc(10.5px * var(--sr-s)); font-weight: 600; max-width: calc(220px * var(--sr-s)); }
          .sr-grade { min-width: calc(36px * var(--sr-s)); padding: calc(5px * var(--sr-s)) calc(8px * var(--sr-s)); border: 1.5px solid var(--sr-gold); background: var(--sr-gold-light); color: var(--sr-gold-dark); font-size: calc(12px * var(--sr-s)); font-weight: 900; }
          .sr-status { padding: calc(5px * var(--sr-s)) calc(10px * var(--sr-s)); border-radius: 999px; color: #fff; font-size: calc(10px * var(--sr-s)); font-weight: 900; }
          .sr-status svg { width: calc(14px * var(--sr-s)); height: calc(14px * var(--sr-s)); }
          .sr-status.pass { background: var(--sr-green); color: #fff; }
          .sr-status.fail { background: var(--sr-red); color: #fff; }
          .sr-table tfoot td { background: var(--sr-gold-light); border-top: 2px solid var(--sr-navy); color: var(--sr-head); font-size: calc(13px * var(--sr-s)); font-weight: 900; text-align: center; }
          .sr-table tfoot td.sr-grand-label { text-align: right; letter-spacing: .6px; text-transform: uppercase; }

          .sr-summary { gap: calc(12px * var(--sr-s)); margin-top: calc(18px * var(--sr-s)); }
          .sr-summary-card { padding: calc(16px * var(--sr-s)) calc(18px * var(--sr-s)); background: #fff; border: 2px solid var(--sr-line); border-radius: calc(13px * var(--sr-s)); box-shadow: 0 6px 16px rgba(32,41,69,.1); }
          .sr-summary-card.highlight { background: var(--sr-gold-light); border-color: var(--sr-gold); }
          .sr-summary-label { color: var(--sr-ink); font-size: calc(9.5px * var(--sr-s)); font-weight: 900; }
          .sr-summary-value { color: var(--sr-head); font-size: calc(24px * var(--sr-s)); font-weight: 900; }
          .sr-summary-value.small { font-size: calc(15px * var(--sr-s)); }
          .sr-summary-card.highlight .sr-summary-value { color: var(--sr-gold-dark); }
          .sr-remarks { padding: calc(14px * var(--sr-s)) calc(16px * var(--sr-s)); background: #fff; border: 2px solid var(--sr-line); border-radius: calc(11px * var(--sr-s)); }
          .sr-remarks-label { color: var(--sr-head); font-size: calc(11px * var(--sr-s)); font-weight: 900; }
          .sr-overall { padding: calc(7px * var(--sr-s)) calc(14px * var(--sr-s)); border-radius: 999px; color: #fff; font-size: calc(12px * var(--sr-s)); font-weight: 900; }
          .sr-overall svg { width: calc(17px * var(--sr-s)); height: calc(17px * var(--sr-s)); }
          .sr-overall.pass { background: var(--sr-green); color: #fff; }
          .sr-overall.fail { background: var(--sr-red); color: #fff; }

          .sr-empty { padding: calc(48px * var(--sr-s)) calc(20px * var(--sr-s)); color: var(--sr-ink); }
          .sr-empty-icon { background: var(--sr-gold-light); border: 2px solid var(--sr-gold); color: var(--sr-gold-dark); }
          .sr-empty h3 { color: var(--sr-head); font-size: calc(17px * var(--sr-s)); font-weight: 850; }
          .sr-empty p { font-size: calc(13px * var(--sr-s)); font-weight: 600; }
          .sr-error { padding: calc(15px * var(--sr-s)); border: 2px solid #d99aa1; background: #fff0f1; color: #8a1f2b; font-size: calc(13px * var(--sr-s)); font-weight: 700; }
          .sr-loading { color: var(--sr-head); font-size: calc(14px * var(--sr-s)); font-weight: 800; }

          /* visible gold focus ring */
          .semester-results-page a:focus-visible,
          .semester-results-page button:focus-visible,
          .semester-results-page input:focus-visible,
          .semester-results-page select:focus-visible,
          .semester-results-page [role="button"]:focus-visible,
          .semester-results-page [tabindex]:focus-visible {
            outline: 3px solid var(--sr-gold);
            outline-offset: 2px;
          }
        }
        @media screen and (max-width: 760px) {
          .semester-results-page { padding: 17px 12px; }
          .sr-page-heading { font-size: calc(23px * var(--sr-s)); }
          .sr-sheet { border-radius: 14px; }
          .sr-sheet-head { padding: 22px 15px 18px; }
          .sr-seal { width: calc(46px * var(--sr-s)); height: calc(46px * var(--sr-s)); flex-basis: calc(46px * var(--sr-s)); }
          .sr-institution { font-size: calc(18px * var(--sr-s)); }
          .sr-department { font-size: calc(11px * var(--sr-s)); }
          .sr-document-title h2 { font-size: calc(17px * var(--sr-s)); }
          .sr-sheet-body { padding: 17px 13px 20px; }
          .sr-student-field:nth-child(3n) { border-right: 1.5px solid var(--sr-line); }
          .sr-student-field:nth-child(2n) { border-right: 0; }
          .sr-student-field:nth-last-child(-n+3) { border-bottom: 1.5px solid var(--sr-line); }
          .sr-student-field:nth-last-child(-n+2) { border-bottom: 0; }
          .sr-semester-select { min-width: 0; width: 100%; }
        }
        /* print: readable A4 grade sheet, every subject block stays together */
        @media print {
          @page { size: A4 portrait; margin: 8mm; }
          .sr-sheet-body { padding: 12px 14px !important; }
          .sr-institution { font-size: 22px !important; }
          .sr-department { font-size: 12px !important; }
          .sr-table th, .sr-table td { border: 1px solid #333 !important; color: #111 !important; font-size: 10px !important; padding: 3px 6px !important; white-space: normal !important; vertical-align: middle !important; }
          .sr-table th { text-align: center; background: #e9edf4 !important; font-size: 9.5px !important; }
          .sr-table thead th:first-child, .sr-table thead th:nth-child(2) { text-align: left; }
          .sr-table tr { break-inside: avoid; }
          .sr-subject-cell { min-width: 0 !important; }
          .sr-subject-code { font-size: 10.5px !important; }
          .sr-subject-name { max-width: none !important; font-size: 9px !important; color: #333 !important; }
          .sr-total-row td { background: #fbf1dc !important; font-weight: 900; print-color-adjust: exact; -webkit-print-color-adjust: exact; }
          .sr-total-row td.sr-component { text-align: right; }
          .sr-table tfoot td { background: #fbf1dc !important; font-size: 10.5px !important; font-weight: 900; text-align: center; print-color-adjust: exact; -webkit-print-color-adjust: exact; }
          .sr-table tfoot td.sr-grand-label { text-align: right; }
          .sr-grade { min-width: 0 !important; padding: 2px 6px !important; font-size: 10px !important; }
          .sr-status, .sr-overall { background: none !important; color: #111 !important; padding: 0 !important; }
          .sr-status { font-size: 9px !important; }
          .sr-status svg, .sr-overall svg { display: none; }
        }
        /* ---- COURSE ID + COURSE NAME (size, bold, wrapping) : edit these numbers ---- */
        .semester-results-page .sr-table thead th:first-child { width: 240px; }
        .semester-results-page .sr-subject-cell { width: 240px !important; max-width: 240px !important; min-width: 0 !important; font-family: Inter, "Segoe UI", Roboto, Arial, sans-serif !important; }
        .semester-results-page .sr-subject-code { font-size: 22px !important; font-weight: 900 !important; color: #141d38 !important; letter-spacing: .3px; line-height: 1.2 !important; }
        .semester-results-page .sr-subject-name { font-size: 15px !important; font-weight: 800 !important; line-height: 1.3 !important; max-width: 100% !important; margin-top: 5px !important; color: #44506a !important; text-transform: uppercase; white-space: normal !important; overflow-wrap: break-word; }
        .semester-results-page .sr-component { font-size: 14px !important; }
        @media screen {
          .semester-results-page .sr-student-field:nth-child(5) .sr-field-value { font-size: 20px !important; line-height: 1.3; }
        }
        @media print {
          .semester-results-page .sr-table thead th:first-child { width: 34% !important; }
          .semester-results-page .sr-subject-cell { width: 34% !important; max-width: 34% !important; }
          .semester-results-page .sr-subject-code { font-size: 14px !important; font-weight: 900 !important; color: #000 !important; }
          .semester-results-page .sr-subject-name { font-size: 10.5px !important; font-weight: 800 !important; color: #111 !important; margin-top: 3px !important; }
        }

        /* ---- ONE-PAGE PRINT (A4) : compact sizes so the sheet fits one page ---- */
        @media print {
          @page { size: A4 portrait; margin: 7mm; }
          html, body { margin: 0 !important; padding: 0 !important; }
          .semester-results-page { font-size: 10px !important; }
          .sr-sheet { border: 1px solid #555 !important; break-inside: avoid; }

          .sr-sheet-head { padding: 8px 14px 7px !important; }
          .sr-brand { gap: 9px !important; }
          .sr-seal { width: 34px !important; height: 34px !important; flex: 0 0 34px !important; border-width: 1.5px !important; }
          .sr-seal svg { width: 19px !important; height: 19px !important; }
          .sr-institution { font-size: 17px !important; letter-spacing: .8px !important; }
          .sr-document-title { margin-top: 5px !important; }
          .sr-document-title h2 { font-size: 12.5px !important; letter-spacing: 1.4px !important; }
          .sr-gold-rule { margin-top: 6px !important; height: 2px !important; }

          .sr-sheet-body { padding: 9px 12px 10px !important; }

          .sr-student-grid { margin-bottom: 8px !important; border: 1px solid #888 !important; border-radius: 4px !important; }
          .sr-student-field { padding: 4px 8px !important; border-color: #aaa !important; }
          .sr-field-label { font-size: 7px !important; margin-bottom: 1px !important; color: #444 !important; }
          .sr-field-value,
          .semester-results-page .sr-student-field:nth-child(5) .sr-field-value { font-size: 10px !important; line-height: 1.25 !important; color: #000 !important; }

          .sr-section-title { margin: 0 0 5px !important; font-size: 10.5px !important; }
          .sr-section-title svg { width: 12px !important; height: 12px !important; }
          .sr-print-semester { font-size: 10.5px !important; }

          .sr-table-wrap { border: 1px solid #333 !important; border-radius: 0 !important; overflow: visible !important; }
          .sr-table th, .sr-table td { padding: 2px 6px !important; font-size: 9px !important; line-height: 1.2 !important; }
          .sr-table th { font-size: 8px !important; padding: 4px 6px !important; }
          .semester-results-page .sr-component { font-size: 9px !important; }
          .semester-results-page .sr-subject-code { font-size: 11px !important; line-height: 1.15 !important; }
          .semester-results-page .sr-subject-name { font-size: 8px !important; line-height: 1.2 !important; margin-top: 1px !important; }
          .sr-total-row td { border-bottom: 1.5px solid #000 !important; }
          .sr-grade { padding: 1px 5px !important; font-size: 9px !important; border-radius: 3px !important; }
          .sr-status { font-size: 8px !important; }
          .sr-table tfoot td { font-size: 9.5px !important; padding: 4px 6px !important; }

          .sr-summary { gap: 6px !important; margin-top: 7px !important; grid-template-columns: 1fr 1fr 1fr !important; }
          .sr-summary-card { padding: 5px 9px !important; border: 1px solid #888 !important; border-radius: 4px !important; box-shadow: none !important; }
          .sr-summary-label { font-size: 7px !important; color: #444 !important; }
          .sr-summary-value { margin-top: 1px !important; font-size: 14px !important; }
          .sr-summary-value.small { font-size: 12px !important; }

          .sr-remarks { margin-top: 6px !important; padding: 5px 9px !important; border: 1px solid #888 !important; border-radius: 4px !important; }
          .sr-remarks-label { font-size: 8.5px !important; }
          .sr-overall { font-size: 10px !important; }
        }
        /* ============== END UI UPGRADE ============== */
      `}</style>

      <div className="sr-shell">
        <div className="sr-topbar">
          <Link className="sr-back" to="/student/dashboard">
            <ArrowLeft size={17} /> Back to Dashboard
          </Link>
          <div className="sr-actions">
            <button className="sr-btn" type="button" onClick={loadResults} disabled={loading}>
              <RefreshCw size={15} /> Refresh
            </button>
            <button className="sr-btn primary" type="button" onClick={handlePrint} disabled={!activeSemester}>
              <Printer size={16} /> Print / Save PDF
            </button>
          </div>
        </div>

        <h1 className="sr-page-heading">University Semester Results</h1>
        <p className="sr-subheading">
          View your semester-wise academic performance and download a printable grade sheet.
        </p>

        {loading ? (
          <div className="sr-sheet sr-loading">Loading your academic results…</div>
        ) : error ? (
          <div className="sr-error"><AlertCircle size={19} /> <span>{error}</span></div>
        ) : semesters.length === 0 ? (
          <div className="sr-sheet sr-empty">
            <div className="sr-empty-icon"><BookOpen size={25} /></div>
            <h3>Your semester results are not available yet</h3>
            <p>Once the university examination marks are uploaded by the department, your marksheet will appear here.</p>
            <button className="sr-btn" style={{ marginTop: 18 }} onClick={loadResults}>
              <RefreshCw size={15} /> Check Again
            </button>
          </div>
        ) : (
          <section className="sr-sheet">
            <header className="sr-sheet-head">
              <div className="sr-brand">
                <div className="sr-seal"><GraduationCap size={31} /></div>
                <div>
                  <div className="sr-institution">DPP Institute of Technology</div>
                </div>
              </div>
              <div className="sr-document-title">
                <h2>SEMESTER  MARKSHEET</h2>
              </div>
              <div className="sr-gold-rule" />
            </header>

            <div className="sr-sheet-body">
              <div className="sr-student-grid">
                <div className="sr-student-field">
                  <span className="sr-field-label">Student Name</span>
                  <span className="sr-field-value">{asText(studentName)}</span>
                </div>
                <div className="sr-student-field">
                  <span className="sr-field-label">Student ID</span>
                  <span className="sr-field-value">{asText(studentId)}</span>
                </div>
                <div className="sr-student-field">
                  <span className="sr-field-label">University Roll No.</span>
                  <span className="sr-field-value">{asText(profile?.universityRollNo)}</span>
                </div>
                <div className="sr-student-field">
                  <span className="sr-field-label">Registration No.</span>
                  <span className="sr-field-value">{asText(profile?.universityRegistrationNo)}</span>
                </div>
                <div className="sr-student-field">
                  <span className="sr-field-label">Course</span>
                  <span className="sr-field-value">{courseLabel}</span>
                </div>
                <div className="sr-student-field">
                  <span className="sr-field-label">Admission Session</span>
                  <span className="sr-field-value">{asText(profile?.sessionId)}</span>
                </div>
              </div>

              <div className="sr-section-title">
                <span><Award size={17} /> SUBJECT-WISE PERFORMANCE</span>
                <select
                  className="sr-semester-select sr-screen-only"
                  value={selectedSemester}
                  onChange={(event) => setSelectedSemester(event.target.value)}
                  aria-label="Select semester"
                >
                  {semesters.map((semester) => (
                    <option key={semester.semester} value={semester.semester}>
                      {formatSemester(semester.semester)}
                    </option>
                  ))}
                </select>
                <strong className="sr-print-semester" style={{ display: "none" }}>
                  {formatSemester(activeSemester?.semester)}
                </strong>
              </div>

              <div className="sr-table-wrap">
                <table className="sr-table">
                  <thead>
                    <tr>
                      <th>Subject Code / Name</th>
                      <th>Course Component</th>
                      <th className="numeric">Full Marks</th>
                      <th className="numeric">Marks Obtained</th>
                      <th className="numeric">Grade</th>
                      <th className="numeric">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {subjects.map((subject, index) => {
                      const failed = isFailed(subject.status);
                      const rows = [
                        ...[
                          ["Theoretical", "theory"],
                          ["Practical", "practical"],
                          ["Internal Assessment", "ca"],
                        ]
                          .filter(([, key]) => hasMark(subject[key]))
                          .map(([label, key]) => ({
                            label,
                            full: fullMarkOf(subject, key),
                            got: subject[key],
                            isTotal: false,
                          })),
                        {
                          label: "Total",
                          full: fullTotalOf(subject) || "—",
                          got: subject.total,
                          isTotal: true,
                        },
                      ];
                      return (
                        <Fragment key={`${subject.subjectId}-${index}`}>
                          {rows.map((row, rowIndex) => (
                            <tr key={row.label} className={row.isTotal ? "sr-total-row" : ""}>
                              {rowIndex === 0 && (
                                <td rowSpan={rows.length} className="sr-subject-cell">
                                  <span className="sr-subject-code">{asText(subject.subjectId)}</span>
                                  <span className="sr-subject-name">{asText(subject.subjectName, "Subject name unavailable")}</span>
                                </td>
                              )}
                              <td className="sr-component">{row.label}</td>
                              <td className="numeric">{row.full}</td>
                              <td className="numeric"><strong>{numberOrDash(row.got)}</strong></td>
                              {rowIndex === 0 && (
                                <td rowSpan={rows.length} className="numeric">
                                  <span className="sr-grade">{asText(subject.grade)}</span>
                                </td>
                              )}
                              {rowIndex === 0 && (
                                <td rowSpan={rows.length} className="numeric">
                                  <span className={`sr-status ${failed ? "fail" : "pass"}`}>
                                    {failed ? <XCircle size={14} /> : <CheckCircle2 size={14} />}
                                    {displayStatus(subject.status)}
                                  </span>
                                </td>
                              )}
                            </tr>
                          ))}
                        </Fragment>
                      );
                    })}
                  </tbody>
                  <tfoot>
                    <tr className="sr-grand">
                      <td colSpan={2} className="sr-grand-label">Grand Total</td>
                      <td className="numeric">{totalFull || "—"}</td>
                      <td className="numeric">{totalMarks}</td>
                      <td colSpan={2}></td>
                    </tr>
                  </tfoot>
                </table>
              </div>

              <div className="sr-summary">
                <div className="sr-summary-card highlight">
                  <div className="sr-summary-label">Semester SGPA</div>
                  <div className="sr-summary-value">{sgpa === null || sgpa === undefined ? "—" : Number(sgpa).toFixed(2)}</div>
                </div>
                <div className="sr-summary-card">
                  <div className="sr-summary-label">Total Marks (Obtained / Full)</div>
                  <div className="sr-summary-value">{totalMarks} / {totalFull || "—"}</div>
                </div>
                <div className="sr-summary-card">
                  <div className="sr-summary-label">Subjects / Failed Subjects</div>
                  <div className="sr-summary-value small">{subjects.length} / {failedCount}</div>
                </div>
              </div>

              <div className="sr-remarks">
                <span className="sr-remarks-label">SEMESTER RESULT / REMARKS</span>
                <span className={`sr-overall ${semesterPassed ? "pass" : "fail"}`}>
                  {semesterPassed ? <CheckCircle2 size={17} /> : <XCircle size={17} />}
                  {semesterPassed ? "CLEARED" : "NOT CLEARED"}
                </span>
              </div>

            </div>
          </section>
        )}
      </div>
    </main>
  );
}