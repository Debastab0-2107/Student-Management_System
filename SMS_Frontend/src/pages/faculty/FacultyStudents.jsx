import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import * as XLSX from "xlsx";
import {
  Users,
  Search,
  RefreshCw,
  Printer,
  FileDown,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  LoaderCircle,
  AlertCircle,
  CheckCircle2,
  X,
  Eye,
  GraduationCap,
  ShieldCheck,
  Mail,
  Phone,
  CalendarDays,
  BookOpen,
  UserRound,
  Hash,
  RotateCcw,
  ArrowLeft,
  Filter,
  UserCheck,
  UserX,
  Download,
  SearchX,
} from "lucide-react";
import api from "../../services/api";
import { hasRole, clearAuthSession } from "../../services/auth";

const COLORS = {
  navy: "#202945",
  navy2: "#303b5d",
  gold: "#c19a52",
  goldLight: "#fbf4e7",
  ink: "#252c43",
  muted: "#858ba0",
};

function Notice({ notice, onClose }) {
  if (!notice.text) return null;

  return (
    <div className={`fs-notice ${notice.type}`} role="alert">
      {notice.type === "success" ? (
        <CheckCircle2 size={18} />
      ) : (
        <AlertCircle size={18} />
      )}

      <span>{notice.text}</span>

      <button
        type="button"
        onClick={onClose}
        aria-label="Close notification"
      >
        <X size={17} />
      </button>
    </div>
  );
}

function isActiveStudent(student) {
  const value = student.active ?? student.status;

  return (
    value === true ||
    String(value).toLowerCase() === "true" ||
    String(value).toLowerCase() === "active"
  );
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;",
    };

    return entities[character];
  });
}

