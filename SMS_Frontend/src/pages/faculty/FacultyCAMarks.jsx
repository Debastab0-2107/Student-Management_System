import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../../services/api";
import { hasRole, clearAuthSession } from "../../services/auth";

import {
  AlertTriangle,
  ArrowLeft,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Clock3,
  Download,
  FileSpreadsheet,
  Filter,
  Info,
  Loader2,
  LockKeyhole,
  RefreshCw,
  Search,
  Trophy,
  Upload,
  Users,
  X,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/*  Constants and helpers                                              */
/* ------------------------------------------------------------------ */

const MAX_MARKS = 25;
const MAX_FILE_BYTES = 10 * 1024 * 1024;
const LOGIN_PATH = "/login/faculty";

// "SEM1", "sem 1" and "1" all become "1".
const normaliseSemester = (value) =>
  String(value ?? "")
    .trim()
    .toUpperCase()
    .replace(/^SEM\s*/, "");

// Reads the message from either {message: "..."} or a plain-text body.
const errorMessage = (err, fallback) => {
  const data = err?.response?.data;

  if (typeof data === "string" && data.trim()) return data;
  if (data?.message) return data.message;

  return fallback;
};

const formatMark = (value) => {
  if (value === null || value === undefined || value === "") return "—";

  const number = Number(value);
  if (!Number.isFinite(number)) return "—";

  return Number.isInteger(number)
    ? String(number)
    : number.toFixed(2).replace(/0+$/, "").replace(/\.$/, "");
};

// Stops spreadsheet apps from treating text as a formula.
const csvCell = (value) => {
  let text = String(value ?? "");

  if (/^[=+\-@]/.test(text)) text = `'${text}`;

  return `"${text.replace(/"/g, '""')}"`;
};

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function FacultyCAMarks() {
  const navigate = useNavigate();
  const location = useLocation();

  const base = location.pathname.includes("/visiting/")
    ? "/faculty/visiting"
    : "/faculty/permanent";

  const teacherId = localStorage.getItem("sms_teacher_id") || "";

  // Subjects assigned to this teacher
  const [assignments, setAssignments] = useState([]);
  const [teacherName, setTeacherName] = useState("");
  const [loadingAssignments, setLoadingAssignments] = useState(true);
  const [assignmentsError, setAssignmentsError] = useState("");
  const [selectedKey, setSelectedKey] = useState("");

  // Students and their saved marks for the selected subject
  const [students, setStudents] = useState([]);
  const [studentsLoading, setStudentsLoading] = useState(false);
  const [studentsError, setStudentsError] = useState("");
  const studentsRequest = useRef(0);

  // View controls
  const [tab, setTab] = useState("marks");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [notice, setNotice] = useState(null);

  // Excel upload
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef(null);

  const selected = useMemo(
    () => assignments.find((item) => item.key === selectedKey) || null,
    [assignments, selectedKey]
  );

  /* ---------------------------- Session ---------------------------- */

  const endSession = useCallback(() => {
    clearAuthSession();
    navigate(LOGIN_PATH, { replace: true });
  }, [navigate]);

  /* ------------------------ Load assignments ------------------------ */

  useEffect(() => {
    if (!hasRole("TEACHER")) {
      navigate(LOGIN_PATH, { replace: true });
      return undefined;
    }

    let active = true;

    async function loadAssignments() {
      try {
        // Only this teacher's active assignments come back.
        const response = await api.get("/faculty/internal-marks/assignments");
        const rows = Array.isArray(response.data) ? response.data : [];

        // The assignment list has no semester, so read it from each subject.
        const subjectIds = [...new Set(rows.map((row) => row.subjectId))];

        const lookups = await Promise.allSettled(
          subjectIds.map((id) =>
            api.get(`/subject/${encodeURIComponent(id)}`)
          )
        );

        const subjectById = {};
        lookups.forEach((result, index) => {
          if (result.status === "fulfilled") {
            subjectById[subjectIds[index]] = result.value.data;
          }
        });

        const list = rows.map((row) => {
          const subject = subjectById[row.subjectId];
          const semesterRaw = subject?.semesterId
            ? String(subject.semesterId).trim()
            : "";

          return {
            key: `${row.subjectId}|${row.sessionId}`,
            subjectId: row.subjectId,
            subjectName: row.subjectName || row.subjectId,
            sessionId: row.sessionId,
            courseId: subject?.courseId || "",
            semesterRaw,
            semesterNum: normaliseSemester(semesterRaw),
            usable: Boolean(semesterRaw),
          };
        });

        if (!active) return;

        setTeacherName(rows[0]?.teacherName || "");
        setAssignments(list);

        const firstUsable = list.find((item) => item.usable);
        if (firstUsable) setSelectedKey(firstUsable.key);
      } catch (err) {
        if (!active) return;

        if ([401, 403].includes(err.response?.status)) {
          endSession();
          return;
        }

        setAssignmentsError(
          errorMessage(
            err,
            "Unable to load your assigned subjects. Please refresh the page."
          )
        );
      } finally {
        if (active) setLoadingAssignments(false);
      }
    }

    loadAssignments();

    return () => {
      active = false;
    };
  }, [navigate, endSession]);

  /* ------------------------- Load students -------------------------- */

  const loadStudents = useCallback(
    async (subject) => {
      if (!subject) return;

      const requestId = ++studentsRequest.current;

      setStudentsLoading(true);
      setStudentsError("");

      try {
        // The server checks that this teacher is assigned to the subject.
        const response = await api.get(
          `/faculty/internal-marks/subject/${encodeURIComponent(
            subject.subjectId
          )}/students`,
          {
            params: {
              sessionId: subject.sessionId,
              semesterId: subject.semesterNum,
            },
          }
        );

        if (requestId !== studentsRequest.current) return;

        setStudents(Array.isArray(response.data) ? response.data : []);
      } catch (err) {
        if (requestId !== studentsRequest.current) return;

        if (err.response?.status === 401) {
          endSession();
          return;
        }

        setStudents([]);
        setStudentsError(
          errorMessage(err, "Unable to load students for this subject.")
        );
      } finally {
        if (requestId === studentsRequest.current) {
          setStudentsLoading(false);
        }
      }
    },
    [endSession]
  );

  useEffect(() => {
    if (selected) loadStudents(selected);
  }, [selected, loadStudents]);

  /* ----------------------- Derived table data ----------------------- */

  // Read-only rows: marks come from the server (uploaded through Excel).
  const rows = useMemo(
    () =>
      students.map((student) => {
        const original =
          student.totalMarks === null || student.totalMarks === undefined
            ? null
            : Number(student.totalMarks);

        return { ...student, original };
      }),
    [students]
  );

  const stats = useMemo(() => {
    const saved = rows
      .filter((row) => row.original !== null)
      .map((row) => row.original);

    const total = rows.length;
    const sum = saved.reduce((a, b) => a + b, 0);

    return {
      total,
      uploaded: saved.length,
      pending: total - saved.length,
      average: saved.length ? sum / saved.length : null,
      highest: saved.length ? Math.max(...saved) : null,
    };
  }, [rows]);

  const visibleRows = useMemo(() => {
    const query = search.trim().toLowerCase();

    return rows
      .filter((row) => {
        if (filter === "uploaded" && row.original === null) return false;
        if (filter === "pending" && row.original !== null) return false;

        if (!query) return true;

        return (
          String(row.studentId || "").toLowerCase().includes(query) ||
          String(row.name || "").toLowerCase().includes(query)
        );
      })
      .sort((a, b) =>
        String(a.studentId || "").localeCompare(
          String(b.studentId || ""),
          undefined,
          { numeric: true, sensitivity: "base" }
        )
      );
  }, [rows, search, filter]);

  /* ----------------------------- Actions ---------------------------- */

  const chooseSubject = (item) => {
    if (!item.usable || item.key === selectedKey) return;

    setNotice(null);
    setSearch("");
    setFilter("all");
    setFile(null);
    setSelectedKey(item.key);
  };

  const pickFile = (candidate) => {
    if (!candidate) return;

    if (!candidate.name.toLowerCase().endsWith(".xlsx")) {
      setFile(null);
      setNotice({ type: "error", text: "Only .xlsx Excel files are supported." });
      return;
    }

    if (candidate.size === 0) {
      setFile(null);
      setNotice({ type: "error", text: "The selected file is empty." });
      return;
    }

    if (candidate.size > MAX_FILE_BYTES) {
      setFile(null);
      setNotice({ type: "error", text: "The file is larger than 10 MB." });
      return;
    }

    setNotice(null);
    setFile(candidate);
  };

  const uploadExcel = async () => {
    if (!selected || !file) return;

    setUploading(true);
    setNotice(null);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await api.post(
        `/internal-marks/upload/${selected.semesterNum}`,
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );

      setNotice({
        type: "success",
        text:
          typeof response.data === "string" && response.data.trim()
            ? response.data
            : "Internal marks uploaded successfully.",
      });

      setFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";

      await loadStudents(selected);
      setTab("marks");
    } catch (err) {
      if (err.response?.status === 401) {
        endSession();
        return;
      }

      setNotice({
        type: "error",
        text: errorMessage(err, "The Excel upload failed. Please try again."),
      });
    } finally {
      setUploading(false);
    }
  };

  const exportCsv = () => {
    if (!selected || rows.length === 0) return;

    const header = [
      "Student ID",
      "Name",
      "Session",
      "Semester",
      `Internal marks (out of ${MAX_MARKS})`,
      "Status",
    ];

    const lines = rows.map((row) =>
      [
        row.studentId,
        row.name,
        row.sessionId,
        row.currentSemesterId,
        row.original === null ? "" : formatMark(row.original),
        row.original === null ? "Pending" : "Uploaded",
      ]
        .map(csvCell)
        .join(",")
    );

    const csv = [header.map(csvCell).join(","), ...lines].join("\r\n");
    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `CA_${selected.subjectId}_${selected.sessionId}_SEM${selected.semesterNum}.csv`;
    link.click();

    URL.revokeObjectURL(url);
  };

  /* ------------------------------ Render ---------------------------- */

  const semesterMismatch =
    selected && selected.semesterRaw !== selected.semesterNum;

  return (
    <div className="fca-page">
      <style>{`
        /* ===========================================================
           BASE
           =========================================================== */
        .fca-page,.fca-page *{box-sizing:border-box}
        .fca-page,.fca-page button,.fca-page input{
          font-family:Inter,system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif !important}
        .fca-page{
          min-height:100vh;
          padding:24px clamp(14px,2.2vw,56px) 48px;
          background:
            radial-gradient(ellipse at 5% 5%,#e7eaf3 0,transparent 34%),
            radial-gradient(ellipse at 95% 90%,#f1e7d8 0,transparent 35%),
            #f4f5f9;
          color:#141d38;
          -webkit-font-smoothing:antialiased;
        }
        /* full screen width - no small max-width cap */
        .fca-wrap{width:100%;max-width:2600px;margin:0 auto}

        .fca-back{
          display:inline-flex;align-items:center;gap:8px;
          margin-bottom:16px;padding:8px 0;border:0;background:none;
          color:#7a5a22;font-size:13px;font-weight:850;cursor:pointer;
        }
        .fca-heading{
          display:flex;align-items:flex-end;justify-content:space-between;
          gap:16px;margin-bottom:20px;
        }
        .fca-heading h1{
          margin:0;font-size:clamp(28px,4vw,40px);
          font-weight:850;letter-spacing:-1.1px;color:#141d38;
        }
        .fca-heading p{margin:8px 0 0;color:#44506a;font-size:13px;line-height:1.7;font-weight:500}
        .fca-lock{
          display:inline-flex;align-items:center;gap:7px;padding:9px 14px;
          border:1px solid #e3cf9c;border-radius:30px;background:#fbefd2;
          color:#7a5a22;font-size:12px;font-weight:850;white-space:nowrap;
        }

        .fca-notice{
          display:flex;align-items:flex-start;gap:11px;margin-bottom:18px;
          padding:14px 16px;border:1.5px solid;border-radius:13px;
          font-size:14px;font-weight:700;line-height:1.6;
        }
        .fca-notice svg{flex:none;margin-top:2px}
        .fca-notice span{flex:1}
        .fca-notice.success{border-color:#a9d8b8;background:#eef9f1;color:#1d5a35}
        .fca-notice.error{border-color:#efb4b4;background:#fdf0f0;color:#8a2323}
        .fca-notice-close{
          flex:none;width:32px;height:32px;display:grid;place-items:center;
          border:0;border-radius:8px;background:transparent;color:inherit;cursor:pointer;
        }

        .fca-panel{
          padding:20px;
          border:1.5px solid #e2d6ba;border-radius:18px;background:#fff;
          box-shadow:0 10px 28px rgba(32,41,69,.08);
        }
        .fca-panel-head{
          display:flex;align-items:center;justify-content:space-between;
          gap:12px;margin-bottom:14px;flex-wrap:wrap;
        }
        .fca-panel-head h2{
          margin:0;font-size:17px;font-weight:850;color:#141d38;
          display:flex;align-items:center;gap:9px;min-width:0;
        }
        .fca-panel-head h2 svg{color:#8a6420;flex:none}
        .fca-panel-head span{color:#5d6882;font-size:12px;font-weight:700}

        /* ===========================================================
           35 / 65 SPLIT
           left  = subjects + summary + filters
           right = scrollable students / upload
           =========================================================== */
        .fca-split{display:grid;grid-template-columns:minmax(0,1fr);gap:18px;align-items:start}
        .fca-side{display:flex;flex-direction:column;gap:16px;min-width:0}
        .fca-main{min-width:0}

        /* Subjects */
        .fca-subjects{display:grid;grid-template-columns:minmax(0,1fr);gap:10px}
        .fca-subject{
          display:flex;flex-direction:column;gap:5px;text-align:left;
          padding:14px 15px;border:1.5px solid #e2d6ba;border-radius:14px;
          background:#fffdf8;color:#141d38;cursor:pointer;
          transition:border-color .15s,box-shadow .15s;
        }
        .fca-subject:hover:not(:disabled){border-color:#c19a52;box-shadow:0 8px 22px rgba(32,41,69,.10)}
        .fca-subject.active{border-color:#202945;background:#202945;color:#fff;box-shadow:0 10px 24px rgba(32,41,69,.22)}
        .fca-subject:disabled{opacity:.6;cursor:not-allowed}
        .fca-subject-name{font-size:15px;font-weight:850;line-height:1.35}
        .fca-subject-meta{font-size:12.5px;font-weight:600;color:#5d6882}
        .fca-subject.active .fca-subject-meta{color:#d9deec}
        .fca-subject-note{font-size:11.5px;font-weight:700;color:#8a2323}

        /* Summary stats (2 x 2 in the left column) */
        .fca-stats{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
        .fca-stat{
          display:flex;align-items:center;gap:12px;padding:14px;min-width:0;
          border:1.5px solid #e2d6ba;border-radius:16px;background:#fff;
        }
        .fca-stat-icon{
          flex:none;width:42px;height:42px;display:grid;place-items:center;
          border-radius:12px;background:#f7f0e3;color:#8a6420;
        }
        .fca-stat strong{display:block;font-size:23px;font-weight:850;line-height:1.1;color:#141d38;white-space:nowrap}
        .fca-stat small{display:block;margin-top:3px;color:#5d6882;font-size:12px;font-weight:700}

        /* Filters */
        .fca-filter-panel{display:flex;flex-direction:column;gap:14px}
        .fca-search{
          display:flex;align-items:center;gap:8px;
          padding:0 12px;border:1.5px solid #d9cfb4;border-radius:11px;background:#fff;color:#5d6882;
        }
        .fca-search input{
          flex:1;min-width:0;padding:12px 0;border:0;outline:0;background:none;
          color:#141d38;font-size:14px;font-weight:600;
        }
        .fca-field-label{display:block;margin-bottom:8px;color:#2f3850;font-size:12px;font-weight:850;letter-spacing:.3px;text-transform:uppercase}
        .fca-filters{display:flex;flex-wrap:wrap;gap:8px}
        .fca-filter{
          flex:1 1 0;padding:10px 12px;border:1.5px solid #d9cfb4;border-radius:30px;
          background:#fff;color:#2f3850;font-size:13px;font-weight:800;cursor:pointer;white-space:nowrap;
        }
        .fca-filter.active{border-color:#202945;background:#202945;color:#fff}
        .fca-filter-actions{display:grid;grid-template-columns:1fr 1fr;gap:10px}
        .fca-result-count{color:#5d6882;font-size:12.5px;font-weight:700}

        .fca-btn{
          display:inline-flex;align-items:center;justify-content:center;gap:8px;
          padding:11px 15px;border:1.5px solid #d9cfb4;border-radius:11px;
          background:#fff;color:#2f3850;font-size:13px;font-weight:800;cursor:pointer;
        }
        .fca-btn:disabled{opacity:.55;cursor:not-allowed}
        .fca-btn.primary{border-color:#202945;background:#202945;color:#fff}
        .fca-btn.gold{border-color:#c19a52;background:#c19a52;color:#141d38}

        /* Tabs (right side) */
        .fca-tabs{display:flex;gap:8px;margin-bottom:16px;flex-wrap:wrap}
        .fca-tab{
          display:inline-flex;align-items:center;gap:8px;padding:10px 16px;
          border:1.5px solid #d9cfb4;border-radius:30px;background:#fff;
          color:#2f3850;font-size:13px;font-weight:800;cursor:pointer;
        }
        .fca-tab.active{border-color:#202945;background:#202945;color:#fff}

        /* Students table - scrolls inside the right panel */
        .fca-table-wrap{
          overflow:auto;border:1.5px solid #ece3cc;border-radius:14px;
          max-height:calc(100vh - 360px);min-height:300px;
          scrollbar-width:thin;scrollbar-color:#c19a52 #f7f2e6;
        }
        .fca-table{width:100%;min-width:560px;border-collapse:separate;border-spacing:0}
        .fca-table th{
          position:sticky;top:0;z-index:2;
          padding:13px 16px;background:#f7f2e6;color:#44506a;
          font-size:12.5px;font-weight:850;text-align:left;white-space:nowrap;
          border-bottom:1.5px solid #e6dcc4;
        }
        .fca-table td{padding:12px 16px;border-top:1px solid #f0e9d6;font-size:14px;font-weight:600;vertical-align:middle}
        .fca-table tbody tr:hover td{background:#fffdf6}
        .fca-id{font-weight:850;color:#202945;white-space:nowrap}
        .fca-mark-value{
          display:inline-flex;align-items:baseline;gap:5px;
          color:#141d38;font-size:16px;font-weight:850;white-space:nowrap;
        }
        .fca-mark-value small{color:#5d6882;font-size:12px;font-weight:700}
        .fca-mark-value.empty{color:#8b93a8}
        .fca-badge{
          display:inline-flex;align-items:center;gap:6px;padding:6px 11px;
          border-radius:30px;font-size:12px;font-weight:850;white-space:nowrap;
        }
        .fca-badge.uploaded{background:#e7f6ec;color:#1d5a35}
        .fca-badge.pending{background:#fdf1d6;color:#7a5a22}

        .fca-infobar{
          display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;
          gap:12px;margin-top:14px;padding:13px 15px;border-radius:13px;
          background:#f7f2e6;color:#44506a;font-size:13px;font-weight:700;
        }

        .fca-state{
          display:grid;place-items:center;gap:10px;padding:44px 16px;
          color:#44506a;font-size:14px;font-weight:600;text-align:center;
        }
        .fca-state svg{color:#8a6420}
        .fca-spin{animation:fca-spin 1s linear infinite}
        @keyframes fca-spin{to{transform:rotate(360deg)}}
        @media (prefers-reduced-motion:reduce){.fca-spin{animation:none}}

        .fca-drop{
          display:grid;place-items:center;gap:8px;padding:40px 16px;
          border:2px dashed #c19a52;border-radius:16px;background:#fffdf8;
          text-align:center;cursor:pointer;color:#44506a;font-size:14px;font-weight:600;
        }
        .fca-drop.drag{background:#fbefd2;border-color:#202945}
        .fca-drop strong{color:#141d38;font-size:16px}
        .fca-drop svg{color:#8a6420}
        .fca-file{
          display:flex;align-items:center;justify-content:space-between;gap:10px;
          margin-top:12px;padding:12px 14px;border:1.5px solid #e2d6ba;
          border-radius:12px;background:#fff;font-size:13px;font-weight:700;
        }
        .fca-file span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
        .fca-guide{margin-top:16px;padding:16px;border-radius:14px;background:#f7f2e6;color:#2f3850;font-size:13.5px;line-height:1.75;font-weight:500}
        .fca-guide h3{margin:0 0 8px;font-size:14px;font-weight:850;color:#141d38}
        .fca-guide ul{margin:0;padding-left:19px}
        .fca-guide code{padding:1px 6px;border-radius:6px;background:#fff;font-size:12px;font-weight:700}
        .fca-actions{display:flex;justify-content:flex-end;margin-top:14px}

        .fca-page :focus-visible{outline:3px solid #c19a52;outline-offset:2px}

        /* ===========================================================
           DESKTOP >= 1000px : 35 / 65 split
           =========================================================== */
        @media (min-width:1000px){
          .fca-split{grid-template-columns:minmax(0,35fr) minmax(0,65fr);gap:26px}
          .fca-side{
            position:sticky;top:16px;
            max-height:calc(100vh - 32px);overflow-y:auto;
            padding:2px 6px 2px 2px;
            scrollbar-width:thin;scrollbar-color:#c19a52 transparent;
          }
          .fca-subjects{max-height:320px;overflow-y:auto;padding-right:4px;scrollbar-width:thin;scrollbar-color:#c19a52 transparent}
          .fca-main .fca-panel{min-height:calc(100vh - 220px)}
        }

        /* ===========================================================
           LARGE SCREENS >= 901px : bigger text
           =========================================================== */
        @media (min-width:901px){
          .fca-page{padding:34px clamp(24px,2.2vw,56px) 60px}
          .fca-back{font-size:16px;margin-bottom:20px}
          .fca-heading{margin-bottom:26px}
          .fca-heading h1{font-size:clamp(38px,3vw,52px)}
          .fca-heading p{font-size:18px}
          .fca-lock{font-size:15px;padding:12px 20px}
          .fca-notice{font-size:17px;padding:18px 20px;border-radius:16px}
          .fca-panel{padding:26px;border-radius:24px}
          .fca-panel-head h2{font-size:23px}
          .fca-panel-head span{font-size:15px}
          .fca-subject{padding:18px;border-radius:16px}
          .fca-subject-name{font-size:18px}
          .fca-subject-meta{font-size:14.5px}
          .fca-stat{padding:18px;border-radius:18px;gap:15px}
          .fca-stat-icon{width:52px;height:52px;border-radius:15px}
          .fca-stat strong{font-size:30px}
          .fca-stat small{font-size:14px}
          .fca-search input{font-size:16px;padding:14px 0}
          .fca-field-label{font-size:13px}
          .fca-filter{font-size:15px;padding:12px 14px}
          .fca-btn{font-size:15px;padding:14px 18px;border-radius:13px}
          .fca-result-count{font-size:14px}
          .fca-tab{font-size:15px;padding:12px 22px}
          .fca-table th{font-size:14px;padding:16px 20px}
          .fca-table td{font-size:16px;padding:15px 20px}
          .fca-mark-value{font-size:19px}
          .fca-mark-value small{font-size:14px}
          .fca-badge{font-size:13.5px;padding:7px 14px}
          .fca-infobar{font-size:16px;padding:16px 20px;border-radius:16px}
          .fca-state{font-size:17px;padding:60px 16px}
          .fca-drop{padding:56px 16px;font-size:16px}
          .fca-drop strong{font-size:20px}
          .fca-file{font-size:15px;padding:15px 18px}
          .fca-guide{font-size:15.5px;padding:22px}
          .fca-guide h3{font-size:17px}
        }
        @media (min-width:1900px){
          .fca-table td{font-size:18px}
          .fca-table th{font-size:15px}
          .fca-mark-value{font-size:21px}
        }

        /* ===========================================================
           TABLET <= 900px
           =========================================================== */
        @media (max-width:900px){
          .fca-table-wrap{max-height:70vh}
        }

        /* ===========================================================
           ANDROID / PHONES <= 650px
           =========================================================== */
        @media (max-width:650px){
          .fca-page{padding:14px 12px calc(34px + env(safe-area-inset-bottom));min-height:100dvh}
          .fca-back{font-size:15px;min-height:44px;margin-bottom:6px}
          .fca-heading{flex-direction:column;align-items:flex-start;gap:12px;margin-bottom:16px}
          .fca-heading h1{font-size:28px}
          .fca-heading p{font-size:14.5px}
          .fca-lock{font-size:12.5px}
          .fca-notice{font-size:14.5px;padding:14px}
          .fca-panel{padding:15px;border-radius:18px}
          .fca-panel-head h2{font-size:18px}
          .fca-panel-head span{font-size:13px}

          .fca-subject{padding:14px}
          .fca-subject-name{font-size:16px}
          .fca-subject-meta{font-size:13.5px}

          .fca-stat{padding:12px;gap:10px}
          .fca-stat-icon{width:40px;height:40px}
          .fca-stat strong{font-size:21px}
          .fca-stat small{font-size:12.5px}

          .fca-search input{font-size:16px;padding:14px 0}
          .fca-filter{font-size:14px;padding:12px 8px;min-height:46px}
          .fca-btn{min-height:48px;font-size:15px}
          .fca-result-count{font-size:13.5px}

          .fca-tabs{display:grid;grid-template-columns:1fr 1fr;gap:8px}
          .fca-tab{justify-content:center;font-size:13.5px;padding:12px 8px;min-height:46px}

          /* students become cards - no sideways scrolling */
          .fca-table-wrap{border:0;max-height:none;min-height:0;overflow:visible}
          .fca-table{min-width:0;display:block}
          .fca-table thead{display:none}
          .fca-table tbody{display:grid;gap:10px}
          .fca-table tr{
            display:grid;grid-template-columns:1fr 1fr;gap:12px;
            padding:14px;border:1.5px solid #e2d6ba;border-radius:15px;background:#fff;
          }
          .fca-table td{display:block;padding:0;border:0;font-size:15px}
          .fca-table td[data-label]::before{
            content:attr(data-label);display:block;margin-bottom:4px;
            color:#5d6882;font-size:11.5px;font-weight:800;letter-spacing:.4px;text-transform:uppercase;
          }
          .fca-table td.fca-name{grid-column:1/-1}
          .fca-table td.fca-empty-cell{grid-column:1/-1;text-align:center;padding:10px 0}
          .fca-mark-value{font-size:18px}
          .fca-badge{font-size:13px}

          .fca-infobar{flex-direction:column;align-items:stretch;font-size:14px}
          .fca-infobar .fca-btn{width:100%}

          .fca-drop{padding:34px 12px;font-size:14.5px}
          .fca-drop strong{font-size:16px}
          .fca-guide{font-size:14px;padding:14px}
          .fca-actions .fca-btn{width:100%}
          .fca-file{font-size:14px}
        }
        @media (max-width:360px){
          .fca-stats{grid-template-columns:1fr}
          .fca-filter{font-size:13px}
        }
        @media (hover:none){.fca-subject:hover{box-shadow:none}}
      `}</style>

      <div className="fca-wrap">
        <button
          type="button"
          className="fca-back"
          onClick={() => navigate(`${base}/dashboard`)}
        >
          <ArrowLeft size={16} /> Back to Dashboard
        </button>

        <header className="fca-heading">
          <div>
            <h1>Internal Result Section</h1>
            <p>
              {teacherName ? `${teacherName}, upload` : "Upload"} and review
              continuous assessment marks for the subjects assigned to you.
            </p>
          </div>

          <span className="fca-lock">
            <LockKeyhole size={14} /> Assigned subjects only
          </span>
        </header>

        {notice && (
          <div
            className={`fca-notice ${notice.type}`}
            role={notice.type === "error" ? "alert" : "status"}
          >
            {notice.type === "error" ? (
              <AlertTriangle size={18} />
            ) : (
              <CheckCircle2 size={18} />
            )}
            <span>{notice.text}</span>
            <button
              type="button"
              className="fca-notice-close"
              aria-label="Dismiss message"
              onClick={() => setNotice(null)}
            >
              <X size={16} />
            </button>
          </div>
        )}

        {loadingAssignments && (
          <div className="fca-panel fca-state">
            <Loader2 size={30} className="fca-spin" />
            Loading your assigned subjects...
          </div>
        )}

        {!loadingAssignments && assignmentsError && (
          <div className="fca-panel fca-state">
            <AlertTriangle size={30} />
            {assignmentsError}
          </div>
        )}

        {!loadingAssignments &&
          !assignmentsError &&
          assignments.length === 0 && (
            <div className="fca-panel fca-state">
              <BookOpen size={30} />
              No subjects are assigned to you yet. Ask the administrator to
              assign a subject, then reopen this page.
            </div>
          )}

        {!loadingAssignments && assignments.length > 0 && (
          <div className="fca-split">
            {/* ======================= LEFT (35%) ======================= */}
            <aside className="fca-side">
              <section className="fca-panel" aria-label="Your subjects">
                <div className="fca-panel-head">
                  <h2>
                    <BookOpen size={18} /> Your subjects
                  </h2>
                  <span>{assignments.length} assigned</span>
                </div>

                <div className="fca-subjects">
                  {assignments.map((item) => (
                    <button
                      key={item.key}
                      type="button"
                      className={`fca-subject ${
                        item.key === selectedKey ? "active" : ""
                      }`}
                      disabled={!item.usable}
                      aria-pressed={item.key === selectedKey}
                      onClick={() => chooseSubject(item)}
                    >
                      <span className="fca-subject-name">{item.subjectName}</span>
                      <span className="fca-subject-meta">
                        {item.subjectId} · Session {item.sessionId}
                      </span>
                      <span className="fca-subject-meta">
                        {item.usable
                          ? `Semester ${item.semesterNum}${
                              item.courseId ? ` · ${item.courseId}` : ""
                            }`
                          : ""}
                      </span>
                      {!item.usable && (
                        <span className="fca-subject-note">
                          Subject details could not be loaded. Refresh to retry.
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </section>

              {selected && (
                <>
                  <section className="fca-stats" aria-label="CA summary">
                    <div className="fca-stat">
                      <div className="fca-stat-icon"><Users size={20} /></div>
                      <div>
                        <strong>{stats.total}</strong>
                        <small>Students</small>
                      </div>
                    </div>

                    <div className="fca-stat">
                      <div className="fca-stat-icon"><CheckCircle2 size={20} /></div>
                      <div>
                        <strong>{stats.uploaded}</strong>
                        <small>Marks uploaded</small>
                      </div>
                    </div>

                    <div className="fca-stat">
                      <div className="fca-stat-icon"><BarChart3 size={20} /></div>
                      <div>
                        <strong>
                          {stats.average === null
                            ? "—"
                            : formatMark(Number(stats.average.toFixed(2)))}
                          <small style={{ display: "inline", marginLeft: 4 }}>
                            / {MAX_MARKS}
                          </small>
                        </strong>
                        <small>Average mark</small>
                      </div>
                    </div>

                    <div className="fca-stat">
                      <div className="fca-stat-icon"><Trophy size={20} /></div>
                      <div>
                        <strong>
                          {stats.highest === null ? "—" : formatMark(stats.highest)}
                          <small style={{ display: "inline", marginLeft: 4 }}>
                            / {MAX_MARKS}
                          </small>
                        </strong>
                        <small>Highest mark</small>
                      </div>
                    </div>
                  </section>

                  <section className="fca-panel fca-filter-panel" aria-label="Filters">
                    <div className="fca-panel-head" style={{ marginBottom: 0 }}>
                      <h2>
                        <Filter size={18} /> Filters
                      </h2>
                      <span className="fca-result-count">
                        {visibleRows.length} of {rows.length} shown
                      </span>
                    </div>

                    <label className="fca-search">
                      <Search size={16} />
                      <input
                        type="search"
                        placeholder="Search by student ID or name"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                      />
                    </label>

                    <div>
                      <span className="fca-field-label">Marks status</span>
                      <div className="fca-filters" role="group" aria-label="Filter students">
                        {[
                          ["all", "All"],
                          ["uploaded", "Uploaded"],
                          ["pending", "Pending"],
                        ].map(([value, label]) => (
                          <button
                            key={value}
                            type="button"
                            className={`fca-filter ${
                              filter === value ? "active" : ""
                            }`}
                            onClick={() => setFilter(value)}
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="fca-filter-actions">
                      <button
                        type="button"
                        className="fca-btn"
                        onClick={() => loadStudents(selected)}
                        disabled={studentsLoading}
                      >
                        <RefreshCw size={15} /> Refresh
                      </button>

                      <button
                        type="button"
                        className="fca-btn"
                        onClick={exportCsv}
                        disabled={rows.length === 0}
                      >
                        <Download size={15} /> Export CSV
                      </button>
                    </div>
                  </section>
                </>
              )}
            </aside>

            {/* ======================= RIGHT (65%) ======================= */}
            <main className="fca-main">
              {!selected && (
                <section className="fca-panel fca-state">
                  <BookOpen size={30} />
                  Select a subject on the left to see its students.
                </section>
              )}

              {selected && (
                <section className="fca-panel">
                  <div className="fca-panel-head">
                    <h2>
                      {selected.subjectName} · Semester {selected.semesterNum}
                    </h2>
                    <span>Session {selected.sessionId}</span>
                  </div>

                  {semesterMismatch && (
                    <div className="fca-notice error" role="alert">
                      <AlertTriangle size={18} />
                      <span>
                        This subject stores its semester as “{selected.semesterRaw}”
                        but the marks list reads semester “{selected.semesterNum}”.
                        Marks you upload may not appear here. Ask the administrator to
                        store the subject semester as a number.
                      </span>
                    </div>
                  )}

                  <div className="fca-tabs" role="tablist">
                    <button
                      type="button"
                      role="tab"
                      aria-selected={tab === "marks"}
                      className={`fca-tab ${tab === "marks" ? "active" : ""}`}
                      onClick={() => setTab("marks")}
                    >
                      <Users size={15} /> Marks and results
                    </button>

                    <button
                      type="button"
                      role="tab"
                      aria-selected={tab === "excel"}
                      className={`fca-tab ${tab === "excel" ? "active" : ""}`}
                      onClick={() => setTab("excel")}
                    >
                      <FileSpreadsheet size={15} /> Upload Excel sheet
                    </button>
                  </div>

                  {tab === "marks" && (
                    <>
                      {studentsLoading && (
                        <div className="fca-state">
                          <Loader2 size={30} className="fca-spin" />
                          Loading students...
                        </div>
                      )}

                      {!studentsLoading && studentsError && (
                        <div className="fca-state">
                          <AlertTriangle size={30} />
                          {studentsError}
                        </div>
                      )}

                      {!studentsLoading && !studentsError && rows.length === 0 && (
                        <div className="fca-state">
                          <Users size={30} />
                          No active students found for this subject, session and
                          semester.
                        </div>
                      )}

                      {!studentsLoading && !studentsError && rows.length > 0 && (
                        <>
                          <div className="fca-table-wrap">
                            <table className="fca-table">
                              <thead>
                                <tr>
                                  <th>Student ID</th>
                                  <th>Name</th>
                                  <th>Session</th>
                                  <th>Internal marks</th>
                                  <th>Status</th>
                                </tr>
                              </thead>

                              <tbody>
                                {visibleRows.length === 0 && (
                                  <tr>
                                    <td colSpan={5} className="fca-empty-cell">
                                      No students match your search or filter.
                                    </td>
                                  </tr>
                                )}

                                {visibleRows.map((row) => (
                                  <tr key={row.studentId}>
                                    <td className="fca-id" data-label="Student ID">{row.studentId}</td>
                                    <td className="fca-name" data-label="Name">{row.name}</td>
                                    <td data-label="Session">{row.sessionId}</td>
                                    <td data-label="Internal marks">
                                      {row.original === null ? (
                                        <span className="fca-mark-value empty">—</span>
                                      ) : (
                                        <span className="fca-mark-value">
                                          {formatMark(row.original)}
                                          <small>/ {MAX_MARKS}</small>
                                        </span>
                                      )}
                                    </td>
                                    <td data-label="Status">
                                      {row.original !== null ? (
                                        <span className="fca-badge uploaded">
                                          <CheckCircle2 size={12} /> Uploaded
                                        </span>
                                      ) : (
                                        <span className="fca-badge pending">
                                          <Clock3 size={12} /> Pending
                                        </span>
                                      )}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>

                          <div className="fca-infobar">
                            <span>
                              Marks are read-only here. To add or change marks,
                              upload an Excel sheet.
                            </span>

                            <button
                              type="button"
                              className="fca-btn gold"
                              onClick={() => setTab("excel")}
                            >
                              <FileSpreadsheet size={15} /> Upload Excel sheet
                            </button>
                          </div>
                        </>
                      )}
                    </>
                  )}

                  {tab === "excel" && (
                    <>
                      <div
                        className={`fca-drop ${dragActive ? "drag" : ""}`}
                        onClick={() => fileInputRef.current?.click()}
                        onDragOver={(event) => {
                          event.preventDefault();
                          setDragActive(true);
                        }}
                        onDragLeave={() => setDragActive(false)}
                        onDrop={(event) => {
                          event.preventDefault();
                          setDragActive(false);
                          pickFile(event.dataTransfer.files?.[0]);
                        }}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(event) => {
                          if (event.key === "Enter" || event.key === " ") {
                            event.preventDefault();
                            fileInputRef.current?.click();
                          }
                        }}
                      >
                        <Upload size={32} />
                        <strong>Drop your Internal Excel file here or click to browse</strong>
                        <span>
                          .xlsx only · Uploading for Semester {selected.semesterNum}
                        </span>

                        <input
                          ref={fileInputRef}
                          type="file"
                          accept=".xlsx"
                          hidden
                          onChange={(event) => pickFile(event.target.files?.[0])}
                        />
                      </div>

                      {file && (
                        <div className="fca-file">
                          <span>
                            <FileSpreadsheet size={15} style={{ marginRight: 8, verticalAlign: "-2px" }} />
                            {file.name} ({Math.max(1, Math.round(file.size / 1024))} KB)
                          </span>

                          <button
                            type="button"
                            className="fca-notice-close"
                            aria-label="Remove file"
                            onClick={() => {
                              setFile(null);
                              if (fileInputRef.current) fileInputRef.current.value = "";
                            }}
                          >
                            <X size={16} />
                          </button>
                        </div>
                      )}

                      <div className="fca-guide">
                        <h3>
                          <Info size={15} style={{ marginRight: 6, verticalAlign: "-2px" }} />
                          Before you upload
                        </h3>
                        <ul>
                          <li>
                            Row 1 must contain these headers in this order:{" "}
                            <code>studentId</code> <code>teacherId</code>{" "}
                            <code>subject_id</code> <code>1a</code> to{" "}
                            <code>1h</code> <code>2</code> to <code>10</code>.
                          </li>
                          <li>
                            Put your own teacher ID
                            {teacherId ? (
                              <>
                                {" "}(<code>{teacherId}</code>)
                              </>
                            ) : null}{" "}
                            in every <code>teacherId</code> cell.
                          </li>
                          <li>
                            Each Internal total is calculated for you: the eight 1-mark
                            questions count up to 5, plus your best four of
                            questions 2 to 10 at 5 marks each. The maximum is{" "}
                            {MAX_MARKS}.
                          </li>
                          <li>
                            If a student already has marks for this subject and
                            semester, the new marks replace them.
                          </li>
                          <li>
                            The whole file is rejected if any row is for a student
                            or subject that is not assigned to you.
                          </li>
                        </ul>
                      </div>

                      <div className="fca-actions">
                        <button
                          type="button"
                          className="fca-btn primary"
                          disabled={!file || uploading}
                          onClick={uploadExcel}
                        >
                          {uploading ? (
                            <Loader2 size={15} className="fca-spin" />
                          ) : (
                            <Upload size={15} />
                          )}
                          {uploading ? "Uploading..." : "Upload Internal marks"}
                        </button>
                      </div>
                    </>
                  )}
                </section>
              )}
            </main>
          </div>
        )}
      </div>
    </div>
  );
}