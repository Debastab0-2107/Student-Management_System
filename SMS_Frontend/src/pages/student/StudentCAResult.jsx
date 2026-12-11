import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  Award,
  BookOpen,
  CheckCircle2,
  Clock3,
  IdCard,
  GraduationCap,
  CalendarDays,
  Layers3,
  Printer,
  RefreshCw,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import api from "../../services/api";

const MAX_MARKS = 25;

const safeArray = (value) => (Array.isArray(value) ? value : []);

const textOr = (value, fallback = "—") =>
  value === null || value === undefined || String(value).trim() === ""
    ? fallback
    : String(value);

const semesterLabel = (value) => {
  const match = String(value ?? "").match(/(?:SEM(?:ESTER)?\s*)?(\d+)/i);
  return match ? `Semester ${match[1]}` : String(value || "Semester");
};

const semesterShort = (value) => {
  const match = String(value ?? "").match(/(\d+)/);
  return match ? `SEM ${match[1]}` : String(value || "SEM");
};

const normaliseSemester = (value) => {
  const match = String(value ?? "").match(/(\d+)/);
  return match ? `SEM${match[1]}` : String(value ?? "").toUpperCase();
};

// Colour band for a mark out of MAX_MARKS.
const markTone = (value) => {
  const percent = (Number(value) / MAX_MARKS) * 100;
  if (!Number.isFinite(percent)) return "low";
  if (percent >= 75) return "high";
  if (percent >= 50) return "mid";
  return "low";
};

