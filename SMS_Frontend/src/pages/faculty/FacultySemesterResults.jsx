
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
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

const text = (value) =>
  value === null || value === undefined || value === ""
    ? "—"
    : value;

const semesterLabel = (value) => {
  const match = String(value ?? "").match(/(\d+)/);

  return match
    ? `Semester ${match[1]}`
    : `Semester ${value ?? ""}`;
};

export default function FacultySemesterResults() {
  const [records, setRecords] = useState([]);
  const [query, setQuery] = useState("");

  // ALL is the default selection.
  const [selectedCourse, setSelectedCourse] = useState("ALL");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selected, setSelected] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState("");

  const [semester, setSemester] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const tableScrollRef = useRef(null);

  // ================= API CONFIGURATION =================

  // ALL: no courseId parameter.
  // MCA/BCA: send the selected courseId parameter.
  const getCourseConfig = useCallback(() => {
    if (selectedCourse === "ALL") {
      return {};
    }

    return {
      params: {
        courseId: selectedCourse,
      },
    };
  }, [selectedCourse]);

  // ================= LOAD STUDENT RESULTS =================

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get(
        "/faculty/results",
        getCourseConfig()
      );

      const data = response?.data;

      setRecords(
        Array.isArray(data)
          ? data
          : Array.isArray(data?.results)
            ? data.results
            : []
      );
    } catch (err) {
      const code = err?.response?.status;

      setError(
        err?.response?.data?.message ||
          (code === 403
            ? "Your faculty account is not authorised to view semester results."
            : code === 401
              ? "Your session has expired. Please log in again."
              : "Unable to load student results. Please try again.")
      );

      setRecords([]);
    } finally {
      setLoading(false);
    }
  }, [getCourseConfig]);

  useEffect(() => {
    setPage(1);
    loadAll();
  }, [loadAll]);

  // ================= SEARCH =================

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();

    if (!q) {
      return records;
    }

    return records.filter((r) =>
      [r.studentId, r.name].some((value) =>
        String(value ?? "").toLowerCase().includes(q)
      )
    );
  }, [records, query]);

  // ================= PAGINATION =================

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

  const pageNumbers = (() => {
    if (totalPages <= 7) {
      return Array.from(
        { length: totalPages },
        (_, i) => i + 1
      );
    }

    const wanted = new Set([
      1,
      totalPages,
      currentPage - 1,
      currentPage,
      currentPage + 1,
    ]);

    const nums = [...wanted]
      .filter((n) => n >= 1 && n <= totalPages)
      .sort((a, b) => a - b);

    const out = [];

    nums.forEach((n, i) => {
      if (i > 0 && n - nums[i - 1] > 1) {
        out.push("…");
      }

      out.push(n);
    });

    return out;
  })();

  useEffect(() => {
    if (tableScrollRef.current) {
      tableScrollRef.current.scrollTop = 0;
    }
  }, [currentPage, pageSize, query]);

  // ================= CLOSE POPUP =================

  const closePopup = () => {
    setSelected(null);
    setDetailError("");
    setDetailLoading(false);
    setSemester("");
  };

  // ================= OPEN INDIVIDUAL RESULT =================

  const openStudent = async (student) => {
    setSelected(null);
    setDetailError("");
    setDetailLoading(true);
    setSemester("");

    try {
      const response = await api.get(
        `/faculty/results/${encodeURIComponent(student.studentId)}`,
        getCourseConfig()
      );

      const resultData = response?.data || null;

      // Preserve course information from the directory record
      // if the individual-result API does not return courseId.
      setSelected(
        resultData
          ? {
              ...resultData,
              courseId:
                resultData.courseId || student.courseId || "",
            }
          : null
      );
    } catch (err) {
      setDetailError(
        err?.response?.data?.message ||
          "Unable to load this student's result."
      );
    } finally {
      setDetailLoading(false);
    }
  };

  // ================= SELECTED SEMESTER DATA =================

  const semesters = Array.isArray(selected?.semesterResults)
    ? selected.semesterResults
    : [];

  const activeSemester =
    semesters.find(
      (s) => String(s.semester) === String(semester)
    ) || semesters[0];

  const subjects = Array.isArray(activeSemester?.subjects)
    ? activeSemester.subjects
    : [];

  const failedCount = subjects.filter((s) =>
    failed(s.status)
  ).length;

  const passed = subjects.length > 0 && failedCount === 0;

  const total = subjects.reduce(
    (sum, subject) =>
      sum + (Number(subject.total) || 0),
    0
  );

  // Optional student details are displayed only if the API provides them.
  const universityRoll = selected?.universityRollNo;
  const registrationNo = selected?.universityRegistrationNo;

  // ================= COURSE / DEPARTMENT LABEL =================

  const displayedCourse =
    selected?.courseId ||
    (selectedCourse === "ALL" ? "" : selectedCourse);

  const displayedDepartment =
    displayedCourse === "BCA"
      ? "Bachelor of Computer Applications"
      : displayedCourse === "MCA"
        ? "Master of Computer Applications"
        : "Computer Applications";

  // ================= HANDLE COURSE CHANGE =================

  const handleCourseChange = (event) => {
    const course = event.target.value;

    setSelectedCourse(course);
    setPage(1);
    setQuery("");
    closePopup();
  };

  return (
    <main className="faculty-results-page">
      <style>{`
        .faculty-results-page {
          --navy: #202945;
          --navy2: #303b5d;
          --gold: #c19a52;
          --ink: #252c43;
          --muted: #858ba0;

          min-height: 100%;
          padding: 28px;
          background: #f5f7fb;
          color: var(--ink);
          font-family: Inter, "Segoe UI", Arial, sans-serif;
          box-sizing: border-box;
        }

        .faculty-results-page * {
          box-sizing: border-box;
        }

        .fr-shell {
          width: 100%;
          max-width: 1180px;
          margin: auto;
        }

        .fr-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          margin-bottom: 22px;
        }

        .fr-back {
          display: flex;
          align-items: center;
          gap: 8px;
          color: #59647c;
          text-decoration: none;
          font-size: 13px;
          font-weight: 800;
        }

        .fr-back:hover {
          color: var(--gold);
        }

        .fr-refresh,
        .fr-print {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          border: 1px solid #dce2ec;
          border-radius: 10px;
          padding: 10px 14px;
          background: #fff;
          color: var(--navy);
          font-weight: 800;
          cursor: pointer;
          transition: 0.2s ease;
        }

        .fr-refresh:hover,
        .fr-print:hover {
          border-color: var(--gold);
          background: #fbf7ef;
        }

        .fr-refresh:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        /* ================= COLLEGE HEADER ================= */

        .fr-college-heading {
          position: relative;
          width: 100%;
          margin-bottom: 24px;
          padding: 23px 18px 20px;
          text-align: center;
          background: #fff;
          border: 1px solid #dfe3eb;
          border-top: 5px solid var(--navy);
          border-bottom: 3px solid var(--gold);
          border-radius: 13px;
          box-shadow: 0 7px 22px #2029450a;
        }

        .fr-college-heading h1 {
          margin: 0;
          color: var(--navy);
          font-size: 25px;
          line-height: 1.3;
          font-weight: 900;
          letter-spacing: 1px;
          text-transform: uppercase;
        }

        .fr-college-heading h2 {
          margin: 7px 0 0;
          color: var(--navy2);
          font-size: 15px;
          font-weight: 750;
        }

        .fr-college-heading p {
          margin: 10px 0 0;
          color: #92713d;
          font-size: 11px;
          font-weight: 900;
          letter-spacing: 2px;
          text-transform: uppercase;
        }

        .fr-college-divider {
          width: 75px;
          height: 2px;
          margin: 13px auto 0;
          background: var(--gold);
        }

        .fr-title {
          margin: 0;
          color: var(--navy);
          font-size: 27px;
          font-weight: 900;
        }

        .fr-sub {
          margin: 6px 0 22px;
          color: var(--muted);
          font-size: 13px;
        }

        /* ================= STAT CARDS ================= */

        .fr-stats {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 13px;
          margin-bottom: 18px;
        }

        .fr-stat {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 17px;
          border: 1px solid #e5e9f0;
          border-radius: 13px;
          background: #fff;
        }

        .fr-stat-icon {
          width: 42px;
          height: 42px;
          display: grid;
          place-items: center;
          flex-shrink: 0;
          border-radius: 12px;
          background: #f7f0e3;
          color: #a17c3e;
        }

        .fr-stat strong {
          display: block;
          color: var(--navy);
          font-size: 20px;
        }

        .fr-stat small {
          color: var(--muted);
          font-size: 10px;
          font-weight: 700;
        }

        /* ================= STUDENT DIRECTORY ================= */

        .fr-list {
          overflow: hidden;
          border: 1px solid #e5e9f0;
          border-radius: 16px;
          background: #fff;
          box-shadow: 0 8px 25px #2029450a;
        }

        .fr-list-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding: 18px 20px;
          border-bottom: 1px solid #edf0f5;
        }

        .fr-list-head h2 {
          margin: 0;
          color: var(--navy);
          font-size: 15px;
        }

        .fr-search {
          display: flex;
          align-items: center;
          gap: 8px;
          width: 100%;
          max-width: 330px;
          padding: 10px 12px;
          border: 1px solid #e1e5ed;
          border-radius: 10px;
          color: #8790a3;
        }

        .fr-search:focus-within {
          border-color: var(--gold);
          box-shadow: 0 0 0 3px #c19a5218;
        }

        .fr-search input {
          width: 100%;
          border: 0;
          outline: 0;
          background: transparent;
          color: var(--ink);
          font-size: 12px;
        }

        .fr-course-filter {
          display: flex;
          flex-direction: column;
          gap: 9px;
          width: 100%;
        }

        .fr-course-filter span {
          color: #202945;
          font-size: 15px;
          font-weight: 900;
          letter-spacing: .4px;
        }

        .fr-course-filter select {
          width: 100%;
          min-height: 52px;
          padding: 12px 15px;
          border: 2px solid #c19a52;
          border-radius: 11px;
          outline: none;
          background: #fff;
          color: #202945;
          font-family: inherit;
          font-size: 16px;
          font-weight: 850;
          cursor: pointer;
        }

        .fr-course-filter select:focus {
          border-color: #8b672c;
          box-shadow: 0 0 0 4px #c19a5228;
        }

        .fr-course-filter select option {
          font-size: 25px;
          font-weight: 700;
        }

        .fr-table-wrap {
          width: 100%;
          overflow-x: auto;
        }

        .fr-table {
          width: 100%;
          min-width: 550px;
          border-collapse: collapse;
        }

        .fr-table th {
          padding: 13px 17px;
          background: #f5f6f9;
          color: #7b8498;
          text-align: left;
          font-size: 9px;
          letter-spacing: 0.8px;
          text-transform: uppercase;
        }

        .fr-table td {
          padding: 14px 17px;
          border-top: 1px solid #edf0f5;
          color: #45516a;
          font-size: 12px;
        }

        .fr-table tbody tr:hover {
          background: #fafbfe;
        }

        .fr-id {
          color: var(--navy) !important;
          font-weight: 850;
        }

        .fr-view {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          padding: 8px 11px;
          border: 0;
          border-radius: 8px;
          background: var(--navy);
          color: white;
          font-size: 10px;
          font-weight: 800;
          cursor: pointer;
          transition: 0.2s ease;
        }

        .fr-view:hover {
          background: #3b496e;
          transform: translateY(-1px);
        }

        .fr-empty {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 10px;
          padding: 42px 15px;
          text-align: center;
          color: #8790a3;
          font-size: 12px;
        }

        .fr-error {
          display: flex;
          align-items: flex-start;
          gap: 9px;
          padding: 14px;
          border: 1px solid #f0c9cd;
          border-radius: 11px;
          background: #fff5f5;
          color: #963c45;
          font-size: 12px;
        }

        /* ================= RESULT POPUP ================= */

        .fr-overlay {
          position: fixed;
          z-index: 1000;
          inset: 0;
          display: grid;
          place-items: center;
          padding: 20px;
          background: #101a31b8;
          backdrop-filter: blur(6px);
        }

        .fr-modal {
          width: min(1050px, 100%);
          max-height: 92vh;
          overflow: auto;
          border-radius: 17px;
          background: #f7f8fb;
          box-shadow: 0 25px 80px #0004;
        }

        .fr-modal-head {
          position: sticky;
          top: 0;
          z-index: 2;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          padding: 18px 22px;
          background: linear-gradient(110deg, #202945, #303b5d);
          color: white;
        }

        .fr-modal-head h2 {
          margin: 0;
          font-size: 17px;
        }

        .fr-modal-head p {
          margin: 5px 0 0;
          color: #d6deeb;
          font-size: 11px;
        }

        .fr-close {
          display: grid;
          place-items: center;
          flex-shrink: 0;
          border: 1px solid #ffffff55;
          border-radius: 9px;
          background: #ffffff15;
          color: white;
          padding: 8px;
          cursor: pointer;
        }

        .fr-close:hover {
          background: #ffffff30;
        }

        .fr-result-body {
          padding: 20px;
        }

        /* ================= PRINTABLE MARKSHEET ================= */

        .fr-print-sheet {
          padding: 20px;
          border: 1px solid #cbd1dc;
          border-radius: 10px;
          background: #fff;
          color: #202945;
        }

        .fr-print-college {
          padding: 15px 10px 13px;
          text-align: center;
          border: 2px solid #202945;
          border-bottom: 4px double #c19a52;
        }

        .fr-print-college h1 {
          margin: 0;
          color: #202945;
          font-size: 21px;
          font-weight: 900;
          letter-spacing: 0.7px;
          text-transform: uppercase;
        }

        .fr-print-college h2 {
          margin: 7px 0 0;
          color: #303b5d;
          font-size: 13px;
          font-weight: 800;
        }

        .fr-print-college p {
          margin: 10px 0 0;
          color: #92713d;
          font-size: 10px;
          font-weight: 900;
          letter-spacing: 1.5px;
          text-transform: uppercase;
        }

        .fr-print-title {
          margin: 15px 0;
          padding: 10px;
          border: 1px solid #aeb7c6;
          background: #f0f2f6;
          color: #202945;
          text-align: center;
          font-size: 14px;
          font-weight: 900;
          letter-spacing: 1px;
          text-transform: uppercase;
        }

        .fr-print-student-details {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          border-top: 1px solid #aeb7c6;
          border-left: 1px solid #aeb7c6;
          margin-bottom: 17px;
        }

        .fr-print-detail {
          min-height: 48px;
          padding: 8px 10px;
          border-right: 1px solid #aeb7c6;
          border-bottom: 1px solid #aeb7c6;
        }

        .fr-print-detail small {
          display: block;
          margin-bottom: 5px;
          color: #68738a;
          font-size: 8px;
          font-weight: 900;
          letter-spacing: 0.6px;
          text-transform: uppercase;
        }

        .fr-print-detail strong {
          display: block;
          color: #202945;
          font-size: 11px;
          font-weight: 800;
          overflow-wrap: anywhere;
        }

        .fr-print-semester {
          margin: 0 0 9px;
          color: #202945;
          font-size: 12px;
          font-weight: 900;
          text-transform: uppercase;
        }

        /* ================= MARKS TABLE ================= */

        .fr-result-table {
          width: 100%;
          min-width: 0;
          border-collapse: collapse;
          table-layout: fixed;
          background: #fff;
          border: 1px solid #8e98aa;
        }

        .fr-result-table th {
          padding: 10px 5px;
          border: 1px solid #8e98aa;
          background: #202945;
          color: #fff;
          text-align: center;
          font-size: 9px;
          font-weight: 900;
          line-height: 1.3;
          overflow-wrap: anywhere;
        }

        .fr-result-table td {
          padding: 10px 5px;
          border: 1px solid #aeb7c6;
          color: #30394c;
          text-align: center;
          font-size: 10px;
          overflow-wrap: anywhere;
        }

        .fr-result-table tbody tr:nth-child(even) {
          background: #f7f8fb;
        }

        .fr-result-table .subject-name {
          text-align: left;
          font-weight: 750;
        }

        .fr-result-table .subject-code {
          font-weight: 850;
          color: #202945;
        }

        .fr-result-table .num {
          text-align: center;
          font-variant-numeric: tabular-nums;
        }

        .fr-grade {
          display: inline-block;
          padding: 4px 6px;
          border: 1px solid #d9c69f;
          border-radius: 5px;
          background: #f7f0e3;
          color: #795c2e;
          font-weight: 900;
        }

        .fr-status {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 4px;
          font-size: 9px;
          font-weight: 900;
          white-space: nowrap;
        }

        .fr-status.pass {
          color: #24704e;
        }

        .fr-status.fail {
          color: #a83f48;
        }

        /* ================= RESULT SUMMARY ================= */

        .fr-summary {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 9px;
          margin-top: 15px;
        }

        .fr-summary div {
          min-height: 70px;
          padding: 12px;
          border: 1px solid #aeb7c6;
          background: #f8f9fb;
          text-align: center;
        }

        .fr-summary small {
          display: block;
          color: #68738a;
          font-size: 8px;
          font-weight: 900;
          letter-spacing: 0.5px;
          text-transform: uppercase;
        }

        .fr-summary strong {
          display: block;
          margin-top: 7px;
          color: #202945;
          font-size: 18px;
          font-weight: 900;
        }

        .fr-summary .result-pass {
          color: #24704e;
          font-size: 13px;
        }

        .fr-summary .result-fail {
          color: #a83f48;
          font-size: 13px;
        }

        .fr-print-footer {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          gap: 20px;
          margin-top: 45px;
          padding-top: 12px;
        }

        .fr-print-footer p {
          margin: 0;
          color: #59647c;
          font-size: 9px;
        }

        .fr-signature {
          width: 170px;
          padding-top: 7px;
          border-top: 1px solid #59647c;
          color: #303b5d;
          text-align: center;
          font-size: 9px;
          font-weight: 800;
        }

        /* ================= POPUP CONTROLS ================= */

        .fr-student-strip {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 12px;
          padding: 15px;
          border: 1px solid #e4e8ef;
          border-radius: 12px;
          background: white;
          margin-bottom: 17px;
        }

        .fr-student-strip small {
          display: block;
          margin-bottom: 4px;
          color: #8a93a5;
          font-size: 9px;
          font-weight: 850;
          text-transform: uppercase;
        }

        .fr-student-strip strong {
          color: var(--navy);
          font-size: 12px;
        }

        .fr-result-controls {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          margin: 15px 0;
        }

        .fr-select {
          max-width: 100%;
          padding: 9px 12px;
          border: 1px solid #dce2ec;
          border-radius: 9px;
          background: white;
          color: var(--navy);
          font-weight: 750;
        }

        /* ================= RESPONSIVE ================= */

        @media (max-width: 650px) {
          .faculty-results-page {
            padding: 18px 12px;
          }

          .fr-top {
            align-items: flex-start;
            flex-direction: column;
          }

          .fr-college-heading {
            padding: 18px 12px;
          }

          .fr-college-heading h1 {
            font-size: 20px;
          }

          .fr-college-heading h2 {
            font-size: 13px;
          }

          .fr-stats {
            grid-template-columns: 1fr;
          }

          .fr-list-head {
            align-items: flex-start;
            flex-direction: column;
          }

          .fr-search {
            max-width: none;
          }

          .fr-student-strip {
            grid-template-columns: 1fr 1fr;
          }

          .fr-result-controls {
            align-items: flex-start;
            flex-direction: column;
          }

          .fr-result-table {
            min-width: 650px;
            table-layout: auto;
          }

          .fr-summary {
            grid-template-columns: 1fr 1fr;
          }

          .fr-print-sheet {
            padding: 10px;
          }
        }

        /* ================= PRINT ================= */

        @media print {
          @page {
            size: A4 portrait;
            margin: 10mm;
          }

          html,
          body {
            width: 100% !important;
            min-height: 0 !important;
            margin: 0 !important;
            padding: 0 !important;
            background: #fff !important;
          }

          body * {
            visibility: hidden !important;
          }

          .faculty-results-page {
            display: block !important;
            width: 100% !important;
            min-height: 0 !important;
            margin: 0 !important;
            padding: 0 !important;
            background: #fff !important;
          }

          .fr-overlay,
          .fr-overlay * {
            visibility: visible !important;
          }

          .fr-overlay {
            position: absolute !important;
            inset: 0 !important;
            display: block !important;
            width: 100% !important;
            height: auto !important;
            padding: 0 !important;
            margin: 0 !important;
            overflow: visible !important;
            background: #fff !important;
            backdrop-filter: none !important;
          }

          .fr-modal {
            display: block !important;
            width: 100% !important;
            max-width: none !important;
            max-height: none !important;
            margin: 0 !important;
            padding: 0 !important;
            overflow: visible !important;
            border: 0 !important;
            border-radius: 0 !important;
            background: #fff !important;
            box-shadow: none !important;
          }

          .fr-modal-head,
          .fr-close,
          .fr-result-controls,
          .fr-student-strip {
            display: none !important;
          }

          .fr-result-body {
            display: block !important;
            width: 100% !important;
            margin: 0 !important;
            padding: 0 !important;
          }

          .fr-print-sheet {
            display: block !important;
            width: 100% !important;
            margin: 0 !important;
            padding: 0 !important;
            border: 0 !important;
            border-radius: 0 !important;
            background: #fff !important;
            box-shadow: none !important;
          }

          .fr-print-college {
            border: 2px solid #202945 !important;
            border-bottom: 4px double #c19a52 !important;
            print-color-adjust: exact !important;
            -webkit-print-color-adjust: exact !important;
          }

          .fr-print-title {
            background: #f0f2f6 !important;
            print-color-adjust: exact !important;
            -webkit-print-color-adjust: exact !important;
          }

          .fr-print-student-details {
            break-inside: avoid;
          }

          .fr-result-table {
            width: 100% !important;
            min-width: 0 !important;
            table-layout: fixed !important;
            border-collapse: collapse !important;
          }

          .fr-result-table th {
            padding: 7px 3px !important;
            background: #202945 !important;
            color: #fff !important;
            border: 1px solid #667085 !important;
            font-size: 7px !important;
            print-color-adjust: exact !important;
            -webkit-print-color-adjust: exact !important;
          }

          .fr-result-table td {
            padding: 7px 3px !important;
            border: 1px solid #aeb7c6 !important;
            font-size: 8px !important;
            color: #202945 !important;
          }

          .fr-result-table tbody tr:nth-child(even) {
            background: #f7f8fb !important;
            print-color-adjust: exact !important;
            -webkit-print-color-adjust: exact !important;
          }

          .fr-grade {
            background: #f7f0e3 !important;
            print-color-adjust: exact !important;
            -webkit-print-color-adjust: exact !important;
          }

          .fr-summary {
            break-inside: avoid;
          }

          .fr-summary div {
            background: #f8f9fb !important;
            border: 1px solid #aeb7c6 !important;
            print-color-adjust: exact !important;
            -webkit-print-color-adjust: exact !important;
          }

          .fr-print-footer {
            break-inside: avoid;
          }

          .fr-print-college,
          .fr-print-title,
          .fr-print-student-details,
          .fr-result-table,
          .fr-summary {
            page-break-inside: avoid;
          }
        }

        /* ================= UI UPGRADE ================= */

        @keyframes fr-fade {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes fr-pop {
          from {
            opacity: 0;
            transform: scale(0.94) translateY(14px);
          }
          to {
            opacity: 1;
            transform: none;
          }
        }

        @media screen {
          .faculty-results-page {
            --fr-s: 1.5;
            --navy: #202945;
            --navy2: #2f3b63;
            --gold: #c19a52;
            --gold-dark: #7a5416;
            --ink: #44506a;
            --muted: #44506a;
            --head: #141d38;
            --line: #b4bdd0;
            --green: #1b6b45;
            --red: #a3222f;

            color: var(--ink);
            font-weight: 500;

            background:
              radial-gradient(circle at 6% 0%, rgba(193,154,82,.28), transparent 32%),
              radial-gradient(circle at 100% 18%, rgba(47,59,99,.13), transparent 36%),
              radial-gradient(rgba(32,41,69,.07) 1px, transparent 1px),
              linear-gradient(180deg, #fcf6e9 0%, #f4ecda 55%, #eee5d0 100%);

            background-size: auto, auto, 22px 22px, auto;
          }

          .faculty-results-page,
          .faculty-results-page button,
          .faculty-results-page input,
          .faculty-results-page select {
            font-family: Inter, "Segoe UI", Roboto, Arial, sans-serif;
          }

          .fr-back {
            color: var(--head);
            font-weight: 800;
          }

          .fr-back:hover {
            color: var(--gold-dark);
          }

          .fr-refresh,
          .fr-print {
            border: 2px solid var(--gold);
            background: #fff;
            color: var(--head);
            font-weight: 800;
            box-shadow: 0 4px 12px rgba(32,41,69,.14);
          }

          .fr-refresh:hover,
          .fr-print:hover {
            background: #fff3d9;
            border-color: var(--gold);
            box-shadow: 0 8px 20px rgba(32,41,69,.2);
          }

          .fr-college-heading {
            background: #fff;
            border: 2px solid var(--line);
            border-top: 6px solid var(--navy);
            border-bottom: 4px solid var(--gold);
            box-shadow: 0 12px 30px rgba(32,41,69,.16);
          }

          .fr-college-heading h1 {
            color: var(--navy);
            font-weight: 900;
          }

          .fr-college-heading h2 {
            color: var(--head);
            font-weight: 800;
          }

          .fr-college-heading p {
            color: var(--gold-dark);
            font-weight: 900;
          }

          .fr-college-divider {
            background: var(--gold);
          }

          .fr-title {
            color: var(--head);
            font-weight: 850;
          }

          .fr-sub {
            color: var(--ink);
            font-weight: 600;
          }

          .fr-stat {
            background: #fff;
            border: 2px solid var(--line);
            box-shadow: 0 8px 20px rgba(32,41,69,.12);
          }

          .fr-stat-icon {
            background: #fbf1dc;
            border: 1.5px solid var(--gold);
            color: var(--gold-dark);
          }

          .fr-stat strong {
            color: var(--head);
            font-weight: 900;
          }

          .fr-stat small {
            color: var(--ink);
            font-weight: 800;
          }

          .fr-list {
            background: #fff;
            border: 2px solid var(--line);
            box-shadow: 0 14px 34px rgba(32,41,69,.16);
          }

          .fr-list-head {
            background: #fffaf0;
            border-bottom: 2px solid var(--line);
          }

          .fr-list-head h2 {
            color: var(--head);
            font-weight: 850;
          }

          .fr-search {
            background: #fff;
            border: 2px solid var(--gold);
            color: var(--ink);
          }

          .fr-search input {
            color: var(--head);
            font-weight: 600;
          }

          .fr-search input::placeholder {
            color: #5b667f;
            opacity: 1;
          }

          .fr-table th {
            background: #e7ebf5;
            color: var(--head);
            font-weight: 900;
            border-bottom: 2px solid var(--line);
          }

          .fr-table td {
            color: var(--ink);
            font-weight: 600;
            border-top: 1.5px solid #cdd4e2;
          }

          .fr-table tbody tr:hover {
            background: #fff6e2;
          }

          .fr-id {
            color: var(--head) !important;
            font-weight: 900;
          }

          .fr-view {
            background: var(--navy);
            color: #fff;
            font-weight: 800;
            box-shadow: 0 4px 10px rgba(32,41,69,.25);
          }

          .fr-view:hover {
            background: #3b4977;
          }

          .fr-empty {
            color: var(--ink);
            font-weight: 600;
          }

          .fr-error {
            background: #fff0f1;
            border: 2px solid #d99aa1;
            color: #8a1f2b;
            font-weight: 700;
          }

          .fr-overlay {
            background: rgba(16,26,49,.72);
            animation: fr-fade .22s ease-out both;
          }

          .fr-modal {
            background: #fbf6ea;
            border: 2px solid var(--navy);
            box-shadow: 0 30px 90px rgba(16,26,49,.5);
            animation: fr-pop .28s cubic-bezier(.2,.8,.2,1) both;
          }

          .fr-modal-head {
            background: linear-gradient(110deg, #2b3762, #3b4977);
            border-bottom: 3px solid var(--gold);
          }

          .fr-modal-head h2 {
            color: #fff;
            font-weight: 850;
          }

          .fr-modal-head p {
            color: #f1f4fb;
            font-weight: 600;
          }

          .fr-close {
            border: 2px solid rgba(255,255,255,.65);
            background: rgba(255,255,255,.14);
          }

          .fr-close:hover {
            background: rgba(255,255,255,.3);
          }

          .fr-student-strip {
            background: #fff;
            border: 2px solid var(--line);
            box-shadow: 0 6px 16px rgba(32,41,69,.1);
          }

          .fr-student-strip small {
            color: var(--ink);
            font-weight: 900;
          }

          .fr-student-strip strong {
            color: var(--head);
            font-weight: 800;
          }

          .fr-result-controls > strong {
            color: var(--head) !important;
            font-weight: 850;
          }

          .fr-select {
            background: #fff;
            border: 2px solid var(--gold);
            color: var(--head);
            font-weight: 800;
          }

          .fr-print-sheet {
            background: #fff;
            border: 2px solid var(--line);
            color: var(--head);
            box-shadow: 0 10px 26px rgba(32,41,69,.14);
          }

          .fr-print-college {
            background: #fffaf0;
            border: 2px solid var(--navy);
            border-bottom: 4px double var(--gold);
          }

          .fr-print-college h1 {
            color: var(--navy);
            font-weight: 900;
          }

          .fr-print-college h2 {
            color: var(--head);
            font-weight: 800;
          }

          .fr-print-college p {
            color: var(--gold-dark);
            font-weight: 900;
          }

          .fr-print-title {
            background: #e7ebf5;
            border: 2px solid var(--line);
            color: var(--head);
            font-weight: 900;
          }

          .fr-print-student-details {
            border-top: 1.5px solid #8e98aa;
            border-left: 1.5px solid #8e98aa;
          }

          .fr-print-detail {
            border-right: 1.5px solid #8e98aa;
            border-bottom: 1.5px solid #8e98aa;
            background: #fff;
          }

          .fr-print-detail small {
            color: var(--ink);
            font-weight: 900;
          }

          .fr-print-detail strong {
            color: var(--head);
            font-weight: 800;
          }

          .fr-print-semester {
            color: var(--head);
            font-weight: 900;
          }

          .fr-result-table {
            border: 1.5px solid #8e98aa;
          }

          .fr-result-table th {
            background: #2b3762;
            color: #fff;
            border: 1.5px solid #8e98aa;
            font-weight: 900;
          }

          .fr-result-table td {
            color: var(--head);
            font-weight: 600;
            border: 1.5px solid #b4bdd0;
          }

          .fr-result-table tbody tr:nth-child(even) {
            background: #f4f6fb;
          }

          .fr-result-table .subject-name {
            color: var(--head);
            font-weight: 800;
          }

          .fr-result-table .subject-code {
            color: var(--head);
            font-weight: 900;
          }

          .fr-grade {
            border: 1.5px solid var(--gold);
            background: #fbf1dc;
            color: var(--gold-dark);
            font-weight: 900;
          }

          .fr-status {
            padding: 3px 9px;
            border-radius: 999px;
            color: #fff;
            font-weight: 900;
          }

          .fr-status.pass {
            background: var(--green);
            color: #fff;
          }

          .fr-status.fail {
            background: var(--red);
            color: #fff;
          }

          .fr-summary div {
            background: #fff;
            border: 2px solid var(--line);
            box-shadow: 0 6px 16px rgba(32,41,69,.1);
          }

          .fr-summary small {
            color: var(--ink);
            font-weight: 900;
          }

          .fr-summary strong {
            color: var(--head);
            font-weight: 900;
          }

          .fr-summary .result-pass {
            color: var(--green);
          }

          .fr-summary .result-fail {
            color: var(--red);
          }

          .fr-print-footer p {
            color: var(--ink);
            font-weight: 600;
          }

          .fr-signature {
            border-top: 2px solid var(--ink);
            color: var(--head);
            font-weight: 800;
          }

          .faculty-results-page a:focus-visible,
          .faculty-results-page button:focus-visible,
          .faculty-results-page select:focus-visible,
          .faculty-results-page input:focus-visible,
          .faculty-results-page [role="button"]:focus-visible,
          .faculty-results-page [tabindex]:focus-visible {
            outline: 3px solid var(--gold);
            outline-offset: 2px;
          }

          .fr-search input:focus-visible {
            outline: none;
          }

          .fr-search:focus-within {
            outline: 3px solid var(--gold);
            outline-offset: 2px;
            border-color: var(--gold);
            box-shadow: none;
          }
        }

        /* ================= COURSE FILTER FONT UPGRADE ================= */

        @media screen {
          .fr-course-filter span {
            font-size: 1px !important;
            font-weight: 900 !important;
            color: #202945 !important;
          }

          .fr-course-filter select {
            min-height: 52px !important;
            padding: 12px 15px !important;
            font-size: 16px !important;
            font-weight: 850 !important;
            border: 2px solid #c19a52 !important;
            border-radius: 11px !important;
            color: #202945 !important;
            background: #fff !important;
          }

          .fr-course-filter select option {
            font-size: 15px;
            font-weight: 700;
          }
        }

        /* ================= DESKTOP SCALE ================= */

        @media screen and (min-width: 901px) {
          .faculty-results-page {
            padding: calc(28px * var(--fr-s));
          }

          .fr-shell {
            max-width: calc(1180px * var(--fr-s));
          }

          .fr-top {
            gap: calc(12px * var(--fr-s));
            margin-bottom: calc(22px * var(--fr-s));
          }

          .fr-back {
            gap: calc(8px * var(--fr-s));
            font-size: calc(13px * var(--fr-s));
          }

          .fr-back svg {
            width: calc(17px * var(--fr-s));
            height: calc(17px * var(--fr-s));
          }

          .fr-refresh,
          .fr-print {
            gap: calc(8px * var(--fr-s));
            padding: calc(10px * var(--fr-s)) calc(14px * var(--fr-s));
            border-radius: calc(10px * var(--fr-s));
            font-size: calc(13px * var(--fr-s));
          }

          .fr-refresh svg,
          .fr-print svg {
            width: calc(15px * var(--fr-s));
            height: calc(15px * var(--fr-s));
          }

          .fr-college-heading {
            margin-bottom: calc(24px * var(--fr-s));
            padding: calc(23px * var(--fr-s)) calc(18px * var(--fr-s)) calc(20px * var(--fr-s));
            border-radius: calc(13px * var(--fr-s));
          }

          .fr-college-heading h1 {
            font-size: calc(25px * var(--fr-s));
            letter-spacing: calc(1px * var(--fr-s));
          }

          .fr-college-heading h2 {
            margin-top: calc(7px * var(--fr-s));
            font-size: calc(15px * var(--fr-s));
          }

          .fr-college-heading p {
            margin-top: calc(10px * var(--fr-s));
            font-size: calc(11px * var(--fr-s));
            letter-spacing: calc(2px * var(--fr-s));
          }

          .fr-title {
            font-size: calc(27px * var(--fr-s));
          }

          .fr-sub {
            margin: calc(6px * var(--fr-s)) 0 calc(22px * var(--fr-s));
            font-size: calc(13px * var(--fr-s));
          }

          .fr-stats {
            gap: calc(13px * var(--fr-s));
            margin-bottom: calc(18px * var(--fr-s));
          }

          .fr-stat {
            gap: calc(12px * var(--fr-s));
            padding: calc(17px * var(--fr-s));
            border-radius: calc(13px * var(--fr-s));
          }

          .fr-stat-icon {
            width: calc(42px * var(--fr-s));
            height: calc(42px * var(--fr-s));
            border-radius: calc(12px * var(--fr-s));
          }

          .fr-stat-icon svg {
            width: calc(20px * var(--fr-s));
            height: calc(20px * var(--fr-s));
          }

          .fr-stat strong {
            font-size: calc(20px * var(--fr-s));
          }

          .fr-stat small {
            font-size: calc(10px * var(--fr-s));
          }

          .fr-list {
            border-radius: calc(16px * var(--fr-s));
          }

          .fr-list-head {
            gap: calc(12px * var(--fr-s));
            padding: calc(18px * var(--fr-s)) calc(20px * var(--fr-s));
          }

          .fr-list-head h2 {
            font-size: calc(15px * var(--fr-s));
          }

          .fr-search {
            gap: calc(8px * var(--fr-s));
            max-width: calc(330px * var(--fr-s));
            padding: calc(10px * var(--fr-s)) calc(12px * var(--fr-s));
            border-radius: calc(10px * var(--fr-s));
          }

          .fr-search svg {
            width: calc(16px * var(--fr-s));
            height: calc(16px * var(--fr-s));
          }

          .fr-search input {
            font-size: calc(12px * var(--fr-s));
          }

          .fr-table {
            min-width: calc(550px * var(--fr-s));
          }

          .fr-table th {
            padding: calc(13px * var(--fr-s)) calc(17px * var(--fr-s));
            font-size: calc(9px * var(--fr-s));
          }

          .fr-table td {
            padding: calc(14px * var(--fr-s)) calc(17px * var(--fr-s));
            font-size: calc(12px * var(--fr-s));
          }

          .fr-view {
            gap: calc(6px * var(--fr-s));
            padding: calc(8px * var(--fr-s)) calc(11px * var(--fr-s));
            border-radius: calc(8px * var(--fr-s));
            font-size: calc(10px * var(--fr-s));
          }

          .fr-view svg {
            width: calc(14px * var(--fr-s));
            height: calc(14px * var(--fr-s));
          }

          .fr-empty {
            gap: calc(10px * var(--fr-s));
            padding: calc(42px * var(--fr-s)) calc(15px * var(--fr-s));
            font-size: calc(12px * var(--fr-s));
          }

          .fr-empty svg {
            width: calc(22px * var(--fr-s));
            height: calc(22px * var(--fr-s));
          }

          .fr-error {
            gap: calc(9px * var(--fr-s));
            padding: calc(14px * var(--fr-s));
            border-radius: calc(11px * var(--fr-s));
            font-size: calc(12px * var(--fr-s));
          }

          .fr-error svg {
            width: calc(17px * var(--fr-s));
            height: calc(17px * var(--fr-s));
            flex-shrink: 0;
          }

          .fr-overlay {
            padding: calc(20px * var(--fr-s));
          }

          .fr-modal {
            width: min(1200px, 100%);
            max-height: 92vh;
            overflow-y: auto;
            border-radius: calc(17px * var(--fr-s));
          }

          .fr-modal-head {
            gap: calc(12px * var(--fr-s));
            padding: calc(18px * var(--fr-s)) calc(22px * var(--fr-s));
          }

          .fr-modal-head h2 {
            font-size: calc(17px * var(--fr-s));
          }

          .fr-modal-head p {
            margin-top: calc(5px * var(--fr-s));
            font-size: calc(11px * var(--fr-s));
          }

          .fr-close {
            padding: calc(8px * var(--fr-s));
            border-radius: calc(9px * var(--fr-s));
          }

          .fr-close svg {
            width: calc(18px * var(--fr-s));
            height: calc(18px * var(--fr-s));
          }

          .fr-result-body {
            padding: calc(20px * var(--fr-s));
          }

          .fr-student-strip {
            gap: calc(12px * var(--fr-s));
            padding: calc(15px * var(--fr-s));
            border-radius: calc(12px * var(--fr-s));
            margin-bottom: calc(17px * var(--fr-s));
          }

          .fr-student-strip small {
            margin-bottom: calc(4px * var(--fr-s));
            font-size: calc(9px * var(--fr-s));
          }

          .fr-student-strip strong {
            font-size: calc(12px * var(--fr-s));
          }

          .fr-result-controls {
            gap: calc(12px * var(--fr-s));
            margin: calc(15px * var(--fr-s)) 0;
          }

          .fr-result-controls > strong {
            font-size: calc(13px * var(--fr-s)) !important;
          }

          .fr-select {
            padding: calc(9px * var(--fr-s)) calc(12px * var(--fr-s));
            border-radius: calc(9px * var(--fr-s));
            font-size: calc(12px * var(--fr-s));
          }

          .fr-print-sheet {
            padding: calc(20px * var(--fr-s));
            border-radius: calc(10px * var(--fr-s));
          }

          .fr-print-college {
            padding: calc(15px * var(--fr-s)) calc(10px * var(--fr-s)) calc(13px * var(--fr-s));
          }

          .fr-print-college h1 {
            font-size: calc(21px * var(--fr-s));
            letter-spacing: calc(.7px * var(--fr-s));
          }

          .fr-print-college h2 {
            margin-top: calc(7px * var(--fr-s));
            font-size: calc(13px * var(--fr-s));
          }

          .fr-print-college p {
            margin-top: calc(10px * var(--fr-s));
            font-size: calc(10px * var(--fr-s));
            letter-spacing: calc(1.5px * var(--fr-s));
          }

          .fr-print-title {
            margin: calc(15px * var(--fr-s)) 0;
            padding: calc(10px * var(--fr-s));
            font-size: calc(14px * var(--fr-s));
          }

          .fr-print-student-details {
            margin-bottom: calc(17px * var(--fr-s));
          }

          .fr-print-detail {
            min-height: calc(48px * var(--fr-s));
            padding: calc(8px * var(--fr-s)) calc(10px * var(--fr-s));
          }

          .fr-print-detail small {
            margin-bottom: calc(5px * var(--fr-s));
            font-size: calc(8px * var(--fr-s));
          }

          .fr-print-detail strong {
            font-size: calc(11px * var(--fr-s));
          }

          .fr-print-semester {
            margin-bottom: calc(9px * var(--fr-s));
            font-size: calc(12px * var(--fr-s));
          }

          .fr-result-table th {
            padding: calc(10px * var(--fr-s)) calc(5px * var(--fr-s));
            font-size: calc(9px * var(--fr-s));
          }

          .fr-result-table td {
            padding: calc(10px * var(--fr-s)) calc(5px * var(--fr-s));
            font-size: max(16px, calc(10px * var(--fr-s)));
          }

          .fr-grade {
            padding: calc(4px * var(--fr-s)) calc(6px * var(--fr-s));
            border-radius: calc(5px * var(--fr-s));
          }

          .fr-status {
            gap: calc(4px * var(--fr-s));
            padding: calc(3px * var(--fr-s)) calc(9px * var(--fr-s));
            font-size: calc(9px * var(--fr-s));
          }

          .fr-status svg {
            width: calc(12px * var(--fr-s));
            height: calc(12px * var(--fr-s));
          }

          .fr-summary {
            gap: calc(9px * var(--fr-s));
            margin-top: calc(15px * var(--fr-s));
          }

          .fr-summary div {
            min-height: calc(70px * var(--fr-s));
            padding: calc(12px * var(--fr-s));
          }

          .fr-summary small {
            font-size: calc(8px * var(--fr-s));
          }

          .fr-summary strong {
            margin-top: calc(7px * var(--fr-s));
            font-size: calc(18px * var(--fr-s));
          }

          .fr-summary .result-pass,
          .fr-summary .result-fail {
            font-size: calc(13px * var(--fr-s));
          }

          .fr-print-footer {
            gap: calc(20px * var(--fr-s));
            margin-top: calc(45px * var(--fr-s));
            padding-top: calc(12px * var(--fr-s));
          }

          .fr-print-footer p {
            font-size: calc(9px * var(--fr-s));
          }

          .fr-signature {
            width: calc(170px * var(--fr-s));
            padding-top: calc(7px * var(--fr-s));
            font-size: calc(9px * var(--fr-s));
          }

          .fr-course-filter span {
            font-size: calc(15px * var(--fr-s)) !important;
          }

          .fr-course-filter select {
            font-size: calc(16px * var(--fr-s)) !important;
            min-height: calc(52px * var(--fr-s)) !important;
          }
        }

        /* ================= ANIMATION AND BACKGROUND ================= */

        @keyframes fr-gradient {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }

        @keyframes fr-float-a {
          0%, 100% {
            transform: translate(0, 0) scale(1);
          }
          50% {
            transform: translate(70px, 45px) scale(1.12);
          }
        }

        @keyframes fr-float-b {
          0%, 100% {
            transform: translate(0, 0) scale(1);
          }
          50% {
            transform: translate(-80px, -55px) scale(1.1);
          }
        }

        @keyframes fr-shine {
          0% { transform: translateX(-130%); }
          60%, 100% { transform: translateX(380%); }
        }

        @media screen {
          .faculty-results-page {
            --fr-h: 100vh;
            position: relative;
            overflow-x: hidden;
            background: linear-gradient(
              135deg,
              #fdf7ea 0%,
              #f3e6c8 26%,
              #e3e9f7 55%,
              #fbefd6 80%,
              #f6efe0 100%
            );
            background-size: 300% 300%;
            animation: fr-gradient 22s ease infinite;
          }

          .faculty-results-page::before,
          .faculty-results-page::after {
            content: "";
            position: absolute;
            border-radius: 50%;
            filter: blur(70px);
            pointer-events: none;
            z-index: 0;
          }

          .faculty-results-page::before {
            width: 560px;
            height: 560px;
            top: -170px;
            left: -150px;
            background: radial-gradient(
              circle,
              rgba(193,154,82,.6),
              transparent 68%
            );
            animation: fr-float-a 16s ease-in-out infinite;
          }

          .faculty-results-page::after {
            width: 640px;
            height: 640px;
            bottom: -210px;
            right: -170px;
            background: radial-gradient(
              circle,
              rgba(47,59,99,.4),
              transparent 68%
            );
            animation: fr-float-b 19s ease-in-out infinite;
          }

          .fr-shell {
            position: relative;
            z-index: 1;
          }

          /* College header */

          .fr-college-heading {
            position: relative;
            overflow: hidden;
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 16px;
            text-align: left;
            background: linear-gradient(
              110deg,
              #222d52 0%,
              #2f3b63 55%,
              #3b4977 100%
            );
            border: 2px solid var(--navy);
            border-bottom: 4px solid var(--gold);
            box-shadow: 0 14px 34px rgba(32,41,69,.32);
          }

          .fr-college-heading::after {
            content: "";
            position: absolute;
            top: 0;
            bottom: 0;
            left: 0;
            width: 22%;
            background: linear-gradient(
              100deg,
              transparent,
              rgba(255,255,255,.15),
              transparent
            );
            animation: fr-shine 9s ease-in-out infinite;
            pointer-events: none;
          }

          .fr-college-text {
            position: relative;
            z-index: 1;
            min-width: 0;
          }

          .fr-college-heading h1 {
            margin: 0;
            color: #fff;
            text-align: left;
          }

          .fr-college-heading h2 {
            color: #f3e4c0;
            text-align: left;
          }

          .fr-college-heading p {
            color: #e6c880;
            text-align: left;
          }

          .fr-college-heading .fr-back {
            position: relative;
            z-index: 1;
            flex-shrink: 0;
            background: #fff;
            color: var(--head);
            border: 2px solid var(--gold);
            border-radius: 12px;
            padding: 10px 16px;
            font-weight: 800;
            box-shadow: 0 6px 16px rgba(0,0,0,.28);
            transition: transform .2s ease, background .2s ease;
          }

          .fr-college-heading .fr-back:hover {
            background: #fff3d9;
            color: var(--head);
            transform: translateY(-2px);
          }

          /* Split layout */

          .fr-split {
            display: grid;
            grid-template-columns: minmax(0, 3fr) minmax(0, 7fr);
            gap: 20px;
          }

          .fr-side {
            display: flex;
            flex-direction: column;
            gap: 14px;
            padding: 18px;
            background: rgba(255,255,255,.8);
            backdrop-filter: blur(10px);
            border: 2px solid var(--line);
            border-radius: 18px;
            box-shadow: 0 16px 38px rgba(32,41,69,.18);
          }

          .fr-side .fr-title {
            margin: 0;
          }

          .fr-side .fr-sub {
            margin: 6px 0 0;
          }

          .fr-side .fr-stats {
            grid-template-columns: 1fr;
            gap: 12px;
            margin: 0;
          }

          .fr-side .fr-search {
            max-width: none;
          }

          .fr-side .fr-error {
            margin: 0 !important;
          }

          .fr-side .fr-refresh {
            width: 100%;
            background: var(--navy);
            border-color: var(--navy);
            color: #fff;
          }

          .fr-side .fr-refresh:hover {
            background: #3b4977;
            border-color: var(--gold);
          }

          .fr-side .fr-stat {
            transition: transform .2s ease, box-shadow .2s ease;
          }

          .fr-side .fr-stat:hover {
            transform: translateY(-2px);
            box-shadow: 0 12px 26px rgba(32,41,69,.2);
          }

          /* Right list panel */

          .fr-list {
            display: flex;
            flex-direction: column;
            min-height: 0;
          }

          .fr-list-head {
            flex: 0 0 auto;
          }

          .fr-count {
            flex-shrink: 0;
            padding: 5px 14px;
            border: 1.5px solid var(--gold);
            border-radius: 999px;
            background: #fbf1dc;
            color: var(--gold-dark);
            font-weight: 900;
            white-space: nowrap;
          }

          .fr-list > .fr-empty {
            flex: 1;
          }

          .fr-table-wrap {
            flex: 1 1 auto;
            min-height: 0;
            overflow: auto;
            scrollbar-width: thin;
            scrollbar-color: var(--gold) #efe6d2;
          }

          .fr-table-wrap::-webkit-scrollbar {
            width: 10px;
            height: 10px;
          }

          .fr-table-wrap::-webkit-scrollbar-track {
            background: #efe6d2;
          }

          .fr-table-wrap::-webkit-scrollbar-thumb {
            background: var(--gold);
            border-radius: 8px;
            border: 2px solid #efe6d2;
          }

          .fr-table thead th {
            position: sticky;
            top: 0;
            z-index: 2;
            box-shadow: 0 2px 0 var(--line);
            border-bottom: 0;
          }

          .fr-table tbody tr:nth-child(even) {
            background: #faf7ef;
          }

          .fr-table tbody tr:hover {
            background: #fff1d1;
          }

          .fr-table tbody tr:hover td:first-child {
            box-shadow: inset 5px 0 0 var(--gold);
          }

          /* Pagination */

          .fr-pager {
            flex: 0 0 auto;
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            justify-content: space-between;
            gap: 12px;
            padding: 12px 18px;
            background: #fffaf0;
            border-top: 2px solid var(--line);
          }

          .fr-pager-info {
            color: var(--ink);
            font-weight: 700;
          }

          .fr-pager-controls {
            display: flex;
            align-items: center;
            gap: 6px;
          }

          .fr-page-btn {
            display: inline-grid;
            place-items: center;
            min-width: 38px;
            height: 38px;
            padding: 0 10px;
            border: 2px solid var(--line);
            border-radius: 10px;
            background: #fff;
            color: var(--head);
            font-weight: 800;
            cursor: pointer;
            transition: all .18s ease;
          }

          .fr-page-btn:hover:not(:disabled):not(.active) {
            border-color: var(--gold);
            background: #fff3d9;
            transform: translateY(-1px);
          }

          .fr-page-btn.active {
            background: var(--navy);
            border-color: var(--navy);
            color: #fff;
            box-shadow: 0 6px 14px rgba(32,41,69,.3);
          }

          .fr-page-btn:disabled {
            opacity: .45;
            cursor: not-allowed;
          }

          .fr-page-dots {
            padding: 0 4px;
            color: var(--ink);
            font-weight: 800;
          }

          .fr-rows {
            display: inline-flex;
            align-items: center;
            gap: 8px;
            color: var(--ink);
            font-weight: 700;
          }

          .fr-rows .fr-select {
            padding: 6px 10px;
          }
        }

        /* Tablets and phones */

        @media screen and (max-width: 900px) {
          .fr-college-heading {
            flex-wrap: wrap;
            align-items: flex-start;
          }

          .fr-split {
            display: flex;
            flex-direction: column;
            gap: 16px;
          }

          .fr-table-wrap {
            overflow-x: auto;
          }

          .fr-pager {
            justify-content: center;
          }
        }

        /* Desktop: fixed page, scrollable right panel */

        @media screen and (min-width: 901px) {
          @supports (height: 100dvh) {
            .faculty-results-page {
              --fr-h: 100dvh;
            }
          }

          .faculty-results-page {
            height: var(--fr-h);
            padding: calc(16px * var(--fr-s));
            overflow: hidden;
          }

          .fr-shell {
            height: 100%;
            max-width: none;
            display: flex;
            flex-direction: column;
            min-height: 0;
          }

          .fr-college-heading {
            flex: 0 0 auto;
            margin-bottom: calc(14px * var(--fr-s));
            padding: calc(14px * var(--fr-s)) calc(22px * var(--fr-s));
            border-radius: calc(14px * var(--fr-s));
            gap: calc(16px * var(--fr-s));
          }

          .fr-college-heading h1 {
            font-size: calc(22px * var(--fr-s));
          }

          .fr-college-heading h2 {
            margin-top: calc(4px * var(--fr-s));
            font-size: calc(13px * var(--fr-s));
          }

          .fr-college-heading p {
            margin-top: calc(6px * var(--fr-s));
            font-size: calc(10px * var(--fr-s));
          }

          .fr-college-heading .fr-back {
            padding: calc(10px * var(--fr-s)) calc(16px * var(--fr-s));
            border-radius: calc(12px * var(--fr-s));
            font-size: calc(13px * var(--fr-s));
          }

          .fr-split {
            flex: 1 1 auto;
            min-height: 0;
            gap: calc(16px * var(--fr-s));
          }

          .fr-side {
            min-height: 0;
            overflow-y: auto;
            gap: calc(12px * var(--fr-s));
            padding: calc(16px * var(--fr-s));
            border-radius: calc(18px * var(--fr-s));
            scrollbar-width: thin;
          }

          .fr-side .fr-title {
            font-size: calc(24px * var(--fr-s));
          }

          .fr-side .fr-sub {
            margin-top: calc(4px * var(--fr-s));
            font-size: calc(12px * var(--fr-s));
          }

          .fr-side .fr-stats {
            gap: calc(10px * var(--fr-s));
          }

          .fr-side .fr-stat {
            padding: calc(11px * var(--fr-s)) calc(14px * var(--fr-s));
          }

          .fr-side .fr-stat-icon {
            width: calc(36px * var(--fr-s));
            height: calc(36px * var(--fr-s));
          }

          .fr-side .fr-stat-icon svg {
            width: calc(18px * var(--fr-s));
            height: calc(18px * var(--fr-s));
          }

          .fr-side .fr-stat strong {
            font-size: calc(19px * var(--fr-s));
          }

          .fr-side .fr-stat small {
            font-size: calc(9.5px * var(--fr-s));
          }

          .fr-side .fr-search {
            padding: calc(10px * var(--fr-s)) calc(12px * var(--fr-s));
          }

          .fr-side .fr-refresh {
            padding: calc(10px * var(--fr-s)) calc(14px * var(--fr-s));
          }

          .fr-list {
            height: 100%;
            border-radius: calc(18px * var(--fr-s));
          }

          .fr-list-head {
            padding: calc(14px * var(--fr-s)) calc(18px * var(--fr-s));
          }

          .fr-count {
            padding: calc(4px * var(--fr-s)) calc(12px * var(--fr-s));
            font-size: calc(10.5px * var(--fr-s));
          }

          .fr-table th {
            padding: calc(11px * var(--fr-s)) calc(16px * var(--fr-s));
          }

          .fr-table td {
            padding: calc(11px * var(--fr-s)) calc(16px * var(--fr-s));
          }

          .fr-pager {
            padding: calc(10px * var(--fr-s)) calc(16px * var(--fr-s));
            gap: calc(10px * var(--fr-s));
          }

          .fr-pager-info {
            font-size: calc(11px * var(--fr-s));
          }

          .fr-pager-controls {
            gap: calc(5px * var(--fr-s));
          }

          .fr-page-btn {
            min-width: calc(28px * var(--fr-s));
            height: calc(28px * var(--fr-s));
            padding: 0 calc(8px * var(--fr-s));
            border-radius: calc(9px * var(--fr-s));
            font-size: calc(11px * var(--fr-s));
          }

          .fr-page-btn svg {
            width: calc(15px * var(--fr-s));
            height: calc(15px * var(--fr-s));
          }

          .fr-page-dots {
            font-size: calc(11px * var(--fr-s));
          }

          .fr-rows {
            gap: calc(8px * var(--fr-s));
            font-size: calc(11px * var(--fr-s));
          }

          .fr-rows .fr-select {
            padding: calc(5px * var(--fr-s)) calc(9px * var(--fr-s));
            font-size: calc(11px * var(--fr-s));
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .fr-overlay,
          .fr-modal,
          .faculty-results-page,
          .faculty-results-page::before,
          .faculty-results-page::after,
          .fr-college-heading::after {
            animation: none !important;
          }
        }
      `}</style>

      <div className="fr-shell">

        {/* ================= COLLEGE HEADER ================= */}

        <header className="fr-college-heading">
          <div className="fr-college-text">
            <h1>Techno Main Salt Lake</h1>
            <h2>Department of Computer Applications</h2>
            <p>Student Academic Results Portal</p>
          </div>

          <Link
            className="fr-back"
            to="/faculty/permanent/dashboard"
          >
            <ArrowLeft size={17} />
            Back to Dashboard
          </Link>
        </header>

        {/* ================= 30% / 70% SPLIT ================= */}

        <div className="fr-split">

          {/* ---------- LEFT PANEL ---------- */}

          <aside className="fr-side">
            <div>
              <h1 className="fr-title">Semester Results</h1>

              <p className="fr-sub">
                View academic results of students in your department.
              </p>
            </div>

            {/* STATISTICS */}

            <div className="fr-stats">
              <div className="fr-stat">
                <span className="fr-stat-icon">
                  <GraduationCap size={20} />
                </span>

                <div>
                  <strong>{records.length}</strong>
                  <small>STUDENTS WITH RESULTS</small>
                </div>
              </div>

              <div className="fr-stat">
                <span className="fr-stat-icon">
                  <Award size={20} />
                </span>

                <div>
                  <strong>{filtered.length}</strong>
                  <small>MATCHING RECORDS</small>
                </div>
              </div>

              <div className="fr-stat">
                <span className="fr-stat-icon">
                  <BookOpen size={20} />
                </span>

                <div>
                  <strong>
                    {records.reduce(
                      (count, record) =>
                        count +
                        (record.semesterResults?.length || 0),
                      0
                    )}
                  </strong>

                  <small>SEMESTER RECORDS</small>
                </div>
              </div>
            </div>

            {/* ================= COURSE FILTER ================= */}

            <label className="fr-course-filter">
              <span>Filter Student Results By Course</span>

              <select
                value={selectedCourse}
                onChange={handleCourseChange}
              >
                <option value="ALL">ALL — All Courses</option>

                <option value="MCA">
                  MCA — Master of Computer Applications
                </option>

                <option value="BCA">
                  BCA — Bachelor of Computer Applications
                </option>
              </select>
            </label>

            {/* ERROR */}

            {error && (
              <div className="fr-error">
                <AlertCircle size={17} />
                {error}
              </div>
            )}

            {/* SEARCH */}

            <label className="fr-search">
              <Search size={16} />

              <input
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(1);
                }}
                placeholder="Search by student name or ID..."
              />
            </label>

            {/* REFRESH */}

            <button
              className="fr-refresh"
              onClick={loadAll}
              disabled={loading}
            >
              <RefreshCw size={15} />
              Refresh Results
            </button>
          </aside>

          {/* ---------- RIGHT PANEL ---------- */}

          <section className="fr-list">
            <div className="fr-list-head">
              <h2>Student Result Directory</h2>

              <span className="fr-count">
                {filtered.length} students
              </span>
            </div>

            {loading ? (
              <div className="fr-empty">
                <LoaderCircle size={22} />
                Loading student results...
              </div>
            ) : filtered.length === 0 ? (
              <div className="fr-empty">
                No student result records found.
              </div>
            ) : (
              <>
                <div
                  className="fr-table-wrap"
                  ref={tableScrollRef}
                >
                  <table className="fr-table">
                    <thead>
                      <tr>
                        <th>Student ID</th>
                        <th>Student Name</th>
                        <th>Semesters Available</th>
                        <th>Action</th>
                      </tr>
                    </thead>

                    <tbody>
                      {pagedRecords.map((student, index) => (
                        <tr
                          key={student.studentId || index}
                        >
                          <td className="fr-id">
                            {text(student.studentId)}
                          </td>

                          <td>{text(student.name)}</td>

                          <td>
                            {student.semesterResults?.length || 0}
                          </td>

                          <td>
                            <button
                              className="fr-view"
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

                {/* ================= PAGINATION ================= */}

                <nav
                  className="fr-pager"
                  aria-label="Pagination"
                >
                  <span className="fr-pager-info">
                    Showing {pageStart + 1}–
                    {pageStart + pagedRecords.length} of{" "}
                    {filtered.length}
                  </span>

                  <div className="fr-pager-controls">
                    <button
                      className="fr-page-btn"
                      onClick={() => setPage(currentPage - 1)}
                      disabled={currentPage === 1}
                      aria-label="Previous page"
                    >
                      <ChevronLeft size={16} />
                    </button>

                    {pageNumbers.map((n, i) =>
                      n === "…" ? (
                        <span
                          key={`dots-${i}`}
                          className="fr-page-dots"
                        >
                          …
                        </span>
                      ) : (
                        <button
                          key={n}
                          className={`fr-page-btn ${
                            n === currentPage ? "active" : ""
                          }`}
                          onClick={() => setPage(n)}
                          aria-current={
                            n === currentPage ? "page" : undefined
                          }
                          aria-label={`Page ${n}`}
                        >
                          {n}
                        </button>
                      )
                    )}

                    <button
                      className="fr-page-btn"
                      onClick={() => setPage(currentPage + 1)}
                      disabled={currentPage === totalPages}
                      aria-label="Next page"
                    >
                      <ChevronRight size={16} />
                    </button>
                  </div>

                  <label className="fr-rows">
                    Rows per page

                    <select
                      className="fr-select"
                      value={pageSize}
                      onChange={(e) => {
                        setPageSize(Number(e.target.value));
                        setPage(1);
                      }}
                    >
                      {[5, 10, 20, 50].map((n) => (
                        <option key={n} value={n}>
                          {n}
                        </option>
                      ))}
                    </select>
                  </label>
                </nav>
              </>
            )}
          </section>
        </div>
      </div>

      {/* ================= INDIVIDUAL RESULT POPUP ================= */}

      {(detailLoading || selected || detailError) && (
        <div
          className="fr-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              closePopup();
            }
          }}
        >
          <section
            className="fr-modal"
            role="dialog"
            aria-modal="true"
          >

            {/* POPUP HEADER */}

            <header className="fr-modal-head">
              <div>
                <h2>Student Semester Result</h2>
                <p>Individual academic performance record</p>
              </div>

              <button
                className="fr-close"
                onClick={closePopup}
                aria-label="Close result"
              >
                <X size={18} />
              </button>
            </header>

            {detailLoading ? (
              <div className="fr-empty">
                <LoaderCircle size={24} />
                Loading student's result...
              </div>
            ) : detailError ? (
              <div className="fr-result-body">
                <div className="fr-error">
                  <AlertCircle size={17} />
                  {detailError}
                </div>
              </div>
            ) : selected ? (
              <div className="fr-result-body">

                {/* SCREEN-ONLY STUDENT DETAILS */}

                <div className="fr-student-strip">
                  <div>
                    <small>Student Name</small>
                    <strong>{text(selected.name)}</strong>
                  </div>

                  <div>
                    <small>Student ID</small>
                    <strong>{text(selected.studentId)}</strong>
                  </div>
                </div>

                {/* SEMESTER SELECTOR AND PRINT BUTTON */}

                <div className="fr-result-controls">
                  <strong
                    style={{
                      color: "#202945",
                      fontSize: 13,
                    }}
                  >
                    Subject-wise Marks
                  </strong>

                  <div
                    style={{
                      display: "flex",
                      gap: 8,
                      alignItems: "center",
                      flexWrap: "wrap",
                    }}
                  >
                    <select
                      className="fr-select"
                      value={
                        semester ||
                        String(semesters[0]?.semester ?? "")
                      }
                      onChange={(e) =>
                        setSemester(e.target.value)
                      }
                    >
                      {semesters.map((s) => (
                        <option
                          key={s.semester}
                          value={s.semester}
                        >
                          {semesterLabel(s.semester)}
                        </option>
                      ))}
                    </select>

                    <button
                      className="fr-refresh"
                      onClick={() => window.print()}
                      disabled={!activeSemester}
                    >
                      <Printer size={14} />
                      Print / Save PDF
                    </button>
                  </div>
                </div>

                {/* ================= PRINTABLE MARKSHEET ================= */}

                {activeSemester ? (
                  <div className="fr-print-sheet">

                    {/* COLLEGE HEADING */}

                    <div className="fr-print-college">
                      <h1>Techno Main Salt Lake</h1>

                      <h2>
                        Department of {displayedDepartment}
                      </h2>

                      <p>Official Academic Result</p>
                    </div>

                    <div className="fr-print-title">
                      Semester Examination Result
                    </div>

                    {/* STUDENT INFORMATION */}

                    <div className="fr-print-student-details">
                      <div className="fr-print-detail">
                        <small>Student Name</small>
                        <strong>{text(selected.name)}</strong>
                      </div>

                      <div className="fr-print-detail">
                        <small>Student ID</small>
                        <strong>{text(selected.studentId)}</strong>
                      </div>

                      <div className="fr-print-detail">
                        <small>University Roll Number</small>
                        <strong>{text(universityRoll)}</strong>
                      </div>

                      <div className="fr-print-detail">
                        <small>University Registration Number</small>
                        <strong>{text(registrationNo)}</strong>
                      </div>

                      <div className="fr-print-detail">
                        <small>Examination</small>
                        <strong>
                          {semesterLabel(activeSemester.semester)}
                        </strong>
                      </div>

                      <div className="fr-print-detail">
                        <small>Department</small>
                        <strong>{displayedDepartment}</strong>
                      </div>
                    </div>

                    {/* SUBJECT TABLE */}

                    <h3 className="fr-print-semester">
                      {semesterLabel(activeSemester.semester)}
                      {" "}— Subject-wise Marks
                    </h3>

                    <div className="fr-table-wrap">
                      <table className="fr-result-table">
                        <colgroup>
                          <col style={{ width: "22%" }} />
                          <col style={{ width: "12%" }} />
                          <col style={{ width: "9%" }} />
                          <col style={{ width: "10%" }} />
                          <col style={{ width: "8%" }} />
                          <col style={{ width: "9%" }} />
                          <col style={{ width: "9%" }} />
                          <col style={{ width: "21%" }} />
                        </colgroup>

                        <thead>
                          <tr>
                            <th>Subject Name</th>
                            <th>Subject Code</th>
                            <th>Theory</th>
                            <th>Practical</th>
                            <th>CA</th>
                            <th>Total</th>
                            <th>Grade</th>
                            <th>Status</th>
                          </tr>
                        </thead>

                        <tbody>
                          {subjects.map((subject, index) => {
                            const isFailed = failed(subject.status);

                            return (
                              <tr
                                key={`${subject.subjectId}-${index}`}
                              >
                                <td className="subject-name">
                                  {text(subject.subjectName)}
                                </td>

                                <td className="subject-code">
                                  {text(subject.subjectId)}
                                </td>

                                <td className="num">
                                  {text(subject.theory)}
                                </td>

                                <td className="num">
                                  {text(subject.practical)}
                                </td>

                                <td className="num">
                                  {text(subject.ca)}
                                </td>

                                <td className="num">
                                  <strong>
                                    {text(subject.total)}
                                  </strong>
                                </td>

                                <td>
                                  <span className="fr-grade">
                                    {text(subject.grade)}
                                  </span>
                                </td>

                                <td>
                                  <span
                                    className={`fr-status ${
                                      isFailed ? "fail" : "pass"
                                    }`}
                                  >
                                    {isFailed ? (
                                      <XCircle size={12} />
                                    ) : (
                                      <CheckCircle2 size={12} />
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

                    {/* RESULT SUMMARY */}

                    <div className="fr-summary">
                      <div>
                        <small>Semester SGPA</small>

                        <strong>
                          {activeSemester.sgpa == null
                            ? "Null"
                            : Number(activeSemester.sgpa).toFixed(2)}
                        </strong>
                      </div>

                      <div>
                        <small>Total Marks Obtained</small>
                        <strong>{total}</strong>
                      </div>

                      <div>
                        <small>Overall Result</small>

                        <strong
                          className={
                            passed
                              ? "result-pass"
                              : "result-fail"
                          }
                        >
                          {passed ? "PASSED" : "NOT PASSED"}
                        </strong>
                      </div>
                    </div>

                    {/* PRINT FOOTER */}

                    <div className="fr-print-footer">
                      <p>
                        This result is generated from the
                        Student Management System.
                      </p>

                      <div className="fr-signature">
                        Authorised Signature
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="fr-empty">
                    No semester results available.
                  </div>
                )}
              </div>
            ) : null}
          </section>
        </div>
      )}
    </main>
  );
}
