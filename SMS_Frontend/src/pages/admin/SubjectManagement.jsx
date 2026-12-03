import { useEffect, useMemo, useRef, useState } from "react";
import * as XLSX from "xlsx";
import api from "../../services/api";
import {
  BookOpen,
  Search,
  RefreshCw,
  Upload,
  Download,
  Printer,
  FileSpreadsheet,
  FileUp,
  X,
  CheckCircle2,
  AlertCircle,
  LoaderCircle,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Users,
  Plus,
  FilePenLine,
  BookX,
  UserPlus,
  UserRoundCog,
  UserMinus,
  AlertTriangle,
  GraduationCap,
  Layers3,
  ShieldCheck,
  ArrowRight,
} from "lucide-react";

const COLORS = {
  navy: "#202945",
  navyLight: "#303b5d",
  gold: "#c19a52",
  goldLight: "#fbf4e7",
  ink: "#252c43",
  muted: "#858ba0",
  red: "#ad4146",
  green: "#246747",
};

const SUBJECT_COLUMNS = [
  "subjectId",
  "subjectName",
  "courseId",
  "semesterId",
];

const ASSIGNMENT_COLUMNS = [
  "teacherId",
  "subjectId",
  "sessionId",
  "action",
];

const EMPTY_FILTERS = {
  course: "ALL",
  semester: "ALL",
  status: "ALL",
};

const OPERATIONS = [
  {
    key: "addSubject",
    label: "Add Subject",
    description: "Import new subject records",
    icon: Plus,
    tone: "red",
  },
  {
    key: "updateSubject",
    label: "Update Subject",
    description: "Update existing subject details",
    icon: FilePenLine,
    tone: "navy",
  },
  {
    key: "deleteSubject",
    label: "Delete Subject",
    description: "Delete subjects through Excel",
    icon: BookX,
    tone: "danger",
  },
  {
    key: "assignTeacher",
    label: "Assign Teacher",
    description: "Assign one or multiple teachers",
    icon: UserPlus,
    tone: "green",
  },
  {
    key: "reassignTeacher",
    label: "Reassign Teacher",
    description: "Replace an existing teacher",
    icon: UserRoundCog,
    tone: "gold",
  },
  {
    key: "deleteAssignment",
    label: "Delete Assignment",
    description: "Remove a subject-teacher link",
    icon: UserMinus,
    tone: "plum",
  },
];

const OPERATION_INFO = {
  addSubject: {
    title: "Add Subject",
    description: "Upload an Excel file to add new subjects.",
    endpoint: "/admin/subjects/upload",
    success: "Subjects added successfully.",
    columns: SUBJECT_COLUMNS,
    template: "Subject_Add_Template.xlsx",
    sheet: "Add Subjects",
    sample: [
      ["SUB001", "Example Subject", "MCA", "SEM1"],
    ],
    helper: "Use a unique subjectId for every new subject.",
    action: "Add Subjects",
  },

  updateSubject: {
    title: "Update Subject",
    description: "Update existing subject information.",
    endpoint: "/admin/subjects/update-upload",
    success: "Subjects updated successfully.",
    columns: SUBJECT_COLUMNS,
    template: "Subject_Update_Template.xlsx",
    sheet: "Update Subjects",
    sample: [
      ["SUB001", "Updated Subject Name", "MCA", "SEM1"],
    ],
    helper: "Use the existing subjectId. Do not change the ID.",
    action: "Update Subjects",
  },

  deleteSubject: {
    title: "Delete Subject",
    description: "Upload subject IDs to deactivate subjects.",
    endpoint: "/admin/subjects/deactivate-upload",
    success: "Subject deletion completed.",
    columns: ["subjectId"],
    template: "Subject_Delete_Template.xlsx",
    sheet: "Delete Subjects",
    sample: [["SUB001"]],
    helper: "The existing backend uses deactivation (soft deletion).",
    action: "Delete Subjects",
  },

  assignTeacher: {
    title: "Assign Teacher",
    description: "Assign one or multiple teachers to subjects.",
    endpoint: "/api/admin/upload/assignments",
    success: "Teacher assignments uploaded successfully.",
    columns: ASSIGNMENT_COLUMNS,
    template: "Assign_Teacher_Template.xlsx",
    sheet: "Assign Teachers",
    sample: [
      ["TEACHER001", "SUB001", "2026-2027", "ASSIGN"],
    ],
    helper:
      "Use the exact teacherId and subjectId. sessionId is the academic session, not a section or batch. Use ASSIGN.",
    action: "Upload Assignments",
  },

  reassignTeacher: {
    title: "Reassign Teacher",
    description: "Replace an existing teacher with another teacher.",
    endpoint: "/api/admin/upload/assignments",
    success: "Teacher reassignment uploaded successfully.",
    columns: ASSIGNMENT_COLUMNS,
    template: "Reassign_Teacher_Template.xlsx",
    sheet: "Reassign Teachers",
    sample: [
      ["OLD_TEACHER_ID", "SUB001", "2026-2027", "DEACTIVATE"],
      ["NEW_TEACHER_ID", "SUB001", "2026-2027", "ASSIGN"],
    ],
    helper:
      "Use two rows: DEACTIVATE the old teacher and ASSIGN the new teacher. Keep the same subjectId and sessionId.",
    action: "Reassign Teacher",
  },

  deleteAssignment: {
    title: "Delete Teacher Assignment",
    description:
      "Remove a teacher from a subject without deleting either record.",
    endpoint: "/api/admin/upload/assignments",
    success: "Teacher assignment deleted successfully.",
    columns: ASSIGNMENT_COLUMNS,
    template: "Delete_Teacher_Assignment_Template.xlsx",
    sheet: "Delete Assignments",
    sample: [
      ["TEACHER001", "SUB001", "2026-2027", "DEACTIVATE"],
    ],
    helper:
      "DEACTIVATE removes only this teacher-subject-session relationship. Other teachers remain assigned.",
    action: "Delete Assignments",
  },
};

function safeText(value) {
  return String(value ?? "").trim();
}

function formatDetailValue(value) {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (Array.isArray(value)) return value.length ? value.map((item) => typeof item === "object" && item !== null ? JSON.stringify(item) : String(item)).join(", ") : "—";
  if (typeof value === "object") return JSON.stringify(value, null, 2);
  return String(value);
}

function isActive(subject) {
  return (
    subject.active === true ||
    String(subject.active).toLowerCase() === "true"
  );
}

function getErrorMessage(error) {
  const data = error?.response?.data;

  if (typeof data === "string" && data.trim()) return data.trim();

  const directMessage =
    data?.message ||
    data?.error ||
    data?.detail ||
    data?.title;

  if (typeof directMessage === "string" && directMessage.trim()) {
    return directMessage.trim();
  }

  // Spring Boot validation responses may return field-wise errors.
  if (Array.isArray(data?.errors) && data.errors.length) {
    return data.errors
      .map((item) => item?.defaultMessage || item?.message || item?.field)
      .filter(Boolean)
      .join(" | ");
  }

  if (data?.errors && typeof data.errors === "object") {
    return Object.entries(data.errors)
      .map(([field, message]) => `${field}: ${message}`)
      .join(" | ");
  }

  if (error?.code === "ERR_NETWORK" || !error?.response) {
    return "Cannot connect to the server. Please check that the backend is running and try again.";
  }

  return error?.message || "Something went wrong. Please try again.";
}

function Notice({ notice, onClose }) {
  if (!notice.text) return null;

  return (
    <div className={`sub-notice ${notice.type}`} role="status">
      {notice.type === "success" ? (
        <CheckCircle2 size={18} />
      ) : (
        <AlertCircle size={18} />
      )}

      <span>{notice.text}</span>

      <button type="button" onClick={onClose}>
        <X size={16} />
      </button>
    </div>
  );
}