export default function StudentCAResult() {
  const [profile, setProfile] = useState(null);
  const [marks, setMarks] = useState([]);
  const [subjectsBySemester, setSubjectsBySemester] = useState({});
  const [selectedSemester, setSelectedSemester] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      // The backend obtains the student's identity from the authenticated JWT.
      const [profileResponse, marksResponse] = await Promise.all([
        api.get("/student/profile"),
        api.get("/student/internal-marks"),
      ]);
      const student = profileResponse.data || {};
      const studentMarks = safeArray(marksResponse.data);
      setProfile(student);
      setMarks(studentMarks);

      let subjectMap = {};
      if (student.courseId) {
        const subjectsResponse = await api.get(
          `/subject/course/${encodeURIComponent(student.courseId)}/semester-wise`
        );
        subjectMap =
          subjectsResponse.data && typeof subjectsResponse.data === "object"
            ? subjectsResponse.data
            : {};
      }
      setSubjectsBySemester(subjectMap);

      const semesterKeys = Object.keys(subjectMap);
      const preferred = student.currentSemesterId;
      const initial =
        semesterKeys.find(
          (key) => normaliseSemester(key) === normaliseSemester(preferred)
        ) ||
        semesterKeys[0] ||
        studentMarks[0]?.sem ||
        "";
      setSelectedSemester((previous) => previous || initial);
    } catch (err) {
      const status = err?.response?.status;
      setError(
        err?.response?.data?.message ||
          (status === 401
            ? "Your session has expired. Please sign in again."
            : "Unable to load your Internal marks. Please refresh and try again.")
      );
      setProfile(null);
      setMarks([]);
      setSubjectsBySemester({});
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const semesterKeys = useMemo(() => {
    const keys = new Set([
      ...Object.keys(subjectsBySemester),
      ...marks.map((item) => item.sem).filter(Boolean),
    ]);
    return [...keys].sort(
      (a, b) =>
        Number(String(a).match(/\d+/)?.[0] || 0) -
        Number(String(b).match(/\d+/)?.[0] || 0)
    );
  }, [subjectsBySemester, marks]);

  useEffect(() => {
    if (
      semesterKeys.length &&
      !semesterKeys.some((key) => String(key) === String(selectedSemester))
    ) {
      setSelectedSemester(semesterKeys[0]);
    }
  }, [semesterKeys, selectedSemester]);

  const subjectRows = useMemo(() => {
    // Subject API uses keys such as "1", while Internal marks use values such as "SEM1".
    // Resolve the subject-list key by semester number instead of requiring exact text equality.
    const semesterCode = normaliseSemester(selectedSemester);
    const subjectSemesterKey = Object.keys(subjectsBySemester).find(
      (key) => normaliseSemester(key) === semesterCode
    );
    const subjectList = safeArray(subjectsBySemester[subjectSemesterKey]);
    const marksForSemester = marks.filter(
      (item) => normaliseSemester(item.sem) === semesterCode
    );
    const marksMap = new Map(
      marksForSemester.map((item) => [String(item.subjectId), item])
    );
    const rows = subjectList.map((subject) => {
      const record = marksMap.get(String(subject.subjectId));
      return {
        subjectId: subject.subjectId,
        subjectName: subject.subjectName,
        totalMarks: record ? record.totalMarks : null,
        isSubmitted: Boolean(record),
      };
    });
    marksForSemester.forEach((record) => {
      if (
        !rows.some((row) => String(row.subjectId) === String(record.subjectId))
      ) {
        rows.push({
          subjectId: record.subjectId,
          subjectName: null,
          totalMarks: record.totalMarks,
          isSubmitted: true,
        });
      }
    });
    return rows;
  }, [subjectsBySemester, selectedSemester, marks]);

  const submittedCount = subjectRows.filter((row) => row.isSubmitted).length;
  const average = submittedCount
    ? subjectRows.reduce(
        (sum, row) =>
          sum + (row.isSubmitted ? Number(row.totalMarks) || 0 : 0),
        0
      ) / submittedCount
    : null;
  const averagePercent =
    average === null ? 0 : Math.min(100, (average / MAX_MARKS) * 100);
  const progressPercent = subjectRows.length
    ? Math.round((submittedCount / subjectRows.length) * 100)
    : 0;

  return (
    <main className="student-ca-page">
      <style>{`
        .student-ca-page{
          --navy:#202945;--navy2:#303b5d;--gold:#c19a52;--gold-soft:#ffd98a;
          --ink:#141d38;--muted:#4d556a;--line:#eadfc4;
          min-height:100vh;padding:34px clamp(22px,4vw,72px) 64px;
          background:
            radial-gradient(ellipse at 0% 0%,rgba(193,154,82,.22),transparent 34%),
            radial-gradient(ellipse at 100% 100%,rgba(48,59,93,.16),transparent 38%),
            #f6f4ee;
          color:var(--ink);
          font-family:"Segoe UI","Inter",Roboto,Arial,sans-serif;
          -webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility;
        }
        .student-ca-page *{box-sizing:border-box}
        .sca-shell{max-width:1560px;margin:0 auto}

        /* top bar */
        .sca-top{display:flex;align-items:flex-end;justify-content:space-between;gap:20px;margin-bottom:28px}
        .sca-back{display:inline-flex;align-items:center;gap:10px;color:#7a5a22;text-decoration:none;font-size:17px;font-weight:800}
        .sca-back:hover{text-decoration:underline}
        .sca-kicker{display:block;margin:20px 0 10px;color:#a27c37;font-size:16px;font-weight:900;letter-spacing:2.2px}
        .sca-title{margin:0;color:var(--navy);font-size:clamp(38px,3.6vw,60px);font-weight:900;letter-spacing:-1.6px;line-height:1.05}
        .sca-subtitle{margin:14px 0 0;color:var(--muted);font-size:20px;font-weight:500;line-height:1.6}
        .sca-actions{display:flex;gap:12px;flex-shrink:0}
        .sca-btn{
          display:inline-flex;align-items:center;justify-content:center;gap:10px;
          min-height:56px;padding:0 24px;border:2px solid #d9cfb4;border-radius:14px;
          background:#fff;color:var(--navy);font-size:17px;font-weight:800;cursor:pointer;transition:.2s;
        }
        .sca-btn:hover:not(:disabled){border-color:var(--gold);transform:translateY(-2px);box-shadow:0 8px 20px rgba(32,41,69,.12)}
        .sca-btn:disabled{opacity:.6;cursor:wait}
        .sca-btn.dark{background:var(--navy);border-color:var(--navy);color:#fff}

        /* profile hero */
        .sca-profile{
          position:relative;overflow:hidden;display:flex;align-items:center;justify-content:space-between;gap:28px;
          padding:36px 42px;border-radius:28px;color:#fff;
          background:linear-gradient(120deg,#202945 0%,#33437a 60%,#263459 100%);
          box-shadow:0 20px 50px rgba(32,41,69,.28);
        }
        .sca-profile:after{
          content:"";position:absolute;right:-90px;top:-150px;width:380px;height:380px;border-radius:50%;
          border:1px solid rgba(255,255,255,.16);
          box-shadow:0 0 0 46px rgba(255,255,255,.04),0 0 0 92px rgba(255,255,255,.03);pointer-events:none;
        }
        .sca-profile-main{display:flex;align-items:center;gap:26px;min-width:0;z-index:1}
        .sca-avatar{
          width:92px;height:92px;flex-shrink:0;display:grid;place-items:center;border-radius:26px;
          border:2px solid rgba(255,217,138,.6);background:rgba(255,255,255,.1);
          color:var(--gold-soft);font-size:38px;font-weight:900;
        }
        .sca-student-name{font-size:clamp(28px,2.4vw,40px);font-weight:900;letter-spacing:-.6px;margin-bottom:14px}
        .sca-meta{display:flex;flex-wrap:wrap;gap:12px}
        .sca-chip{
          display:inline-flex;align-items:center;gap:9px;padding:10px 16px;border-radius:30px;
          background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.2);
          color:#eef1f9;font-size:16px;font-weight:700;
        }
        .sca-chip svg{color:var(--gold-soft)}
        .sca-secure{
          z-index:1;display:flex;align-items:center;gap:10px;flex-shrink:0;padding:14px 20px;border-radius:14px;
          background:rgba(255,217,138,.14);border:1px solid rgba(255,217,138,.5);
          color:var(--gold-soft);font-size:15px;font-weight:900;letter-spacing:1px;white-space:nowrap;
        }

        /* stats */
        .sca-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:22px;margin:26px 0}
        .sca-stat{
          position:relative;overflow:hidden;min-width:0;padding:28px 30px;border-radius:24px;
          background:#fff;border:2px solid var(--line);box-shadow:0 10px 28px rgba(32,41,69,.09);
          transition:transform .25s,box-shadow .25s;
        }
        .sca-stat:hover{transform:translateY(-4px);box-shadow:0 16px 36px rgba(32,41,69,.16)}
        .sca-stat:before{content:"";position:absolute;left:0;top:0;bottom:0;width:7px;background:var(--gold)}
        .sca-stat.green:before{background:#26965c}
        .sca-stat.navy:before{background:var(--navy2)}
        .sca-stat-head{display:flex;align-items:center;justify-content:space-between;gap:12px}
        .sca-stat-label{color:#4d556a;font-size:16px;font-weight:900;letter-spacing:1.1px}
        .sca-stat-icon{width:52px;height:52px;display:grid;place-items:center;border-radius:15px;background:#f8e9c8;color:#a8742a}
        .sca-stat.green .sca-stat-icon{background:#e1f1e5;color:#1f6e4a}
        .sca-stat.navy .sca-stat-icon{background:#e6e9f4;color:var(--navy)}
        .sca-stat-value{margin-top:14px;color:var(--navy);font-size:56px;font-weight:900;line-height:1;font-variant-numeric:tabular-nums}
        .sca-stat-value small{color:#6b7389;font-size:22px;font-weight:800;margin-left:6px}
        .sca-stat-note{margin-top:12px;color:var(--muted);font-size:16px;font-weight:600}
        .sca-bar{height:12px;margin-top:16px;border-radius:20px;background:#ece5d2;overflow:hidden}
        .sca-bar span{display:block;height:100%;border-radius:20px;background:linear-gradient(90deg,#c19a52,#e7cc91);transition:width .6s ease}
        .sca-stat.green .sca-bar span{background:linear-gradient(90deg,#20734d,#4cbf86)}
        .sca-stat.navy .sca-bar span{background:linear-gradient(90deg,#303b5d,#6f82c4)}

        /* panel */
        .sca-panel{background:#fff;border:2px solid #cdb987;border-radius:26px;overflow:hidden;box-shadow:0 14px 36px rgba(32,41,69,.12)}
        .sca-panel-head{
          display:flex;align-items:center;justify-content:space-between;gap:20px;flex-wrap:wrap;
          padding:26px 32px;background:linear-gradient(110deg,#fffdf6,#f8efd9);border-bottom:2px solid var(--line);
        }
        .sca-panel-title{display:flex;align-items:center;gap:14px;color:var(--navy);font-size:30px;font-weight:900;letter-spacing:-.5px}
        .sca-panel-title svg{color:#a8742a}
        .sca-tabs{display:flex;flex-wrap:wrap;gap:10px}
        .sca-tab{
          min-height:52px;padding:0 22px;border:2px solid #d9cfb4;border-radius:30px;background:#fff;
          color:var(--navy);font-size:17px;font-weight:850;cursor:pointer;transition:.2s;
        }
        .sca-tab:hover{border-color:var(--gold)}
        .sca-tab.active{background:var(--navy);border-color:var(--navy);color:#fff;box-shadow:0 8px 20px rgba(32,41,69,.25)}
        .sca-select{display:none;width:100%;height:56px;padding:0 16px;border:2px solid var(--gold);border-radius:14px;background:#fff;color:var(--navy);font-size:17px;font-weight:800}

        .sca-table-wrap{width:100%;overflow-x:auto}
        .sca-table{width:100%;min-width:900px;border-collapse:separate;border-spacing:0}
        .sca-table th{
          padding:22px 28px;text-align:left;white-space:nowrap;
          background:linear-gradient(105deg,#202945 0%,#303b5d 65%,#a28b59 100%);
          color:#fff;font-size:15px;font-weight:850;letter-spacing:.9px;text-transform:uppercase;
        }
        .sca-table td{padding:24px 28px;border-bottom:1.5px solid #d9c9a3;font-size:19px;font-weight:500;color:#1f2842;vertical-align:middle}
        .sca-table tbody tr:nth-child(odd){background:#fffdf5}
        .sca-table tbody tr:nth-child(even){background:#f8f1df}
        .sca-table tbody tr{transition:background .2s}
        .sca-table tbody tr:hover{background:#f0e5c9}
        .sca-table tbody tr:last-child td{border-bottom:none}
        .sca-slno{width:84px;color:#7a5a22;font-weight:900;font-size:20px}
        .sca-subject{font-size:21px;font-weight:850;color:var(--navy)}
        .sca-code{display:inline-flex;padding:8px 14px;border-radius:10px;background:#f3ead7;color:#6b531f;font-size:16px;font-weight:850;letter-spacing:.3px}

        .sca-mark-cell{min-width:230px}
        .sca-mark{display:flex;align-items:baseline;gap:8px;color:var(--navy);font-size:32px;font-weight:900;font-variant-numeric:tabular-nums}
        .sca-mark small{color:#6b7389;font-size:17px;font-weight:800}
        .sca-mark-bar{height:10px;margin-top:10px;border-radius:20px;background:#ece5d2;overflow:hidden}
        .sca-mark-bar span{display:block;height:100%;border-radius:20px}
        .sca-mark-bar .high{background:linear-gradient(90deg,#20734d,#4cbf86)}
        .sca-mark-bar .mid{background:linear-gradient(90deg,#c19a52,#e7cc91)}
        .sca-mark-bar .low{background:linear-gradient(90deg,#a33d43,#d9777d)}

        .sca-null{display:inline-flex;align-items:center;gap:8px;padding:10px 16px;border-radius:12px;background:#fff1d6;border:1.5px solid #ecd39a;color:#8a5a12;font-size:16px;font-weight:900;letter-spacing:.5px}
        .sca-done{display:inline-flex;align-items:center;gap:9px;padding:10px 16px;border-radius:30px;background:#e1f1e5;border:1.5px solid #b9e3ca;color:#1f6e4a;font-size:16px;font-weight:900}
        .sca-pending{display:inline-flex;align-items:center;gap:9px;padding:10px 16px;border-radius:30px;background:#fff1d6;border:1.5px solid #ecd39a;color:#8a5a12;font-size:16px;font-weight:900}

        .sca-empty,.sca-error,.sca-loading{display:flex;flex-direction:column;align-items:center;gap:14px;padding:80px 24px;text-align:center;color:var(--muted);font-size:20px;font-weight:600}
        .sca-empty svg,.sca-loading svg{width:48px;height:48px;color:#a8742a}
        .sca-error{color:#a43f49}
        .sca-error svg{width:48px;height:48px}
        .sca-footnote{padding:22px 32px;background:#fffaf0;border-top:2px solid var(--line);font-size:17px;line-height:1.7;color:var(--muted);font-weight:500}
        .sca-footnote strong{color:var(--navy)}

        .sca-spinner{animation:sca-spin 1s linear infinite}
        @keyframes sca-spin{to{transform:rotate(360deg)}}
        @keyframes sca-rise{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}
        .sca-profile,.sca-stat,.sca-panel{animation:sca-rise .5s ease both}
        .sca-stat:nth-child(2){animation-delay:.08s}
        .sca-stat:nth-child(3){animation-delay:.16s}
        @media (prefers-reduced-motion:reduce){.sca-profile,.sca-stat,.sca-panel,.sca-spinner{animation:none!important}}

        /* tablet */
        @media(max-width:1100px){
          .sca-stats{grid-template-columns:1fr 1fr}
          .sca-stats .sca-stat:last-child{grid-column:1/-1}
          .sca-profile{flex-direction:column;align-items:flex-start}
        }

        /* phone */
        @media(max-width:700px){
          .student-ca-page{padding:20px 14px 44px}
          .sca-top{flex-direction:column;align-items:flex-start}
          .sca-title{font-size:32px}
          .sca-subtitle{font-size:16px}
          .sca-back{font-size:15px}
          .sca-kicker{font-size:13px}
          .sca-btn{min-height:48px;padding:0 16px;font-size:15px}
          .sca-profile{padding:24px 20px;border-radius:22px}
          .sca-profile-main{flex-direction:column;align-items:flex-start;gap:16px}
          .sca-avatar{width:72px;height:72px;font-size:30px;border-radius:20px}
          .sca-chip{font-size:14px;padding:8px 13px}
          .sca-secure{font-size:13px}
          .sca-stats{grid-template-columns:1fr;gap:14px}
          .sca-stat{padding:22px}
          .sca-stat-value{font-size:44px}
          .sca-panel-head{padding:20px 18px}
          .sca-panel-title{font-size:23px}
          .sca-tabs{display:none}
          .sca-select{display:block}
          .sca-table th,.sca-table td{padding:16px}
          .sca-table td{font-size:16px}
          .sca-subject{font-size:17px}
          .sca-mark{font-size:26px}
          .sca-footnote{padding:18px;font-size:15px}
        }

        @media print{
          .student-ca-page{padding:0;background:#fff}
          .sca-actions,.sca-back,.sca-tabs,.sca-select{display:none!important}
          .sca-profile,.sca-panel,.sca-stat{box-shadow:none;break-inside:avoid;animation:none}
        }
      `}</style>

      <div className="sca-shell">
        <div className="sca-top">
          <div>
            <Link to="/student/dashboard" className="sca-back">
              <ArrowLeft size={20} /> Back to dashboard
            </Link>
            <span className="sca-kicker">ACADEMIC RECORDS</span>
            <h1 className="sca-title">Internal Marks</h1>
            <p className="sca-subtitle">
              View your continuous assessment marks subject-wise and
              semester-wise.
            </p>
          </div>

          <div className="sca-actions">
            <button
              className="sca-btn"
              type="button"
              onClick={() => window.print()}
            >
              <Printer size={19} /> Print
            </button>
            <button
              className="sca-btn dark"
              type="button"
              onClick={loadData}
              disabled={loading}
            >
              <RefreshCw
                size={19}
                className={loading ? "sca-spinner" : ""}
              />
              Refresh
            </button>
          </div>
        </div>

        <section className="sca-profile">
          <div className="sca-profile-main">
            <div className="sca-avatar">
              {textOr(profile?.name, "S").trim().charAt(0).toUpperCase()}
            </div>
            <div>
              <div className="sca-student-name">
                {textOr(profile?.name, "Student")}
              </div>
              <div className="sca-meta">
                <span className="sca-chip">
                  <IdCard size={18} /> Student ID: {textOr(profile?.studentId)}
                </span>
                <span className="sca-chip">
                  <GraduationCap size={18} /> Course:{" "}
                  {textOr(profile?.courseId)}
                </span>
                <span className="sca-chip">
                  <CalendarDays size={18} /> Session:{" "}
                  {textOr(profile?.sessionId)}
                </span>
              </div>
            </div>
          </div>

          <div className="sca-secure">
            <ShieldCheck size={22} /> PRIVATE STUDENT VIEW
          </div>
        </section>

        <section className="sca-stats">
          <div className="sca-stat">
            <div className="sca-stat-head">
              <div className="sca-stat-label">TOTAL SUBJECTS</div>
              <div className="sca-stat-icon">
                <Layers3 size={26} />
              </div>
            </div>
            <div className="sca-stat-value">{subjectRows.length}</div>
            <div className="sca-stat-note">In selected semester</div>
          </div>

          <div className="sca-stat green">
            <div className="sca-stat-head">
              <div className="sca-stat-label">MARKS PUBLISHED</div>
              <div className="sca-stat-icon">
                <CheckCircle2 size={26} />
              </div>
            </div>
            <div className="sca-stat-value">
              {submittedCount}
              <small>/ {subjectRows.length}</small>
            </div>
            <div className="sca-bar">
              <span style={{ width: `${progressPercent}%` }} />
            </div>
            <div className="sca-stat-note">Subjects with uploaded Internal marks</div>
          </div>

          <div className="sca-stat navy">
            <div className="sca-stat-head">
              <div className="sca-stat-label">AVERAGE INTERNAL MARKS</div>
              <div className="sca-stat-icon">
                <TrendingUp size={26} />
              </div>
            </div>
            <div className="sca-stat-value">
              {average === null ? "NULL" : average.toFixed(2)}
              {average !== null && <small>/ {MAX_MARKS}</small>}
            </div>
            <div className="sca-bar">
              <span style={{ width: `${averagePercent}%` }} />
            </div>
            <div className="sca-stat-note">
              Calculated from published marks only
            </div>
          </div>
        </section>

        <section className="sca-panel">
          <div className="sca-panel-head">
            <div className="sca-panel-title">
              <BookOpen size={30} /> Subject-wise marks
            </div>

            {/* Desktop: semester pills */}
            <div className="sca-tabs" role="tablist" aria-label="Semester">
              {semesterKeys.map((semester) => (
                <button
                  key={semester}
                  type="button"
                  role="tab"
                  aria-selected={String(semester) === String(selectedSemester)}
                  className={`sca-tab ${
                    String(semester) === String(selectedSemester)
                      ? "active"
                      : ""
                  }`}
                  onClick={() => setSelectedSemester(semester)}
                >
                  {semesterShort(semester)}
                </button>
              ))}
            </div>

            {/* Phone: dropdown */}
            <select
              className="sca-select"
              value={selectedSemester}
              onChange={(event) => setSelectedSemester(event.target.value)}
              disabled={!semesterKeys.length}
              aria-label="Select semester"
            >
              {!semesterKeys.length && (
                <option value="">No semester data</option>
              )}
              {semesterKeys.map((semester) => (
                <option key={semester} value={semester}>
                  {semesterLabel(semester)}
                </option>
              ))}
            </select>
          </div>

          {loading ? (
            <div className="sca-loading">
              <RefreshCw size={48} className="sca-spinner" />
              <p>Loading your Internal marks…</p>
            </div>
          ) : error ? (
            <div className="sca-error">
              <AlertCircle size={48} />
              <p>{error}</p>
              <button className="sca-btn" type="button" onClick={loadData}>
                Try again
              </button>
            </div>
          ) : subjectRows.length === 0 ? (
            <div className="sca-empty">
              <Award size={48} />
              <p>No subjects are currently available for this semester.</p>
            </div>
          ) : (
            <div className="sca-table-wrap">
              <table className="sca-table">
                <thead>
                  <tr>
                    <th>Sl. No.</th>
                    <th>Subject</th>
                    <th>Subject ID</th>
                    <th>Internal Marks</th>
                    <th>Publication status</th>
                  </tr>
                </thead>
                <tbody>
                  {subjectRows.map((row, index) => (
                    <tr key={`${row.subjectId}-${index}`}>
                      <td className="sca-slno">
                        {String(index + 1).padStart(2, "0")}
                      </td>
                      <td>
                        <div className="sca-subject">
                          {textOr(row.subjectName, "Subject name unavailable")}
                        </div>
                      </td>
                      <td>
                        <span className="sca-code">{textOr(row.subjectId)}</span>
                      </td>
                      <td className="sca-mark-cell">
                        {row.isSubmitted ? (
                          <>
                            <div className="sca-mark">
                              {textOr(row.totalMarks, "NULL")}
                              <small>/ {MAX_MARKS}</small>
                            </div>
                            <div className="sca-mark-bar">
                              <span
                                className={markTone(row.totalMarks)}
                                style={{
                                  width: `${Math.min(
                                    100,
                                    ((Number(row.totalMarks) || 0) /
                                      MAX_MARKS) *
                                      100
                                  )}%`,
                                }}
                              />
                            </div>
                          </>
                        ) : (
                          <span className="sca-null">NULL</span>
                        )}
                      </td>
                      <td>
                        {row.isSubmitted ? (
                          <span className="sca-done">
                            <CheckCircle2 size={20} /> Published
                          </span>
                        ) : (
                          <span className="sca-pending">
                            <Clock3 size={20} /> Not uploaded
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="sca-footnote">
            A <strong>NULL</strong> mark means that the Internal marks for that
            subject have not been uploaded or published yet. It is not treated
            as zero. Your marks are retrieved using your authenticated student
            account.
          </div>
        </section>
      </div>
    </main>
  );
}