import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  RefreshCw,
  ClipboardList,
  Users,
  BookOpen,
  TrendingUp,
  AlertCircle,
  Filter,
  CheckCircle2,
  ArrowLeft,
  LoaderCircle,
  SlidersHorizontal,
  Trophy,
} from "lucide-react";
import api from "../../services/api";

const SEMESTERS = ["SEM1", "SEM2", "SEM3", "SEM4", "SEM5", "SEM6"];
const ALL = "ALL";

export default function AdminCAMarks() {
  const [semester, setSemester] = useState(ALL);
  const [courseId, setCourseId] = useState("ALL");
  const [subjectFilter, setSubjectFilter] = useState("");
  const [search, setSearch] = useState("");
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [loaded, setLoaded] = useState(false);

  const fetchMarks = async () => {
    setLoading(true);
    setError("");

    try {
      const params = {};

      if (courseId !== "ALL") {
        params.courseId = courseId.trim().toUpperCase();
      }

      const loadSemester = async (sem) => {
  // Backend expects numeric semester IDs: 1, 2, 3...
  const semesterNumber = sem.replace("SEM", "");

  const response = await api.get(
    `/admin/internal-marks/semester/${semesterNumber}`,
    { params }
  );

  const data = Array.isArray(response.data) ? response.data : [];

  return data.map((item) => ({
    ...item,
    _sem: item.semesterId || sem,
  }));
};

      if (semester === ALL) {
        // Load every semester in parallel and combine the results.
        const results = await Promise.allSettled(
          SEMESTERS.map((sem) => loadSemester(sem))
        );

        if (results.every((result) => result.status === "rejected")) {
          throw results[0].reason;
        }

        setRecords(
          results.flatMap((result) =>
            result.status === "fulfilled" ? result.value : []
          )
        );
      } else {
        setRecords(await loadSemester(semester));
      }

      setLoaded(true);
    } catch (err) {
      setRecords([]);
      setError(
        err.response?.data?.message ||
          "Unable to load Internal marks. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMarks();
    // Initial load and semester changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [semester]);

  const resetFilters = () => {
    setSemester(ALL);
    setCourseId("ALL");
    setSubjectFilter("");
    setSearch("");
  };

  const filteredRecords = useMemo(() => {
    const term = search.trim().toLowerCase();
    const subjectTerm = subjectFilter.trim().toLowerCase();

    return records.filter((item) => {
      const matchesSubject =
        !subjectTerm ||
        String(item.subjectId ?? "").toLowerCase().includes(subjectTerm);

      const matchesSearch =
        !term ||
        [
          item.studentId,
          item.courseId,
          item.subjectId,
          item.teacherId,
          item.semesterId,
        ]
          .filter(Boolean)
          .some((value) => String(value).toLowerCase().includes(term));

      return matchesSubject && matchesSearch;
    });
  }, [records, search, subjectFilter]);

  const averageMarks = useMemo(() => {
    if (!filteredRecords.length) return "0.00";

    const total = filteredRecords.reduce(
      (sum, item) => sum + Number(item.totalMarks || 0),
      0
    );

    return (total / filteredRecords.length).toFixed(2);
  }, [filteredRecords]);

  const highestMarks = useMemo(() => {
    if (!filteredRecords.length) return "0.00";

    return Math.max(
      ...filteredRecords.map((item) => Number(item.totalMarks || 0))
    ).toFixed(2);
  }, [filteredRecords]);

  const uniqueStudents = useMemo(
    () => new Set(filteredRecords.map((item) => item.studentId)).size,
    [filteredRecords]
  );

  return (
    <div className="ca-page ca-split">
      <style>{`
        /* >>> If the page overlaps or leaves a gap under your top navbar,
               change these numbers to your navbar height <<< */
        .ca-split { --ca-top: 72px; }
        @media (min-width: 901px) { .ca-split { --ca-top: 108px; } }

        .ca-page, .ca-page * { box-sizing: border-box; }

        .ca-page {
          --navy: #202945;
          --navy2: #303b5d;
          --gold: #c19a52;
          --gold-soft: #ffd98a;
          --ink: #141d38;
          font-family: "Segoe UI", "Inter", Roboto, Arial, sans-serif;
          -webkit-font-smoothing: antialiased;
          text-rendering: optimizeLegibility;
          color: var(--ink);
        }

        .ca-page button, .ca-page input, .ca-page select {
          font-family: inherit;
        }

        /* ---------- 30 : 70 SPLIT ---------- */
        .ca-page.ca-split {
          position: fixed;
          top: var(--ca-top);
          left: 0;
          right: 0;
          bottom: 0;
          z-index: 20;
          display: grid;
          grid-template-columns: 30% 70%;
          overflow: hidden;
          background: #faf9f5;
        }

        /* ---------- LEFT PANEL (30%) : FILTERS ---------- */
        .ca-left {
          display: flex;
          flex-direction: column;
          gap: 22px;
          min-width: 0;
          min-height: 0;
          padding: 30px 32px;
          overflow-x: hidden;
          overflow-y: auto;
          scrollbar-width: thin;
          color: #fff;
          background: linear-gradient(155deg, #2a3862 0%, #33437a 55%, #263459 100%);
          border-right: 1px solid #1d294a;
        }

        .ca-back {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          width: fit-content;
          color: var(--gold-soft);
          font-size: 16px;
          font-weight: 800;
          text-decoration: none;
        }

        .ca-back:hover { text-decoration: underline; }

        .ca-eyebrow {
          display: block;
          color: var(--gold-soft);
          font-size: 15px;
          font-weight: 900;
          letter-spacing: 2px;
          text-transform: uppercase;
        }

        .ca-left h1 {
          margin: 12px 0 10px;
          color: #fff;
          font-size: clamp(34px, 2.6vw, 46px);
          font-weight: 850;
          letter-spacing: -.4px;
          line-height: 1.1;
        }

        .ca-left-intro p {
          margin: 0;
          color: #e6ebf7;
          font-size: 17px;
          font-weight: 500;
          line-height: 1.6;
        }

        .ca-refresh {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          width: 100%;
          min-height: 54px;
          border: 1px solid #fff;
          border-radius: 12px;
          background: #fff;
          color: #16203d;
          font-size: 16px;
          font-weight: 800;
          cursor: pointer;
          transition: .2s ease;
        }

        .ca-refresh:hover:not(:disabled) {
          background: var(--gold-soft);
          border-color: var(--gold-soft);
        }

        .ca-refresh:disabled { opacity: .6; cursor: wait; }
        .ca-refresh svg { width: 20px; height: 20px; }

        /* Stat cards */
        .ca-stats {
          display: grid;
          grid-template-columns: 1fr;
          gap: 14px;
        }

        .ca-stat {
          display: flex;
          align-items: center;
          gap: 18px;
          min-height: 92px;
          padding: 18px 22px;
          border: 1.5px solid #ffffff3d;
          border-radius: 16px;
          background: #ffffff17;
        }

        .ca-stat-icon {
          display: grid;
          place-items: center;
          flex-shrink: 0;
          width: 54px;
          height: 54px;
          border-radius: 15px;
          color: var(--gold-soft);
          background: #ffffff1f;
        }

        .ca-stat-icon svg { width: 28px; height: 28px; }

        .ca-stat small {
          display: block;
          color: #e6ebf7;
          font-size: 15px;
          font-weight: 800;
          letter-spacing: .7px;
          text-transform: uppercase;
        }

        .ca-stat strong {
          display: block;
          margin-top: 4px;
          color: #fff;
          font-size: 36px;
          font-weight: 900;
          line-height: 1;
          font-variant-numeric: tabular-nums;
        }

        /* Filter panel */
        .ca-filter-panel {
          padding: 22px;
          border: 1px solid #ffffff3d;
          border-radius: 18px;
          background: #ffffff17;
        }

        .ca-filter-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 16px;
        }

        .ca-filter-head h3 {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          margin: 0;
          padding: 12px 18px;
          border: 1px solid #ffffff4d;
          border-radius: 12px;
          background: #ffffff1f;
          color: #fff;
          font-size: 17px;
          font-weight: 850;
        }

        .ca-filter-head h3 svg { width: 22px; height: 22px; }

        .ca-reset {
          padding: 11px 18px;
          border: 1px solid var(--gold-soft);
          border-radius: 10px;
          background: var(--gold-soft);
          color: #16203d;
          font-size: 14px;
          font-weight: 800;
          cursor: pointer;
          transition: .2s ease;
        }

        .ca-reset:hover { background: #ffe2a3; }

        .ca-filter-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 18px;
          padding: 18px;
          border: 1px solid #ffffff3d;
          border-radius: 14px;
          background: #ffffff1c;
        }

        .ca-field label {
          display: block;
          margin-bottom: 9px;
          color: #ffe2a3;
          font-size: 14px;
          font-weight: 900;
          letter-spacing: .9px;
          text-transform: uppercase;
        }

        .ca-field input,
        .ca-field select {
          width: 100%;
          height: 56px;
          padding: 0 16px;
          border: 2px solid var(--gold-soft);
          border-radius: 12px;
          outline: none;
          background: #fff;
          color: #16203d;
          font-size: 17px;
          font-weight: 600;
        }

        .ca-field input:focus,
        .ca-field select:focus {
          box-shadow: 0 0 0 4px rgba(255, 217, 138, .35);
        }

        .ca-search { position: relative; }

        .ca-search svg {
          position: absolute;
          top: 17px;
          left: 16px;
          width: 22px;
          height: 22px;
          color: #7b8398;
          pointer-events: none;
        }

        .ca-search input { padding-left: 52px; }

        .ca-apply {
          width: 100%;
          min-height: 56px;
          margin-top: 4px;
          border: none;
          border-radius: 12px;
          background: var(--gold-soft);
          color: #16203d;
          font-size: 16px;
          font-weight: 850;
          cursor: pointer;
          transition: .2s ease;
        }

        .ca-apply:hover:not(:disabled) { background: #ffe2a3; transform: translateY(-1px); }
        .ca-apply:disabled { opacity: .6; cursor: wait; }

        /* ---------- RIGHT PANEL (70%) : RESULTS ---------- */
        .ca-right {
          display: flex;
          flex-direction: column;
          min-width: 0;
          min-height: 0;
          background: #faf9f5;
        }

        .ca-right-head {
          flex: 0 0 auto;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          min-height: 130px;
          padding: 28px clamp(28px, 2.8vw, 52px);
          background: #fff;
          border-bottom: 2px solid #eadfc4;
        }

        .ca-right-head h2 {
          margin: 0;
          color: #141d38;
          font-size: clamp(30px, 2.4vw, 40px);
          font-weight: 850;
          letter-spacing: -.5px;
        }

        .ca-right-head p {
          margin: 8px 0 0;
          color: #4d556a;
          font-size: 17px;
          font-weight: 600;
        }

        .ca-right-tag {
          flex: 0 0 auto;
          padding: 12px 18px;
          border: 1px solid #e3cf9c;
          border-radius: 10px;
          background: #fbefd2;
          color: #7a5a22;
          font-size: 13px;
          font-weight: 900;
          letter-spacing: .9px;
        }

        .ca-right-body {
          flex: 1 1 auto;
          display: flex;
          flex-direction: column;
          gap: 18px;
          min-height: 0;
          padding: 28px clamp(28px, 2.8vw, 52px) 24px;
        }

        .ca-error {
          flex: 0 0 auto;
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 16px 20px;
          border: 1px solid #f0caca;
          border-radius: 14px;
          background: #fff4f3;
          color: #a33d3d;
          font-size: 16px;
          font-weight: 700;
        }

        .ca-error svg { width: 22px; height: 22px; flex: 0 0 auto; }

        .ca-table-panel {
          flex: 1 1 auto;
          display: flex;
          flex-direction: column;
          min-height: 0;
          overflow: hidden;
          border: 2px solid #c6b17f;
          border-radius: 16px;
          background: #fffdf5;
          box-shadow: 0 6px 18px rgba(88, 69, 34, .12);
        }

        .ca-table-heading {
          flex: 0 0 auto;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding: 18px 24px;
          border-bottom: 1.5px solid #d9c9a3;
          background: #fffaf0;
        }

        .ca-table-heading h3 {
          margin: 0;
          color: var(--ink);
          font-size: 20px;
          font-weight: 900;
        }

        .ca-table-heading span {
          color: #3f475c;
          font-size: 16px;
          font-weight: 700;
        }

        /* Scroll area: vertical + horizontal. The horizontal scrollbar sits at
           the bottom of the panel so it can be dragged when the window is narrow. */
        .ca-table-scroll {
          flex: 1 1 auto;
          min-height: 0;
          overflow-x: scroll;
          overflow-y: auto;
          -webkit-overflow-scrolling: touch;
          scrollbar-width: auto;
          scrollbar-color: #a28b59 #efe5cb;
        }

        .ca-table-scroll::-webkit-scrollbar { height: 16px; width: 14px; }
        .ca-table-scroll::-webkit-scrollbar-track { background: #efe5cb; }
        .ca-table-scroll::-webkit-scrollbar-thumb {
          border: 3px solid #efe5cb;
          border-radius: 10px;
          background: #a28b59;
        }
        .ca-table-scroll::-webkit-scrollbar-thumb:hover { background: #202945; }

        .ca-table {
          width: 100%;
          min-width: 1000px;
          border-collapse: separate;
          border-spacing: 0;
          text-align: left;
        }

        .ca-table th {
          position: sticky;
          top: 0;
          z-index: 2;
          padding: 20px 22px;
          background: #202945;
          color: #fff;
          font-size: 14px;
          font-weight: 850;
          letter-spacing: .8px;
          text-transform: uppercase;
          white-space: nowrap;
        }

        .ca-table td {
          padding: 20px 22px;
          border-bottom: 1.5px solid #d9c9a3;
          color: #1f2842;
          font-size: 17px;
          font-weight: 500;
          white-space: nowrap;
        }

        .ca-table tbody tr:nth-child(odd) { background: #fffdf5; }
        .ca-table tbody tr:nth-child(even) { background: #f8f1df; }
        .ca-table tbody tr { transition: background .18s ease; }
        .ca-table tbody tr:hover { background: #f0e5c9; }

        .ca-student {
          color: #141d38;
          font-weight: 850;
        }

        .ca-semester {
          display: inline-flex;
          padding: 8px 14px;
          border: 1px solid #e3cf9c;
          border-radius: 9px;
          background: #fbefd2;
          color: #7a5a22;
          font-size: 14px;
          font-weight: 900;
        }

        .ca-mark {
          display: inline-flex;
          align-items: center;
          padding: 8px 15px;
          border-radius: 10px;
          background: #e1f1e5;
          color: #1f6e4a;
          font-size: 17px;
          font-weight: 900;
        }

        .ca-uploaded {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          color: #28714d;
          font-size: 16px;
          font-weight: 800;
        }

        .ca-uploaded svg { width: 20px; height: 20px; }

        .ca-empty,
        .ca-loading {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 10px;
          padding: 70px 20px;
          text-align: center;
          color: #4d556a;
        }

        .ca-empty svg { width: 46px; height: 46px; color: #b6a47e; }
        .ca-empty strong { color: var(--ink); font-size: 22px; }
        .ca-empty p { margin: 0; font-size: 17px; }
        .ca-loading { flex-direction: row; gap: 12px; font-size: 18px; }
        .ca-spin { animation: caSpin 1s linear infinite; }
        @keyframes caSpin { to { transform: rotate(360deg); } }

        /* ---------- TABLET + PHONE: stacked layout, normal page scroll ---------- */
        @media (max-width: 1000px) {
          .ca-page.ca-split {
            position: static;
            display: block;
            width: 100%;
            height: auto;
            overflow: visible;
          }

          .ca-left { overflow: visible; padding: 24px 20px; gap: 18px; border-right: 0; }
          .ca-left h1 { font-size: 30px; }
          .ca-left-intro p { font-size: 16px; }
          .ca-eyebrow { font-size: 12px; letter-spacing: 1.4px; }
          .ca-stats { grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); }
          .ca-stat { min-height: 80px; padding: 14px 18px; }
          .ca-stat strong { font-size: 30px; }
          .ca-filter-panel { padding: 16px; }
          .ca-filter-grid { grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); padding: 14px; gap: 14px; }
          .ca-field input, .ca-field select { height: 50px; font-size: 16px; }
          .ca-search svg { top: 14px; }

          .ca-right { overflow: visible; }
          .ca-right-head { min-height: 0; padding: 20px 18px; flex-wrap: wrap; gap: 12px; }
          .ca-right-head h2 { font-size: 26px; }
          .ca-right-head p { font-size: 15px; }
          .ca-right-tag { font-size: 11px; padding: 9px 13px; }
          .ca-right-body { padding: 18px 14px 36px; }
          .ca-table-panel { overflow: visible; }
          .ca-table-scroll { overflow-x: scroll; overflow-y: visible; }
          .ca-table th { position: static; padding: 14px; font-size: 12px; }
          .ca-table td { padding: 14px; font-size: 15px; }
          .ca-table-heading { flex-wrap: wrap; padding: 14px 16px; }
          .ca-table-heading h3 { font-size: 17px; }
          .ca-table-heading span { font-size: 14px; }
        }

        @media (max-width: 600px) {
          .ca-left { padding: 20px 14px; }
          .ca-left h1 { font-size: 26px; }
          .ca-filter-grid { grid-template-columns: 1fr; }
        }
      `}</style>

      {/* LEFT PANEL (30%): heading, stats, filters */}
      <aside className="ca-left">
        <Link to="/admin/students" className="ca-back">
          <ArrowLeft size={18} />
          Back to Student Operations
        </Link>

        <div className="ca-left-intro">
          <span className="ca-eyebrow">
            Academic records / Continuous assessment
          </span>
          <h1>Internal Marks Overview</h1>
          <p>
            View and monitor continuous assessment marks uploaded by faculty.
          </p>
        </div>

        <button
          className="ca-refresh"
          type="button"
          onClick={fetchMarks}
          disabled={loading}
        >
          <RefreshCw size={18} className={loading ? "ca-spin" : ""} />
          Refresh records
        </button>

        <div className="ca-stats">
          <div className="ca-stat">
            <div className="ca-stat-icon">
              <ClipboardList />
            </div>
            <div>
              <small>Matching records</small>
              <strong>{filteredRecords.length}</strong>
            </div>
          </div>

          <div className="ca-stat">
            <div className="ca-stat-icon">
              <Users />
            </div>
            <div>
              <small>Students with marks</small>
              <strong>{uniqueStudents}</strong>
            </div>
          </div>

          <div className="ca-stat">
            <div className="ca-stat-icon">
              <TrendingUp />
            </div>
            <div>
              <small>Average marks / 25</small>
              <strong>{averageMarks}</strong>
            </div>
          </div>

          <div className="ca-stat">
            <div className="ca-stat-icon">
              <Trophy />
            </div>
            <div>
              <small>Highest marks / 25</small>
              <strong>{highestMarks}</strong>
            </div>
          </div>
        </div>

        <section className="ca-filter-panel">
          <div className="ca-filter-head">
            <h3>
              <SlidersHorizontal />
              Filter Internal records
            </h3>

            <button type="button" className="ca-reset" onClick={resetFilters}>
              Reset all
            </button>
          </div>

          <div className="ca-filter-grid">
            <div className="ca-field">
              <label htmlFor="admin-ca-semester">Semester</label>
              <select
                id="admin-ca-semester"
                value={semester}
                onChange={(event) => setSemester(event.target.value)}
              >
                <option value={ALL}>All Semesters</option>
                {SEMESTERS.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div className="ca-field">
              <label htmlFor="admin-ca-course">Course</label>
              <select
                id="admin-ca-course"
                value={courseId}
                onChange={(event) => setCourseId(event.target.value)}
              >
                <option value="ALL">All Courses</option>
                <option value="MCA">MCA</option>
                <option value="BCA">BCA</option>
              </select>
            </div>

            <div className="ca-field">
              <label htmlFor="admin-ca-subject">Subject ID</label>
              <input
                id="admin-ca-subject"
                value={subjectFilter}
                onChange={(event) => setSubjectFilter(event.target.value)}
                placeholder="Filter by subject ID..."
              />
            </div>

            <div className="ca-field">
              <label htmlFor="admin-ca-search">Search records</label>
              <div className="ca-search">
                <Search />
                <input
                  id="admin-ca-search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Student, subject or teacher ID"
                />
              </div>
            </div>

            <button
              type="button"
              className="ca-apply"
              onClick={fetchMarks}
              disabled={loading}
            >
              Apply filters
            </button>
          </div>
        </section>
      </aside>

      {/* RIGHT PANEL (70%): results table with scrollbars */}
      <section className="ca-right">
        <div className="ca-right-head">
          <div>
            <h2>Uploaded Internal Marks</h2>
            <p>
              {filteredRecords.length} matching record(s) ·{" "}
              {semester === ALL ? "All Semesters" : semester}
              {courseId !== "ALL" ? ` · ${courseId}` : ""}
            </p>
          </div>

          <span className="ca-right-tag">INTERNAL MARKS</span>
        </div>

        <div className="ca-right-body">
          {error && (
            <div className="ca-error">
              <AlertCircle />
              {error}
            </div>
          )}

          <div className="ca-table-panel">
            <div className="ca-table-heading">
              <h3>Internal marks register</h3>
              <span>Scroll sideways to see every column</span>
            </div>

            <div className="ca-table-scroll">
              {loading ? (
                <div className="ca-loading">
                  <LoaderCircle className="ca-spin" size={24} />
                  Loading Internal marks...
                </div>
              ) : filteredRecords.length === 0 ? (
                <div className="ca-empty">
                  {loaded ? (
                    <>
                      <ClipboardList />
                      <strong>No Internal marks found</strong>
                      <p>No records match the selected semester and filters.</p>
                    </>
                  ) : (
                    <>
                      <AlertCircle />
                      <strong>Records are not loaded</strong>
                      <p>Try refreshing the page.</p>
                    </>
                  )}
                </div>
              ) : (
                <table className="ca-table">
                  <thead>
                    <tr>
                      <th>Sl. No.</th>
                      <th>Student ID</th>
                      <th>Course</th>
                      <th>Subject ID</th>
                      <th>Teacher ID</th>
                      <th>Semester</th>
                      <th>Internal Marks / 25</th>
                      <th>Upload status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredRecords.map((item, index) => (
                      <tr
                        key={
                          item.marksId ||
                          `${item.studentId}-${item.subjectId}-${index}`
                        }
                      >
                        <td>{index + 1}</td>
                        <td className="ca-student">{item.studentId || "—"}</td>
                        <td>{item.courseId || "—"}</td>
                        <td>{item.subjectId || "—"}</td>
                        <td>{item.teacherId || "—"}</td>
                        <td>
                          <span className="ca-semester">
                            {item._sem || item.semesterId || semester}
                          </span>
                        </td>
                        <td>
                          <span className="ca-mark">
                            {Number(item.totalMarks || 0).toFixed(2)}
                          </span>
                        </td>
                        <td>
                          <span className="ca-uploaded">
                            <CheckCircle2 />
                            Uploaded
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}