function StudentDetailsModal({ student, onClose }) {
  if (!student) return null;

  const fields = [
    ["Student ID", student.studentId, Hash],
    ["Full Name", student.name, UserRound],
    ["Phone Number", student.phoneNumber, Phone],
    ["Email Address", student.email, Mail],
    ["Date of Birth", student.dateOfBirth, CalendarDays],
    ["Course", student.courseId || student.course, BookOpen],
    ["Admission Session", student.sessionId || student.session, GraduationCap],
    ["Current Semester", student.currentSemesterId, BookOpen],
    ["Father's Name", student.fatherName, UserRound],
    ["Father's Phone", student.fatherPhoneNumber, Phone],
    ["Mother's Name", student.motherName, UserRound],
    ["Mother's Phone", student.motherPhoneNumber, Phone],
  ];

  const active = isActiveStudent(student);

  return (
    <div
      className="fs-modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="fs-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="fs-modal-title"
      >
        <div className="fs-modal-head">
          <div>
            <span className="fs-eyebrow fs-eyebrow-dark">STUDENT DIRECTORY</span>
            <h2 id="fs-modal-title">Student Details</h2>
            <p>Personal and academic information</p>
          </div>

          <button
            type="button"
            className="fs-close"
            onClick={onClose}
            aria-label="Close details"
          >
            <X size={19} />
          </button>
        </div>

        <div className="fs-modal-student">
          <div className="fs-modal-avatar">
            {(student.name || "S").trim().charAt(0).toUpperCase()}
          </div>

          <div className="fs-modal-identity">
            <strong>{student.name || "Student Name unavailable"}</strong>
            <span>{student.studentId || "Student ID unavailable"}</span>
          </div>

          <span className={`fs-status ${active ? "active" : "inactive"}`}>
            {active ? "ACTIVE" : "INACTIVE"}
          </span>
        </div>

        <div className="fs-detail-section">
          <div className="fs-detail-section-title">
            <UserRound size={16} />
            Student Information
          </div>

          <div className="fs-detail-grid">
            {fields.map(([label, value, Icon]) => (
              <div className="fs-detail-item" key={label}>
                <span className="fs-detail-icon">
                  <Icon size={16} />
                </span>

                <div>
                  <small>{label}</small>
                  <strong>{value || "Not provided"}</strong>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="fs-readonly-note">
          <ShieldCheck size={17} />
          <span>
            This is a read-only student record. Faculty cannot modify student
            information from this page.
          </span>
        </div>

        <div className="fs-modal-footer">
          <button
            type="button"
            className="fs-button primary"
            onClick={onClose}
          >
            Close Details
          </button>
        </div>
      </section>
    </div>
  );
}

export default function FacultyStudents() {
  const navigate = useNavigate();
  const location = useLocation();

  const base = location.pathname.includes("/visiting/")
    ? "/faculty/visiting"
    : "/faculty/permanent";

  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [course, setCourse] = useState("ALL");
  const [status, setStatus] = useState("ALL");
  const [session, setSession] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [notice, setNotice] = useState({ type: "", text: "" });

  // Only Permanent Faculty can use this page.
  async function loadStudents() {
    if (!hasRole("TEACHER")) {
      navigate("/login/faculty", { replace: true });
      return;
    }

    setLoading(true);
    setNotice({ type: "", text: "" });

    try {
      // First verify the faculty type using the existing profile endpoint.
      const profileResponse = await api.get("/faculty/profile");
      const profile = profileResponse?.data || {};

      const facultyType = String(
        profile.facultyType ||
        profile.faculty_type ||
        profile.type ||
        localStorage.getItem("sms_faculty_type") ||
        ""
      )
        .trim()
        .toUpperCase();

      const permanentTypes = [
        "REGULAR",
        "PERMANENT",
        "PERMANENT FACULTY",
      ];

      const visitingTypes = [
        "VISITING",
        "VISITING FACULTY",
      ];

      if (visitingTypes.includes(facultyType)) {
        localStorage.setItem("sms_faculty_type", facultyType);
        navigate("/faculty/visiting/dashboard", { replace: true });
        return;
      }

      if (!permanentTypes.includes(facultyType)) {
        setStudents([]);
        setNotice({
          type: "error",
          text: "Your faculty category could not be verified. Please contact the administrator.",
        });
        return;
      }

      localStorage.setItem("sms_faculty_type", facultyType);

      // Existing faculty-specific, read-only endpoint.
      const response = await api.get("/faculty/students");
      const payload = response?.data;

      const records = Array.isArray(payload)
        ? payload
        : Array.isArray(payload?.students)
          ? payload.students
          : Array.isArray(payload?.data)
            ? payload.data
            : [];

      setStudents(records);
    } catch (error) {
      setStudents([]);

      const statusCode = error.response?.status;

      if (statusCode === 401 || statusCode === 403) {
        if (statusCode === 401) {
          clearAuthSession();

          navigate("/login/faculty", { replace: true });
          return;
        }

        setNotice({
          type: "error",
          text:
            error.response?.data?.message ||
            "You are not authorised to view the student directory.",
        });

        return;
      }

      setNotice({
        type: "error",
        text:
          error.response?.data?.message ||
          "Unable to load student records. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadStudents();
    // Load once when the page opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filteredStudents = useMemo(() => {
    const query = search.trim().toLowerCase();
    const sessionQuery = session.trim().toLowerCase();

    return students.filter((student) => {
      const studentCourse = String(
        student.courseId || student.course || ""
      ).toUpperCase();

      const studentSession = String(
        student.sessionId ||
        student.session ||
        student.admissionYear ||
        ""
      );

      const studentStatus = isActiveStudent(student)
        ? "ACTIVE"
        : "INACTIVE";

      const matchesCourse =
        course === "ALL" || studentCourse.includes(course);

      const matchesStatus =
        status === "ALL" || studentStatus === status;

      const matchesSession =
        !sessionQuery ||
        studentSession.toLowerCase().includes(sessionQuery);

      const searchableValues = [
        student.studentId,
        student.name,
        student.phoneNumber,
        student.email,
        student.dateOfBirth,
        student.courseId,
        student.course,
        student.sessionId,
        student.session,
        student.currentSemesterId,
        student.fatherName,
        student.fatherPhoneNumber,
        student.motherName,
        student.motherPhoneNumber,
      ];

      const matchesSearch =
        !query ||
        searchableValues.some((value) =>
          String(value ?? "").toLowerCase().includes(query)
        );

      return (
        matchesCourse &&
        matchesStatus &&
        matchesSession &&
        matchesSearch
      );
    });
  }, [students, search, course, status, session]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredStudents.length / pageSize)
  );

  const pageStudents = filteredStudents.slice(
    (page - 1) * pageSize,
    page * pageSize
  );

  useEffect(() => {
    setPage(1);
  }, [search, course, status, session, pageSize]);

  useEffect(() => {
    setPage((current) => Math.min(current, totalPages));
  }, [totalPages]);

  const activeCount = filteredStudents.filter(isActiveStudent).length;
  const inactiveCount = filteredStudents.length - activeCount;

  function resetFilters() {
    setSearch("");
    setCourse("ALL");
    setStatus("ALL");
    setSession("");
    setPage(1);
  }

  function exportExcel() {
    if (!filteredStudents.length) {
      setNotice({
        type: "error",
        text: "There are no matching student records to export.",
      });
      return;
    }

    const rows = filteredStudents.map((student) => ({
      "Student ID": student.studentId || "",
      "Student Name": student.name || "",
      "Phone Number": student.phoneNumber || "",
      Email: student.email || "",
      "Date of Birth": student.dateOfBirth || "",
      Course: student.courseId || student.course || "",
      "Admission Session": student.sessionId || student.session || "",
      "Current Semester": student.currentSemesterId || "",
      "Father's Name": student.fatherName || "",
      "Father's Phone": student.fatherPhoneNumber || "",
      "Mother's Name": student.motherName || "",
      "Mother's Phone": student.motherPhoneNumber || "",
      Status: isActiveStudent(student) ? "Active" : "Inactive",
    }));

    const worksheet = XLSX.utils.json_to_sheet(rows);

    worksheet["!cols"] = [
      { wch: 18 },
      { wch: 26 },
      { wch: 17 },
      { wch: 28 },
      { wch: 16 },
      { wch: 13 },
      { wch: 19 },
      { wch: 18 },
      { wch: 25 },
      { wch: 17 },
      { wch: 25 },
      { wch: 17 },
      { wch: 13 },
    ];

    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(
      workbook,
      worksheet,
      "Students"
    );

    XLSX.writeFile(
      workbook,
      "Faculty_Student_List.xlsx"
    );

    setNotice({
      type: "success",
      text: "The filtered student list has been exported successfully.",
    });
  }

  function printStudents() {
    if (!filteredStudents.length) {
      setNotice({
        type: "error",
        text: "There are no matching student records to print.",
      });
      return;
    }

    const rows = filteredStudents
      .map(
        (student, index) => `
          <tr>
            <td>${index + 1}</td>
            <td>${escapeHtml(student.studentId)}</td>
            <td>${escapeHtml(student.name)}</td>
            <td>${escapeHtml(student.phoneNumber)}</td>
            <td>${escapeHtml(student.email)}</td>
            <td>${escapeHtml(student.courseId || student.course)}</td>
            <td>${escapeHtml(student.sessionId || student.session)}</td>
            <td>${escapeHtml(student.currentSemesterId)}</td>
            <td>${isActiveStudent(student) ? "Active" : "Inactive"}</td>
          </tr>
        `
      )
      .join("");

    const printWindow = window.open(
      "",
      "_blank",
      "width=1100,height=750"
    );

    if (!printWindow) {
      setNotice({
        type: "error",
        text: "Please allow pop-ups to print the student list.",
      });
      return;
    }

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Faculty Student Directory</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              padding: 25px;
              color: #252c43;
            }

            h1 {
              color: #202945;
              margin-bottom: 5px;
            }

            p {
              color: #697286;
              font-size: 12px;
            }

            table {
              width: 100%;
              border-collapse: collapse;
              margin-top: 22px;
            }

            th, td {
              padding: 9px;
              border: 1px solid #ddd;
              text-align: left;
              font-size: 10px;
            }

            th {
              background: #f4f5f8;
              color: #202945;
            }

            @media print {
              body { padding: 0; }
            }
          </style>
        </head>

        <body>
          <h1>Faculty Student Directory</h1>
          <p>MCA Department · Read-only student listing</p>
          <p>Matching records: ${filteredStudents.length}</p>

          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Student ID</th>
                <th>Name</th>
                <th>Phone</th>
                <th>Email</th>
                <th>Course</th>
                <th>Session</th>
                <th>Semester</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>${rows}</tbody>
          </table>
        </body>
      </html>
    `);

    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
  }

  return (
    <div className="fs-page">
      <style>{`
        /* ===========================================================
           BASE
           =========================================================== */
        .fs-page,
        .fs-page * {
          box-sizing: border-box;
        }

        .fs-page,
        .fs-page button,
        .fs-page input,
        .fs-page select,
        .fs-modal-backdrop,
        .fs-modal-backdrop button {
          font-family: Inter, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif !important;
          -webkit-font-smoothing: antialiased;
          text-rendering: optimizeLegibility;
        }

        /* NOTE: overflow-x is "clip" (not "hidden") so the left column can
           stay sticky. The page animation is opacity-only on purpose: a
           transform here would trap the position:fixed modal inside the page. */
        .fs-page {
          position: relative;
          isolation: isolate;
          min-height: 100vh;
          width: 100%;
          max-width: 2600px;       /* full screen width - no 1500px cap */
          margin: 0 auto;
          padding: 30px clamp(14px, 2.2vw, 56px) 42px;
          overflow-x: clip;
          color: #141d38;
          background:
            radial-gradient(ellipse at 5% 5%, #e8eaf1 0%, transparent 32%),
            radial-gradient(ellipse at 95% 15%, #f4ead8 0%, transparent 29%),
            linear-gradient(135deg, #f7f8fb 0%, #f2f3f7 50%, #faf7f0 100%);
          animation: fsPageEnter .45s ease both;
        }

        .fs-page::before,
        .fs-page::after {
          position: absolute;
          z-index: -1;
          content: "";
          pointer-events: none;
          border-radius: 50%;
        }

        .fs-page::before {
          width: 330px;
          height: 330px;
          top: 170px;
          right: -210px;
          border: 45px solid #c19a520d;
        }

        .fs-page::after {
          width: 250px;
          height: 250px;
          bottom: 30px;
          left: -180px;
          border: 35px solid #303b5d0b;
        }

        @keyframes fsPageEnter { from { opacity: 0; } to { opacity: 1; } }
        @keyframes fsCardEnter {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: none; }
        }
        @keyframes fsSpin { to { transform: rotate(360deg); } }
        @keyframes fsFadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes fsModalEnter {
          from { opacity: 0; transform: translateY(15px) scale(.98); }
          to { opacity: 1; transform: none; }
        }
        @keyframes fsSheetEnter { from { transform: translateY(100%); } to { transform: none; } }

        /* Back button */
        .fs-back {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 18px;
          padding: 10px 15px;
          border: 1px solid #d9c49e;
          border-radius: 10px;
          background: #ffffffd9;
          color: #7a5a22;
          font-size: 13px;
          font-weight: 850;
          cursor: pointer;
          transition: .22s ease;
          box-shadow: 0 3px 12px #20294508;
        }

        .fs-back:hover {
          transform: translateX(-3px);
          border-color: ${COLORS.gold};
          background: ${COLORS.goldLight};
          box-shadow: 0 6px 15px #c19a5220;
        }

        /* Header */
        .fs-top {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 22px;
          margin-bottom: 18px;
          padding: 26px 28px;
          overflow: hidden;
          border: 1px solid #ffffff;
          border-radius: 20px;
          background: linear-gradient(110deg, #664f05 0%, #927f40ed 65%, #fbf5e9 100%);
          box-shadow: 0 8px 28px #2029450c;
        }

        .fs-top::after {
          position: absolute;
          top: -70px;
          right: -35px;
          width: 210px;
          height: 210px;
          border: 30px solid #c19a5215;
          border-radius: 50%;
          content: "";
          pointer-events: none;
        }

        .fs-top-content { position: relative; z-index: 1; }

        .fs-eyebrow {
          display: flex;
          align-items: center;
          gap: 7px;
          color: #3b2a04;
          font-size: 11px;
          font-weight: 900;
          letter-spacing: 1.7px;
        }
        .fs-eyebrow-dark { color: #7a5513; }

        .fs-eyebrow-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: ${COLORS.gold};
        }

        .fs-top h1 {
          margin: 9px 0 7px;
          color: #fff;
          font-size: clamp(26px, 3vw, 36px);
          font-weight: 850;
          letter-spacing: -.9px;
        }

        .fs-top p {
          max-width: 760px;
          margin: 0;
          color: #fff6df;
          font-size: 13.5px;
          font-weight: 500;
          line-height: 1.75;
        }

        .fs-header-icon {
          position: relative;
          z-index: 1;
          width: 70px;
          height: 70px;
          display: grid;
          place-items: center;
          flex-shrink: 0;
          border: 1px solid #b6862d;
          border-radius: 20px;
          background: linear-gradient(145deg, #fbf4e7, #f1e4ca);
          color: #92713b;
          box-shadow: 0 7px 18px #c19a5218;
        }

        /* Action buttons */
        .fs-actions {
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
          justify-content: flex-end;
          margin-bottom: 18px;
        }

        .fs-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          min-height: 44px;
          padding: 10px 16px;
          border: 1.5px solid #d9cfb4;
          border-radius: 11px;
          background: white;
          color: #2f3850;
          font-size: 13px;
          font-weight: 850;
          cursor: pointer;
          transition: .22s ease;
        }

        .fs-button:hover:not(:disabled) {
          transform: translateY(-2px);
          border-color: ${COLORS.gold};
          color: #7a5a22;
          box-shadow: 0 5px 13px #20294510;
        }

        .fs-button:active:not(:disabled) { transform: scale(.97); }
        .fs-button:disabled { opacity: .48; cursor: not-allowed; }

        .fs-button.primary {
          border-color: ${COLORS.navy};
          background: ${COLORS.navy};
          color: white;
        }

        .fs-button.primary:hover:not(:disabled) {
          border-color: ${COLORS.navy2};
          background: ${COLORS.navy2};
          color: white;
        }

        /* Notifications */
        .fs-notice {
          display: flex;
          align-items: center;
          gap: 10px;
          margin: 0 0 18px;
          padding: 14px 16px;
          border: 1.5px solid;
          border-radius: 12px;
          font-size: 14px;
          font-weight: 600;
          line-height: 1.6;
          animation: fsCardEnter .3s ease both;
        }
        .fs-notice span { flex: 1; }
        .fs-notice button {
          display: grid;
          place-items: center;
          width: 34px;
          height: 34px;
          border: 0;
          background: transparent;
          color: inherit;
          cursor: pointer;
        }
        .fs-notice.success { border-color: #b9dfc9; background: #eff9f2; color: #1d5a35; }
        .fs-notice.error { border-color: #e8c0bd; background: #fff5f4; color: #8a2323; }

        /* ===========================================================
           35 / 65 SPLIT
           left  = summary + filters
           right = scrollable student table
           =========================================================== */
        .fs-split {
          display: grid;
          grid-template-columns: minmax(0, 1fr);
          gap: 18px;
          align-items: start;
        }
        .fs-side { display: flex; flex-direction: column; gap: 16px; min-width: 0; }
        .fs-main { min-width: 0; }

        /* Statistics (3 tiles in the left column) */
        .fs-stats {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 12px;
        }

        .fs-stat {
          position: relative;
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 12px;
          min-width: 0;
          padding: 16px;
          overflow: hidden;
          border: 1.5px solid #e2d6ba;
          border-radius: 16px;
          background: #ffffffed;
          box-shadow: 0 8px 22px rgba(32,41,69,.09);
          animation: fsCardEnter .45s ease both;
          transition: transform .23s ease, box-shadow .23s ease;
        }
        .fs-stat:nth-child(2) { animation-delay: .07s; }
        .fs-stat:nth-child(3) { animation-delay: .14s; }
        .fs-stat:hover { transform: translateY(-4px); box-shadow: 0 12px 25px #20294512; }

        .fs-stat-icon {
          width: 44px;
          height: 44px;
          display: grid;
          place-items: center;
          flex-shrink: 0;
          border-radius: 13px;
          background: #edf0f7;
          color: ${COLORS.navy2};
        }
        .fs-stat.active .fs-stat-icon { background: #eaf6ef; color: #32835d; }
        .fs-stat.inactive .fs-stat-icon { background: #fff0ef; color: #b15c5c; }

        .fs-stat-info { min-width: 0; }
        .fs-stat-info span {
          display: block;
          color: #5d6882;
          font-size: 12px;
          font-weight: 800;
        }
        .fs-stat-info strong {
          display: block;
          margin-top: 4px;
          color: #141d38;
          font-size: 28px;
          font-weight: 900;
          letter-spacing: -.6px;
        }
        .fs-stat.active .fs-stat-info strong { color: #32835d; }
        .fs-stat.inactive .fs-stat-info strong { color: #b15c5c; }

        /* Panels */
        .fs-panel {
          padding: 22px;
          border: 1.5px solid #cdb987;
          border-radius: 18px;
          background: #ffffffed;
          box-shadow: 0 10px 28px rgba(32,41,69,.10);
          animation: fsCardEnter .5s .1s ease both;
        }

        .fs-filter-head,
        .fs-results-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 16px;
          flex-wrap: wrap;
        }

        .fs-filter-head h3,
        .fs-results-head h3 {
          display: flex;
          align-items: center;
          gap: 9px;
          margin: 0;
          color: ${COLORS.navy};
          font-size: 17px;
          font-weight: 850;
        }
        .fs-filter-head h3 svg,
        .fs-results-head h3 svg { color: #a27c37; }

        .fs-text-button {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          min-height: 38px;
          padding: 0 6px;
          border: 0;
          background: transparent;
          color: #7a5a22;
          font-size: 13px;
          font-weight: 850;
          cursor: pointer;
          transition: .2s ease;
        }
        .fs-text-button:hover { color: ${COLORS.navy}; transform: translateY(-1px); }

        .fs-filter-grid {
          display: grid;
          grid-template-columns: minmax(0, 1fr);
          gap: 14px;
        }

        .fs-field label {
          display: block;
          margin-bottom: 8px;
          color: #44506a;
          font-size: 11.5px;
          font-weight: 900;
          letter-spacing: .8px;
          text-transform: uppercase;
        }

        .fs-field input,
        .fs-field select,
        .fs-search input {
          width: 100%;
          height: 46px;
          padding: 0 13px;
          border: 1.5px solid #cfd4e0;
          border-radius: 10px;
          outline: none;
          color: #141d38;
          background: white;
          font: inherit;
          font-size: 14px;
          font-weight: 600;
          transition: border-color .2s ease, box-shadow .2s ease;
        }

        .fs-field input:focus,
        .fs-field select:focus,
        .fs-search input:focus {
          border-color: ${COLORS.gold};
          box-shadow: 0 0 0 4px #c19a5230;
        }

        .fs-search { position: relative; }
        .fs-search svg {
          position: absolute;
          left: 14px;
          top: 50%;
          transform: translateY(-50%);
          color: #8d95a5;
          pointer-events: none;
        }
        .fs-search input { padding-left: 42px; }

        .fs-count { color: #44506a; font-size: 13px; font-weight: 600; }
        .fs-count strong { color: #141d38; font-weight: 900; }

        /* Table - scrolls inside the right panel */
        .fs-table-wrap {
          overflow: auto;
          border: 2px solid #c6b17f;
          border-radius: 14px;
          background: white;
          max-height: calc(100vh - 330px);
          min-height: 320px;
          scrollbar-width: thin;
          scrollbar-color: #c19a52 #f5f6f9;
        }

        .fs-table {
          width: 100%;
          min-width: 760px;
          border-collapse: separate;
          border-spacing: 0;
        }

        .fs-table th {
          position: sticky;
          top: 0;
          z-index: 2;
          padding: 14px 14px;
          border-bottom: 1.5px solid #e2e4eb;
          background: #f5f6f9;
          color: #44506a;
          font-size: 11.5px;
          font-weight: 850;
          letter-spacing: .7px;
          text-align: left;
          text-transform: uppercase;
          white-space: nowrap;
        }

        .fs-table td {
          padding: 14px;
          border-top: 1px solid #eceef2;
          color: #1f2842;
          font-size: 14px;
          font-weight: 500;
          white-space: nowrap;
          transition: background .2s ease;
        }

        .fs-table tbody tr { transition: background .2s ease; }
        .fs-table tbody tr:hover td { background: #f8efd9; }

        .fs-table td strong { color: #141d38; font-size: 14px; font-weight: 850; }

        .fs-status {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 6px 12px;
          border-radius: 20px;
          font-size: 11px;
          font-weight: 900;
          letter-spacing: .5px;
        }
        .fs-status.active { background: #eaf6ef; color: #1d5a35; }
        .fs-status.inactive { background: #fff0ef; color: #8a2323; }

        .fs-view {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          width: 40px;
          height: 40px;
          border: 1.5px solid #e2d3b8;
          border-radius: 10px;
          background: #fffaf0;
          color: #7a5a22;
          font-size: 13px;
          font-weight: 850;
          cursor: pointer;
          transition: .2s ease;
        }
        .fs-view:hover {
          transform: translateY(-2px);
          border-color: ${COLORS.gold};
          background: ${COLORS.goldLight};
          box-shadow: 0 4px 10px #c19a5220;
        }

        .fs-empty {
          padding: 52px 15px;
          text-align: center;
          color: #5d6882;
          font-size: 14px;
          white-space: normal;
        }
        .fs-empty svg { display: block; margin: 0 auto 12px; color: #b6a47e; }
        .fs-empty strong { display: block; margin-bottom: 5px; color: ${COLORS.navy}; font-size: 16px; }

        .fs-loading {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          padding: 48px;
          color: #44506a;
          font-size: 14px;
        }
        .fs-spin { animation: fsSpin 1s linear infinite; }

        /* Pagination */
        .fs-pagination {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-top: 16px;
          flex-wrap: wrap;
        }
        .fs-page-buttons { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
        .fs-page-buttons button {
          min-width: 40px;
          height: 40px;
          display: grid;
          place-items: center;
          border: 1.5px solid #cfc7b2;
          border-radius: 10px;
          color: #141d38;
          background: white;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
          transition: .2s ease;
        }
        .fs-page-buttons button:hover:not(:disabled) {
          border-color: ${COLORS.gold};
          color: #7a5a22;
          transform: translateY(-2px);
        }
        .fs-page-buttons button.current { border-color: ${COLORS.navy}; background: ${COLORS.navy}; color: white; }
        .fs-page-buttons button:disabled { opacity: .4; cursor: not-allowed; }

        .fs-page-size {
          height: 40px;
          padding: 0 10px;
          border: 1.5px solid #cfc7b2;
          border-radius: 10px;
          color: #2f3850;
          background: white;
          font-size: 13px;
          font-weight: 600;
          outline: none;
        }

        /* Read-only information */
        .fs-readonly-banner {
          display: flex;
          align-items: flex-start;
          gap: 11px;
          margin-top: 20px;
          padding: 15px 18px;
          border: 1.5px solid #e5d5b5;
          border-radius: 13px;
          background: #fffaf0e8;
          color: #44506a;
          font-size: 13px;
          font-weight: 500;
          line-height: 1.75;
        }
        .fs-readonly-banner svg { flex-shrink: 0; margin-top: 3px; color: #8a6420; }

        /* Student details modal */
        .fs-modal-backdrop {
          position: fixed;
          inset: 0;
          z-index: 1500;
          display: grid;
          place-items: center;
          padding: 18px;
          background: #111a30a8;
          backdrop-filter: blur(6px);
          animation: fsFadeIn .2s ease both;
        }

        .fs-modal {
          width: 100%;
          max-width: 760px;
          max-height: 90vh;
          overflow: auto;
          padding: 26px;
          border: 1.5px solid #d8bd80;
          border-radius: 20px;
          background: #fff;
          box-shadow: 0 25px 80px #0003;
          animation: fsModalEnter .3s ease both;
        }

        .fs-modal-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 19px;
        }
        .fs-modal-head h2 { margin: 7px 0 4px; color: #141d38; font-size: 24px; font-weight: 850; }
        .fs-modal-head p { margin: 0; color: #44506a; font-size: 13px; }

        .fs-close {
          width: 42px;
          height: 42px;
          display: grid;
          place-items: center;
          flex-shrink: 0;
          border: 1.5px solid #dedfe5;
          border-radius: 11px;
          background: white;
          color: #687286;
          cursor: pointer;
          transition: .2s ease;
        }
        .fs-close:hover { border-color: #d5a7a2; background: #fff5f4; color: #a04a4a; transform: rotate(5deg); }

        .fs-modal-student {
          display: flex;
          align-items: center;
          gap: 14px;
          padding: 16px;
          border: 1.5px solid #e4e5e9;
          border-radius: 14px;
          background: #f8f9fb;
        }
        .fs-modal-avatar {
          width: 52px;
          height: 52px;
          display: grid;
          place-items: center;
          flex-shrink: 0;
          border-radius: 14px;
          background: #eee5d5;
          color: #826536;
          font-size: 20px;
          font-weight: 900;
        }
        .fs-modal-identity { min-width: 0; flex: 1; }
        .fs-modal-identity strong,
        .fs-modal-identity span { display: block; }
        .fs-modal-identity strong { color: #141d38; font-size: 17px; font-weight: 850; overflow-wrap: break-word; }
        .fs-modal-identity span { margin-top: 5px; color: #5d6882; font-size: 13px; font-weight: 700; }

        .fs-detail-section { margin-top: 20px; }
        .fs-detail-section-title {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 12px;
          color: #141d38;
          font-size: 14px;
          font-weight: 900;
        }
        .fs-detail-section-title svg { color: #99753b; }

        .fs-detail-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }

        .fs-detail-item {
          display: flex;
          align-items: flex-start;
          gap: 11px;
          min-width: 0;
          padding: 14px;
          border: 1.5px solid #e3d8bd;
          border-radius: 12px;
          background: white;
          transition: .2s ease;
        }
        .fs-detail-item:hover { transform: translateY(-2px); border-color: #d8c49f; background: #fdfbf7; }
        .fs-detail-icon {
          width: 34px;
          height: 34px;
          display: grid;
          place-items: center;
          flex-shrink: 0;
          border-radius: 9px;
          background: #f7f0e3;
          color: #99753b;
        }
        .fs-detail-item small { display: block; margin: 1px 0 5px; color: #5d6882; font-size: 12px; font-weight: 700; }
        .fs-detail-item strong { display: block; overflow-wrap: anywhere; color: #141d38; font-size: 14px; font-weight: 800; line-height: 1.5; }

        .fs-readonly-note {
          display: flex;
          align-items: flex-start;
          gap: 9px;
          margin-top: 17px;
          padding: 14px;
          border: 1.5px solid #cfe4d6;
          border-radius: 11px;
          background: #f0f5f2;
          color: #2f6a4a;
          font-size: 13px;
          font-weight: 500;
          line-height: 1.7;
        }
        .fs-readonly-note svg { flex-shrink: 0; margin-top: 2px; }

        .fs-modal-footer { display: flex; justify-content: flex-end; margin-top: 19px; }

        .fs-view:focus-visible,
        .fs-button:focus-visible,
        .fs-back:focus-visible,
        .fs-page-buttons button:focus-visible,
        .fs-close:focus-visible { outline: 3px solid #c19a52; outline-offset: 3px; }

        /* ===========================================================
           DESKTOP >= 1000px : 35 / 65 split
           =========================================================== */
        @media (min-width: 1000px) {
          .fs-split { grid-template-columns: minmax(0, 35fr) minmax(0, 65fr); gap: 26px; }
          .fs-side {
            position: sticky;
            top: 16px;
            max-height: calc(100vh - 32px);
            overflow-y: auto;
            padding: 2px 6px 2px 2px;
            scrollbar-width: thin;
            scrollbar-color: #c19a52 transparent;
          }
          .fs-main .fs-panel { min-height: calc(100vh - 150px); }
        }

        /* ===========================================================
           LARGE SCREENS >= 901px : bigger text
           =========================================================== */
        @media (min-width: 901px) {
          .fs-page { padding: 38px clamp(24px, 2.2vw, 56px) 60px; }
          .fs-back { font-size: 16px; gap: 10px; padding: 12px 18px; }
          .fs-back svg { width: 20px; height: 20px; }
          .fs-top { padding: 38px 44px; border-radius: 30px; gap: 28px; margin-bottom: 22px; }
          .fs-eyebrow { font-size: 14px; letter-spacing: 2.2px; }
          .fs-top h1 { font-size: clamp(38px, 3.2vw, 54px); }
          .fs-top p { font-size: 19px; line-height: 1.7; }
          .fs-header-icon { width: 92px; height: 92px; border-radius: 26px; }
          .fs-header-icon svg { width: 44px; height: 44px; }
          .fs-actions { gap: 14px; margin-bottom: 22px; }
          .fs-button { min-height: 54px; padding: 0 26px; font-size: 16px; border-radius: 14px; gap: 10px; }
          .fs-button svg { width: 20px; height: 20px; }
          .fs-notice { padding: 18px 22px; font-size: 16px; border-radius: 15px; gap: 14px; }
          .fs-notice svg { width: 22px; height: 22px; }

          .fs-stat { padding: 20px; border-radius: 20px; gap: 14px; }
          .fs-stat-icon { width: 54px; height: 54px; border-radius: 16px; }
          .fs-stat-icon svg { width: 26px; height: 26px; }
          .fs-stat-info span { font-size: 14.5px; }
          .fs-stat-info strong { font-size: 36px; }

          .fs-panel { padding: 28px; border-radius: 24px; }
          .fs-filter-head h3,
          .fs-results-head h3 { font-size: 21px; }
          .fs-filter-head h3 svg,
          .fs-results-head h3 svg { width: 22px; height: 22px; }
          .fs-text-button { font-size: 15px; }
          .fs-filter-grid { gap: 18px; }
          .fs-field label { font-size: 13px; margin-bottom: 10px; }
          .fs-field input, .fs-field select, .fs-search input { height: 54px; font-size: 16px; padding: 0 16px; border-radius: 13px; }
          .fs-search input { padding-left: 50px; }
          .fs-search svg { width: 21px; height: 21px; left: 17px; }
          .fs-count { font-size: 15.5px; }

          .fs-table-wrap { border-radius: 18px; }
          .fs-table th { font-size: 13px; padding: 18px 20px; }
          .fs-table td { font-size: 16px; padding: 17px 20px; }
          .fs-table td strong { font-size: 16px; }
          .fs-status { font-size: 12.5px; padding: 7px 15px; }
          .fs-view { width: 46px; height: 46px; border-radius: 12px; }
          .fs-view svg { width: 22px; height: 22px; }
          .fs-empty { padding: 70px 20px; font-size: 17px; }
          .fs-empty svg { width: 46px; height: 46px; }
          .fs-empty strong { font-size: 21px; }
          .fs-loading { font-size: 17px; padding: 70px; }
          .fs-pagination { margin-top: 22px; gap: 16px; }
          .fs-page-buttons { gap: 8px; }
          .fs-page-buttons button { min-width: 48px; height: 48px; font-size: 15px; border-radius: 12px; }
          .fs-page-buttons button svg { width: 20px; height: 20px; }
          .fs-page-size { height: 48px; font-size: 15px; padding: 0 14px; border-radius: 12px; }
          .fs-readonly-banner { font-size: 16px; padding: 18px 24px; border-radius: 16px; gap: 14px; }
          .fs-readonly-banner svg { width: 24px; height: 24px; }

          .fs-modal { max-width: 1040px; width: min(1040px, 94vw); max-height: 92vh; padding: 38px; border-radius: 28px; }
          .fs-modal-head { margin-bottom: 24px; }
          .fs-modal-head h2 { font-size: 34px; }
          .fs-modal-head p { font-size: 17px; }
          .fs-close { width: 54px; height: 54px; }
          .fs-close svg { width: 26px; height: 26px; }
          .fs-modal-student { gap: 22px; padding: 22px 28px; border-radius: 18px; }
          .fs-modal-avatar { width: 76px; height: 76px; font-size: 28px; border-radius: 20px; }
          .fs-modal-identity strong { font-size: 26px; }
          .fs-modal-identity span { font-size: 16px; }
          .fs-detail-section { margin-top: 26px; }
          .fs-detail-section-title { font-size: 18px; gap: 12px; margin-bottom: 16px; }
          .fs-detail-section-title svg { width: 24px; height: 24px; }
          .fs-detail-grid { gap: 16px; }
          .fs-detail-item { gap: 16px; padding: 18px 20px; border-radius: 15px; }
          .fs-detail-icon { width: 50px; height: 50px; border-radius: 14px; }
          .fs-detail-icon svg { width: 24px; height: 24px; }
          .fs-detail-item small { font-size: 14px; }
          .fs-detail-item strong { font-size: 19px; line-height: 1.4; }
          .fs-readonly-note { font-size: 15px; padding: 18px; }
          .fs-modal-footer { margin-top: 26px; }
        }

        @media (min-width: 1900px) {
          .fs-table td { font-size: 18px; }
          .fs-table th { font-size: 14px; }
        }

        /* ===========================================================
           TABLET <= 900px
           =========================================================== */
        @media (max-width: 900px) {
          .fs-top { align-items: flex-start; }
          .fs-actions { justify-content: flex-start; }
          .fs-table-wrap { max-height: 70vh; }
        }

        /* ===========================================================
           ANDROID / PHONES <= 650px
           =========================================================== */
        @media (max-width: 650px) {
          .fs-page {
            padding: 14px 12px calc(32px + env(safe-area-inset-bottom));
            min-height: 100dvh;
          }
          .fs-back { min-height: 46px; font-size: 14.5px; margin-bottom: 12px; }
          .fs-top { padding: 20px; border-radius: 18px; }
          .fs-top h1 { font-size: 28px; }
          .fs-top p { font-size: 14.5px; line-height: 1.6; }
          .fs-eyebrow { font-size: 11.5px; }
          .fs-header-icon { width: 50px; height: 50px; border-radius: 15px; }
          .fs-header-icon svg { width: 24px; height: 24px; }

          .fs-actions { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
          .fs-actions .fs-button { min-height: 50px; font-size: 14.5px; }
          .fs-actions .fs-button.primary { grid-column: 1 / -1; }

          .fs-stats { gap: 9px; }
          .fs-stat { padding: 13px 12px; gap: 10px; border-radius: 15px; }
          .fs-stat-icon { width: 38px; height: 38px; border-radius: 11px; }
          .fs-stat-icon svg { width: 19px; height: 19px; }
          .fs-stat-info span { font-size: 11.5px; }
          .fs-stat-info strong { font-size: 24px; }

          .fs-panel { padding: 15px; border-radius: 18px; }
          .fs-filter-head h3, .fs-results-head h3 { font-size: 17px; }
          .fs-field label { font-size: 12px; }
          /* 16px stops Android Chrome from zooming in on focus */
          .fs-field input, .fs-field select, .fs-search input { height: 52px; font-size: 16px; }
          .fs-count { font-size: 13.5px; }

          /* students become cards - no sideways scrolling */
          .fs-table-wrap { border: 0; max-height: none; min-height: 0; overflow: visible; background: transparent; }
          .fs-table { min-width: 0; display: block; }
          .fs-table thead { display: none; }
          .fs-table tbody { display: grid; gap: 10px; }
          .fs-table tr {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 12px;
            padding: 14px;
            border: 1.5px solid #e2d6ba;
            border-radius: 15px;
            background: #fff;
          }
          .fs-table tr:has(.fs-state-cell) { display: block; padding: 0; border: 0; background: transparent; }
          .fs-table td { display: block; padding: 0; border: 0; font-size: 15px; white-space: normal; }
          .fs-table tbody tr:hover td { background: transparent; }
          .fs-table td[data-label]::before {
            content: attr(data-label);
            display: block;
            margin-bottom: 4px;
            color: #5d6882;
            font-size: 11.5px;
            font-weight: 800;
            letter-spacing: .4px;
            text-transform: uppercase;
          }
          .fs-table td.fs-name { grid-column: 1 / -1; }
          .fs-table td.fs-action { grid-column: 1 / -1; }
          .fs-table td strong { font-size: 16px; }
          .fs-view { width: 100%; height: 48px; font-size: 14.5px; }
          .fs-view::after { content: "View details"; }

          .fs-pagination { flex-direction: column; align-items: stretch; }
          .fs-page-buttons { justify-content: space-between; }
          .fs-page-buttons button { flex: 1; min-width: 0; height: 46px; }
          .fs-page-size { flex: 2; height: 46px; font-size: 14px; }

          .fs-readonly-banner { font-size: 13.5px; padding: 14px; }

          /* modal becomes a bottom sheet */
          .fs-modal-backdrop { padding: 0; place-items: end stretch; }
          .fs-modal {
            max-width: 100%;
            max-height: 94dvh;
            padding: 20px 16px calc(16px + env(safe-area-inset-bottom));
            border-radius: 24px 24px 0 0;
            animation: fsSheetEnter .3s cubic-bezier(.2,.8,.2,1) both;
          }
          .fs-modal-head h2 { font-size: 22px; }
          .fs-close { width: 46px; height: 46px; }
          .fs-modal-student { flex-wrap: wrap; }
          .fs-detail-grid { grid-template-columns: 1fr; }
          .fs-detail-item small { font-size: 12.5px; }
          .fs-detail-item strong { font-size: 15px; }
          .fs-readonly-note { font-size: 13.5px; }
          .fs-modal-footer .fs-button { width: 100%; min-height: 50px; }
        }

        @media (max-width: 380px) {
          .fs-stats { grid-template-columns: 1fr; }
          .fs-stat { flex-direction: row; align-items: center; }
        }

        @media (hover: none) {
          .fs-stat:hover, .fs-button:hover, .fs-view:hover { transform: none !important; }
        }

        @media (prefers-reduced-motion: reduce) {
          .fs-page *,
          .fs-page *::before,
          .fs-page *::after,
          .fs-modal,
          .fs-modal-backdrop {
            animation: none !important;
            transition: none !important;
            scroll-behavior: auto !important;
          }
        }
      `}</style>

      {/* Back to Dashboard */}
      <button
        type="button"
        className="fs-back"
        onClick={() => navigate(`${base}/dashboard`)}
      >
        <ArrowLeft size={15} />
        Back to Dashboard
      </button>

      {/* Page Header */}
      <header className="fs-top">
        <div className="fs-top-content">
          <span className="fs-eyebrow">
            <span className="fs-eyebrow-dot" />
            FACULTY / DEPARTMENT DIRECTORY
          </span>

          <h1>View All Students</h1>

          <p>
            Browse student records and academic details for the department.
            Search, filter, view individual records, and export the required
            student information.
          </p>
        </div>

        <div className="fs-header-icon">
          <Users size={29} />
        </div>
      </header>

      {/* Action Buttons */}
      <div className="fs-actions">
        <button
          type="button"
          className="fs-button"
          onClick={loadStudents}
          disabled={loading}
        >
          <RefreshCw size={14} />
          Refresh
        </button>

        <button
          type="button"
          className="fs-button"
          onClick={printStudents}
          disabled={loading || !filteredStudents.length}
        >
          <Printer size={14} />
          Print
        </button>

        <button
          type="button"
          className="fs-button primary"
          onClick={exportExcel}
          disabled={loading || !filteredStudents.length}
        >
          <Download size={14} />
          Export Excel
        </button>
      </div>

      <Notice
        notice={notice}
        onClose={() => setNotice({ type: "", text: "" })}
      />

      <div className="fs-split">
        {/* ======================= LEFT (35%) ======================= */}
        <aside className="fs-side">
          {/* Statistics */}
          <section className="fs-stats">
            <div className="fs-stat">
              <div className="fs-stat-icon">
                <Users size={21} />
              </div>

              <div className="fs-stat-info">
                <span>Matching Students</span>
                <strong>{filteredStudents.length}</strong>
              </div>
            </div>

            <div className="fs-stat active">
              <div className="fs-stat-icon">
                <UserCheck size={21} />
              </div>

              <div className="fs-stat-info">
                <span>Active Students</span>
                <strong>{activeCount}</strong>
              </div>
            </div>

            <div className="fs-stat inactive">
              <div className="fs-stat-icon">
                <UserX size={21} />
              </div>

              <div className="fs-stat-info">
                <span>Inactive Students</span>
                <strong>{inactiveCount}</strong>
              </div>
            </div>
          </section>

          {/* Filters */}
          <section className="fs-panel">
            <div className="fs-filter-head">
              <h3>
                <SlidersHorizontal size={17} />
                Refine Student Listing
              </h3>

              <button
                type="button"
                className="fs-text-button"
                onClick={resetFilters}
              >
                <RotateCcw size={13} />
                Reset all
              </button>
            </div>

            <div className="fs-filter-grid">
              <div className="fs-field">
                <label htmlFor="fs-search">Search</label>

                <div className="fs-search">
                  <Search size={16} />

                  <input
                    id="fs-search"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search ID, name, phone, email, semester..."
                    aria-label="Search students"
                  />
                </div>
              </div>

              <div className="fs-field">
                <label htmlFor="fs-course">Course / Department</label>

                <select
                  id="fs-course"
                  value={course}
                  onChange={(event) => setCourse(event.target.value)}
                >
                  <option value="ALL">All Courses</option>
                  <option value="MCA">MCA</option>
                  <option value="BCA">BCA</option>
                </select>
              </div>

              <div className="fs-field">
                <label htmlFor="fs-status">Student Status</label>

                <select
                  id="fs-status"
                  value={status}
                  onChange={(event) => setStatus(event.target.value)}
                >
                  <option value="ALL">All Status</option>
                  <option value="ACTIVE">Active</option>
                  <option value="INACTIVE">Inactive</option>
                </select>
              </div>

              <div className="fs-field">
                <label htmlFor="fs-session">Admission Session / Year</label>

                <input
                  id="fs-session"
                  value={session}
                  onChange={(event) => setSession(event.target.value)}
                  placeholder="Type session or year..."
                />
              </div>
            </div>
          </section>
        </aside>

        {/* ======================= RIGHT (65%) ======================= */}
        <main className="fs-main">
          <section className="fs-panel">
            <div className="fs-results-head">
              <h3>
                <Users size={18} />
                Student Records
              </h3>

              <span className="fs-count">
                Showing <strong>{filteredStudents.length}</strong> matching
                records
              </span>
            </div>

            {/* Student Table */}
            <div className="fs-table-wrap">
              <table className="fs-table">
                <thead>
                  <tr>
                    <th>Student ID</th>
                    <th>Student Name</th>
                    <th>Phone Number</th>
                    <th>Course</th>
                    <th>Session</th>
                    <th>Semester</th>
                    <th>Status</th>
                    <th>Details</th>
                  </tr>
                </thead>

                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan="8" className="fs-state-cell">
                        <div className="fs-loading">
                          <LoaderCircle className="fs-spin" size={20} />
                          Loading student records...
                        </div>
                      </td>
                    </tr>
                  ) : pageStudents.length === 0 ? (
                    <tr>
                      <td colSpan="8" className="fs-state-cell">
                        <div className="fs-empty">
                          {students.length === 0 ? (
                            <>
                              <Users size={32} />
                              <strong>No student records available</strong>
                              Student records will appear here when they are
                              available from the server.
                            </>
                          ) : (
                            <>
                              <SearchX size={32} />
                              <strong>No matching students found</strong>
                              Try changing your search text or filters.
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ) : (
                    pageStudents.map((student, index) => {
                      const active = isActiveStudent(student);
                      const id = student.studentId || `student-${index}`;

                      return (
                        <tr key={id}>
                          <td data-label="Student ID">
                            <strong>{student.studentId || "—"}</strong>
                          </td>

                          <td className="fs-name" data-label="Student Name">{student.name || "—"}</td>

                          <td data-label="Phone Number">{student.phoneNumber || "—"}</td>

                          <td data-label="Course">
                            {student.courseId || student.course || "—"}
                          </td>

                          <td data-label="Session">
                            {student.sessionId || student.session || "—"}
                          </td>

                          <td data-label="Semester">{student.currentSemesterId || "—"}</td>

                          <td data-label="Status">
                            <span
                              className={`fs-status ${
                                active ? "active" : "inactive"
                              }`}
                            >
                              {active ? "ACTIVE" : "INACTIVE"}
                            </span>
                          </td>

                          <td className="fs-action">
                            <button
                              type="button"
                              className="fs-view"
                              aria-label="View details"
                              onClick={() => setSelectedStudent(student)}
                            >
                              <Eye size={16} />
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="fs-pagination">
              <div className="fs-count">
                Page <strong>{page}</strong> of <strong>{totalPages}</strong>
                {" · "}
                {filteredStudents.length} records
              </div>

              <div className="fs-page-buttons">
                <select
                  className="fs-page-size"
                  value={pageSize}
                  onChange={(event) => setPageSize(Number(event.target.value))}
                  aria-label="Records per page"
                >
                  <option value={10}>10 / page</option>
                  <option value={20}>20 / page</option>
                  <option value={50}>50 / page</option>
                </select>

                <button
                  type="button"
                  onClick={() => setPage(1)}
                  disabled={page === 1}
                  aria-label="First page"
                >
                  <ChevronsLeft size={14} />
                </button>

                <button
                  type="button"
                  onClick={() => setPage((value) => Math.max(1, value - 1))}
                  disabled={page === 1}
                  aria-label="Previous page"
                >
                  <ChevronLeft size={14} />
                </button>

                <button
                  type="button"
                  className="current"
                  aria-current="page"
                >
                  {page}
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setPage((value) => Math.min(totalPages, value + 1))
                  }
                  disabled={page === totalPages}
                  aria-label="Next page"
                >
                  <ChevronRight size={14} />
                </button>

                <button
                  type="button"
                  onClick={() => setPage(totalPages)}
                  disabled={page === totalPages}
                  aria-label="Last page"
                >
                  <ChevronsRight size={14} />
                </button>
              </div>
            </div>
          </section>
        </main>
      </div>

      {/* Read-only notice */}
      <div className="fs-readonly-banner">
        <ShieldCheck size={18} />

        <span>
          <strong>Read-only access:</strong> Permanent Faculty can view student
          information and export or print the filtered list. Student records
          cannot be edited, deleted, deactivated, or uploaded from this
          section.
        </span>
      </div>

      {/* Student Details Modal */}
      <StudentDetailsModal
        student={selectedStudent}
        onClose={() => setSelectedStudent(null)}
      />
    </div>
  );
}