function SubjectManagement() {
  const [subjects, setSubjects] = useState([]);
  const [assignments, setAssignments] = useState([]);

  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [filtersExpanded, setFiltersExpanded] = useState(true);

  const [loading, setLoading] = useState(true);
  const [working, setWorking] = useState(false);

  const [notice, setNotice] = useState({
    type: "",
    text: "",
  });

  const [activeSection, setActiveSection] = useState("");
  const [uploadType, setUploadType] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [modalError, setModalError] = useState("");

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [selectedTeacher, setSelectedTeacher] = useState(null);

  const fileInputRef = useRef(null);

  // =========================================
  // LOAD SUBJECTS AND TEACHER ASSIGNMENTS
  // =========================================

  async function loadPage(showLoader = true) {
    if (showLoader) setLoading(true);

    try {
      const [subjectResponse, assignmentResponse] =
        await Promise.all([
          api.get("/subject"),
          api.get("/api/admin/upload/assignments"),
        ]);

      setSubjects(
        Array.isArray(subjectResponse.data)
          ? subjectResponse.data
          : []
      );

      setAssignments(
        Array.isArray(assignmentResponse.data)
          ? assignmentResponse.data
          : []
      );

      setNotice((previous) =>
        previous.type === "error"
          ? { type: "", text: "" }
          : previous
      );
    } catch (error) {
      setNotice({
        type: "error",
        text: getErrorMessage(error),
      });
    } finally {
      if (showLoader) setLoading(false);
    }
  }

  useEffect(() => {
    loadPage();
  }, []);

  // =========================================
  // GROUP TEACHERS BY SUBJECT
  // =========================================

  const assignmentsBySubject = useMemo(() => {
    const grouped = new Map();

    assignments.forEach((assignment) => {
      const subjectId = safeText(assignment.subjectId);

      if (!subjectId) return;

      if (!grouped.has(subjectId)) {
        grouped.set(subjectId, []);
      }

      grouped.get(subjectId).push(assignment);
    });

    return grouped;
  }, [assignments]);

  // =========================================
  // FILTER OPTIONS
  // =========================================

  const courseOptions = useMemo(
    () =>
      [
        ...new Set(
          subjects
            .map((subject) => safeText(subject.courseId))
            .filter(Boolean)
        ),
      ].sort(),
    [subjects]
  );

  const semesterOptions = useMemo(
    () =>
      [
        ...new Set(
          subjects
            .map((subject) => safeText(subject.semesterId))
            .filter(Boolean)
        ),
      ].sort(),
    [subjects]
  );

  // =========================================
  // SEARCH AND FILTER
  // =========================================

  const filteredSubjects = useMemo(() => {
    const query = search.trim().toLowerCase();

    return subjects.filter((subject) => {
      const matchesSearch =
        !query ||
        [
          subject.subjectId,
          subject.subjectName,
          subject.courseId,
          subject.semesterId,
        ].some((value) =>
          safeText(value).toLowerCase().includes(query)
        );

      const matchesCourse =
        filters.course === "ALL" ||
        safeText(subject.courseId) === filters.course;

      const matchesSemester =
        filters.semester === "ALL" ||
        safeText(subject.semesterId) === filters.semester;

      const matchesStatus =
        filters.status === "ALL" ||
        (filters.status === "ACTIVE" && isActive(subject)) ||
        (filters.status === "INACTIVE" && !isActive(subject));

      return (
        matchesSearch &&
        matchesCourse &&
        matchesSemester &&
        matchesStatus
      );
    });
  }, [subjects, search, filters]);

  // =========================================
  // SUMMARY COUNTS
  // =========================================

  const activeSubjects = subjects.filter(isActive);
  const inactiveSubjects = subjects.length - activeSubjects.length;

  const assignedSubjectCount = activeSubjects.filter(
    (subject) =>
      (assignmentsBySubject.get(subject.subjectId) || []).length > 0
  ).length;

  const unassignedSubjectCount =
    activeSubjects.length - assignedSubjectCount;

  const totalPages = Math.max(
    1,
    Math.ceil(filteredSubjects.length / pageSize)
  );

  const safePage = Math.min(currentPage, totalPages);

  const paginatedSubjects = filteredSubjects.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [search, filters, pageSize]);

  // =========================================
  // RESET FILTERS
  // =========================================

  function resetFilters() {
    setSearch("");
    setFilters(EMPTY_FILTERS);
    setCurrentPage(1);
  }

  // =========================================
  // SECTION PICKER
  // =========================================

  function openSection(section) {
    setActiveSection(section);

    setNotice({
      type: "",
      text: "",
    });
  }

  function closeSection() {
    setActiveSection("");
  }

  function chooseSectionOperation(type) {
    setActiveSection("");
    openUpload(type);
  }

  // =========================================
  // UPLOAD MODAL
  // =========================================

  function openUpload(type) {
    setUploadType(type);
    setSelectedFile(null);
    setDragging(false);
    setModalError("");

    setNotice({
      type: "",
      text: "",
    });

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  function closeUpload() {
    if (working) return;

    setUploadType("");
    setSelectedFile(null);
    setDragging(false);
    setModalError("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  // =========================================
  // EXCEL VALIDATION
  // =========================================

  async function validateExcelFile(file, type) {
    if (!file) {
      throw new Error("Please select an Excel file.");
    }

    const extension = file.name.split(".").pop().toLowerCase();

    if (!["xlsx", "xls"].includes(extension)) {
      throw new Error("Only .xlsx and .xls files are supported.");
    }

    const info = OPERATION_INFO[type];

    if (!info) {
      throw new Error("Invalid upload operation.");
    }

    const buffer = await file.arrayBuffer();

    const workbook = XLSX.read(buffer, {
      type: "array",
    });

    if (!workbook.SheetNames.length) {
      throw new Error("The Excel workbook has no worksheet.");
    }

    const sheet = workbook.Sheets[workbook.SheetNames[0]];

    const rows = XLSX.utils.sheet_to_json(sheet, {
      header: 1,
      defval: "",
    });

    if (!rows.length || !rows[0]) {
      throw new Error("The Excel file is empty.");
    }

    const headers = rows[0].map(safeText);

    const matches =
      headers.length === info.columns.length &&
      info.columns.every(
        (column, index) => headers[index] === column
      );

    if (!matches) {
      throw new Error(
        `Incorrect Excel columns. Required order: ${info.columns.join(", ")}`
      );
    }

    if (rows.length < 2) {
      throw new Error("The Excel file contains no data rows.");
    }

    if (type === "reassignTeacher" && rows.length < 3) {
      throw new Error(
        "Reassignment requires two rows: DEACTIVATE the old teacher and ASSIGN the new teacher."
      );
    }

    return rows;
  }

  // =========================================
  // UPLOAD EXCEL
  // =========================================

  async function handleUpload() {
    if (!uploadType) return;

    if (!selectedFile) {
      setModalError("Please select an Excel file before uploading.");
      return;
    }

    const info = OPERATION_INFO[uploadType];

    setModalError("");
    setWorking(true);

    setNotice({
      type: "",
      text: "",
    });

    try {
      await validateExcelFile(selectedFile, uploadType);

      const formData = new FormData();
      formData.append("file", selectedFile);

      const response = await api.post(
        info.endpoint,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      const serverMessage =
        typeof response.data === "string"
          ? response.data
          : response.data?.message;

      const count =
        response.data?.count ??
        response.data?.updatedCount ??
        response.data?.deactivatedCount;

      const suffix =
        count !== undefined
          ? ` (${count} record(s) processed).`
          : "";

      setUploadType("");
      setSelectedFile(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      await loadPage(false);

      setNotice({
        type: "success",
        text: `${serverMessage || info.success}${suffix}`,
      });
    } catch (error) {
      setModalError(getErrorMessage(error));
    } finally {
      setWorking(false);
    }
  }

  // =========================================
  // DOWNLOAD EXCEL TEMPLATES
  // =========================================

  function downloadTemplate(type) {
    const info = OPERATION_INFO[type];

    if (!info) return;

    const worksheet = XLSX.utils.aoa_to_sheet([
      info.columns,
      ...info.sample,
    ]);

    worksheet["!cols"] = info.columns.map((column) => ({
      wch: Math.max(18, column.length + 8),
    }));

    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(
      workbook,
      worksheet,
      info.sheet
    );

    XLSX.writeFile(workbook, info.template);
  }

  // =========================================
  // EXPORT EXCEL
  // =========================================

  function exportExcel() {
    const rows = filteredSubjects.map((subject) => {
      const assigned =
        assignmentsBySubject.get(subject.subjectId) || [];

      return {
        subjectId: subject.subjectId,
        subjectName: subject.subjectName,
        courseId: subject.courseId,
        semesterId: subject.semesterId,

        faculty: assigned
          .map(
            (item) =>
              `${item.teacherName || item.teacherId} (${item.teacherId})`
          )
          .join("; "),

        academicSessions: [
          ...new Set(
            assigned.map((item) => item.sessionId)
          ),
        ].join("; "),

        status: isActive(subject) ? "ACTIVE" : "INACTIVE",
      };
    });

    if (!rows.length) {
      setNotice({
        type: "error",
        text: "There are no subjects to export.",
      });
      return;
    }

    const worksheet = XLSX.utils.json_to_sheet(rows);
    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(
      workbook,
      worksheet,
      "Subject and Faculty"
    );

    XLSX.writeFile(
      workbook,
      "Subject_Faculty_List.xlsx"
    );
  }

  // =========================================
  // PRINT
  // =========================================

  function printSubjects() {
    if (!filteredSubjects.length) {
      setNotice({
        type: "error",
        text: "There are no subjects to print.",
      });
      return;
    }

    window.print();
  }

  const currentInfo = uploadType
    ? OPERATION_INFO[uploadType]
    : null;

  // =========================================
  // PAGE
  // =========================================

  return (
    <div className="subject-page">
      <style>{`
        .subject-page {
          max-width: 1250px;
          margin: 0 auto;
          color: ${COLORS.ink};
          font-family: "Segoe UI", Arial, sans-serif;
          animation: subject-enter .45s ease both;
        }

        .subject-page * {
          box-sizing: border-box;
        }

        @keyframes subject-enter {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes subject-card-in {
          from {
            opacity: 0;
            transform: translateY(13px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes subject-spin {
          to {
            transform: rotate(360deg);
          }
        }

        @keyframes subject-overlay-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes subject-picker-in {
          from {
            opacity: 0;
            transform: translateY(16px) scale(.97);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        .subject-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 18px;
          padding: 27px 30px;
          margin-bottom: 18px;
          border-radius: 18px;
          color: white;
          background: linear-gradient(
            112deg,
            ${COLORS.navy},
            ${COLORS.navyLight}
          );
          box-shadow: 0 13px 30px #20294520;
        }

        .subject-kicker {
          display: flex;
          align-items: center;
          gap: 8px;
          margin: 0 0 10px;
          color: #e1c78f;
          font-size: 10px;
          font-weight: 850;
          letter-spacing: 1.7px;
        }

        .subject-heading h1 {
          margin: 0;
          color: white;
          font-size: clamp(25px, 3vw, 34px);
        }

        .subject-heading p:last-child {
          margin: 8px 0 0;
          color: #d4d9e5;
          font-size: 12px;
          line-height: 1.6;
        }

        .subject-heading-mark {
          width: 58px;
          height: 58px;
          display: grid;
          place-items: center;
          flex-shrink: 0;
          border: 1px solid #d5b87570;
          border-radius: 16px;
          color: #e6ca91;
          background: #ffffff10;
        }

        .sub-notice {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          padding: 12px 15px;
          margin-bottom: 16px;
          border-radius: 11px;
          font-size: 11px;
          line-height: 1.6;
        }

        .sub-notice.success {
          color: #236447;
          border: 1px solid #c8e3d2;
          background: #eff8f2;
        }

        .sub-notice.error {
          color: #9b3434;
          border: 1px solid #edcaca;
          background: #fff2f2;
        }

        .sub-notice span {
          flex: 1;
        }

        .sub-notice button {
          border: 0;
          background: transparent;
          color: inherit;
          cursor: pointer;
        }

        /* SUMMARY CARDS */

        .subject-stats {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 12px;
          margin-bottom: 17px;
        }

        .subject-stat {
          display: flex;
          align-items: center;
          gap: 12px;
          min-height: 91px;
          padding: 15px 17px;
          border: 1px solid #e9e5dc;
          border-radius: 13px;
          background: linear-gradient(145deg, #fff, #fcfaf5);
          box-shadow: 0 5px 16px #20294508;
        }

        .subject-stat-icon {
          width: 39px;
          height: 39px;
          display: grid;
          place-items: center;
          flex-shrink: 0;
          border-radius: 11px;
          color: #96733c;
          background: #f4ecd9;
        }

        .subject-stat span {
          display: block;
          color: ${COLORS.muted};
          font-size: 9px;
          font-weight: 800;
          letter-spacing: .8px;
          text-transform: uppercase;
        }

        .subject-stat strong {
          display: block;
          margin-top: 5px;
          color: ${COLORS.navy};
          font-size: 25px;
          line-height: 1;
        }

        /* MANAGEMENT SECTION PANEL */

        .subject-actions-shell {
          padding: 16px;
          margin-bottom: 17px;
          border: 1px solid #e6dfd1;
          border-radius: 15px;
          background: linear-gradient(110deg, #fffdf9, #faf7ef);
        }

        .subject-actions-heading {
          display: flex;
          align-items: center;
          gap: 9px;
          margin-bottom: 13px;
          color: ${COLORS.navy};
          font-size: 12px;
          font-weight: 850;
        }

        .subject-section-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 12px;
        }

        .subject-section-card {
          position: relative;
          display: flex;
          align-items: center;
          gap: 14px;
          min-height: 92px;
          padding: 17px;
          overflow: hidden;
          border: 1px solid #e8e1d4;
          border-radius: 12px;
          text-align: left;
          background: #fff;
          cursor: pointer;
          transition:
            transform .2s ease,
            box-shadow .2s ease,
            border-color .2s ease;
        }

        .subject-section-card:hover {
          transform: translateY(-2px);
          border-color: ${COLORS.gold};
          box-shadow: 0 9px 20px #20294512;
        }

        .subject-section-card:disabled {
          opacity: .55;
          cursor: not-allowed;
          transform: none;
        }

        .subject-section-icon {
          width: 45px;
          height: 45px;
          display: grid;
          place-items: center;
          flex-shrink: 0;
          border-radius: 11px;
          color: #92703a;
          background: #f5eddd;
        }

        .subject-section-card.teacher .subject-section-icon {
          color: ${COLORS.green};
          background: #e7f3eb;
        }

        .subject-section-copy {
          flex: 1;
          min-width: 0;
        }

        .subject-section-copy strong {
          display: block;
          color: ${COLORS.navy};
          font-size: 12px;
          font-weight: 850;
        }

        .subject-section-copy small {
          display: block;
          margin-top: 5px;
          color: ${COLORS.muted};
          font-size: 9px;
          line-height: 1.5;
        }

        .subject-section-arrow {
          flex-shrink: 0;
          color: #9a8154;
        }

        /* SECTION SELECTION POPUP */

        .subject-picker-overlay {
          position: fixed;
          inset: 0;
          z-index: 1001;
          display: grid;
          place-items: center;
          padding: 18px;
          background: #11182791;
          backdrop-filter: blur(5px);
          animation: subject-overlay-in .2s ease both;
        }

        .subject-picker-modal {
          width: min(650px, 100%);
          max-height: 88vh;
          overflow: auto;
          padding: 24px;
          border: 1px solid #e7dcc6;
          border-radius: 18px;
          background: linear-gradient(145deg, #fff, #fffdf8);
          box-shadow: 0 25px 80px #11182745;
          animation: subject-picker-in .3s cubic-bezier(.2,.8,.2,1) both;
        }

        .subject-picker-heading {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 14px;
          margin-bottom: 19px;
        }

        .subject-picker-kicker {
          display: flex;
          align-items: center;
          gap: 7px;
          margin-bottom: 8px;
          color: #98743a;
          font-size: 9px;
          font-weight: 900;
          letter-spacing: 1px;
        }

        .subject-picker-heading h2 {
          margin: 0;
          color: ${COLORS.navy};
          font-size: 21px;
        }

        .subject-picker-heading p {
          margin: 7px 0 0;
          color: #7e8493;
          font-size: 10px;
          line-height: 1.6;
        }

        .subject-picker-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 10px;
        }

        .subject-picker-option {
          display: flex;
          align-items: center;
          gap: 11px;
          min-height: 76px;
          padding: 12px;
          border: 1px solid #e9e4d9;
          border-radius: 11px;
          text-align: left;
          background: #fff;
          cursor: pointer;
          transition:
            transform .18s ease,
            border-color .18s ease,
            box-shadow .18s ease;
        }

        .subject-picker-option:hover {
          transform: translateY(-2px);
          border-color: ${COLORS.gold};
          box-shadow: 0 8px 18px #20294510;
        }

        .subject-picker-option:disabled {
          opacity: .5;
          cursor: not-allowed;
          transform: none;
        }

        .subject-picker-option-icon {
          width: 39px;
          height: 39px;
          display: grid;
          place-items: center;
          flex-shrink: 0;
          border-radius: 10px;
          color: #fff;
          background: ${COLORS.navy};
        }

        .subject-picker-option.red .subject-picker-option-icon {
          background: ${COLORS.red};
        }

        .subject-picker-option.danger .subject-picker-option-icon {
          background: #8e3037;
        }

        .subject-picker-option.green .subject-picker-option-icon {
          background: ${COLORS.green};
        }

        .subject-picker-option.gold .subject-picker-option-icon {
          background: #98743a;
        }

        .subject-picker-option.plum .subject-picker-option-icon {
          background: #70415f;
        }

        .subject-picker-option strong {
          display: block;
          color: ${COLORS.navy};
          font-size: 11px;
          font-weight: 850;
        }

        .subject-picker-option small {
          display: block;
          margin-top: 4px;
          color: ${COLORS.muted};
          font-size: 9px;
          line-height: 1.4;
        }

        .subject-picker-footer {
          display: flex;
          justify-content: flex-end;
          margin-top: 16px;
        }

        /* SEARCH AND FILTERS */

        .subject-toolbar {
          padding: 15px;
          margin-bottom: 16px;
          border: 1px solid #e8e3d8;
          border-radius: 13px;
          background: #fbfaf7;
        }

        .subject-toolbar-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 12px;
          margin-bottom: 13px;
        }

        .subject-toolbar-title {
          display: flex;
          align-items: center;
          gap: 9px;
          color: ${COLORS.navy};
          font-size: 12px;
          font-weight: 850;
        }

        .subject-btn {
          min-height: 34px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          padding: 8px 11px;
          border: 1px solid #e1ded6;
          border-radius: 8px;
          color: ${COLORS.navy};
          background: white;
          font-size: 10px;
          font-weight: 800;
          cursor: pointer;
          transition: .2s;
        }

        .subject-btn:hover {
          border-color: ${COLORS.gold};
          transform: translateY(-1px);
        }

        .subject-btn.primary {
          color: white;
          border-color: ${COLORS.navy};
          background: ${COLORS.navy};
        }

        .subject-btn:disabled {
          opacity: .5;
          cursor: not-allowed;
          transform: none;
        }

        .subject-search {
          display: flex;
          align-items: center;
          gap: 10px;
          height: 40px;
          padding: 0 12px;
          border: 1px solid #e6e1d7;
          border-radius: 9px;
          background: white;
          color: #9298a7;
        }

        .subject-search input {
          width: 100%;
          border: 0;
          outline: 0;
          color: ${COLORS.ink};
          font: inherit;
          font-size: 11px;
        }

        .subject-filter-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr)) auto;
          gap: 10px;
          margin-top: 13px;
        }

        .subject-filter label {
          display: block;
          margin-bottom: 6px;
          color: #7c8292;
          font-size: 9px;
          font-weight: 850;
          letter-spacing: .7px;
        }

        .subject-filter select {
          width: 100%;
          height: 36px;
          padding: 0 9px;
          border: 1px solid #e6e1d7;
          border-radius: 8px;
          color: ${COLORS.ink};
          background: white;
          font-size: 10px;
        }

        /* SUBJECT DIRECTORY */

        .subject-directory-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin: 21px 1px 12px;
        }

        .subject-directory-head h2 {
          margin: 0;
          color: ${COLORS.navy};
          font-size: 16px;
        }

        .subject-directory-head p {
          margin: 4px 0 0;
          color: ${COLORS.muted};
          font-size: 10px;
        }

        .subject-card-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 13px;
        }

        .subject-card {
          display: flex;
          gap: 14px;
          padding: 17px;
          border: 1px solid #e8dfc9;
          border-radius: 15px;
          background: white;
          box-shadow: 0 5px 18px #20294508;
          animation: subject-card-in .45s ease both;
          transition: transform .2s, box-shadow .2s;
        }

        .subject-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 10px 23px #20294512;
        }

        .subject-card.unassigned {
          border: 2px solid ${COLORS.red};
          box-shadow: 0 5px 20px #ad414615;
        }

        .subject-card.inactive {
          opacity: .68;
          border-style: dashed;
        }

        .subject-card-icon {
          width: 49px;
          height: 49px;
          display: grid;
          place-items: center;
          flex-shrink: 0;
          border-radius: 13px;
          color: ${COLORS.gold};
          background: ${COLORS.goldLight};
        }

        .subject-card.unassigned .subject-card-icon {
          color: ${COLORS.red};
          background: #fbefed;
        }

        .subject-card-main {
          flex: 1;
          min-width: 0;
        }

        .subject-card-top {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 10px;
        }

        .subject-card h3 {
          margin: 1px 0 5px;
          color: ${COLORS.navy};
          font-size: 14px;
          font-weight: 850;
          line-height: 1.4;
          overflow-wrap: anywhere;
        }

        .subject-card-code {
          color: #8d7445;
          font-size: 9px;
          font-weight: 800;
          letter-spacing: .5px;
        }

        .subject-card-meta {
          display: flex;
          flex-wrap: wrap;
          gap: 7px;
          margin-top: 8px;
          color: #7e8494;
          font-size: 9px;
        }

        .subject-faculty-count {
          display: flex;
          align-items: center;
          gap: 5px;
          margin-top: 11px;
          color: #626b80;
          font-size: 10px;
          font-weight: 700;
        }

        .subject-faculty-list {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
          margin-top: 9px;
        }

        .subject-faculty-chip {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 6px 9px;
          border: 1px solid #ebe8e1;
          border-radius: 7px;
          color: #414b63;
          background: #f8f7f4;
          font-size: 9px;
          font-weight: 750;
        }

        .subject-session {
          color: #8b7449;
          font-size: 8px;
          font-weight: 700;
        }

        .subject-unassigned-alert {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          margin-top: 9px;
          padding: 6px 9px;
          border-radius: 7px;
          color: #a33239;
          background: #fff0ef;
          font-size: 9px;
          font-weight: 900;
        }

        .subject-inactive-pill {
          display: inline-flex;
          padding: 5px 8px;
          border-radius: 7px;
          color: #777;
          background: #eee;
          font-size: 8px;
          font-weight: 850;
        }

        .subject-empty {
          display: grid;
          place-items: center;
          gap: 9px;
          min-height: 170px;
          padding: 24px;
          color: #858ba0;
          text-align: center;
          font-size: 11px;
        }

        /* PAGINATION */

        .subject-pagination {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding: 14px 2px;
          color: #777f91;
          font-size: 10px;
        }

        .subject-pagination-controls {
          display: flex;
          align-items: center;
          gap: 5px;
        }

        .subject-pagination button,
        .subject-pagination select {
          height: 31px;
          min-width: 31px;
          padding: 0 7px;
          border: 1px solid #e4e0d8;
          border-radius: 7px;
          color: #596176;
          background: white;
          font-size: 9px;
        }

        .subject-pagination button {
          cursor: pointer;
        }

        .subject-pagination button:disabled {
          opacity: .4;
          cursor: not-allowed;
        }

        .subject-pagination button.current {
          color: white;
          border-color: ${COLORS.navy};
          background: ${COLORS.navy};
        }

        /* EXCEL UPLOAD MODAL */

        .subject-upload-overlay {
          position: fixed;
          inset: 0;
          z-index: 1000;
          display: grid;
          place-items: center;
          padding: 20px;
          background: #11182791;
          backdrop-filter: blur(5px);
        }

        .subject-upload-modal {
          width: min(590px, 100%);
          max-height: 90vh;
          overflow: auto;
          padding: 25px;
          border: 1px solid #e7dcc6;
          border-radius: 19px;
          background: linear-gradient(145deg, #fff, #fffdf8);
          box-shadow: 0 25px 80px #11182745;
          animation: subject-picker-in .35s cubic-bezier(.2,.8,.2,1) both;
        }

        .subject-modal-top {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 15px;
        }

        .subject-modal-icon {
          width: 46px;
          height: 46px;
          display: grid;
          place-items: center;
          margin-bottom: 12px;
          border-radius: 12px;
          color: #92703a;
          background: #f5eddd;
        }

        .subject-modal-top h2 {
          margin: 0;
          color: ${COLORS.navy};
          font-size: 21px;
        }

        .subject-modal-top p {
          margin: 7px 0 0;
          color: #7e8493;
          font-size: 11px;
          line-height: 1.6;
        }

        .subject-modal-close {
          width: 32px;
          height: 32px;
          display: grid;
          place-items: center;
          border: 1px solid #e8e2d8;
          border-radius: 9px;
          color: #6c7383;
          background: white;
          cursor: pointer;
        }

        .subject-template-panel {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding: 14px;
          margin: 19px 0 14px;
          border: 1px solid #e9dfca;
          border-radius: 12px;
          background: #fbf7ed;
        }

        .subject-template-panel strong {
          display: block;
          color: ${COLORS.navy};
          font-size: 11px;
        }

        .subject-template-panel p {
          margin: 5px 0 0;
          color: #7e8493;
          font-size: 9px;
          line-height: 1.55;
        }

        .subject-template-panel button {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          flex-shrink: 0;
          padding: 9px 11px;
          border: 1px solid #dfd0b2;
          border-radius: 8px;
          color: #886833;
          background: #fffdf8;
          font-size: 9px;
          font-weight: 850;
          cursor: pointer;
        }

        .subject-required-columns {
          padding: 11px 12px;
          margin-bottom: 14px;
          border-radius: 9px;
          background: #f6f5f1;
        }

        .subject-required-columns strong {
          display: block;
          color: #5e6678;
          font-size: 9px;
          letter-spacing: .5px;
        }

        .subject-required-columns code {
          display: block;
          margin-top: 7px;
          color: #8a6c38;
          font-size: 9px;
          line-height: 1.7;
          overflow-wrap: anywhere;
        }

        .subject-required-columns small {
          display: block;
          margin-top: 7px;
          color: #8a8f9b;
          font-size: 9px;
          line-height: 1.6;
        }

        .subject-dropzone {
          display: grid;
          place-items: center;
          gap: 8px;
          min-height: 155px;
          padding: 20px;
          border: 1.5px dashed #c9b17f;
          border-radius: 13px;
          text-align: center;
          color: ${COLORS.navy};
          background: #fffdf8;
          cursor: pointer;
          transition: .2s;
        }

        .subject-dropzone:hover,
        .subject-dropzone.dragging {
          border-color: ${COLORS.gold};
          background: #fbf4e7;
          box-shadow: inset 0 0 0 3px #c19a5210;
        }

        .subject-dropzone.has-file {
          border-style: solid;
          border-color: #6da887;
          background: #f3faf5;
        }

        .subject-dropzone input {
          display: none;
        }

        .subject-dropzone-icon {
          width: 42px;
          height: 42px;
          display: grid;
          place-items: center;
          border-radius: 12px;
          color: #28744c;
          background: #e7f3eb;
        }

        .subject-dropzone strong {
          font-size: 11px;
          overflow-wrap: anywhere;
        }

        .subject-dropzone span {
          color: #858b98;
          font-size: 9px;
        }

        .subject-dropzone small {
          color: #a0a4ad;
          font-size: 8px;
        }

        .subject-modal-error {
          display: flex;
          align-items: flex-start;
          gap: 9px;
          padding: 11px 13px;
          margin-top: 13px;
          border: 1px solid #edcaca;
          border-radius: 9px;
          color: #9b3434;
          background: #fff2f2;
          font-size: 10px;
          line-height: 1.6;
          overflow-wrap: anywhere;
        }

        .subject-modal-error svg {
          flex: 0 0 auto;
          margin-top: 1px;
        }

        .subject-modal-actions {
          display: flex;
          justify-content: flex-end;
          gap: 9px;
          margin-top: 17px;
        }

        .subject-spin {
          animation: subject-spin 1s linear infinite;
        }

        /* RESPONSIVE */

        @media(max-width:850px) {
          .subject-stats {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .subject-section-grid {
            grid-template-columns: 1fr;
          }

          .subject-card-grid {
            grid-template-columns: 1fr;
          }
        }

        @media(max-width:600px) {
          .subject-heading {
            padding: 22px;
          }

          .subject-heading-mark {
            display: none;
          }

          .subject-filter-grid {
            grid-template-columns: 1fr 1fr;
          }

          .subject-filter-grid .subject-btn {
            grid-column: 1/-1;
          }

          .subject-picker-grid {
            grid-template-columns: 1fr;
          }

          .subject-picker-modal {
            padding: 19px;
          }

          .subject-template-panel {
            align-items: flex-start;
            flex-direction: column;
          }

          .subject-template-panel button {
            width: 100%;
            justify-content: center;
          }

          .subject-pagination {
            align-items: flex-start;
            flex-direction: column;
          }

          .subject-modal-actions {
            flex-direction: column-reverse;
          }

          .subject-modal-actions .subject-btn {
            width: 100%;
          }
        }

        @media print {
          .subject-no-print,
          .subject-actions-shell,
          .subject-toolbar,
          .subject-pagination {
            display: none !important;
          }

          .subject-card {
            break-inside: avoid;
            box-shadow: none !important;
          }

          .subject-card.unassigned {
            border: 2px solid #ad4146 !important;
          }

          .subject-heading {
            color: #111;
            background: white;
            border: 1px solid #ccc;
            box-shadow: none;
          }

          .subject-heading h1,
          .subject-heading p {
            color: #111 !important;
          }
        }

        @media(prefers-reduced-motion:reduce) {
          .subject-page,
          .subject-card,
          .subject-upload-modal,
          .subject-picker-modal {
            animation: none !important;
            transition: none !important;
          }
        }

        /* =====================================================
           FIXED 30:70 DASHBOARD LAYOUT
           Only .subject-right-content is vertically scrollable.
           ===================================================== */

        html,
        body,
        #root {
          width: 100%;
          height: 100%;
          min-height: 0;
          margin: 0;
          overflow: hidden !important;
        }

        .subject-page {
          position: fixed;
          --subject-top: 72px;
          inset: var(--subject-top) 0 0 0;
          z-index: 20;
          display: grid;
          grid-template-columns: 30% 70%;
          width: 100%;
          height: calc(100vh - var(--subject-top));
          height: calc(100dvh - var(--subject-top));
          max-width: none;
          min-width: 0;
          min-height: 0;
          margin: 0;
          padding: 0;
          overflow: hidden !important;
          color: ${COLORS.ink};
          background: #f5f4f0;
          animation: none;
        }

        @media (min-width: 901px) {
          .subject-page { --subject-top: 108px; }
        }

        .subject-page,
        .subject-page * {
          box-sizing: border-box;
        }

        .subject-left-panel {
          display: flex;
          flex-direction: column;
          align-items: stretch;
          gap: 11px;
          width: 100%;
          height: 100%;
          min-width: 0;
          min-height: 0;
          padding: 20px clamp(15px, 1.65vw, 27px);
          overflow: hidden !important;
          color: #f7f8fc;
          background: linear-gradient(155deg, #202945 0%, #26324f 58%, #1c263f 100%);
          border-right: 1px solid #172039;
        }

        .subject-heading {
          flex: 0 0 auto;
          min-width: 0;
          padding: 5px 0 15px;
          margin: 0;
          border: 0;
          border-bottom: 1px solid #ffffff22;
          border-radius: 0;
          color: #fff;
          background: transparent;
          box-shadow: none;
        }

        .subject-heading h1 {
          font-size: clamp(21px, 2vw, 29px);
          line-height: 1.15;
          overflow-wrap: anywhere;
        }

        .subject-heading p:last-child {
          max-width: 390px;
          margin-top: 7px;
          color: #c5ccdc;
          font-size: 10px;
          line-height: 1.5;
        }

        .subject-kicker {
          margin-bottom: 8px;
          color: #e5c98f;
          font-size: 9px;
          letter-spacing: 1.45px;
        }

        .subject-heading-mark {
          width: 44px;
          height: 44px;
          border-color: #d5b87555;
          border-radius: 13px;
          color: #e6ca91;
          background: #ffffff0d;
        }

        .subject-left-panel > .sub-notice {
          flex: 0 0 auto;
          margin: 0;
          padding: 9px 10px;
          border-radius: 9px;
          font-size: 9px;
        }

        .subject-stats {
          flex: 0 0 auto;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 8px;
          margin: 0;
        }

        .subject-stat {
          min-width: 0;
          min-height: 67px;
          gap: 9px;
          padding: 9px 10px;
          border: 1px solid #ffffff20;
          border-radius: 10px;
          background: #ffffff0d;
          box-shadow: none;
        }

        .subject-stat-icon {
          width: 31px;
          height: 31px;
          border-radius: 9px;
          color: #f0d69f;
          background: #c19a5222;
        }

        .subject-stat span {
          color: #c2cada;
          font-size: 8px;
          line-height: 1.3;
          letter-spacing: .45px;
        }

        .subject-stat strong {
          margin-top: 4px;
          color: #fff;
          font-size: 21px;
        }

        .subject-actions-shell {
          flex: 0 0 auto;
          min-width: 0;
          padding: 11px;
          margin: 0;
          border: 1px solid #ffffff20;
          border-radius: 11px;
          background: #ffffff0b;
        }

        .subject-actions-heading {
          margin-bottom: 9px;
          color: #f0d69f;
          font-size: 9px;
          letter-spacing: .7px;
        }

        .subject-section-grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 8px;
        }

        .subject-section-card {
          min-width: 0;
          min-height: 78px;
          gap: 8px;
          padding: 9px;
          border-color: #ffffff1c;
          border-radius: 9px;
          background: #ffffff;
        }

        .subject-section-card:hover {
          transform: translateY(-1px);
        }

        .subject-section-icon {
          width: 31px;
          height: 31px;
          border-radius: 8px;
        }

        .subject-section-copy strong {
          font-size: 9px;
          line-height: 1.3;
        }

        .subject-section-copy small {
          margin-top: 3px;
          font-size: 8px;
          line-height: 1.3;
        }

        .subject-section-arrow {
          width: 13px;
          flex: 0 0 auto;
        }

        .subject-toolbar {
          flex: 0 0 auto;
          min-width: 0;
          padding: 11px;
          margin: 0;
          border: 1px solid #ffffff20;
          border-radius: 11px;
          background: #ffffff0b;
        }

        .subject-toolbar-top {
          align-items: flex-start;
          gap: 8px;
          margin-bottom: 9px;
        }

        .subject-toolbar-title {
          color: #f0d69f;
          font-size: 10px;
        }

        .subject-toolbar-top > div:last-child {
          gap: 5px !important;
        }

        .subject-toolbar .subject-btn {
          min-height: 28px;
          padding: 6px 7px;
          border-color: #ffffff25;
          color: #f1f3f8;
          background: #ffffff12;
          font-size: 8px;
        }

        .subject-toolbar .subject-btn:hover {
          border-color: ${COLORS.gold};
        }

        .subject-toolbar .subject-search {
          height: 35px;
          gap: 7px;
          padding: 0 9px;
          border-color: #ffffff26;
          color: #9ca8bf;
          background: #ffffff;
        }

        .subject-toolbar .subject-search input {
          min-width: 0;
          font-size: 9px;
        }

        .subject-filter-grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 7px;
          margin-top: 9px;
        }

        .subject-filter label {
          margin-bottom: 4px;
          color: #c2cada;
          font-size: 8px;
        }

        .subject-filter select {
          height: 31px;
          padding: 0 6px;
          font-size: 9px;
        }

        .subject-filter-grid > .subject-btn {
          align-self: end;
          min-height: 31px;
        }

        .subject-right-panel {
          display: flex;
          flex-direction: column;
          width: 100%;
          height: 100%;
          min-width: 0;
          min-height: 0;
          overflow: hidden !important;
          background: #f5f4f0;
        }

        .subject-directory-head {
          flex: 0 0 auto;
          min-width: 0;
          min-height: 91px;
          align-items: center;
          padding: 20px clamp(20px, 2.3vw, 36px);
          margin: 0;
          border-bottom: 1px solid #e8e4db;
          background: #fbfaf7;
        }

        .subject-directory-head h2 {
          font-size: 20px;
          letter-spacing: -.35px;
        }

        .subject-directory-head p {
          margin-top: 6px;
          font-size: 10px;
        }

        .subject-record-label {
          flex: 0 0 auto;
          padding: 7px 10px;
          border: 1px solid #e7dfce;
          border-radius: 7px;
          color: #92703a;
          background: #fbf4e7;
          font-size: 8px;
          font-weight: 850;
          letter-spacing: .8px;
        }

        .subject-right-content {
          flex: 1 1 auto;
          width: 100%;
          min-width: 0;
          min-height: 0;
          padding: 23px clamp(20px, 2.3vw, 36px) 28px;
          overflow-x: hidden;
          overflow-y: auto;
          overscroll-behavior: contain;
          scrollbar-gutter: stable;
          -webkit-overflow-scrolling: touch;
        }

        .subject-card-grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 15px;
        }

        .subject-card {
          min-width: 0;
          padding: 17px;
          overflow: hidden;
        }

        .subject-card-main,
        .subject-card-top,
        .subject-card-top > div {
          min-width: 0;
        }

        .subject-card h3,
        .subject-faculty-chip,
        .subject-card-meta span {
          overflow-wrap: anywhere;
          word-break: break-word;
        }

        .subject-faculty-list {
          min-width: 0;
        }

        .subject-pagination {
          flex-wrap: wrap;
          padding: 18px 2px 8px;
        }

        .subject-empty {
          min-width: 0;
        }

        @media (min-width: 1500px) {
          .subject-card-grid {
            grid-template-columns: repeat(3, minmax(0, 1fr));
          }
        }

        @media (max-width: 1100px) {
          .subject-page {
            grid-template-columns: 30% 70%;
          }
          .subject-left-panel {
            gap: 8px;
            padding: 14px 12px;
          }
          .subject-heading {
            padding-bottom: 10px;
          }
          .subject-heading-mark {
            display: none;
          }
          .subject-section-grid {
            grid-template-columns: 1fr;
          }
          .subject-section-card {
            min-height: 59px;
          }
          .subject-section-copy small {
            display: none;
          }
          .subject-toolbar-top {
            flex-direction: column;
          }
        }

        @media (max-width: 760px) {
          .subject-page {
            grid-template-columns: 38% 62%;
          }
          .subject-left-panel {
            gap: 7px;
            padding: 11px 9px;
          }
          .subject-heading h1 {
            font-size: 19px;
          }
          .subject-heading p:last-child {
            font-size: 8px;
          }
          .subject-kicker {
            font-size: 7px;
            letter-spacing: .8px;
          }
          .subject-stats {
            gap: 5px;
          }
          .subject-stat {
            min-height: 57px;
            gap: 5px;
            padding: 6px;
          }
          .subject-stat-icon {
            width: 25px;
            height: 25px;
          }
          .subject-stat-icon svg {
            width: 14px;
          }
          .subject-stat span {
            font-size: 7px;
          }
          .subject-stat strong {
            font-size: 17px;
          }
          .subject-actions-shell,
          .subject-toolbar {
            padding: 8px;
          }
          .subject-section-card {
            gap: 6px;
            padding: 7px;
          }
          .subject-section-icon {
            width: 25px;
            height: 25px;
          }
          .subject-section-icon svg {
            width: 15px;
          }
          .subject-section-copy strong {
            font-size: 8px;
          }
          .subject-toolbar-top > div:last-child .subject-btn {
            font-size: 7px;
            padding: 5px;
          }
          .subject-filter-grid {
            grid-template-columns: 1fr;
          }
          .subject-filter-grid > .subject-btn {
            width: 100%;
          }
          .subject-directory-head {
            min-height: 75px;
            padding: 13px 14px;
          }
          .subject-directory-head h2 {
            font-size: 16px;
          }
          .subject-directory-head p {
            font-size: 8px;
          }
          .subject-record-label {
            display: none;
          }
          .subject-right-content {
            padding: 14px;
          }
          .subject-card-grid {
            grid-template-columns: 1fr;
            gap: 10px;
          }
          .subject-card {
            gap: 10px;
            padding: 12px;
          }
          .subject-card-icon {
            width: 37px;
            height: 37px;
          }
          .subject-card h3 {
            font-size: 12px;
          }
        }

        @media (max-width: 480px) {
          .subject-page {
            grid-template-columns: 42% 58%;
          }
          .subject-left-panel {
            gap: 6px;
            padding: 8px 6px;
          }
          .subject-heading h1 {
            font-size: 16px;
          }
          .subject-heading p:last-child {
            display: none;
          }
          .subject-kicker {
            font-size: 6px;
          }
          .subject-stat {
            display: block;
            min-height: 48px;
            padding: 5px;
          }
          .subject-stat-icon {
            display: none;
          }
          .subject-stat strong {
            margin-top: 2px;
            font-size: 15px;
          }
          .subject-actions-heading {
            font-size: 7px;
          }
          .subject-section-card {
            min-height: 42px;
            padding: 5px;
          }
          .subject-section-icon,
          .subject-section-arrow {
            display: none;
          }
          .subject-section-copy strong {
            font-size: 7px;
          }
          .subject-toolbar-title {
            font-size: 8px;
          }
          .subject-toolbar-top > div:last-child {
            display: grid !important;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            width: 100%;
          }
          .subject-toolbar-top > div:last-child .subject-btn {
            width: 100%;
            font-size: 6px;
          }
          .subject-toolbar .subject-search {
            height: 29px;
            padding: 0 5px;
          }
          .subject-toolbar .subject-search input {
            font-size: 7px;
          }
          .subject-directory-head {
            padding: 10px;
          }
          .subject-directory-head p {
            max-width: 100%;
            line-height: 1.4;
          }
          .subject-right-content {
            padding: 10px;
          }
          .subject-card {
            display: block;
          }
          .subject-card-icon {
            display: none;
          }
          .subject-pagination {
            gap: 8px;
          }
          .subject-pagination-controls {
            flex-wrap: wrap;
          }
        }

        @media (max-height: 760px) and (min-width: 761px) {
          .subject-left-panel {
            gap: 7px;
            padding-top: 11px;
            padding-bottom: 11px;
          }
          .subject-heading {
            padding-bottom: 8px;
          }
          .subject-heading p:last-child {
            margin-top: 4px;
          }
          .subject-stat {
            min-height: 55px;
            padding: 7px;
          }
          .subject-actions-shell,
          .subject-toolbar {
            padding: 8px;
          }
          .subject-section-card {
            min-height: 58px;
            padding: 7px;
          }
        }

        @media print {
          html,
          body,
          #root {
            height: auto !important;
            overflow: visible !important;
          }
          .subject-page {
            position: static;
            display: block;
            width: 100%;
            height: auto;
            overflow: visible !important;
          }
          .subject-left-panel,
          .subject-right-panel,
          .subject-right-content {
            height: auto;
            overflow: visible !important;
          }
          .subject-page {
            background: #fff;
          }
        }

        /* LARGER COMPONENTS FOR COMFORTABLE VIEWING AT 100% CHROME ZOOM */
        .subject-left-panel { gap: clamp(11px, 1.15vh, 16px); padding: clamp(17px, 1.9vh, 25px) clamp(16px, 1.7vw, 28px); }
        .subject-heading h1 { font-size: clamp(27px, 2.15vw, 35px); }
        .subject-kicker { font-size: 11px; letter-spacing: 1.5px; }
        .subject-heading p:last-child { font-size: 13px; line-height: 1.55; }
        .subject-left-panel > .sub-notice { padding: 11px 13px; font-size: 11px; }
        .subject-stats { gap: 10px; }
        .subject-stat { min-height: 80px; gap: 10px; padding: 11px; }
        .subject-stat-icon { width: 38px; height: 38px; }
        .subject-stat-icon svg { width: 21px; height: 21px; }
        .subject-stat span { font-size: 10px; }
        .subject-stat strong { font-size: 25px; }
        .subject-actions-shell { padding: 14px; }
        .subject-actions-heading { font-size: 11px; margin-bottom: 11px; }
        .subject-section-grid { gap: 10px; }
        .subject-section-card { min-height: 96px; gap: 10px; padding: 12px; }
        .subject-section-icon { width: 39px; height: 39px; }
        .subject-section-copy strong { font-size: 11px; }
        .subject-section-copy small { font-size: 9px; line-height: 1.4; }
        .subject-toolbar { padding: 13px; }
        .subject-toolbar-title { font-size: 12px; }
        .subject-toolbar .subject-btn { min-height: 35px; padding: 7px 9px; font-size: 9px; }
        .subject-toolbar .subject-search { height: 43px; padding: 0 11px; }
        .subject-toolbar .subject-search input { font-size: 11px; }
        .subject-filter label { font-size: 9px; }
        .subject-filter select { height: 37px; font-size: 10px; }
        .subject-directory-head { min-height: 108px; padding: 22px clamp(22px, 2.4vw, 40px); }
        .subject-directory-head h2 { font-size: clamp(23px, 1.9vw, 29px); }
        .subject-directory-head p { font-size: 12px; line-height: 1.5; }
        .subject-record-label { padding: 9px 12px; font-size: 9px; }
        .subject-right-content { padding: 27px clamp(22px, 2.4vw, 40px) 34px; }
        .subject-card-grid { gap: 18px; }
        .subject-card { min-height: 165px; gap: 15px; padding: 20px; border-radius: 16px; cursor: pointer; }
        .subject-card-clickable { transition: transform .2s ease, box-shadow .2s ease, border-color .2s ease; }
        .subject-card-clickable:hover { transform: translateY(-3px); box-shadow: 0 13px 27px #20294518; }
        .subject-card-clickable:focus-visible { outline: 3px solid #c19a52; outline-offset: 3px; }
        .subject-card-icon { width: 55px; height: 55px; }
        .subject-card-icon svg { width: 29px; height: 29px; }
        .subject-card h3 { font-size: 17px; line-height: 1.4; }
        .subject-card-code { font-size: 10px; }
        .subject-card-meta { gap: 8px; margin-top: 9px; font-size: 11px; }
        .subject-faculty-count { margin-top: 13px; font-size: 11px; }
        .subject-faculty-list { gap: 7px; margin-top: 10px; }
        .subject-faculty-chip { padding: 7px 10px; font-size: 10px; }
        .subject-faculty-chip-button { font-family: inherit; cursor: pointer; transition: .18s ease; }
        .subject-faculty-chip-button:hover { border-color: #c19a52; background: #f5eddd; }
        .subject-session { font-size: 9px; }
        .subject-unassigned-alert { margin-top: 11px; padding: 7px 10px; font-size: 10px; }
        .subject-inactive-pill { padding: 6px 9px; font-size: 9px; }
        .subject-empty { min-height: 210px; font-size: 13px; }
        .subject-pagination { padding: 20px 2px 10px; font-size: 11px; }
        .subject-pagination button, .subject-pagination select { height: 36px; min-width: 36px; font-size: 10px; }

        /* Animated record detail dialog: its content scrolls independently. */
        .subject-detail-overlay { position: fixed; inset: 0; z-index: 1200; display: grid; place-items: center; padding: 22px; background: #101827b8; backdrop-filter: blur(8px); animation: subject-overlay-in .22s ease both; }
        .subject-detail-modal { width: min(900px, 94vw); max-height: 88dvh; display: flex; flex-direction: column; min-width: 0; overflow-x: hidden; overflow-y: auto; overscroll-behavior: contain; border: 1px solid #e8dfcd; border-radius: 21px; background: #fffefa; box-shadow: 0 28px 90px #07101f66; animation: subject-detail-in .32s cubic-bezier(.2,.8,.2,1) both; }
        @keyframes subject-detail-in { from { opacity: 0; transform: translateY(22px) scale(.965); } to { opacity: 1; transform: translateY(0) scale(1); } }
        .subject-detail-top { position: sticky; top: 0; z-index: 2; display: flex; align-items: flex-start; justify-content: space-between; gap: 18px; padding: 23px 28px 20px; border-bottom: 1px solid #eae5da; background: #fdfbf5; }
        .subject-detail-title-wrap { min-width: 0; }
        .subject-detail-eyebrow { display: flex; align-items: center; gap: 8px; margin-bottom: 9px; color: #98743a; font-size: 10px; font-weight: 900; letter-spacing: 1.2px; }
        .subject-detail-top h2 { margin: 0; color: #202945; font-size: clamp(22px, 2.2vw, 30px); line-height: 1.25; overflow-wrap: anywhere; }
        .subject-detail-top p { margin: 7px 0 0; color: #7b8291; font-size: 12px; }
        .subject-detail-close { width: 42px; height: 42px; flex: 0 0 auto; display: grid; place-items: center; border: 1px solid #e7e2d8; border-radius: 11px; color: #596176; background: white; cursor: pointer; }
        .subject-detail-close:hover { color: #ad4146; border-color: #dfb9b9; }
        .subject-detail-summary, .subject-detail-section-title, .subject-detail-grid, .subject-detail-assignment-list, .subject-detail-empty { margin-left: 28px; margin-right: 28px; }
        .subject-detail-summary { display: flex; align-items: center; gap: 14px; min-width: 0; padding: 15px; margin-top: 20px; border: 1px solid #e8e1d2; border-radius: 13px; background: #fbf8f0; }
        .subject-detail-summary.teacher { background: #f2f8f4; border-color: #d7e8dc; }
        .subject-detail-summary-icon { width: 49px; height: 49px; flex: 0 0 auto; display: grid; place-items: center; border-radius: 13px; color: #98743a; background: #f1e6cf; }
        .subject-detail-summary.teacher .subject-detail-summary-icon { color: #246747; background: #dcefe2; }
        .subject-detail-summary > div:nth-child(2) { min-width: 0; flex: 1; }
        .subject-detail-summary strong { display: block; color: #202945; font-size: 15px; overflow-wrap: anywhere; }
        .subject-detail-summary span:not(.subject-detail-status) { display: block; margin-top: 4px; color: #7d8492; font-size: 11px; }
        .subject-detail-status { flex: 0 0 auto; padding: 6px 9px; border-radius: 7px; color: #236447; background: #e4f2e8; font-size: 9px; font-weight: 900; }
        .subject-detail-status.inactive { color: #777; background: #ededed; }
        .subject-detail-section-title { margin-top: 22px; margin-bottom: 11px; color: #92703a; font-size: 10px; font-weight: 900; letter-spacing: .9px; }
        .subject-detail-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 9px; }
        .subject-detail-field { min-width: 0; padding: 12px 14px; border: 1px solid #ece8df; border-radius: 10px; background: white; }
        .subject-detail-field span { display: block; margin-bottom: 5px; color: #858b98; font-size: 9px; font-weight: 800; text-transform: uppercase; letter-spacing: .45px; }
        .subject-detail-field strong { display: block; color: #30394f; font-size: 12px; font-weight: 700; line-height: 1.5; overflow-wrap: anywhere; white-space: pre-wrap; }
        .subject-detail-assignment-list { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 9px; margin-bottom: 22px; }
        .subject-detail-assignment { display: flex; align-items: center; gap: 10px; min-width: 0; padding: 11px; border: 1px solid #e8e5dc; border-radius: 10px; text-align: left; color: #202945; background: white; cursor: pointer; }
        .subject-detail-assignment:hover { border-color: #c19a52; background: #fdfaf3; }
        .subject-detail-assignment-avatar { width: 37px; height: 37px; flex: 0 0 auto; display: grid; place-items: center; border-radius: 9px; color: #246747; background: #e7f3eb; }
        .subject-detail-assignment-copy { min-width: 0; flex: 1; }
        .subject-detail-assignment-copy strong { display: block; font-size: 11px; overflow-wrap: anywhere; }
        .subject-detail-assignment-copy small { display: block; margin-top: 4px; color: #7d8492; font-size: 9px; overflow-wrap: anywhere; }
        .subject-detail-empty { padding: 15px; margin-bottom: 20px; border: 1px dashed #dfd8c8; border-radius: 10px; color: #7d8492; background: #fbfaf7; font-size: 11px; }
        .subject-detail-footer { position: sticky; bottom: 0; z-index: 2; display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 15px 28px; margin-top: 20px; border-top: 1px solid #eae5da; background: #fbfaf7; }
        .subject-detail-footer > span { color: #818796; font-size: 10px; }
        .subject-detail-footer .subject-btn { min-height: 38px; padding: 8px 14px; font-size: 11px; }

        @media (max-height: 850px) and (min-width: 761px) {
          .subject-left-panel { gap: 7px; padding-top: 10px; padding-bottom: 10px; }
          .subject-stat { min-height: 66px; padding: 8px; }
          .subject-section-card { min-height: 75px; padding: 8px; }
          .subject-toolbar { padding: 9px; }
          .subject-toolbar .subject-btn { min-height: 30px; padding: 5px 7px; }
          .subject-toolbar .subject-search { height: 35px; }
        }
        @media (max-width: 1100px) {
          .subject-stat { min-height: 68px; }
          .subject-stat span { font-size: 9px; }
          .subject-stat strong { font-size: 22px; }
          .subject-section-grid { grid-template-columns: 1fr; }
          .subject-section-card { min-height: 67px; }
          .subject-section-copy small { display: none; }
          .subject-card-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
          .subject-card { padding: 16px; }
          .subject-card h3 { font-size: 15px; }
        }
        @media (max-width: 760px) {
          .subject-left-panel { gap: 7px; padding: 9px 8px; }
          .subject-heading h1 { font-size: 18px; }
          .subject-kicker { font-size: 7px; letter-spacing: .4px; }
          .subject-heading p:last-child { font-size: 8px; }
          .subject-stat { min-height: 52px; padding: 5px; gap: 4px; }
          .subject-stat span { font-size: 7px; }
          .subject-stat strong { font-size: 16px; }
          .subject-section-card { min-height: 46px; padding: 6px; }
          .subject-section-copy strong { font-size: 8px; }
          .subject-section-copy small { display: none; }
          .subject-toolbar .subject-btn { min-height: 26px; padding: 4px; font-size: 7px; }
          .subject-toolbar .subject-search { height: 29px; }
          .subject-toolbar .subject-search input { font-size: 7px; }
          .subject-directory-head { min-height: 76px; padding: 11px; }
          .subject-directory-head h2 { font-size: 16px; }
          .subject-directory-head p { font-size: 8px; }
          .subject-right-content { padding: 11px; }
          .subject-card-grid { grid-template-columns: 1fr; gap: 9px; }
          .subject-card { min-height: 0; padding: 12px; }
          .subject-card h3 { font-size: 13px; }
          .subject-detail-overlay { padding: 10px; }
          .subject-detail-modal { width: 96vw; max-height: 92dvh; border-radius: 15px; }
          .subject-detail-top { padding: 16px; }
          .subject-detail-summary, .subject-detail-section-title, .subject-detail-grid, .subject-detail-assignment-list, .subject-detail-empty { margin-left: 16px; margin-right: 16px; }
          .subject-detail-grid, .subject-detail-assignment-list { grid-template-columns: 1fr; }
          .subject-detail-footer { padding: 13px 16px; }
        }
        @media (max-width: 480px) {
          .subject-detail-overlay { padding: 6px; }
          .subject-detail-top h2 { font-size: 19px; }
          .subject-detail-summary { gap: 8px; padding: 9px; }
          .subject-detail-summary-icon { width: 36px; height: 36px; }
          .subject-detail-status { padding: 4px; font-size: 7px; }
          .subject-detail-field { padding: 9px; }
          .subject-detail-footer { align-items: stretch; flex-direction: column; }
          .subject-detail-footer .subject-btn { width: 100%; }
        }
      
        /* ===========================================================
   150% SCALE-UP: looks like 200% zoom while Chrome stays at 100%
   Paste at the END of the <style> template string
   =========================================================== */

.subject-page { grid-template-columns: 36% 64%; }

/* LEFT PANEL (now scrolls on its own if it gets taller than the screen) */
.subject-left-panel {
  gap: 18px;
  padding: 28px 30px;
  overflow-x: hidden !important;
  overflow-y: auto !important;
  scrollbar-width: thin;
}
.subject-heading { padding: 6px 0 22px; }
.subject-heading h1 { font-size: clamp(34px, 2.6vw, 48px); }
.subject-kicker { font-size: 15px; gap: 10px; letter-spacing: 2px; }
.subject-kicker svg { width: 20px; height: 20px; }
.subject-heading p:last-child { max-width: 560px; font-size: 18px; line-height: 1.6; margin-top: 10px; }
.subject-heading-mark { width: 70px; height: 70px; border-radius: 18px; }
.subject-heading-mark svg { width: 36px; height: 36px; }
.subject-left-panel > .sub-notice { padding: 15px 18px; font-size: 15px; gap: 12px; border-radius: 12px; }
.sub-notice svg { width: 22px; height: 22px; flex: 0 0 auto; }

/* STAT CARDS */
.subject-stats { gap: 14px; }
.subject-stat { min-height: 112px; gap: 14px; padding: 16px; border-radius: 14px; }
.subject-stat-icon { width: 52px; height: 52px; border-radius: 13px; }
.subject-stat-icon svg { width: 28px; height: 28px; }
.subject-stat span { font-size: 13px; letter-spacing: .6px; }
.subject-stat strong { font-size: 36px; margin-top: 6px; }

/* MANAGEMENT SECTIONS */
.subject-actions-shell { padding: 20px; border-radius: 16px; }
.subject-actions-heading { font-size: 15px; gap: 10px; margin-bottom: 15px; }
.subject-actions-heading svg { width: 22px; height: 22px; }
.subject-section-grid { grid-template-columns: 1fr; gap: 14px; }
.subject-section-card { min-height: 120px; gap: 16px; padding: 18px; border-radius: 14px; }
.subject-section-icon { width: 58px; height: 58px; border-radius: 14px; }
.subject-section-icon svg { width: 30px; height: 30px; }
.subject-section-copy strong { font-size: 17px; }
.subject-section-copy small { display: block; font-size: 13px; line-height: 1.5; margin-top: 6px; }
.subject-section-arrow { width: 24px; height: 24px; }

/* SEARCH + FILTERS */
.subject-toolbar { padding: 20px; border-radius: 16px; }
.subject-toolbar-top { gap: 12px; margin-bottom: 15px; }
.subject-toolbar-title { font-size: 16px; gap: 10px; }
.subject-toolbar-title svg { width: 22px; height: 22px; }
.subject-btn { min-height: 46px; padding: 10px 16px; font-size: 14px; gap: 9px; border-radius: 10px; }
.subject-btn svg { width: 18px; height: 18px; }
.subject-toolbar .subject-btn { min-height: 46px; padding: 10px 14px; font-size: 14px; }
.subject-toolbar .subject-search { height: 58px; padding: 0 16px; gap: 12px; border-radius: 12px; }
.subject-search svg { width: 22px; height: 22px; }
.subject-toolbar .subject-search input { font-size: 16px; }
.subject-filter-grid { gap: 12px; margin-top: 15px; }
.subject-filter label { font-size: 13px; margin-bottom: 7px; }
.subject-filter select { height: 50px; font-size: 15px; padding: 0 12px; border-radius: 10px; }
.subject-filter-grid > .subject-btn { min-height: 50px; }

/* RIGHT PANEL */
.subject-directory-head { min-height: 140px; padding: 28px clamp(28px, 2.8vw, 52px); }
.subject-directory-head h2 { font-size: clamp(32px, 2.5vw, 42px); }
.subject-directory-head p { font-size: 17px; margin-top: 8px; }
.subject-record-label { padding: 12px 17px; font-size: 13px; border-radius: 9px; }
.subject-right-content { padding: 32px clamp(28px, 2.8vw, 52px) 44px; }
.subject-card-grid { grid-template-columns: 1fr; gap: 24px; }
@media (min-width: 1900px) { .subject-card-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }

/* SUBJECT CARDS */
.subject-card { min-height: 220px; gap: 22px; padding: 28px; border-radius: 20px; }
.subject-card-icon { width: 76px; height: 76px; border-radius: 18px; }
.subject-card-icon svg { width: 40px; height: 40px; }
.subject-card h3 { font-size: 24px; margin-bottom: 8px; }
.subject-card-code { font-size: 15px; }
.subject-card-meta { font-size: 16px; gap: 10px; margin-top: 12px; }
.subject-faculty-count { font-size: 16px; gap: 8px; margin-top: 17px; }
.subject-faculty-count svg { width: 21px; height: 21px; }
.subject-faculty-list { gap: 10px; margin-top: 14px; }
.subject-faculty-chip { padding: 10px 15px; font-size: 15px; border-radius: 10px; gap: 8px; }
.subject-session { font-size: 13px; }
.subject-unassigned-alert { padding: 10px 15px; font-size: 15px; gap: 9px; margin-top: 15px; border-radius: 10px; }
.subject-unassigned-alert svg { width: 20px; height: 20px; }
.subject-inactive-pill { padding: 8px 13px; font-size: 13px; border-radius: 9px; }
.subject-empty { min-height: 300px; font-size: 19px; gap: 14px; }
.subject-empty svg { width: 46px; height: 46px; }

/* PAGINATION */
.subject-pagination { padding: 28px 2px 14px; font-size: 16px; }
.subject-pagination-controls { gap: 8px; }
.subject-pagination button, .subject-pagination select { height: 50px; min-width: 50px; font-size: 15px; border-radius: 10px; padding: 0 12px; }
.subject-pagination button svg { width: 20px; height: 20px; }

/* PICKER POPUP (Subject / Teacher section) */
.subject-picker-modal { width: min(980px, 94vw); padding: 38px; border-radius: 26px; }
.subject-picker-heading { margin-bottom: 28px; }
.subject-picker-kicker { font-size: 14px; gap: 10px; margin-bottom: 12px; }
.subject-picker-heading h2 { font-size: 34px; }
.subject-picker-heading p { font-size: 16px; margin-top: 10px; }
.subject-picker-grid { gap: 16px; }
.subject-picker-option { min-height: 112px; gap: 17px; padding: 18px; border-radius: 15px; }
.subject-picker-option-icon { width: 58px; height: 58px; border-radius: 14px; }
.subject-picker-option-icon svg { width: 28px; height: 28px; }
.subject-picker-option strong { font-size: 18px; }
.subject-picker-option small { font-size: 14px; margin-top: 6px; }
.subject-picker-footer { margin-top: 24px; }
.subject-modal-close { width: 48px; height: 48px; border-radius: 13px; }
.subject-modal-close svg { width: 24px; height: 24px; }

/* UPLOAD POPUP */
.subject-upload-modal { width: min(900px, 94vw); padding: 38px; border-radius: 26px; }
.subject-modal-icon { width: 68px; height: 68px; border-radius: 17px; margin-bottom: 17px; }
.subject-modal-icon svg { width: 34px; height: 34px; }
.subject-modal-top h2 { font-size: 34px; }
.subject-modal-top p { font-size: 17px; margin-top: 10px; }
.subject-template-panel { padding: 21px; margin: 28px 0 20px; border-radius: 16px; gap: 18px; }
.subject-template-panel strong { font-size: 17px; }
.subject-template-panel p { font-size: 14px; margin-top: 7px; }
.subject-template-panel button { padding: 13px 17px; font-size: 14px; border-radius: 11px; gap: 9px; }
.subject-template-panel button svg { width: 19px; height: 19px; }
.subject-required-columns { padding: 17px 19px; border-radius: 13px; margin-bottom: 20px; }
.subject-required-columns strong { font-size: 13px; }
.subject-required-columns code { font-size: 15px; margin-top: 10px; }
.subject-required-columns small { font-size: 14px; margin-top: 10px; }
.subject-dropzone { min-height: 230px; gap: 12px; padding: 28px; border-radius: 18px; }
.subject-dropzone-icon { width: 62px; height: 62px; border-radius: 17px; }
.subject-dropzone-icon svg { width: 32px; height: 32px; }
.subject-dropzone strong { font-size: 18px; }
.subject-dropzone span { font-size: 15px; }
.subject-dropzone small { font-size: 13px; }
.subject-modal-error { padding: 16px 19px; font-size: 15px; gap: 12px; border-radius: 13px; margin-top: 18px; }
.subject-modal-error svg { width: 22px; height: 22px; }
.subject-modal-actions { gap: 14px; margin-top: 26px; }

/* DETAIL POPUP: subject and teacher, opens with a zoom/slide animation */
.subject-detail-modal {
  width: min(1250px, 94vw);
  max-height: 92dvh;
  border-radius: 28px;
  animation: subject-detail-in .38s cubic-bezier(.2,.8,.2,1) both;
}
.subject-detail-top { padding: 34px 42px 28px; gap: 26px; }
.subject-detail-eyebrow { font-size: 14px; gap: 10px; margin-bottom: 13px; }
.subject-detail-eyebrow svg { width: 21px; height: 21px; }
.subject-detail-top h2 { font-size: clamp(32px, 2.8vw, 44px); }
.subject-detail-top p { font-size: 17px; margin-top: 10px; }
.subject-detail-close { width: 58px; height: 58px; border-radius: 15px; }
.subject-detail-close svg { width: 28px; height: 28px; }
.subject-detail-summary, .subject-detail-section-title, .subject-detail-grid,
.subject-detail-assignment-list, .subject-detail-empty { margin-left: 42px; margin-right: 42px; }
.subject-detail-summary { gap: 22px; padding: 24px; margin-top: 30px; border-radius: 18px; }
.subject-detail-summary-icon { width: 74px; height: 74px; border-radius: 18px; }
.subject-detail-summary-icon svg { width: 40px; height: 40px; }
.subject-detail-summary strong { font-size: 23px; }
.subject-detail-summary span:not(.subject-detail-status) { font-size: 16px; margin-top: 6px; }
.subject-detail-status { padding: 10px 14px; font-size: 23px; border-radius: 10px; }
.subject-detail-section-title { font-size: 14px; margin-top: 34px; margin-bottom: 16px; letter-spacing: 1.2px; }
.subject-detail-grid { gap: 14px; }
.subject-detail-field { padding: 18px 20px; border-radius: 14px; }
.subject-detail-field span { font-size: 13px; margin-bottom: 8px; }
.subject-detail-field strong { font-size: 18px; line-height: 1.5; }
.subject-detail-assignment-list { gap: 14px; margin-bottom: 30px; }
.subject-detail-assignment { gap: 15px; padding: 16px; border-radius: 14px; }
.subject-detail-assignment-avatar { width: 54px; height: 54px; border-radius: 13px; }
.subject-detail-assignment-avatar svg { width: 28px; height: 28px; }
.subject-detail-assignment-copy strong { font-size: 17px; }
.subject-detail-assignment-copy small { font-size: 14px; margin-top: 6px; }
.subject-detail-empty { padding: 22px; font-size: 16px; border-radius: 14px; margin-bottom: 30px; }
.subject-detail-footer { padding: 22px 42px; margin-top: 30px; }
.subject-detail-footer > span { font-size: 14px; }
.subject-detail-footer .subject-btn { min-height: 54px; padding: 12px 26px; font-size: 16px; }

/* Keep small screens usable */
@media (max-width: 900px) {
  .subject-page { grid-template-columns: 42% 58%; }
  .subject-detail-grid, .subject-detail-assignment-list { grid-template-columns: 1fr; }
  .subject-picker-grid { grid-template-columns: 1fr; }
}

/* ===========================================================
   CLARITY + BRIGHTNESS PASS
   Paste at the END of the <style> template string
   =========================================================== */

/* 1. Clean sans-serif font everywhere (your screenshot shows a serif fallback) */
.subject-page,
.subject-page button,
.subject-page input,
.subject-page select {
  font-family: "Segoe UI", "Inter", Roboto, Arial, sans-serif !important;
  -webkit-font-smoothing: antialiased;
  text-rendering: optimizeLegibility;
}

/* 2. LEFT PANEL: lighter navy, higher contrast text */
.subject-left-panel {
  background: linear-gradient(155deg, #2a3862 0%, #33437a 55%, #263459 100%);
  border-right: 1px solid #1d294a;
}
.subject-kicker { color: #ffd98a; font-weight: 900; }
.subject-heading { border-bottom: 1px solid #ffffff38; }
.subject-heading h1 { color: #ffffff; font-weight: 850; letter-spacing: -.4px; }
.subject-heading p:last-child { color: #e6ebf7; font-weight: 500; }
.subject-heading-mark { background: #ffffff1f; border-color: #ffd98a99; color: #ffd98a; }

/* 3. STAT CARDS: solid lighter background, bright labels */
.subject-stat {
  background: #ffffff1f;
  border: 1px solid #ffffff3d;
}
.subject-stat span { color: #eef1f9; font-size: 14px; font-weight: 800; }
.subject-stat strong { color: #ffffff; font-weight: 900; }
.subject-stat-icon { background: #ffd98a2e; color: #ffe2a3; }

/* 4. SECTION PANELS: Management + Search/Filters get a clear background */
.subject-actions-shell,
.subject-toolbar {
  background: #ffffff17;
  border: 1px solid #ffffff3d;
  box-shadow: inset 0 1px 0 #ffffff1f;
}
.subject-actions-heading,
.subject-toolbar-title { color: #ffe2a3; font-weight: 900; font-size: 17px; }

.subject-section-card { border: 1px solid #e6dcc3; box-shadow: 0 6px 16px #0d142a33; }
.subject-section-copy strong { color: #16203d; font-weight: 850; font-size: 18px; }
.subject-section-copy small { color: #4f586d; font-weight: 500; font-size: 14px; }

/* 5. Filter boxes (Course / Semester / Status) get their own background */
.subject-filter-grid { gap: 14px; }
.subject-filter {
  padding: 14px;
  border-radius: 14px;
  background: #ffffff22;
  border: 1px solid #ffffff40;
}
.subject-filter label {
  color: #ffe2a3;
  font-size: 14px;
  font-weight: 900;
  letter-spacing: .9px;
}
.subject-filter select {
  height: 52px;
  color: #16203d;
  font-weight: 650;
  font-size: 16px;
  background: #ffffff;
  border: 2px solid #ffd98a;
}
.subject-filter select:focus { outline: 3px solid #ffd98a66; }
.subject-filter-grid > .subject-btn {
  align-self: stretch;
  min-height: 0;
  border-radius: 14px;
}

/* 5b. Toolbar buttons + search */
.subject-toolbar .subject-btn {
  color: #ffffff;
  font-weight: 800;
  background: #ffffff26;
  border: 1px solid #ffffff4d;
}
.subject-toolbar .subject-btn:hover { background: #ffffff3a; border-color: #ffd98a; }
.subject-toolbar .subject-search { border: 2px solid #ffd98a; color: #5d6478; }
.subject-toolbar .subject-search input { color: #16203d; font-weight: 600; font-size: 17px; }
.subject-toolbar .subject-search input::placeholder { color: #6b7388; }

/* 6. RIGHT PANEL: brighter background, stronger text */
.subject-right-panel { background: #faf9f5; }
.subject-directory-head { background: #ffffff; border-bottom: 2px solid #eadfc4; }
.subject-directory-head h2 { color: #141d38; font-weight: 850; }
.subject-directory-head p { color: #4d556a; font-weight: 600; }
.subject-record-label { color: #7a5a22; background: #fbefd2; border-color: #e3cf9c; font-weight: 900; }

/* 7. SUBJECT CARDS */
.subject-card {
  background: #ffffff;
  border: 2px solid #e5d9bb;
  box-shadow: 0 8px 22px #20294514;
}
.subject-card:hover { border-color: #c19a52; }
.subject-card-icon { background: #f8e9c8; color: #a8742a; }
.subject-card h3 { color: #141d38; font-weight: 850; font-size: 25px; }
.subject-card-code { color: #8a6420; font-weight: 900; font-size: 16px; }
.subject-card-meta { color: #3f475c; font-weight: 600; font-size: 17px; }
.subject-faculty-count { color: #2f3850; font-weight: 800; font-size: 17px; }

.subject-faculty-chip {
  color: #16203d;
  font-weight: 750;
  font-size: 16px;
  background: #eef3fb;
  border: 1.5px solid #c5d0e6;
}
.subject-faculty-chip-button:hover { background: #fbefd2; border-color: #c19a52; }
.subject-session { color: #7a5a22; font-weight: 850; font-size: 14px; }

.subject-card.unassigned { background: #fff7f6; border: 2.5px solid #ad4146; }
.subject-card.unassigned .subject-card-icon { background: #fde0dd; color: #ad4146; }
.subject-unassigned-alert { color: #8f2429; background: #ffe0dd; font-weight: 900; font-size: 16px; }
.subject-inactive-pill { color: #444; background: #e2e2e2; font-weight: 900; }

/* 8. PAGINATION */
.subject-pagination { color: #3f475c; font-weight: 700; font-size: 17px; }
.subject-pagination button,
.subject-pagination select { color: #16203d; font-weight: 700; border: 1.5px solid #cfc7b2; }
.subject-pagination button.current { color: #fff; font-weight: 800; }

/* 9. POPUPS: clearer text and backgrounds */
.subject-detail-top,
.subject-picker-modal,
.subject-upload-modal { background: #ffffff; }
.subject-detail-top h2,
.subject-picker-heading h2,
.subject-modal-top h2 { color: #141d38; font-weight: 850; }
.subject-detail-top p,
.subject-picker-heading p,
.subject-modal-top p { color: #4d556a; font-weight: 500; }
.subject-detail-field { background: #fbfaf6; border: 1.5px solid #e3dccb; }
.subject-detail-field span { color: #5d6478; font-weight: 850; }
.subject-detail-field strong { color: #141d38; font-weight: 700; }
.subject-detail-section-title { color: #7a5a22; font-weight: 900; }
.subject-detail-assignment { border: 1.5px solid #d9d2bf; }
.subject-detail-assignment-copy strong { color: #141d38; font-weight: 800; }
.subject-detail-assignment-copy small { color: #4d556a; font-weight: 600; }
.subject-picker-option { border: 1.5px solid #ddd3bb; }
.subject-picker-option strong { color: #141d38; font-weight: 850; }
.subject-picker-option small { color: #4d556a; font-weight: 500; }
.subject-template-panel p,
.subject-required-columns small { color: #4d556a; font-weight: 500; }
.subject-required-columns code { color: #7a5a22; font-weight: 700; }

/* ===========================================================
   MOBILE / ANDROID POPUP FIX (details popup, teacher + subject)
   Must stay LAST so it overrides the 150% scale-up rules
   =========================================================== */

/* Status badge was 23px on all screens, which is far too big */
.subject-detail-status { font-size: 14px; padding: 8px 13px; }
.subject-detail-footer-actions { display: flex; align-items: center; gap: 10px; }

@media (max-width: 900px) {
  /* Bottom sheet instead of centered card */
  .subject-detail-overlay {
    place-items: end center;
    padding: 0;
    background: #101827cc;
  }

  .subject-detail-modal {
    width: 100%;
    max-width: 100%;
    max-height: 92dvh;
    border-radius: 22px 22px 0 0;
    border-left: 0;
    border-right: 0;
    border-bottom: 0;
    animation: subject-sheet-in .3s cubic-bezier(.2,.8,.2,1) both;
    -webkit-overflow-scrolling: touch;
  }

  @keyframes subject-sheet-in {
    from { opacity: .6; transform: translateY(60px); }
    to   { opacity: 1;  transform: translateY(0); }
  }

  /* Small drag-handle look */
  .subject-detail-top::before {
    content: "";
    position: absolute;
    top: 8px;
    left: 50%;
    width: 42px;
    height: 4px;
    margin-left: -21px;
    border-radius: 4px;
    background: #d8d2c2;
  }

  /* Sticky header */
  .subject-detail-top {
    padding: 24px 16px 14px;
    gap: 12px;
  }
  .subject-detail-eyebrow { font-size: 11px; margin-bottom: 6px; letter-spacing: .8px; }
  .subject-detail-eyebrow svg { width: 15px; height: 15px; }
  .subject-detail-top h2 { font-size: 21px; line-height: 1.25; }
  .subject-detail-top p { font-size: 13px; margin-top: 6px; line-height: 1.45; }
  .subject-detail-close { width: 44px; height: 44px; border-radius: 12px; }
  .subject-detail-close svg { width: 22px; height: 22px; }

  /* Reduce side margins from 42px to 14px */
  .subject-detail-summary,
  .subject-detail-section-title,
  .subject-detail-grid,
  .subject-detail-assignment-list,
  .subject-detail-empty {
    margin-left: 14px;
    margin-right: 14px;
  }

  /* Summary card: wraps nicely, badge goes below on small phones */
  .subject-detail-summary {
    flex-wrap: wrap;
    gap: 12px;
    padding: 14px;
    margin-top: 14px;
    border-radius: 14px;
  }
  .subject-detail-summary-icon { width: 48px; height: 48px; border-radius: 13px; }
  .subject-detail-summary-icon svg { width: 26px; height: 26px; }
  .subject-detail-summary strong { font-size: 18px; line-height: 1.3; }
  .subject-detail-summary span:not(.subject-detail-status) { font-size: 13px; margin-top: 3px; }
  .subject-detail-status { font-size: 12px; padding: 6px 11px; border-radius: 8px; }

  /* Section titles */
  .subject-detail-section-title { font-size: 12px; margin-top: 20px; margin-bottom: 10px; letter-spacing: .8px; }

  /* One column of info cards */
  .subject-detail-grid,
  .subject-detail-assignment-list { grid-template-columns: 1fr; gap: 9px; }
  .subject-detail-field { padding: 12px 14px; border-radius: 12px; }
  .subject-detail-field span { font-size: 11px; margin-bottom: 4px; }
  .subject-detail-field strong { font-size: 15px; line-height: 1.45; }

  /* Faculty rows in the subject popup: easy tap targets */
  .subject-detail-assignment { padding: 12px; gap: 12px; min-height: 64px; border-radius: 12px; }
  .subject-detail-assignment-avatar { width: 42px; height: 42px; border-radius: 11px; }
  .subject-detail-assignment-avatar svg { width: 22px; height: 22px; }
  .subject-detail-assignment-copy strong { font-size: 15px; }
  .subject-detail-assignment-copy small { font-size: 12px; margin-top: 3px; }
  .subject-detail-empty { padding: 14px; font-size: 14px; }

  /* Sticky footer: full width buttons, safe for the Android gesture bar */
  .subject-detail-footer {
    flex-direction: column;
    align-items: stretch;
    gap: 10px;
    margin-top: 18px;
    padding: 12px 14px calc(12px + env(safe-area-inset-bottom, 0px));
  }
  .subject-detail-footer > span { display: none; }
  .subject-detail-footer-actions { flex-direction: column-reverse; width: 100%; }
  .subject-detail-footer .subject-btn {
    width: 100%;
    min-height: 50px;
    font-size: 15px;
    border-radius: 12px;
  }
}

@media (max-width: 480px) {
  .subject-detail-modal { max-height: 94dvh; }
  .subject-detail-top h2 { font-size: 19px; }
  .subject-detail-summary { padding: 12px; gap: 10px; }
  .subject-detail-summary > div:nth-child(2) { flex: 1 1 calc(100% - 70px); }
  .subject-detail-status { margin-left: 0; }
}

/* Teacher chips on the cards: bigger touch area on phones */
@media (max-width: 900px) {
  .subject-faculty-chip-button { min-height: 44px; font-size: 14px; padding: 9px 12px; }
}
      `}</style>

      <div className="subject-left-panel">
        {/* PAGE HEADER */}

        <header className="subject-heading">
          <div>
            <p className="subject-kicker">
              <BookOpen size={14} />
              ACADEMIC MANAGEMENT
            </p>

            <h1>Subject &amp; Faculty</h1>

            <p>
              Manage subjects and faculty assignments from one place.
            </p>
          </div>

          <div className="subject-heading-mark">
            <BookOpen size={29} />
          </div>
        </header>

        <Notice
          notice={notice}
          onClose={() => setNotice({ type: "", text: "" })}
        />

        {/* SUMMARY CARDS */}

        <section className="subject-stats">
          <div className="subject-stat">
            <div className="subject-stat-icon">
              <BookOpen size={20} />
            </div>
            <div>
              <span>Total Subjects</span>
              <strong>{subjects.length}</strong>
            </div>
          </div>

          <div className="subject-stat">
            <div className="subject-stat-icon">
              <CheckCircle2 size={20} />
            </div>
            <div>
              <span>Assigned Subjects</span>
              <strong>{assignedSubjectCount}</strong>
            </div>
          </div>

          <div className="subject-stat">
            <div
              className="subject-stat-icon"
              style={{
                color: COLORS.red,
                background: "#fbefed",
              }}
            >
              <AlertTriangle size={20} />
            </div>
            <div>
              <span>Unassigned Subjects</span>
              <strong
                style={{
                  color: unassignedSubjectCount
                    ? COLORS.red
                    : COLORS.navy,
                }}
              >
                {unassignedSubjectCount}
              </strong>
            </div>
          </div>

          <div className="subject-stat">
            <div className="subject-stat-icon">
              <Users size={20} />
            </div>
            <div>
              <span>Active Faculty Links</span>
              <strong>{assignments.length}</strong>
            </div>
          </div>
        </section>

        {/* TWO MANAGEMENT SECTIONS */}

        <section className="subject-actions-shell subject-no-print">
          <div className="subject-actions-heading">
            <FileSpreadsheet size={17} />
            MANAGEMENT SECTIONS
          </div>

          <div className="subject-section-grid">
            <button
              type="button"
              className="subject-section-card"
              onClick={() => openSection("subject")}
              disabled={working}
            >
              <span className="subject-section-icon">
                <BookOpen size={23} />
              </span>

              <span className="subject-section-copy">
                <strong>Subject Section</strong>
                <small>
                  Add new subjects, update existing details or deactivate subjects using Excel.
                </small>
              </span>

              <ChevronRight
                className="subject-section-arrow"
                size={19}
              />
            </button>

            <button
              type="button"
              className="subject-section-card teacher"
              onClick={() => openSection("teacher")}
              disabled={working}
            >
              <span className="subject-section-icon">
                <Users size={23} />
              </span>

              <span className="subject-section-copy">
                <strong>Teacher Section</strong>
                <small>
                  Assign teachers, reassign existing teachers or remove subject-teacher links using Excel.
                </small>
              </span>

              <ChevronRight
                className="subject-section-arrow"
                size={19}
              />
            </button>
          </div>
        </section>

        {/* SEARCH AND FILTERS */}

        <section className="subject-toolbar subject-no-print">
          <div className="subject-toolbar-top">
            <div className="subject-toolbar-title">
              <SlidersHorizontal size={17} />
              Search and Filters
            </div>

            <div
              style={{
                display: "flex",
                gap: 7,
                flexWrap: "wrap",
              }}
            >
              <button
                type="button"
                className="subject-btn"
                onClick={() => loadPage()}
                disabled={loading}
              >
                <RefreshCw size={13} />
                Refresh
              </button>

              <button
                type="button"
                className="subject-btn"
                onClick={exportExcel}
              >
                <Download size={13} />
                Export Excel
              </button>

              <button
                type="button"
                className="subject-btn"
                onClick={printSubjects}
              >
                <Printer size={13} />
                Print
              </button>

              <button
                type="button"
                className="subject-btn"
                onClick={() => setFiltersExpanded((value) => !value)}
              >
                {filtersExpanded ? "Hide Filters" : "Show Filters"}
              </button>
            </div>
          </div>

          <div className="subject-search">
            <Search size={16} />

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by subject ID, subject name, course or semester..."
            />
          </div>

          {filtersExpanded && (
            <div className="subject-filter-grid">
              <div className="subject-filter">
                <label>COURSE</label>

                <select
                  value={filters.course}
                  onChange={(event) =>
                    setFilters((previous) => ({
                      ...previous,
                      course: event.target.value,
                    }))
                  }
                >
                  <option value="ALL">All Courses</option>

                  {courseOptions.map((course) => (
                    <option key={course} value={course}>
                      {course}
                    </option>
                  ))}
                </select>
              </div>

              <div className="subject-filter">
                <label>SEMESTER</label>

                <select
                  value={filters.semester}
                  onChange={(event) =>
                    setFilters((previous) => ({
                      ...previous,
                      semester: event.target.value,
                    }))
                  }
                >
                  <option value="ALL">All Semesters</option>

                  {semesterOptions.map((semester) => (
                    <option key={semester} value={semester}>
                      {semester}
                    </option>
                  ))}
                </select>
              </div>

              <div className="subject-filter">
                <label>STATUS</label>

                <select
                  value={filters.status}
                  onChange={(event) =>
                    setFilters((previous) => ({
                      ...previous,
                      status: event.target.value,
                    }))
                  }
                >
                  <option value="ALL">All Status</option>
                  <option value="ACTIVE">Active</option>
                  <option value="INACTIVE">Inactive</option>
                </select>
              </div>

              <button
                type="button"
                className="subject-btn"
                onClick={resetFilters}
              >
                <RefreshCw size={13} />
                Reset
              </button>
            </div>
          )}
        </section>

      </div>

      <section className="subject-right-panel">
        {/* SUBJECT DIRECTORY HEADER - FIXED */}

        <div className="subject-directory-head">
          <div>
            <h2>Subject Directory</h2>
            <p>
              {filteredSubjects.length} matching subject(s)
              {" · "}
              Red border means no active teacher assignment
            </p>
          </div>

          <span className="subject-record-label">
            SUBJECT RECORDS
          </span>
        </div>

        <div className="subject-right-content">
          {loading ? (
            <div className="subject-empty">
              <LoaderCircle className="subject-spin" size={30} />
              Loading subjects and faculty assignments...
            </div>
          ) : paginatedSubjects.length > 0 ? (
            <div className="subject-card-grid">
              {paginatedSubjects.map((subject, index) => {
                const subjectAssignments =
                  assignmentsBySubject.get(subject.subjectId) || [];

                const unassigned =
                  isActive(subject) && subjectAssignments.length === 0;

                return (
                  <article
                    key={subject.subjectId}
                    className={[
                      "subject-card",
                      "subject-card-clickable",
                      unassigned ? "unassigned" : "",
                      !isActive(subject) ? "inactive" : "",
                    ].join(" ")}
                    role="button"
                    tabIndex={0}
                    aria-label={`View details for ${subject.subjectName || subject.subjectId}`}
                    onClick={() => setSelectedSubject(subject)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        setSelectedSubject(subject);
                      }
                    }}
                    style={{
                      animationDelay: `${Math.min(index * 45, 250)}ms`,
                    }}
                  >
                    <div className="subject-card-icon">
                      <BookOpen size={25} />
                    </div>

                    <div className="subject-card-main">
                      <div className="subject-card-top">
                        <div>
                          <h3>
                            {subject.subjectName || "Unnamed Subject"}
                          </h3>

                          <div className="subject-card-code">
                            {subject.subjectId || "—"}
                          </div>
                        </div>

                        {!isActive(subject) && (
                          <span className="subject-inactive-pill">
                            INACTIVE
                          </span>
                        )}
                      </div>

                      <div className="subject-card-meta">
                        <span>
                          Course: {subject.courseId || "Course not set"}
                        </span>

                        <span>•</span>

                        <span>
                          Semester: {subject.semesterId || "Semester not set"}
                        </span>
                      </div>

                      {unassigned ? (
                        <div className="subject-unassigned-alert">
                          <AlertTriangle size={13} />
                          NO TEACHER ASSIGNED
                        </div>
                      ) : (
                        <>
                          <div className="subject-faculty-count">
                            <Users size={14} />
                            {subjectAssignments.length} active faculty assignment(s)
                          </div>

                          <div className="subject-faculty-list">
                            {subjectAssignments.map(
                              (assignment, assignmentIndex) => (
                                <button
                                  type="button"
                                  className="subject-faculty-chip subject-faculty-chip-button"
                                  key={`${assignment.teacherId}-${assignment.sessionId}-${assignmentIndex}`}
                                  onClick={(event) => {
                                    event.stopPropagation();
                                    setSelectedTeacher({ assignment, subject });
                                  }}
                                  aria-label={`View teacher details for ${assignment.teacherName || assignment.teacherId || "Unknown Teacher"}`}
                                >
                                  {assignment.teacherName ||
                                    assignment.teacherId ||
                                    "Unknown Teacher"}

                                  {assignment.sessionId && (
                                    <span className="subject-session">
                                      · {assignment.sessionId}
                                    </span>
                                  )}
                                </button>
                              )
                            )}
                          </div>
                        </>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="subject-empty">
              <BookOpen size={30} />

              {subjects.length
                ? "No subjects match your search or filters."
                : "No subjects are available in the database yet."}
            </div>
          )}

          {/* PAGINATION */}

          {!loading && filteredSubjects.length > 0 && (
            <div className="subject-pagination subject-no-print">
              <span>
                Showing {(safePage - 1) * pageSize + 1}
                {"–"}
                {Math.min(
                  safePage * pageSize,
                  filteredSubjects.length
                )}
                {" of "}
                {filteredSubjects.length} subjects
              </span>

              <div className="subject-pagination-controls">
                <select
                  value={pageSize}
                  onChange={(event) =>
                    setPageSize(Number(event.target.value))
                  }
                  aria-label="Subjects per page"
                >
                  <option value={10}>10 / page</option>
                  <option value={20}>20 / page</option>
                  <option value={50}>50 / page</option>
                  <option value={100}>100 / page</option>
                </select>

                <button
                  type="button"
                  disabled={safePage === 1}
                  onClick={() => setCurrentPage(1)}
                  aria-label="First page"
                >
                  <ChevronsLeft size={14} />
                </button>

                <button
                  type="button"
                  disabled={safePage === 1}
                  onClick={() =>
                    setCurrentPage((page) => Math.max(1, page - 1))
                  }
                  aria-label="Previous page"
                >
                  <ChevronLeft size={14} />
                </button>

                <button type="button" className="current">
                  {safePage}
                </button>

                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() =>
                    setCurrentPage((page) =>
                      Math.min(totalPages, page + 1)
                    )
                  }
                  aria-label="Next page"
                >
                  <ChevronRight size={14} />
                </button>

                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setCurrentPage(totalPages)}
                  aria-label="Last page"
                >
                  <ChevronsRight size={14} />
                </button>
              </div>
            </div>
          )}

        </div>
      </section>

      {/* ANIMATED SUBJECT / TEACHER DETAILS POPUP */}
      {(selectedSubject || selectedTeacher) && (
        <div className="subject-detail-overlay subject-no-print" onMouseDown={(event) => {
          if (event.target === event.currentTarget) { setSelectedSubject(null); setSelectedTeacher(null); }
        }}>
          <section className="subject-detail-modal" role="dialog" aria-modal="true" aria-labelledby="subject-detail-title">
            <div className="subject-detail-top">
              <div className="subject-detail-title-wrap">
                <span className="subject-detail-eyebrow"><BookOpen size={15} /> ACADEMIC RECORD DETAILS</span>
                <h2 id="subject-detail-title">{selectedSubject ? (selectedSubject.subjectName || "Subject Details") : (selectedTeacher?.assignment?.teacherName || selectedTeacher?.assignment?.teacherId || "Teacher Details")}</h2>
                <p>{selectedSubject ? `Complete subject information · ${selectedSubject.subjectId || "No subject ID"}` : `Teacher assignment information · ${selectedTeacher?.assignment?.subjectId || "Subject not available"}`}</p>
              </div>
              <button type="button" className="subject-detail-close" onClick={() => { setSelectedSubject(null); setSelectedTeacher(null); }} aria-label="Close details"><X size={22} /></button>
            </div>

            {selectedSubject && <>
              <div className="subject-detail-summary">
                <div className="subject-detail-summary-icon"><BookOpen size={28} /></div>
                <div><strong>{selectedSubject.subjectName || "Unnamed Subject"}</strong><span>{selectedSubject.subjectId || "No subject ID"}</span></div>
                <span className={`subject-detail-status ${isActive(selectedSubject) ? "active" : "inactive"}`}>{isActive(selectedSubject) ? "ACTIVE" : "INACTIVE"}</span>
              </div>
              <div className="subject-detail-section-title">ALL SUBJECT INFORMATION</div>
              <div className="subject-detail-grid">
                {Object.entries(selectedSubject).map(([key, value]) => <div className="subject-detail-field" key={key}><span>{key.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase())}</span><strong>{formatDetailValue(value)}</strong></div>)}
              </div>
              <div className="subject-detail-section-title">FACULTY ASSIGNMENTS ({(assignmentsBySubject.get(selectedSubject.subjectId) || []).length})</div>
              {(assignmentsBySubject.get(selectedSubject.subjectId) || []).length ? <div className="subject-detail-assignment-list">
                {(assignmentsBySubject.get(selectedSubject.subjectId) || []).map((assignment, index) => <button type="button" className="subject-detail-assignment" key={`${assignment.teacherId || "teacher"}-${assignment.sessionId || "session"}-${index}`} onClick={() => { setSelectedSubject(null); setSelectedTeacher({ assignment, subject: selectedSubject }); }}>
                  <span className="subject-detail-assignment-avatar"><Users size={19} /></span><span className="subject-detail-assignment-copy"><strong>{assignment.teacherName || assignment.teacherId || "Unknown Teacher"}</strong><small>{assignment.teacherId || "Teacher ID unavailable"} · {assignment.sessionId || "Session unavailable"}</small></span><ChevronRight size={19} />
                </button>)}
              </div> : <div className="subject-detail-empty">No teacher assignment is currently associated with this subject.</div>}
            </>}

            {selectedTeacher && <>
              <div className="subject-detail-summary teacher"><div className="subject-detail-summary-icon"><Users size={28} /></div><div><strong>{selectedTeacher.assignment.teacherName || selectedTeacher.assignment.teacherId || "Unknown Teacher"}</strong><span>{selectedTeacher.assignment.teacherId || "Teacher ID unavailable"}</span></div><span className="subject-detail-status active">ASSIGNED</span></div>
              <div className="subject-detail-section-title">ALL TEACHER / ASSIGNMENT INFORMATION</div>
              <div className="subject-detail-grid">
                {Object.entries(selectedTeacher.assignment)
                  .filter(([key]) =>
                    !["subjectId", "subjectName", "sessionId"].includes(key)
                  )
                  .map(([key, value]) => (
                    <div className="subject-detail-field" key={key}>
                      <span>
                        {key
                          .replace(/([A-Z])/g, " $1")
                          .replace(/^./, (c) => c.toUpperCase())}
                      </span>

                      <strong>{formatDetailValue(value)}</strong>
                    </div>
                  ))}
              </div>

              <div className="subject-detail-section-title">
                LINKED SUBJECT INFORMATION
              </div>

              <div className="subject-detail-grid">
                {Object.entries(selectedTeacher.subject || {}).map(([key, value]) => (
                  <div className="subject-detail-field" key={key}>
                    <span>
                      {key
                        .replace(/([A-Z])/g, " $1")
                        .replace(/^./, (c) => c.toUpperCase())}
                    </span>

                    <strong>{formatDetailValue(value)}</strong>
                  </div>
                ))}

                {/* Session ID moved from assignment section */}
                <div className="subject-detail-field">
                  <span>Session ID</span>
                  <strong>
                    {formatDetailValue(selectedTeacher.assignment?.sessionId)}
                  </strong>
                </div>
              </div>
            </>}

            <div className="subject-detail-footer">
              <span>All available fields from the current records are shown above.</span>

              <div className="subject-detail-footer-actions">
                {selectedTeacher?.subject && (
                  <button
                    type="button"
                    className="subject-btn"
                    onClick={() => {
                      const backSubject = selectedTeacher.subject;
                      setSelectedTeacher(null);
                      setSelectedSubject(backSubject);
                    }}
                  >
                    <ChevronLeft size={16} />
                    Back to Subject
                  </button>
                )}

                <button
                  type="button"
                  className="subject-btn primary"
                  onClick={() => {
                    setSelectedSubject(null);
                    setSelectedTeacher(null);
                  }}
                >
                  Close Details
                </button>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* SUBJECT / TEACHER OPERATION PICKER */}

      {activeSection && (
        <div
          className="subject-picker-overlay subject-no-print"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeSection();
            }
          }}
        >
          <section
            className="subject-picker-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="subject-picker-title"
          >
            <div className="subject-picker-heading">
              <div>
                <div className="subject-picker-kicker">
                  <FileSpreadsheet size={13} />
                  EXCEL OPERATIONS
                </div>

                <h2 id="subject-picker-title">
                  {activeSection === "subject"
                    ? "Subject Section"
                    : "Teacher Section"}
                </h2>

                <p>
                  {activeSection === "subject"
                    ? "Choose an operation to manage subject records using the existing Excel workflow."
                    : "Choose an operation to manage teacher-subject assignments using the existing Excel workflow."}
                </p>
              </div>

              <button
                type="button"
                className="subject-modal-close"
                onClick={closeSection}
                disabled={working}
                aria-label="Close section menu"
              >
                <X size={17} />
              </button>
            </div>

            <div className="subject-picker-grid">
              {OPERATIONS
                .filter((operation) =>
                  activeSection === "subject"
                    ? [
                      "addSubject",
                      "updateSubject",
                      "deleteSubject",
                    ].includes(operation.key)
                    : [
                      "assignTeacher",
                      "reassignTeacher",
                      "deleteAssignment",
                    ].includes(operation.key)
                )
                .map((operation) => {
                  const Icon = operation.icon;

                  return (
                    <button
                      key={operation.key}
                      type="button"
                      className={`subject-picker-option ${operation.tone}`}
                      onClick={() =>
                        chooseSectionOperation(operation.key)
                      }
                      disabled={working}
                    >
                      <span className="subject-picker-option-icon">
                        <Icon size={18} />
                      </span>

                      <span>
                        <strong>{operation.label}</strong>
                        <small>{operation.description}</small>
                      </span>
                    </button>
                  );
                })}
            </div>

            <div className="subject-picker-footer">
              <button
                type="button"
                className="subject-btn"
                onClick={closeSection}
                disabled={working}
              >
                Close
              </button>
            </div>
          </section>
        </div>
      )}

      {/* EXCEL UPLOAD MODAL */}

      {currentInfo && (
        <div
          className="subject-upload-overlay subject-no-print"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeUpload();
            }
          }}
        >
          <section
            className="subject-upload-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="subject-upload-title"
          >
            <div className="subject-modal-top">
              <div>
                <div className="subject-modal-icon">
                  <FileSpreadsheet size={23} />
                </div>

                <h2 id="subject-upload-title">
                  {currentInfo.title}
                </h2>

                <p>{currentInfo.description}</p>
              </div>

              <button
                type="button"
                className="subject-modal-close"
                onClick={closeUpload}
                disabled={working}
                aria-label="Close upload window"
              >
                <X size={17} />
              </button>
            </div>

            <div className="subject-template-panel">
              <div>
                <strong>Need the correct Excel format?</strong>

                <p>
                  Download the official template, fill in the required
                  rows, and upload it below.
                </p>
              </div>

              <button
                type="button"
                onClick={() => downloadTemplate(uploadType)}
              >
                <Download size={14} />
                Download Template
              </button>
            </div>

            <div className="subject-required-columns">
              <strong>
                REQUIRED EXCEL COLUMNS — IN THIS EXACT ORDER
              </strong>

              <code>
                {currentInfo.columns.join("  |  ")}
              </code>

              <small>{currentInfo.helper}</small>
            </div>

            <div
              className={`subject-dropzone ${selectedFile ? "has-file" : ""
                } ${dragging ? "dragging" : ""}`}
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(event) => {
                event.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(event) => {
                event.preventDefault();
                setDragging(false);

                const file = event.dataTransfer.files?.[0] || null;
                setSelectedFile(file);
                setModalError("");
              }}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx,.xls"
                onChange={(event) => {
                  setSelectedFile(event.target.files?.[0] || null);
                  setModalError("");
                }}
              />

              <div className="subject-dropzone-icon">
                {selectedFile ? (
                  <FileSpreadsheet size={23} />
                ) : (
                  <FileUp size={23} />
                )}
              </div>

              <strong>
                {selectedFile
                  ? selectedFile.name
                  : "Enter / drop your Excel file here"}
              </strong>

              <span>
                {selectedFile
                  ? `${(selectedFile.size / 1024).toFixed(1)} KB · Click to choose another file`
                  : "Drag and drop your Excel file here, or click to browse"}
              </span>

              <small>Supported formats: .xlsx and .xls</small>
            </div>

            {modalError && (
              <div className="subject-modal-error" role="alert">
                <AlertCircle size={16} />
                <span>{modalError}</span>
              </div>
            )}

            <div className="subject-modal-actions">
              <button
                type="button"
                className="subject-btn"
                onClick={closeUpload}
                disabled={working}
              >
                Cancel
              </button>

              <button
                type="button"
                className="subject-btn primary"
                onClick={handleUpload}
                disabled={working}
              >
                {working ? (
                  <>
                    <LoaderCircle
                      className="subject-spin"
                      size={14}
                    />
                    Processing...
                  </>
                ) : (
                  <>
                    <Upload size={14} />
                    {currentInfo.action}
                  </>
                )}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

export default SubjectManagement;