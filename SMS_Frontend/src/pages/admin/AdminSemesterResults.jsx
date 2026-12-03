
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Search,
  RefreshCw,
  Eye,
  X,
  GraduationCap,
  BookOpen,
  Award,
  CheckCircle2,
  XCircle,
  AlertCircle,
  LoaderCircle,
  Printer,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Filter,
} from "lucide-react";
import api from "../../services/api";

const failed = (status) => {
  const value = String(status ?? "").trim().toUpperCase();

  return (
    value === "F" ||
    value.startsWith("F(") ||
    value.includes("FAIL")
  );
};

const displayValue = (value) => {
  if (value === null || value === undefined || value === "") {
    return "—";
  }

  return value;
};

const semesterLabel = (value) => {
  const match = String(value ?? "").match(/(\d+)/);

  return match
    ? `Semester ${match[1]}`
    : `Semester ${value ?? ""}`;
};

const getErrorMessage = (error, fallback) => {
  const status = error?.response?.status;

  return (
    error?.response?.data?.message ||
    (status === 401
      ? "Your admin session has expired. Please log in again."
      : status === 403
        ? "Your admin account is not authorised to view semester results."
        : fallback)
  );
};

export default function AdminSemesterResults() {
  const [records, setRecords] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState("ALL");
  const [query, setQuery] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selected, setSelected] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState("");
  const [semester, setSemester] = useState("");

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // =====================================================
  // LOAD STUDENT RESULTS
  // ALL = /admin/results
  // MCA = /admin/results?courseId=MCA
  // BCA = /admin/results?courseId=BCA
  // =====================================================

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const config =
        selectedCourse === "ALL"
          ? {}
          : {
              params: {
                courseId: selectedCourse,
              },
            };

      const response = await api.get("/admin/results", config);
      const data = response?.data;

      const resultRecords = Array.isArray(data)
        ? data
        : Array.isArray(data?.results)
          ? data.results
          : [];

      setRecords(resultRecords);
      setPage(1);
    } catch (err) {
      setRecords([]);

      setError(
        getErrorMessage(
          err,
          "Unable to load student semester results. Please try again."
        )
      );
    } finally {
      setLoading(false);
    }
  }, [selectedCourse]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  // =====================================================
  // SEARCH
  // =====================================================

  const filtered = useMemo(() => {
    const searchText = query.trim().toLowerCase();

    if (!searchText) {
      return records;
    }

    return records.filter((student) =>
      [
        student.studentId,
        student.name,
        student.courseId,
      ].some((value) =>
        String(value ?? "").toLowerCase().includes(searchText)
      )
    );
  }, [records, query]);

  // =====================================================
  // PAGINATION
  // =====================================================

  const totalPages = Math.max(
    1,
    Math.ceil(filtered.length / pageSize)
  );

  const currentPage = Math.min(page, totalPages);

  const pageStart = (currentPage - 1) * pageSize;

  const pagedRecords = filtered.slice(
    pageStart,
    pageStart + pageSize
  );

  const pageNumbers = useMemo(() => {
    if (totalPages <= 7) {
      return Array.from(
        { length: totalPages },
        (_, index) => index + 1
      );
    }

    const wanted = new Set([
      1,
      totalPages,
      currentPage - 1,
      currentPage,
      currentPage + 1,
    ]);

    const numbers = [...wanted]
      .filter((number) => number >= 1 && number <= totalPages)
      .sort((a, b) => a - b);

    const output = [];

    numbers.forEach((number, index) => {
      if (
        index > 0 &&
        number - numbers[index - 1] > 1
      ) {
        output.push("...");
      }

      output.push(number);
    });

    return output;
  }, [totalPages, currentPage]);

  useEffect(() => {
    setPage(1);
  }, [query, pageSize]);

  // =====================================================
  // OPEN INDIVIDUAL STUDENT RESULT
  // =====================================================

  const openStudent = async (student) => {
    setSelected(null);
    setDetailError("");
    setDetailLoading(true);
    setSemester("");

    try {
      const config =
        selectedCourse === "ALL"
          ? {}
          : {
              params: {
                courseId: selectedCourse,
              },
            };

      const response = await api.get(
        `/admin/results/${encodeURIComponent(student.studentId)}`,
        config
      );

      setSelected(response?.data || null);
    } catch (err) {
      setDetailError(
        getErrorMessage(
          err,
          "Unable to load this student's semester result."
        )
      );
    } finally {
      setDetailLoading(false);
    }
  };

  // =====================================================
  // SELECTED SEMESTER DATA
  // =====================================================

  const semesters = Array.isArray(selected?.semesterResults)
    ? selected.semesterResults
    : [];

  const activeSemester =
    semesters.find(
      (item) => String(item.semester) === String(semester)
    ) || semesters[0];

  const subjects = Array.isArray(activeSemester?.subjects)
    ? activeSemester.subjects
    : [];

  const failedCount = subjects.filter((subject) =>
    failed(subject.status)
  ).length;

  const passed = subjects.length > 0 && failedCount === 0;

  const total = subjects.reduce(
    (sum, subject) =>
      sum + (Number(subject.total) || 0),
    0
  );

  // =====================================================
  // CLOSE RESULT POPUP
  // =====================================================

  const closePopup = () => {
    setSelected(null);
    setDetailError("");
    setDetailLoading(false);
    setSemester("");
  };

  // =====================================================
  // UI
  // =====================================================

  return (
    <main className="admin-results-page">
      <style>{`
        .admin-results-page {
          --ar-navy: #202945;
          --ar-navy2: #303b5d;
          --ar-gold: #c19a52;
          --ar-ink: #252c43;
          --ar-muted: #858ba0;

          min-height: 100%;
          padding: 28px;
          background: #f5f7fb;
          color: var(--ar-ink);
          font-family: Inter, "Segoe UI", Arial, sans-serif;
          box-sizing: border-box;
        }

        .admin-results-page * {
          box-sizing: border-box;
        }

        .ar-shell {
          width: 100%;
          max-width: 1250px;
          margin: 0 auto;
        }

        .ar-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          margin-bottom: 22px;
        }

        .ar-back {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          color: #59647c;
          text-decoration: none;
          font-size: 13px;
          font-weight: 800;
        }

        .ar-back:hover {
          color: var(--ar-gold);
        }

        .ar-refresh {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          border: 1px solid #dce2ec;
          border-radius: 10px;
          padding: 10px 14px;
          background: #fff;
          color: var(--ar-navy);
          font-size: 12px;
          font-weight: 800;
          cursor: pointer;
          transition: .2s ease;
        }

        .ar-refresh:hover {
          border-color: var(--ar-gold);
          background: #fffaf0;
        }

        .ar-refresh:disabled {
          opacity: .6;
          cursor: not-allowed;
        }

        .ar-title {
          margin: 0;
          color: var(--ar-navy);
          font-size: 28px;
          font-weight: 900;
          letter-spacing: -.5px;
        }

        .ar-subtitle {
          margin: 7px 0 22px;
          color: var(--ar-muted);
          font-size: 13px;
          line-height: 1.6;
        }

        /* COURSE FILTER */

        .ar-filter-panel {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 18px;
          padding: 17px 19px;
          margin-bottom: 18px;
          border: 1px solid #e5e9f0;
          border-radius: 14px;
          background: #fff;
          box-shadow: 0 7px 22px #20294508;
        }

        .ar-filter-copy {
          display: flex;
          align-items: center;
          gap: 11px;
        }

        .ar-filter-icon {
          width: 40px;
          height: 40px;
          display: grid;
          place-items: center;
          border-radius: 11px;
          background: #f8f0e2;
          color: #a17c3e;
          flex-shrink: 0;
        }

        .ar-filter-copy strong {
          display: block;
          color: var(--ar-navy);
          font-size: 13px;
        }

        .ar-filter-copy small {
          display: block;
          margin-top: 4px;
          color: var(--ar-muted);
          font-size: 11px;
        }

        .ar-course-select {
          min-width: 255px;
          padding: 11px 13px;
          border: 1px solid #dce2ec;
          border-radius: 10px;
          outline: none;
          background: #fff;
          color: var(--ar-navy);
          font-size: 14px;
          font-weight: 750;
          cursor: pointer;
        }

        .ar-course-select:focus {
          border-color: var(--ar-gold);
          box-shadow: 0 0 0 3px #c19a5220;
        }

        /* STATISTICS */

        .ar-stats {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 13px;
          margin-bottom: 18px;
        }

        .ar-stat {
          display: flex;
          align-items: center;
          gap: 13px;
          padding: 17px;
          border: 1px solid #e5e9f0;
          border-radius: 13px;
          background: #fff;
          box-shadow: 0 7px 22px #20294508;
        }

        .ar-stat-icon {
          width: 43px;
          height: 43px;
          display: grid;
          place-items: center;
          flex-shrink: 0;
          border-radius: 12px;
          background: #f7f0e3;
          color: #a17c3e;
        }

        .ar-stat strong {
          display: block;
          color: var(--ar-navy);
          font-size: 21px;
          font-weight: 900;
        }

        .ar-stat small {
          display: block;
          margin-top: 3px;
          color: var(--ar-muted);
          font-size: 10px;
          font-weight: 800;
          letter-spacing: .35px;
        }

        /* STUDENT DIRECTORY */

        .ar-list {
          overflow: hidden;
          border: 1px solid #e5e9f0;
          border-radius: 16px;
          background: #fff;
          box-shadow: 0 8px 25px #2029450a;
        }

        .ar-list-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 14px;
          padding: 18px 20px;
          border-bottom: 1px solid #edf0f5;
        }

        .ar-list-head h2 {
          margin: 0;
          color: var(--ar-navy);
          font-size: 16px;
          font-weight: 850;
        }

        .ar-search {
          display: flex;
          align-items: center;
          gap: 9px;
          width: min(350px, 100%);
          padding: 10px 12px;
          border: 1px solid #e1e5ed;
          border-radius: 10px;
          color: #8790a3;
          background: #fff;
        }

        .ar-search input {
          width: 100%;
          min-width: 0;
          border: 0;
          outline: none;
          background: transparent;
          color: var(--ar-ink);
          font-size: 13px;
        }

        .ar-table-wrap {
          width: 100%;
          overflow-x: auto;
        }

        .ar-table {
          width: 100%;
          min-width: 650px;
          border-collapse: collapse;
        }

        .ar-table th {
          padding: 13px 17px;
          background: #f5f6f9;
          color: #7b8498;
          text-align: left;
          font-size: 10px;
          font-weight: 850;
          letter-spacing: .7px;
          text-transform: uppercase;
        }

        .ar-table td {
          padding: 14px 17px;
          border-top: 1px solid #edf0f5;
          color: #45516a;
          font-size: 13px;
        }

        .ar-table tbody tr:hover {
          background: #fcfbf8;
        }

        .ar-id {
          color: var(--ar-navy) !important;
          font-weight: 850;
        }

        .ar-course-tag {
          display: inline-flex;
          align-items: center;
          padding: 5px 9px;
          border: 1px solid #e9dfca;
          border-radius: 7px;
          background: #fbf6ec;
          color: #92703b;
          font-size: 11px;
          font-weight: 850;
        }

        .ar-view {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 9px 12px;
          border: 0;
          border-radius: 8px;
          background: var(--ar-navy);
          color: white;
          font-size: 11px;
          font-weight: 850;
          cursor: pointer;
          transition: .2s ease;
        }

        .ar-view:hover {
          background: var(--ar-navy2);
          transform: translateY(-1px);
        }

        .ar-empty {
          display: flex;
          align-items: center;
          justify-content: center;
          flex-direction: column;
          gap: 10px;
          min-height: 170px;
          padding: 35px 15px;
          color: #8790a3;
          text-align: center;
          font-size: 13px;
        }

        .ar-error {
          display: flex;
          align-items: flex-start;
          gap: 9px;
          padding: 14px;
          margin-bottom: 16px;
          border: 1px solid #f0c9cd;
          border-radius: 11px;
          background: #fff5f5;
          color: #963c45;
          font-size: 13px;
          line-height: 1.5;
        }

        /* PAGINATION */

        .ar-pagination {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 14px;
          padding: 15px 18px;
          border-top: 1px solid #edf0f5;
        }

        .ar-page-info {
          color: #7c8598;
          font-size: 12px;
        }

        .ar-page-controls {
          display: flex;
          align-items: center;
          gap: 5px;
        }

        .ar-page-button {
          min-width: 32px;
          height: 32px;
          display: grid;
          place-items: center;
          padding: 0 8px;
          border: 1px solid #e1e5ed;
          border-radius: 8px;
          background: #fff;
          color: #536078;
          font-size: 12px;
          font-weight: 750;
          cursor: pointer;
        }

        .ar-page-button.active {
          border-color: var(--ar-navy);
          background: var(--ar-navy);
          color: white;
        }

        .ar-page-button:disabled {
          opacity: .4;
          cursor: not-allowed;
        }

        .ar-page-size {
          padding: 7px 9px;
          border: 1px solid #e1e5ed;
          border-radius: 8px;
          background: white;
          color: var(--ar-navy);
          font-size: 12px;
        }

        /* RESULT POPUP */

        .ar-overlay {
          position: fixed;
          z-index: 1000;
          inset: 0;
          display: grid;
          place-items: center;
          padding: 20px;
          background: #101a31b8;
          backdrop-filter: blur(6px);
        }

        .ar-modal {
          width: min(1080px, 100%);
          max-height: 92vh;
          overflow: auto;
          border-radius: 17px;
          background: #f7f8fb;
          box-shadow: 0 25px 80px #0004;
        }

        .ar-modal-head {
          position: sticky;
          top: 0;
          z-index: 2;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
          padding: 18px 22px;
          background: linear-gradient(110deg, #202945, #303b5d);
          color: white;
        }

        .ar-modal-head h2 {
          margin: 0;
          font-size: 17px;
        }

        .ar-modal-head p {
          margin: 5px 0 0;
          color: #d6deeb;
          font-size: 11px;
        }

        .ar-close {
          display: grid;
          place-items: center;
          flex-shrink: 0;
          padding: 8px;
          border: 1px solid #ffffff55;
          border-radius: 9px;
          background: #ffffff15;
          color: white;
          cursor: pointer;
        }

        .ar-result-body {
          padding: 20px;
        }

        .ar-student-strip {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 12px;
          padding: 15px;
          margin-bottom: 17px;
          border: 1px solid #e4e8ef;
          border-radius: 12px;
          background: white;
        }

        .ar-student-strip small {
          display: block;
          margin-bottom: 4px;
          color: #8a93a5;
          font-size: 10px;
          font-weight: 850;
          text-transform: uppercase;
        }

        .ar-student-strip strong {
          color: var(--ar-navy);
          font-size: 13px;
          overflow-wrap: anywhere;
        }

        .ar-result-controls {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          margin: 15px 0;
        }

        .ar-result-select {
          padding: 9px 12px;
          border: 1px solid #dce2ec;
          border-radius: 9px;
          outline: none;
          background: white;
          color: var(--ar-navy);
          font-size: 13px;
          font-weight: 750;
        }

        .ar-result-table {
          width: 100%;
          min-width: 700px;
          border-collapse: collapse;
          background: white;
        }

        .ar-result-table th {
          padding: 11px 9px;
          background: var(--ar-navy);
          color: white;
          text-align: left;
          font-size: 10px;
          font-weight: 800;
        }

        .ar-result-table td {
          padding: 12px 9px;
          border-bottom: 1px solid #edf0f5;
          color: #46516a;
          font-size: 12px;
        }

        .ar-result-table .num {
          text-align: center;
        }

        .ar-subject-name {
          display: block;
          margin-top: 4px;
          color: #8790a3;
          font-size: 11px;
        }

        .ar-grade {
          display: inline-block;
          padding: 5px 8px;
          border-radius: 7px;
          background: #f7f0e3;
          color: #94703a;
          font-weight: 900;
        }

        .ar-status {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          font-size: 10px;
          font-weight: 900;
          white-space: nowrap;
        }

        .ar-status.pass {
          color: #24704e;
        }

        .ar-status.fail {
          color: #a83f48;
        }

        .ar-summary {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 10px;
          margin-top: 14px;
        }

        .ar-summary-card {
          padding: 13px;
          border: 1px solid #e5e9f0;
          border-radius: 11px;
          background: white;
        }

        .ar-summary-card small {
          display: block;
          color: #8790a3;
          font-size: 10px;
          font-weight: 850;
          text-transform: uppercase;
        }

        .ar-summary-card strong {
          display: block;
          margin-top: 6px;
          color: var(--ar-navy);
          font-size: 20px;
        }

        @media (max-width: 750px) {
          .admin-results-page {
            padding: 20px 14px;
          }

          .ar-filter-panel {
            align-items: stretch;
            flex-direction: column;
          }

          .ar-course-select {
            width: 100%;
            min-width: 0;
          }

          .ar-list-head {
            align-items: stretch;
            flex-direction: column;
          }

          .ar-search {
            width: 100%;
          }

          .ar-pagination {
            align-items: flex-start;
            flex-direction: column;
          }
        }

        @media (max-width: 600px) {
          .ar-top {
            align-items: flex-start;
            flex-direction: column;
          }

          .ar-title {
            font-size: 24px;
          }

          .ar-stats {
            grid-template-columns: 1fr;
          }

          .ar-student-strip {
            grid-template-columns: 1fr;
          }

          .ar-result-controls {
            align-items: flex-start;
            flex-direction: column;
          }

          .ar-summary {
            grid-template-columns: 1fr 1fr;
          }

          .ar-overlay {
            padding: 9px;
          }

          .ar-modal {
            max-height: 95vh;
          }

          .ar-result-body {
            padding: 13px;
          }
        }

        @media print {
          @page {
            size: A4 portrait;
            margin: 12mm;
          }

          body {
            background: #fff !important;
          }

          .admin-results-page {
            display: none !important;
          }

          .ar-overlay {
            position: static;
            display: block;
            padding: 0;
            background: white;
          }

          .ar-modal {
            width: 100%;
            max-height: none;
            overflow: visible;
            box-shadow: none;
          }

          .ar-modal-head {
            position: static;
            background: #202945 !important;
            print-color-adjust: exact;
            -webkit-print-color-adjust: exact;
          }

          .ar-close,
          .ar-result-controls {
            display: none !important;
          }

          .ar-result-body {
            padding: 12px 0;
          }

          .ar-student-strip,
          .ar-summary {
            break-inside: avoid;
          }

          .ar-result-table {
            min-width: 0;
          }

          .ar-result-table th {
            print-color-adjust: exact;
            -webkit-print-color-adjust: exact;
          }

          .ar-result-table th,
          .ar-result-table td {
            padding: 7px 5px;
            font-size: 8px;
          }
        }
      `}</style>

      <div className="ar-shell">
        {/* TOP BAR */}

        <div className="ar-top">
          <Link className="ar-back" to="/admin/students">
            <ArrowLeft size={17} />
            Back to Student Management
          </Link>

          <button
            className="ar-refresh"
            onClick={loadAll}
            disabled={loading}
          >
            <RefreshCw size={15} />
            Refresh Results
          </button>
        </div>

        <h1 className="ar-title">Semester Results</h1>

        <p className="ar-subtitle">
          View and inspect university semester results of students
          across MCA and BCA courses.
        </p>

        {/* COURSE FILTER */}

        <section className="ar-filter-panel">
          <div className="ar-filter-copy">
            <span className="ar-filter-icon">
              <Filter size={20} />
            </span>

            <div>
              <strong>Filter by Course</strong>
              <small>
                Select a course to view its student semester results.
              </small>
            </div>
          </div>

          <select
            className="ar-course-select"
            value={selectedCourse}
            onChange={(event) => {
              setSelectedCourse(event.target.value);
              setQuery("");
              setPage(1);
            }}
            aria-label="Filter semester results by course"
          >
            <option value="ALL">ALL — All Courses</option>
            <option value="MCA">
              MCA — Master of Computer Applications
            </option>
            <option value="BCA">
              BCA — Bachelor of Computer Applications
            </option>
          </select>
        </section>

        {/* STATISTICS */}

        <div className="ar-stats">
          <div className="ar-stat">
            <span className="ar-stat-icon">
              <GraduationCap size={21} />
            </span>

            <div>
              <strong>{records.length}</strong>
              <small>STUDENTS WITH RESULTS</small>
            </div>
          </div>

          <div className="ar-stat">
            <span className="ar-stat-icon">
              <Award size={21} />
            </span>

            <div>
              <strong>{filtered.length}</strong>
              <small>MATCHING STUDENTS</small>
            </div>
          </div>

          <div className="ar-stat">
            <span className="ar-stat-icon">
              <BookOpen size={21} />
            </span>

            <div>
              <strong>
                {records.reduce(
                  (count, record) =>
                    count + (record.semesterResults?.length || 0),
                  0
                )}
              </strong>
              <small>SEMESTER RECORDS</small>
            </div>
          </div>
        </div>

        {error && (
          <div className="ar-error">
            <AlertCircle size={17} />
            <span>{error}</span>
          </div>
        )}

        {/* STUDENT RESULT DIRECTORY */}

        <section className="ar-list">
          <div className="ar-list-head">
            <div>
              <h2>Student Result Directory</h2>
            </div>

            <label className="ar-search">
              <Search size={16} />

              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search by student name or ID..."
              />
            </label>
          </div>

          {loading ? (
            <div className="ar-empty">
              <LoaderCircle size={24} />
              Loading student results...
            </div>
          ) : filtered.length === 0 ? (
            <div className="ar-empty">
              <BookOpen size={25} />
              <strong>No student result records found.</strong>
              <span>
                Try another course or search using a different student ID.
              </span>
            </div>
          ) : (
            <>
              <div className="ar-table-wrap">
                <table className="ar-table">
                  <thead>
                    <tr>
                      <th>Student ID</th>
                      <th>Student Name</th>
                      <th>Course</th>
                      <th>Semesters Available</th>
                      <th>Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {pagedRecords.map((student, index) => (
                      <tr
                        key={student.studentId || `${pageStart}-${index}`}
                      >
                        <td className="ar-id">
                          {displayValue(student.studentId)}
                        </td>

                        <td>
                          {displayValue(student.name)}
                        </td>

                        <td>
                          <span className="ar-course-tag">
                            {displayValue(student.courseId)}
                          </span>
                        </td>

                        <td>
                          {student.semesterResults?.length || 0}
                        </td>

                        <td>
                          <button
                            className="ar-view"
                            onClick={() => openStudent(student)}
                          >
                            <Eye size={14} />
                            View Result
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* PAGINATION */}

              <div className="ar-pagination">
                <div className="ar-page-info">
                  Showing {pageStart + 1}–
                  {Math.min(pageStart + pageSize, filtered.length)} of{" "}
                  {filtered.length} students

                  <select
                    className="ar-page-size"
                    value={pageSize}
                    onChange={(event) =>
                      setPageSize(Number(event.target.value))
                    }
                    aria-label="Rows per page"
                    style={{ marginLeft: 10 }}
                  >
                    <option value={10}>10 / page</option>
                    <option value={20}>20 / page</option>
                    <option value={50}>50 / page</option>
                  </select>
                </div>

                <div className="ar-page-controls">
                  <button
                    className="ar-page-button"
                    onClick={() => setPage(1)}
                    disabled={currentPage === 1}
                    aria-label="First page"
                  >
                    <ChevronsLeft size={15} />
                  </button>

                  <button
                    className="ar-page-button"
                    onClick={() =>
                      setPage((previous) => Math.max(1, previous - 1))
                    }
                    disabled={currentPage === 1}
                    aria-label="Previous page"
                  >
                    <ChevronLeft size={15} />
                  </button>

                  {pageNumbers.map((number, index) =>
                    number === "..." ? (
                      <span
                        key={`ellipsis-${index}`}
                        style={{ padding: "0 4px", color: "#8790a3" }}
                      >
                        …
                      </span>
                    ) : (
                      <button
                        key={number}
                        className={`ar-page-button ${
                          currentPage === number ? "active" : ""
                        }`}
                        onClick={() => setPage(number)}
                      >
                        {number}
                      </button>
                    )
                  )}

                  <button
                    className="ar-page-button"
                    onClick={() =>
                      setPage((previous) =>
                        Math.min(totalPages, previous + 1)
                      )
                    }
                    disabled={currentPage === totalPages}
                    aria-label="Next page"
                  >
                    <ChevronRight size={15} />
                  </button>

                  <button
                    className="ar-page-button"
                    onClick={() => setPage(totalPages)}
                    disabled={currentPage === totalPages}
                    aria-label="Last page"
                  >
                    <ChevronsRight size={15} />
                  </button>
                </div>
              </div>
            </>
          )}
        </section>
      </div>

      {/* INDIVIDUAL STUDENT RESULT POPUP */}

      {(detailLoading || selected || detailError) && (
        <div
          className="ar-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closePopup();
            }
          }}
        >
          <section
            className="ar-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Student semester result"
          >
            <header className="ar-modal-head">
              <div>
                <h2>Student Semester Result</h2>
                <p>
                  Individual university academic performance record
                </p>
              </div>

              <button
                className="ar-close"
                onClick={closePopup}
                aria-label="Close result"
              >
                <X size={18} />
              </button>
            </header>

            {detailLoading ? (
              <div className="ar-empty">
                <LoaderCircle size={25} />
                Loading student's result...
              </div>
            ) : detailError ? (
              <div className="ar-result-body">
                <div className="ar-error">
                  <AlertCircle size={17} />
                  <span>{detailError}</span>
                </div>
              </div>
            ) : (
              selected && (
                <div className="ar-result-body">
                  <div className="ar-student-strip">
                    <div>
                      <small>Student Name</small>
                      <strong>{displayValue(selected.name)}</strong>
                    </div>

                    <div>
                      <small>Student ID</small>
                      <strong>{displayValue(selected.studentId)}</strong>
                    </div>

                    <div>
                      <small>Course</small>
                      <strong>{displayValue(selected.courseId)}</strong>
                    </div>

                    <div>
                      <small>University Roll Number</small>
                      <strong>
                        {displayValue(selected.universityRollNo)}
                      </strong>
                    </div>

                    <div>
                      <small>Registration Number</small>
                      <strong>
                        {displayValue(selected.universityRegistrationNo)}
                      </strong>
                    </div>
                  </div>

                  <div className="ar-result-controls">
                    <strong
                      style={{
                        color: "#202945",
                        fontSize: 14,
                      }}
                    >
                      Subject-wise Marks
                    </strong>

                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 9,
                        flexWrap: "wrap",
                      }}
                    >
                      <select
                        className="ar-result-select"
                        value={
                          semester ||
                          String(semesters[0]?.semester ?? "")
                        }
                        onChange={(event) =>
                          setSemester(event.target.value)
                        }
                        disabled={semesters.length === 0}
                      >
                        {semesters.map((item, index) => (
                          <option
                            key={`${item.semester}-${index}`}
                            value={item.semester}
                          >
                            {semesterLabel(item.semester)}
                          </option>
                        ))}
                      </select>

                      <button
                        className="ar-refresh"
                        onClick={() => window.print()}
                        disabled={!activeSemester}
                      >
                        <Printer size={14} />
                        Print / Save PDF
                      </button>
                    </div>
                  </div>

                  {activeSemester ? (
                    <>
                      <div className="ar-table-wrap">
                        <table className="ar-result-table">
                          <thead>
                            <tr>
                              <th>Subject Code / Name</th>
                              <th className="num">Theory</th>
                              <th className="num">Practical</th>
                              <th className="num">CA</th>
                              <th className="num">Total</th>
                              <th className="num">Grade</th>
                              <th>Status</th>
                            </tr>
                          </thead>

                          <tbody>
                            {subjects.map((subject, index) => {
                              const isFailed = failed(subject.status);

                              return (
                                <tr
                                  key={`${subject.subjectId || "subject"}-${index}`}
                                >
                                  <td>
                                    <strong>
                                      {displayValue(subject.subjectId)}
                                    </strong>

                                    <span className="ar-subject-name">
                                      {displayValue(subject.subjectName)}
                                    </span>
                                  </td>

                                  <td className="num">
                                    {displayValue(subject.theory)}
                                  </td>

                                  <td className="num">
                                    {displayValue(subject.practical)}
                                  </td>

                                  <td className="num">
                                    {displayValue(subject.ca)}
                                  </td>

                                  <td className="num">
                                    <strong>
                                      {displayValue(subject.total)}
                                    </strong>
                                  </td>

                                  <td className="num">
                                    <span className="ar-grade">
                                      {displayValue(subject.grade)}
                                    </span>
                                  </td>

                                  <td>
                                    <span
                                      className={`ar-status ${
                                        isFailed ? "fail" : "pass"
                                      }`}
                                    >
                                      {isFailed ? (
                                        <XCircle size={13} />
                                      ) : (
                                        <CheckCircle2 size={13} />
                                      )}

                                      {isFailed
                                        ? "NOT PASSED"
                                        : "PASSED"}
                                    </span>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>

                      <div className="ar-summary">
                        <div className="ar-summary-card">
                          <small>Semester SGPA</small>
                          <strong>
                            {activeSemester.sgpa == null
                              ? "—"
                              : Number(activeSemester.sgpa).toFixed(2)}
                          </strong>
                        </div>

                        <div className="ar-summary-card">
                          <small>Total Marks</small>
                          <strong>{total}</strong>
                        </div>

                        <div className="ar-summary-card">
                          <small>Overall Result</small>
                          <strong
                            style={{
                              fontSize: 14,
                              color: passed ? "#24704e" : "#a83f48",
                            }}
                          >
                            {passed ? "PASSED" : "NOT PASSED"}
                          </strong>
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="ar-empty">
                      No semester results available for this student.
                    </div>
                  )}
                </div>
              )
            )}
          </section>
        </div>
      )}
    </main>
  );
}
