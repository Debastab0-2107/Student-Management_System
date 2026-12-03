import { useEffect, useMemo, useRef, useState } from "react";
import api from "../../services/api";
import * as XLSX from "xlsx";
import {
  Users,
  Search,
  Plus,
  RefreshCw,
  Pencil,
  UserX,
  Upload,
  FileSpreadsheet,
  X,
  CheckCircle2,
  AlertCircle,
  LoaderCircle,
  GraduationCap,
  UserRound,
  Eye,
  Printer,
  FileDown,
  RotateCcw,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  ShieldCheck,
  Building2,
  SlidersHorizontal,
} from "lucide-react";

const EMPTY_FORM = {
  teacherId: "",
  name: "",
  phoneNumber: "",
  deptId: "MCA",
};

const TYPE_OPTIONS = [
  { value: "ALL", label: "All Faculty" },
  { value: "PERMANENT", label: "Permanent" },
  { value: "VISITING", label: "Visiting" },
];

const STATUS_OPTIONS = [
  { value: "ALL", label: "All Status" },
  { value: "ACTIVE", label: "Active" },
  { value: "INACTIVE", label: "Inactive" },
];

function getFacultyType(person) {
  const type = String(person.facultyType || "").toUpperCase();

  if (type === "REGULAR" || type === "PERMANENT") return "PERMANENT";
  if (type === "VISITING") return "VISITING";

  return type || "UNKNOWN";
}

function isFacultyActive(person) {
  return (
    person.status === true ||
    String(person.status).toLowerCase() === "active" ||
    String(person.status).toLowerCase() === "true"
  );
}

function safeText(value) {
  return String(value ?? "").trim();
}

function filenamePart(value) {
  return String(value || "")
    .replace(/[^a-z0-9_-]+/gi, "")
    .replace(/^[-_]+|[-_]+$/g, "");
}

export default function FacultyManagement() {
  const [faculty, setFaculty] = useState([]);
  const [search, setSearch] = useState("");

  const [selectedTypes, setSelectedTypes] = useState(["ALL"]);
  const [selectedDepartments, setSelectedDepartments] = useState(["ALL"]);
  const [selectedStatuses, setSelectedStatuses] = useState(["ALL"]);

  const [filtersExpanded, setFiltersExpanded] = useState(true);
  const [loading, setLoading] = useState(true);
  const [working, setWorking] = useState(false);

  const [notice, setNotice] = useState({ type: "", text: "" });

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedFaculty, setSelectedFaculty] = useState(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [phoneTouched, setPhoneTouched] = useState(false);

  const [regularUpload, setRegularUpload] = useState(null);
  const [deactivationUpload, setDeactivationUpload] = useState(null);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [importMode, setImportMode] = useState("");
  const [importError, setImportError] = useState("");

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const regularInputRef = useRef(null);
  const deactivateInputRef = useRef(null);

  async function loadFaculty() {
    setLoading(true);

    try {
      const response = await api.get("/admin/faculty");
      setFaculty(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      setNotice({
        type: "error",
        text:
          error.response?.data?.message ||
          "Unable to load faculty records. Check your Admin login and backend.",
      });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadFaculty();
  }, []);

  // Close the read-only faculty details popup with Escape.
  useEffect(() => {
    if (!selectedFaculty) return undefined;

    function closeOnEscape(event) {
      if (event.key === "Escape") setSelectedFaculty(null);
    }

    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [selectedFaculty]);

  const departmentOptions = useMemo(() => {
    return [
      ...new Set(
        faculty.map((person) => safeText(person.deptId)).filter(Boolean)
      ),
    ].sort((a, b) => a.localeCompare(b));
  }, [faculty]);

  // Apply all filters before pagination.
  const filteredFaculty = useMemo(() => {
    const query = search.trim().toLowerCase();

    return faculty.filter((person) => {
      const type = getFacultyType(person);
      const department = safeText(person.deptId);
      const status = isFacultyActive(person) ? "ACTIVE" : "INACTIVE";

      const matchesType =
        selectedTypes.includes("ALL") || selectedTypes.includes(type);

      const matchesDepartment =
        selectedDepartments.includes("ALL") ||
        selectedDepartments.includes(department);

      const matchesStatus =
        selectedStatuses.includes("ALL") || selectedStatuses.includes(status);

      const searchableValues = [
        person.teacherId,
        person.name,
        person.phoneNumber,
        person.deptId,
        person.facultyType,
      ];

      const matchesSearch =
        !query ||
        searchableValues.some((value) =>
          safeText(value).toLowerCase().includes(query)
        );

      return (
        matchesType &&
        matchesDepartment &&
        matchesStatus &&
        matchesSearch
      );
    });
  }, [
    faculty,
    search,
    selectedTypes,
    selectedDepartments,
    selectedStatuses,
  ]);

  // Pagination calculations
  const totalPages = Math.max(
    1,
    Math.ceil(filteredFaculty.length / pageSize)
  );

  const startIndex = (currentPage - 1) * pageSize;

  const paginatedFaculty = useMemo(() => {
    return filteredFaculty.slice(startIndex, startIndex + pageSize);
  }, [filteredFaculty, startIndex, pageSize]);

  const firstVisibleRecord =
    filteredFaculty.length === 0 ? 0 : startIndex + 1;

  const lastVisibleRecord = Math.min(
    startIndex + pageSize,
    filteredFaculty.length
  );

  // Keep the current page valid if filters or records change.
  useEffect(() => {
    setCurrentPage((page) => Math.min(page, totalPages));
  }, [totalPages]);

  // Return to page one whenever the search or filters change.
  useEffect(() => {
    setCurrentPage(1);
  }, [search, selectedTypes, selectedDepartments, selectedStatuses, pageSize]);

  const activeCount = filteredFaculty.filter(isFacultyActive).length;
  const inactiveCount = filteredFaculty.length - activeCount;

  const permanentCount = filteredFaculty.filter(
    (person) => getFacultyType(person) === "PERMANENT"
  ).length;

  const visitingCount = filteredFaculty.filter(
    (person) => getFacultyType(person) === "VISITING"
  ).length;

  const isPermanentIncluded =
    selectedTypes.includes("ALL") || selectedTypes.includes("PERMANENT");

  const isVisitingIncluded =
    selectedTypes.includes("ALL") || selectedTypes.includes("VISITING");

  function showNotice(type, text) {
    setNotice({ type, text });
  }

  function toggleSelection(value, selected, setSelected) {
    if (value === "ALL") {
      setSelected(["ALL"]);
      return;
    }

    const withoutAll = selected.filter((item) => item !== "ALL");

    const updated = withoutAll.includes(value)
      ? withoutAll.filter((item) => item !== value)
      : [...withoutAll, value];

    setSelected(updated.length ? updated : ["ALL"]);
  }

  function resetFilters() {
    setSelectedTypes(["ALL"]);
    setSelectedDepartments(["ALL"]);
    setSelectedStatuses(["ALL"]);
    setSearch("");
    setCurrentPage(1);
  }

  function openAddModal() {
    setEditing(false);
    setForm(EMPTY_FORM);
    setPhoneTouched(false);
    setModalOpen(true);
    setNotice({ type: "", text: "" });
  }

  function openEditModal(person) {
    setEditing(true);
    setPhoneTouched(false);
    setForm({
      teacherId: person.teacherId || "",
      name: person.name || "",
      phoneNumber: person.phoneNumber || "",
      deptId: person.deptId || "MCA",
    });
    setModalOpen(true);
    setNotice({ type: "", text: "" });
  }

  function closeModal() {
    if (working) return;
    setModalOpen(false);
    setForm(EMPTY_FORM);
    setPhoneTouched(false);
  }

  // Indian mobile number: exactly 10 digits, starting with 6-9
  function getPhoneError(value) {
    const digits = String(value || "");
    if (!digits) return "Phone number is required.";
    if (!/^\d+$/.test(digits)) return "Phone number must contain digits only.";
    if (digits.length !== 10) return "Phone number must be exactly 10 digits.";
    if (!/^[6-9]/.test(digits)) return "Phone number must start with 6, 7, 8 or 9.";
    return "";
  }

  function handleFormChange(event) {
    const { name, value } = event.target;
    if (name === "phoneNumber") {
      // digits only, max 10 (drops spaces, +, letters; strips +91 / 0 only if pasted)
      let digits = value.replace(/\D/g, "");
      if (digits.length > 10 && digits.startsWith("91")) digits = digits.slice(2);
      if (digits.length > 10 && digits.startsWith("0")) digits = digits.slice(1);
      setForm((previous) => ({ ...previous, phoneNumber: digits.slice(0, 10) }));
      return;
    }
    setForm((previous) => ({ ...previous, [name]: value }));
  }

  async function handleSaveVisitingFaculty(event) {
    event.preventDefault();

    if (!form.teacherId.trim() || !form.name.trim()) {
      showNotice("error", "Teacher ID and faculty name are required.");
      return;
    }

    const phoneError = getPhoneError(form.phoneNumber.trim());
    if (phoneError) {
      setPhoneTouched(true);
      showNotice("error", phoneError);
      return;
    }

    const payload = {
      teacherId: form.teacherId.trim(),
      name: form.name.trim(),
      phoneNumber: form.phoneNumber.trim(),
      facultyType: "VISITING",
      deptId: form.deptId.trim(),
      status: true,
    };

    setWorking(true);
    setNotice({ type: "", text: "" });

    try {
      if (editing) {
        await api.put(
          `/admin/faculty/visiting/${encodeURIComponent(
            form.teacherId.trim()
          )}`,
          payload
        );

        setModalOpen(false);
        setForm(EMPTY_FORM);
        await loadFaculty();
        showNotice("success", "Visiting Faculty details updated successfully.");
      } else {
        await api.post("/admin/faculty/visiting", payload);

        setModalOpen(false);
        setForm(EMPTY_FORM);
        await loadFaculty();
        showNotice("success", "Visiting Faculty added successfully.");
      }

      setCurrentPage(1);
    } catch (error) {
      showNotice(
        "error",
        error.response?.data?.message ||
          "Unable to save Visiting Faculty details."
      );
    } finally {
      setWorking(false);
    }
  }

  async function deactivateFaculty(person) {
    const isVisiting = getFacultyType(person) === "VISITING";

    const confirmed = window.confirm(
      `Deactivate ${person.name} (${person.teacherId})?\n\nThis will change the faculty status to inactive. It will not delete the database record.`
    );

    if (!confirmed) return;

    setWorking(true);
    setNotice({ type: "", text: "" });

    try {
      if (isVisiting) {
        await api.put(
          `/admin/faculty/visiting/${encodeURIComponent(
            person.teacherId
          )}/deactivate`
        );
      } else {
        await api.put(
          `/admin/faculty/regular/${encodeURIComponent(
            person.teacherId
          )}/deactivate`
        );
      }

      await loadFaculty();
      showNotice("success", `${person.name} has been deactivated.`);
    } catch (error) {
      showNotice(
        "error",
        error.response?.data?.message ||
          "Unable to deactivate this faculty member."
      );
    } finally {
      setWorking(false);
    }
  }

  function openImportModal() {
    setImportMode("");
    setImportError("");
    setRegularUpload(null);
    setDeactivationUpload(null);
    setNotice({ type: "", text: "" });
    setImportModalOpen(true);
  }

  function closeImportModal() {
    if (working) return;
    setImportModalOpen(false);
    setImportMode("");
    setImportError("");
    setRegularUpload(null);
    setDeactivationUpload(null);
    if (regularInputRef.current) regularInputRef.current.value = "";
    if (deactivateInputRef.current) deactivateInputRef.current.value = "";
  }

  function chooseImportMode(mode) {
    setImportMode(mode);
    setImportError("");
    setRegularUpload(null);
    setDeactivationUpload(null);
    if (regularInputRef.current) regularInputRef.current.value = "";
    if (deactivateInputRef.current) deactivateInputRef.current.value = "";
  }

  async function uploadExcel(file, endpoint, successLabel) {
    if (!file) {
      setImportError("Please select an Excel file first.");
      return;
    }

    const extension = file.name.split(".").pop().toLowerCase();

    if (!["xlsx", "xls"].includes(extension)) {
      setImportError("Please select an .xlsx or .xls Excel file.");
      return;
    }

    const data = new FormData();
    data.append("file", file);

    setWorking(true);
    setImportError("");
    setNotice({ type: "", text: "" });

    try {
      const response = await api.post(endpoint, data, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      const message =
        response.data?.message || `${successLabel} completed successfully.`;

      const count =
        response.data?.count !== undefined
          ? ` Records affected: ${response.data.count}.`
          : "";

      setRegularUpload(null);
      setDeactivationUpload(null);
      if (regularInputRef.current) regularInputRef.current.value = "";
      if (deactivateInputRef.current) deactivateInputRef.current.value = "";

      await loadFaculty();
      setCurrentPage(1);
      setImportModalOpen(false);
      setImportMode("");
      showNotice("success", message + count);
    } catch (error) {
      setImportError(
        error.response?.data?.message ||
          error.response?.data?.error ||
          `${successLabel} failed. Please check the Excel file and try again.`
      );
    } finally {
      setWorking(false);
    }
  }

  const filterDescription = useMemo(() => {
    const typeLabel = selectedTypes.includes("ALL")
      ? "All"
      : selectedTypes
          .map((type) => (type === "PERMANENT" ? "Permanent" : "Visiting"))
          .join("-");

    const departmentLabel = selectedDepartments.includes("ALL")
      ? "AllDepartments"
      : selectedDepartments.map(filenamePart).join("-");

    const statusLabel = selectedStatuses.includes("ALL")
      ? "All"
      : selectedStatuses
          .map((status) => status.charAt(0) + status.slice(1).toLowerCase())
          .join("-");

    return { typeLabel, departmentLabel, statusLabel };
  }, [selectedTypes, selectedDepartments, selectedStatuses]);

  const exportFileName = [
    "Faculty",
    filterDescription.typeLabel,
    filterDescription.departmentLabel,
    filterDescription.statusLabel,
  ]
    .map(filenamePart)
    .filter(Boolean)
    .join("_");

  // Export all filtered records, not only the current page.
  function getExportRows() {
    return filteredFaculty.map((person) => ({
      "Teacher ID": person.teacherId || "",
      "Faculty Name": person.name || "",
      "Phone Number": person.phoneNumber || "",
      Department: person.deptId || "",
      "Faculty Type":
        getFacultyType(person) === "PERMANENT"
          ? "Permanent"
          : getFacultyType(person) === "VISITING"
            ? "Visiting"
            : getFacultyType(person),
      Status: isFacultyActive(person) ? "Active" : "Inactive",
    }));
  }

  function downloadExcel() {
    if (!filteredFaculty.length) {
      showNotice("error", "There are no faculty records to export.");
      return;
    }

    const worksheet = XLSX.utils.json_to_sheet(getExportRows());

    worksheet["!cols"] = [
      { wch: 18 },
      { wch: 28 },
      { wch: 19 },
      { wch: 18 },
      { wch: 18 },
      { wch: 14 },
    ];

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Faculty Listing");

    XLSX.writeFile(workbook, `${exportFileName}.xlsx`);

    showNotice("success", `Excel file downloaded: ${exportFileName}.xlsx`);
  }

  function printListing() {
    if (!filteredFaculty.length) {
      showNotice("error", "There are no faculty records to print.");
      return;
    }

    window.print();
  }

  // Generate compact page numbers for the pagination control.
  function getPageNumbers() {
    const pages = [];
    const maxButtons = 5;

    let start = Math.max(1, currentPage - 2);
    let end = Math.min(totalPages, start + maxButtons - 1);

    if (end - start + 1 < maxButtons) {
      start = Math.max(1, end - maxButtons + 1);
    }

    for (let page = start; page <= end; page++) {
      pages.push(page);
    }

    return pages;
  }

  return (
    <div className="faculty-page">
      <style>{`
        .faculty-page {
          --fm-navy: #202945;
          --fm-navy2: #303b5d;
          --fm-gold: #c19a52;
          --fm-ink: #283149;
          --fm-muted: #858ba0;
          color: var(--fm-ink);
          font-family: "Segoe UI", "Aptos", "Trebuchet MS", sans-serif;
          animation: fm-enter .65s cubic-bezier(.2,.7,.2,1) both;
        }

        .faculty-page * { box-sizing: border-box; }

        @keyframes fm-enter {
          from { opacity: 0; transform: translateY(13px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes fm-float-in {
          from { opacity: 0; transform: translateY(17px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes fm-spin { to { transform: rotate(360deg); } }

        @keyframes fm-row {
          from { opacity: 0; transform: translateY(7px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .fm-hero {
          position: relative;
          isolation: isolate;
          overflow: hidden;
          min-height: 190px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 22px;
          padding: 30px 32px;
          margin-bottom: 20px;
          border: 1px solid #ffffff24;
          border-radius: 19px;
          color: white;
          background:
            radial-gradient(circle at 84% 15%, #c19a523c, transparent 27%),
            radial-gradient(circle at 72% 120%, #7180a333, transparent 34%),
            linear-gradient(116deg, #202945 0%, #303b5d 65%, #394461 100%);
          box-shadow: 0 15px 35px #20294520;
        }

        .fm-hero::before {
          content: "";
          position: absolute;
          z-index: -1;
          width: 270px;
          height: 270px;
          right: 8%;
          top: -175px;
          border: 1px solid #ffffff20;
          border-radius: 50%;
          box-shadow: 0 0 0 22px #ffffff08, 0 0 0 48px #ffffff06,
            0 0 0 78px #ffffff04;
        }

        .fm-hero::after {
          content: "";
          position: absolute;
          z-index: -1;
          width: 170px;
          height: 170px;
          right: 28%;
          bottom: -130px;
          border: 1px solid #c19a5260;
          border-radius: 50%;
          box-shadow: 0 0 0 16px #c19a5210, 0 0 0 34px #c19a5208;
        }

        .fm-hero-kicker {
          display: flex;
          align-items: center;
          gap: 8px;
          margin: 0 0 12px;
          color: #e3c78d;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 2px;
          text-transform: uppercase;
        }

        .fm-hero h1 {
          margin: 0;
          color: #fff;
          font-size: clamp(27px, 3.2vw, 37px);
          font-weight: 650;
          letter-spacing: -.9px;
        }

        .fm-hero-description {
          max-width: 520px;
          margin: 10px 0 0;
          color: #d0d5e2;
          font-size: 12px;
          line-height: 1.75;
        }

        .fm-hero-side {
          position: relative;
          z-index: 1;
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 12px;
        }

        .fm-hero-seal {
          width: 62px;
          height: 62px;
          display: grid;
          place-items: center;
          border: 1px solid #d5b87575;
          border-radius: 18px;
          color: #e7cb91;
          background: #ffffff0d;
          box-shadow: inset 0 0 20px #ffffff08, 0 8px 25px #11182b25;
          transform: rotate(3deg);
          transition: .35s ease;
        }

        .fm-hero:hover .fm-hero-seal {
          transform: rotate(0deg) translateY(-3px);
          border-color: #e2c78e;
        }

        .fm-hero-caption {
          color: #cbd0dc;
          font-size: 9px;
          letter-spacing: 1.3px;
          text-transform: uppercase;
        }

        .fm-refresh {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          min-height: 37px;
          padding: 0 13px;
          border: 1px solid #ffffff3a;
          border-radius: 9px;
          color: white;
          background: #ffffff12;
          font: inherit;
          font-size: 10px;
          font-weight: 650;
          cursor: pointer;
          transition: .25s ease;
        }

        .fm-refresh:hover {
          border-color: #d6b875;
          background: #ffffff20;
          transform: translateY(-2px);
        }

        .fm-notice {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          padding: 13px 16px;
          margin-bottom: 18px;
          border-radius: 11px;
          font-size: 11px;
          line-height: 1.6;
          animation: fm-float-in .3s ease both;
        }

        .fm-notice.success {
          color: #236447;
          border: 1px solid #c8e3d2;
          background: #eff8f2;
        }

        .fm-notice.error {
          color: #9b3434;
          border: 1px solid #edcaca;
          background: #fff2f2;
        }

        .fm-stats {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 13px;
          margin-bottom: 20px;
        }

        .fm-stat {
          min-height: 112px;
          padding: 17px 18px;
          border: 1px solid #eae8e2;
          border-radius: 13px;
          background: linear-gradient(145deg, #fff, #fcfbf8);
          box-shadow: 0 5px 18px #20294508;
          animation: fm-float-in .55s ease both;
          transition: transform .25s ease, box-shadow .25s ease,
            border-color .25s ease;
        }

        .fm-stat:nth-child(2) { animation-delay: .06s; }
        .fm-stat:nth-child(3) { animation-delay: .12s; }
        .fm-stat:nth-child(4) { animation-delay: .18s; }

        .fm-stat:hover {
          transform: translateY(-4px);
          border-color: #ddcba6;
          box-shadow: 0 12px 25px #20294512;
        }

        .fm-stat-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
        }

        .fm-stat-label {
          color: #858ba0;
          font-size: 9px;
          font-weight: 750;
          letter-spacing: 1px;
          text-transform: uppercase;
        }

        .fm-stat-icon {
          width: 32px;
          height: 32px;
          display: grid;
          place-items: center;
          border-radius: 9px;
          color: #9b793e;
          background: #f5efdf;
        }

        .fm-stat strong {
          display: block;
          margin-top: 9px;
          color: var(--fm-navy);
          font-size: 27px;
          font-weight: 650;
          letter-spacing: -.7px;
          line-height: 1;
        }

        .fm-stat small {
          display: block;
          margin-top: 6px;
          color: #a0a5b1;
          font-size: 9px;
        }

        .fm-workspace {
          overflow: hidden;
          border: 1px solid #e9e7e1;
          border-radius: 17px;
          background: #ffffffed;
          box-shadow: 0 10px 32px #2029450a;
          backdrop-filter: blur(12px);
          animation: fm-float-in .65s .1s ease both;
        }

        .fm-workspace-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 15px;
          padding: 20px 22px;
          border-bottom: 1px solid #eeece7;
          background: linear-gradient(100deg, #fff, #fcfbf8);
        }

        .fm-workspace-title {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .fm-title-icon {
          width: 39px;
          height: 39px;
          display: grid;
          place-items: center;
          border: 1px solid #e9dfca;
          border-radius: 11px;
          color: #a17e43;
          background: #f8f3e9;
        }

        .fm-workspace-title h2 {
          margin: 0;
          color: var(--fm-navy);
          font-size: 15px;
          font-weight: 700;
        }

        .fm-workspace-title p {
          margin: 4px 0 0;
          color: #9298a7;
          font-size: 10px;
        }

        .fm-actions { display: flex; flex-wrap: wrap; gap: 8px; }

        .fm-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          min-height: 36px;
          padding: 0 12px;
          border: 1px solid #dedfdf;
          border-radius: 8px;
          color: #48536c;
          background: white;
          font: inherit;
          font-size: 10px;
          font-weight: 700;
          cursor: pointer;
          transition: transform .2s ease, box-shadow .2s ease,
            background .2s ease, border-color .2s ease;
        }

        .fm-btn:hover {
          border-color: #c19a52;
          color: #8c6b35;
          background: #fbf8f0;
          transform: translateY(-2px);
          box-shadow: 0 5px 13px #20294510;
        }

        .fm-btn.primary {
          border-color: var(--fm-navy2);
          color: white;
          background: var(--fm-navy2);
        }

        .fm-btn.primary:hover {
          border-color: var(--fm-navy);
          color: white;
          background: var(--fm-navy);
          box-shadow: 0 6px 15px #20294525;
        }

        .fm-btn:disabled {
          opacity: .5;
          cursor: not-allowed;
          transform: none;
          box-shadow: none;
        }

        .fm-content { padding: 20px 22px 22px; }

        .fm-filter-shell {
          padding: 17px;
          margin-bottom: 17px;
          border: 1px solid #e9e5dc;
          border-radius: 13px;
          background:
            radial-gradient(circle at 100% 0%, #f6efdf80, transparent 33%),
            #fbfaf7;
        }

        .fm-filter-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 12px;
          margin-bottom: 15px;
        }

        .fm-filter-heading-main {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .fm-filter-heading-icon {
          width: 34px;
          height: 34px;
          display: grid;
          place-items: center;
          border-radius: 9px;
          color: #98743a;
          background: #f2ead8;
        }

        .fm-filter-heading h3 {
          margin: 0;
          color: var(--fm-navy);
          font-size: 12px;
          font-weight: 750;
        }

        .fm-filter-heading p {
          margin: 4px 0 0;
          color: #9298a7;
          font-size: 9px;
        }

        .fm-filter-tools { display: flex; gap: 7px; }

        .fm-subtle-btn {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          min-height: 29px;
          padding: 0 9px;
          border: 1px solid #e6dfd1;
          border-radius: 7px;
          color: #7e6a47;
          background: #fffdf9;
          font: inherit;
          font-size: 9px;
          font-weight: 700;
          cursor: pointer;
          transition: .2s ease;
        }

        .fm-subtle-btn:hover {
          border-color: #c19a52;
          background: #f7f0e2;
        }

        .fm-filter-grid {
          display: grid;
          grid-template-columns: 1fr 1.25fr 1fr;
          gap: 11px;
        }

        .fm-filter-group {
          min-width: 0;
          padding: 13px;
          border: 1px solid #eceae4;
          border-radius: 10px;
          background: #ffffffd9;
          transition: border-color .2s ease, box-shadow .2s ease;
        }

        .fm-filter-group:hover {
          border-color: #e0d2b5;
          box-shadow: 0 4px 13px #20294507;
        }

        .fm-filter-group h4 {
          margin: 0 0 11px;
          color: #626c80;
          font-size: 9px;
          font-weight: 800;
          letter-spacing: .9px;
          text-transform: uppercase;
        }

        .fm-check-list,
        .fm-department-list {
          display: flex;
          flex-wrap: wrap;
          gap: 10px 13px;
        }

        .fm-department-list {
          max-height: 105px;
          overflow-y: auto;
          padding-right: 4px;
        }

        .fm-check {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          color: #515d73;
          font-size: 10px;
          cursor: pointer;
          user-select: none;
          transition: color .18s ease;
        }

        .fm-check:hover { color: #9b793e; }

        .fm-check input {
          width: 14px;
          height: 14px;
          margin: 0;
          accent-color: var(--fm-navy2);
          cursor: pointer;
        }

        .fm-search-toolbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 12px;
          margin: 16px 0 13px;
        }

        .fm-search {
          position: relative;
          flex: 1;
          min-width: 220px;
          max-width: 440px;
        }

        .fm-search svg {
          position: absolute;
          top: 50%;
          left: 13px;
          transform: translateY(-50%);
          color: #9299aa;
        }

        .fm-search input {
          width: 100%;
          height: 39px;
          padding: 0 13px 0 38px;
          border: 1px solid #e1e2e6;
          border-radius: 8px;
          outline: none;
          color: var(--fm-ink);
          background: white;
          font: inherit;
          font-size: 10px;
          transition: border-color .2s ease, box-shadow .2s ease;
        }

        .fm-search input:focus,
        .fm-input:focus {
          border-color: #c19a52;
          box-shadow: 0 0 0 3px #c19a521c;
        }

        .fm-result-count {
          color: #8a91a1;
          font-size: 10px;
        }

        .fm-result-count strong {
          color: var(--fm-navy);
          font-weight: 800;
        }

        .fm-table-frame {
          overflow: hidden;
          border: 1px solid #e9e9e7;
          border-radius: 11px;
          background: white;
        }

        .fm-table-scroll { overflow-x: auto; }

        .fm-table {
          width: 100%;
          min-width: 800px;
          border-collapse: separate;
          border-spacing: 0;
        }

        .fm-table th {
          padding: 13px 14px;
          border-bottom: 1px solid #e8e8e5;
          color: #80889a;
          background: #f8f8f6;
          text-align: left;
          font-size: 9px;
          font-weight: 800;
          letter-spacing: .75px;
          white-space: nowrap;
        }

        .fm-table td {
          padding: 13px 14px;
          border-bottom: 1px solid #f0f0ed;
          color: #5c6578;
          font-size: 10px;
          white-space: nowrap;
        }

        .fm-table tbody tr {
          animation: fm-row .28s ease both;
          transition: background .18s ease;
        }

        .fm-table tbody tr:hover { background: #fbfaf6; }
        .fm-table tbody tr:last-child td { border-bottom: 0; }

        .fm-table td strong {
          color: #303b5d;
          font-size: 10px;
          font-weight: 750;
        }

        .fm-person-cell {
          display: flex;
          align-items: center;
          gap: 9px;
        }

        .fm-person-avatar {
          width: 30px;
          height: 30px;
          display: grid;
          flex: 0 0 auto;
          place-items: center;
          border: 1px solid #e9e2d4;
          border-radius: 9px;
          color: #98743a;
          background: #f8f3e9;
        }

        .fm-person-name {
          color: #303b5d;
          font-weight: 700;
        }

        .fm-person-sub {
          display: block;
          margin-top: 3px;
          color: #a0a5b1;
          font-size: 9px;
        }

        .fm-type-pill {
          display: inline-flex;
          align-items: center;
          padding: 5px 9px;
          border: 1px solid #e4e7ed;
          border-radius: 6px;
          color: #59647b;
          background: #f3f5f8;
          font-size: 9px;
          font-weight: 750;
        }

        .fm-type-pill.visiting {
          border-color: #eee2c8;
          color: #8a6a35;
          background: #fbf5e8;
        }

        .fm-status {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 5px 9px;
          border-radius: 20px;
          font-size: 9px;
          font-weight: 750;
        }

        .fm-status.active {
          color: #28734f;
          background: #eaf6ee;
        }

        .fm-status.inactive {
          color: #a34a4a;
          background: #fff0f0;
        }

        .fm-status::before {
          content: "";
          width: 5px;
          height: 5px;
          border-radius: 50%;
          background: currentColor;
        }

        .fm-row-actions { display: flex; gap: 6px; }

        .fm-icon-btn {
          width: 29px;
          height: 29px;
          display: grid;
          place-items: center;
          border: 1px solid #e6e7e9;
          border-radius: 7px;
          color: #59647b;
          background: white;
          cursor: pointer;
          transition: .2s ease;
        }

        .fm-icon-btn:hover {
          transform: translateY(-2px);
          border-color: #c19a52;
          color: #99743a;
          background: #fbf8f0;
        }

        .fm-icon-btn.danger:hover {
          border-color: #e4baba;
          color: #b33b3b;
          background: #fff5f5;
        }

        .fm-empty {
          padding: 40px 15px !important;
          color: #858ba0 !important;
          text-align: center;
          font-size: 11px !important;
        }

        .fm-empty svg {
          margin-right: 7px;
          vertical-align: middle;
          animation: fm-spin 1s linear infinite;
        }

        .fm-table-footer {
          display: flex;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 10px;
          padding: 11px 13px;
          border-top: 1px solid #efefed;
          color: #9298a7;
          background: #fcfcfa;
          font-size: 9px;
        }

        /* Pagination */
        .fm-pagination {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 13px;
          padding: 14px 13px;
          border-top: 1px solid #ecece9;
          background: #fff;
        }

        .fm-pagination-info {
          color: #858ba0;
          font-size: 10px;
        }

        .fm-pagination-info strong {
          color: #303b5d;
          font-weight: 800;
        }

        .fm-pagination-controls {
          display: flex;
          align-items: center;
          gap: 5px;
        }

        .fm-page-btn {
          min-width: 31px;
          height: 31px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 0 8px;
          border: 1px solid #e5e6e9;
          border-radius: 7px;
          color: #606b80;
          background: white;
          font: inherit;
          font-size: 10px;
          font-weight: 700;
          cursor: pointer;
          transition: .2s ease;
        }

        .fm-page-btn:hover:not(:disabled) {
          border-color: #c19a52;
          color: #8c6b35;
          background: #fbf8f0;
          transform: translateY(-1px);
        }

        .fm-page-btn.active {
          border-color: #303b5d;
          color: white;
          background: #303b5d;
          box-shadow: 0 3px 8px #20294520;
        }

        .fm-page-btn:disabled {
          opacity: .38;
          cursor: not-allowed;
        }

        .fm-page-size {
          display: flex;
          align-items: center;
          gap: 7px;
          color: #858ba0;
          font-size: 10px;
        }

        .fm-page-size select {
          height: 31px;
          padding: 0 25px 0 9px;
          border: 1px solid #e5e6e9;
          border-radius: 7px;
          outline: none;
          color: #48536c;
          background: white;
          font: inherit;
          font-size: 10px;
          cursor: pointer;
        }

        .fm-page-size select:focus {
          border-color: #c19a52;
          box-shadow: 0 0 0 2px #c19a521c;
        }

        .fm-upload-section {
          margin-top: 20px;
          padding-top: 19px;
          border-top: 1px solid #ecebe7;
        }

        .fm-upload-heading {
          display: flex;
          align-items: center;
          gap: 9px;
          margin-bottom: 12px;
        }

        .fm-upload-heading h3 {
          margin: 0;
          color: var(--fm-navy);
          font-size: 12px;
        }

        .fm-upload-heading p {
          margin: 4px 0 0;
          color: #9298a7;
          font-size: 9px;
        }

        .fm-upload-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 12px;
        }

        .fm-upload-box {
          padding: 15px;
          border: 1px solid #eae5d9;
          border-radius: 11px;
          background: linear-gradient(135deg, #fcfaf5, #fff);
          transition: border-color .2s ease, transform .2s ease,
            box-shadow .2s ease;
        }

        .fm-upload-box:hover {
          transform: translateY(-2px);
          border-color: #d9c79f;
          box-shadow: 0 8px 18px #20294509;
        }

        .fm-upload-box h4 {
          display: flex;
          align-items: center;
          gap: 8px;
          margin: 0 0 7px;
          color: #303b5d;
          font-size: 11px;
        }

        .fm-upload-box p {
          margin: 0 0 12px;
          color: #858ba0;
          font-size: 9px;
          line-height: 1.65;
        }

        .fm-file-input {
          display: block;
          width: 100%;
          margin: 0 0 11px;
          color: #737c91;
          font: inherit;
          font-size: 9px;
        }

        .fm-file-input::file-selector-button {
          padding: 7px 9px;
          margin-right: 8px;
          border: 1px solid #dedfdf;
          border-radius: 7px;
          color: #48536c;
          background: white;
          font: inherit;
          font-size: 9px;
          cursor: pointer;
        }

        .fm-modal-backdrop {
          position: fixed;
          inset: 0;
          z-index: 100;
          display: grid;
          place-items: center;
          padding: 16px;
          background: #111a30a8;
          backdrop-filter: blur(6px);
          animation: fm-enter .2s ease both;
        }

        .fm-modal {
          width: min(100%, 470px);
          max-height: 90vh;
          overflow: auto;
          padding: 24px;
          border: 1px solid white;
          border-radius: 16px;
          background: white;
          box-shadow: 0 25px 80px #10182b40;
          animation: fm-float-in .3s ease both;
        }

        .fm-modal-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 20px;
        }

        .fm-modal-head h2 {
          margin: 0;
          color: var(--fm-navy);
          font-size: 18px;
          font-weight: 700;
        }

        .fm-modal-head p {
          margin: 5px 0 0;
          color: #9298a7;
          font-size: 10px;
        }

        .fm-close {
          width: 33px;
          height: 33px;
          display: grid;
          place-items: center;
          border: 1px solid #e5e6e9;
          border-radius: 8px;
          color: #65708a;
          background: white;
          cursor: pointer;
          transition: .2s ease;
        }

        .fm-close:hover {
          color: #a34a4a;
          border-color: #e7c4c4;
          background: #fff6f6;
          transform: rotate(90deg);
        }

        .fm-form-grid { display: grid; gap: 14px; }
        .fm-field { display: grid; gap: 6px; }

        .fm-field label {
          color: #59637a;
          font-size: 10px;
          font-weight: 750;
        }

        .fm-input {
          width: 100%;
          height: 41px;
          padding: 0 11px;
          border: 1px solid #dfe2e9;
          border-radius: 8px;
          outline: none;
          color: #202945;
          background: white;
          font: inherit;
          font-size: 11px;
          transition: border-color .2s ease, box-shadow .2s ease;
        }

        .fm-input:disabled {
          color: #858ba0;
          background: #f4f5f8;
        }

        .fm-help {
          padding: 11px 12px;
          border: 1px solid #ece8dd;
          border-radius: 8px;
          color: #737c91;
          background: #faf8f2;
          font-size: 10px;
          line-height: 1.6;
        }

        .fm-modal-actions {
          display: flex;
          justify-content: flex-end;
          gap: 8px;
          margin-top: 20px;
        }

        .fm-import-modal { width: min(100%, 560px); }
        .fm-import-options { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 11px; }
        .fm-import-option { display: flex; align-items: center; gap: 11px; min-width: 0; padding: 14px; border: 1px solid #e7e3da; border-radius: 11px; text-align: left; background: #fffdf9; cursor: pointer; transition: .2s ease; }
        .fm-import-option:hover, .fm-import-option.selected { border-color: #c19a52; background: #fbf4e7; box-shadow: 0 5px 16px #2029450d; }
        .fm-import-option-icon { width: 38px; height: 38px; flex: 0 0 auto; display: grid; place-items: center; border-radius: 10px; color: #9b783d; background: #f4ead5; }
        .fm-import-option strong, .fm-import-option small { display: block; }
        .fm-import-option strong { color: #303b5d; font-size: 11px; }
        .fm-import-option small { margin-top: 4px; color: #858ba0; font-size: 9px; line-height: 1.5; }
        .fm-import-upload-area { margin-top: 16px; padding: 15px; border: 1px solid #ece5d7; border-radius: 11px; background: #fffefa; }
        .fm-import-instruction { margin-bottom: 12px; color: #667087; font-size: 10px; line-height: 1.6; }
        .fm-import-error { display: flex; align-items: flex-start; gap: 8px; margin-top: 12px; padding: 10px 11px; border-radius: 8px; font-size: 10px; line-height: 1.5; }
        .fm-import-error svg { flex: 0 0 auto; margin-top: 1px; }
        @media(max-width:560px) { .fm-import-options { grid-template-columns: 1fr; } }

        .fm-print-heading { display: none; }

        @media(max-width:900px) {
          .fm-filter-grid { grid-template-columns: 1fr 1fr; }
          .fm-filter-group:last-child { grid-column: 1 / -1; }
        }

        @media(max-width:720px) {
          .fm-hero { padding: 24px; }
          .fm-hero-side { display: none; }
          .fm-stats { grid-template-columns: repeat(2, minmax(0, 1fr)); }
          .fm-workspace-heading { align-items: flex-start; }
          .fm-content { padding: 15px; }
          .fm-actions { width: 100%; }
          .fm-actions .fm-btn { flex: 1; }
        }

        @media(max-width:560px) {
          .fm-hero { min-height: 160px; padding: 20px; }
          .fm-hero h1 { font-size: 27px; }
          .fm-filter-grid { grid-template-columns: 1fr; }
          .fm-filter-group:last-child { grid-column: auto; }
          .fm-upload-grid { grid-template-columns: 1fr; }
          .fm-search { max-width: none; }
          .fm-search-toolbar { align-items: stretch; }
          .fm-result-count { text-align: right; }
          .fm-filter-shell { padding: 12px; }
          .fm-workspace-heading { padding: 15px; }
          .fm-pagination { justify-content: center; }
          .fm-pagination-info { width: 100%; text-align: center; }
          .fm-page-size { width: 100%; justify-content: center; }
          .fm-pagination-controls { justify-content: center; }
        }

        @media(max-width:380px) {
          .fm-stats { gap: 8px; }
          .fm-stat { padding: 13px; }
          .fm-stat strong { font-size: 23px; }
          .fm-actions .fm-btn { padding: 0 8px; font-size: 9px; }
          .fm-page-btn { min-width: 28px; height: 29px; }
        }

        @media(prefers-reduced-motion: reduce) {
          .faculty-page *,
          .faculty-page *::before,
          .faculty-page *::after {
            animation-duration: .01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: .01ms !important;
          }
        }

        @media print {
          @page { size: landscape; margin: 15mm; }

          body {
            background: white !important;
            color: #202945 !important;
          }

          body * { visibility: hidden !important; }

          .fm-print-area,
          .fm-print-area * { visibility: visible !important; }

          .fm-print-area {
  position: static !important;
  display: block !important;
  width: 100% !important;
  max-width: none !important;
  height: auto !important;
  max-height: none !important;
  overflow: visible !important;
  margin: 0 !important;
  padding: 0 !important;
  background: white !important;
  border: 0 !important;
  box-shadow: none !important;
  break-inside: auto !important;
  page-break-inside: auto !important;
}

          .fm-no-print,
          .fm-hero,
          .fm-stats,
          .fm-filter-shell,
          .fm-search-toolbar,
          .fm-actions,
          .fm-row-actions,
          .fm-upload-section,
          .fm-notice,
          .fm-pagination {
            display: none !important;
          }

          .fm-workspace {
            overflow: visible !important;
            border: 0 !important;
            background: white !important;
            box-shadow: none !important;
          }

          .fm-workspace-heading {
            display: block !important;
            padding: 0 0 16px !important;
            border: 0 !important;
            background: white !important;
          }

          .fm-workspace-title { display: none !important; }

          .fm-print-heading {
            display: block !important;
            margin-bottom: 18px !important;
          }

          .fm-print-heading h1 {
            margin: 0 0 5px !important;
            color: #202945 !important;
            font-size: 22px !important;
          }

          .fm-print-heading p {
            margin: 3px 0 !important;
            color: #555 !important;
            font-size: 10px !important;
          }

          .fm-content { padding: 0 !important; }

          .fm-table-frame {
            overflow: visible !important;
            border: 1px solid #ccc !important;
          }

          .fm-table-scroll { overflow: visible !important; }

          .fm-table {
            min-width: 0 !important;
            width: 100% !important;
          }

          .fm-table th {
            color: #202945 !important;
            background: #eee !important;
            border-bottom: 1px solid #aaa !important;
            font-size: 9px !important;
          }

          .fm-table td {
            color: #222 !important;
            border-bottom: 1px solid #ddd !important;
            font-size: 9px !important;
          }

          .fm-status,
          .fm-type-pill {
            padding: 0 !important;
            color: #222 !important;
            background: transparent !important;
          }

          .fm-status::before { display: none !important; }

          .fm-table-frame,
.fm-table-scroll,
.fm-content,
.fm-workspace {
  height: auto !important;
  max-height: none !important;
  overflow: visible !important;
}

.fm-table {
  width: 100% !important;
  border-collapse: collapse !important;
  page-break-inside: auto !important;
  break-inside: auto !important;
}

.fm-table thead {
  display: table-header-group !important;
}

.fm-table tbody {
  display: table-row-group !important;
}

.fm-table tr {
  page-break-inside: avoid !important;
  break-inside: avoid !important;
}

.fm-table th,
.fm-table td {
  padding: 7px !important;
}

html,
body {
  height: auto !important;
  overflow: visible !important;
}
        }

        /* ===== STUDENT LISTING VISUAL LANGUAGE ===== */
        .fm-stats {
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 13px;
          margin-bottom: 18px;
        }
        .fm-stat {
          min-height: 88px;
          padding: 15px 18px;
          border: 1.5px solid #d9c69e;
          border-radius: 13px;
          background: #fffaf0;
          box-shadow: 0 5px 15px rgba(32,41,69,.07);
        }
        .fm-stat-label { color: #806b45; font-size: 12px; letter-spacing: .2px; text-transform: none; }
        .fm-stat strong { margin-top: 8px; color: #202945; font-size: 30px; }
        .fm-stat small { color: #8d826d; font-size: 10px; }
        .fm-stat.active-card {
          border-color: #20734d;
          color: #fff;
          background: linear-gradient(120deg, #20734D, #31915F);
        }
        .fm-stat.inactive-card {
          border-color: #a33d43;
          color: #fff;
          background: linear-gradient(120deg, #A33D43, #C45459);
        }
        .fm-stat.active-card .fm-stat-label,
        .fm-stat.active-card strong,
        .fm-stat.active-card small,
        .fm-stat.inactive-card .fm-stat-label,
        .fm-stat.inactive-card strong,
        .fm-stat.inactive-card small { color: #fff; }
        .fm-stat.active-card .fm-stat-icon,
        .fm-stat.inactive-card .fm-stat-icon { color: #fff; background: #ffffff20; }

        .fm-workspace-heading {
          margin: 0 0 0;
          border: 0;
          border-radius: 14px 14px 0 0;
          color: #fff;
          background: linear-gradient(120deg, #202945, #303b5d);
        }
        .fm-workspace-title h2 { color: #fff; }
        .fm-workspace-title p { color: #d5d9e3; }
        .fm-title-icon { border-color: #d5b87566; color: #f0d49a; background: #ffffff12; }
        .fm-filter-shell {
          border: 1px solid #303b5d;
          border-radius: 13px;
          color: #fff;
          background: linear-gradient(125deg, #202945, #303b5d);
          box-shadow: 0 8px 20px #20294518;
        }
        .fm-filter-heading h3 { color: #fff; font-size: 13px; }
        .fm-filter-heading p { color: #cbd1df; }
        .fm-filter-heading-icon { color: #f0d49a; background: #ffffff16; }
        .fm-subtle-btn { border-color: #ffffff35; color: #f5e6c5; background: #ffffff10; }
        .fm-subtle-btn:hover { border-color: #e5c681; color: #fff; background: #ffffff1c; }
        .fm-filter-group { border-color: #ffffff24; background: #ffffff0d; }
        .fm-filter-group h4 { color: #e6cc96; }
        .fm-check { color: #edf0f6; }
        .fm-check:hover { color: #f3d99f; }
        .fm-check input { accent-color: #d2ad65; }

        .fm-table-frame { border: 1.5px solid #c6a45f; border-radius: 11px; }
        .fm-table { border-collapse: separate; border-spacing: 0; }
        .fm-table th {
          color: #fff;
          border-bottom: 1px solid #d0ad68;
          background: linear-gradient(110deg, #202945 0%, #303b5d 68%, #9b7944 100%);
          font-size: 10px;
        }
        .fm-table td { border-bottom: 1px solid #dfc98f; color: #41465a; }
        .fm-table tbody tr:nth-child(odd) { background: #fffaf0; }
        .fm-table tbody tr:nth-child(even) { background: #fff4d9; }
        .fm-table tbody tr:hover { background: #f5e8c7; }
        .fm-table td strong, .fm-person-name { color: #202945; }
        .fm-pagination { border-top: 1px solid #d9c28b; background: #fffaf0; }
        .fm-icon-btn.view { color: #87662f; border-color: #e4d3ad; background: #fffaf0; }
        .fm-icon-btn.view:hover { color: #fff; border-color: #303b5d; background: #303b5d; }

        .fm-detail-modal { width: min(100%, 720px); padding: 0; overflow: hidden; }
        .fm-detail-modal .fm-modal-head { padding: 21px 24px; margin: 0; border-bottom: 1px solid #eee5d3; background: #fffaf0; }
        .fm-detail-banner {
          display: flex; align-items: center; justify-content: space-between; gap: 15px;
          padding: 19px 24px; color: #fff;
          background: linear-gradient(115deg, #202945, #303b5d 72%, #80653c);
        }
        .fm-detail-identity { display: flex; align-items: center; gap: 12px; min-width: 0; }
        .fm-detail-avatar { width: 45px; height: 45px; flex: 0 0 auto; display: grid; place-items: center; border: 1px solid #e7cc91; border-radius: 13px; color: #f0d49a; background: #ffffff15; }
        .fm-detail-identity strong { display: block; color: #fff; font-size: 16px; }
        .fm-detail-identity span { display: block; margin-top: 4px; color: #e0e4ec; font-size: 10px; }
        .fm-detail-status { display: inline-flex; align-items: center; padding: 6px 10px; border-radius: 20px; color: #fff; background: #ffffff20; font-size: 9px; font-weight: 800; letter-spacing: .6px; }
        .fm-detail-status.inactive { background: #b94d55; }
        .fm-detail-content { display: grid; gap: 14px; max-height: 58vh; overflow: auto; padding: 20px 24px 24px; }
        .fm-detail-section { padding: 14px; border: 1px solid #eadfc8; border-radius: 11px; background: #fffdf8; }
        .fm-detail-section h3 { display: flex; align-items: center; gap: 8px; margin: 0 0 12px; color: #303b5d; font-size: 10px; letter-spacing: .7px; }
        .fm-detail-grid { display: grid; grid-template-columns: repeat(2, minmax(0,1fr)); gap: 10px; }
        .fm-detail-item { min-width: 0; padding: 10px 11px; border: 1px solid #f0e8d8; border-radius: 8px; background: #fff; }
        .fm-detail-item span { display: block; margin-bottom: 5px; color: #8c806b; font-size: 9px; }
        .fm-detail-item strong { display: block; overflow-wrap: anywhere; color: #303b5d; font-size: 11px; font-weight: 700; }

        @media(max-width:720px) { .fm-stats { grid-template-columns: repeat(2,minmax(0,1fr)); } }
        @media(max-width:560px) { .fm-stats { grid-template-columns: 1fr; } .fm-detail-grid { grid-template-columns: 1fr; } .fm-detail-banner { align-items: flex-start; flex-direction: column; } }

        /* ===========================================================
           UI UPGRADE — colour/clarity + 150% scale
           Styling only. Appended last so these rules win.
           Part A: colour & clarity (all screen sizes)
           Part B: 150% scale (screens wider than 900px only)
           Everything is inside @media screen so printing is untouched.
           =========================================================== */

        @keyframes fm-pop-in {
          from { opacity: 0; transform: translateY(18px) scale(.94); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes fm-fade-in {
          from { opacity: 0; }
          to   { opacity: 1; }
        }

        /* ---------- PART A: COLOUR & CLARITY ---------- */
        @media screen {
          .faculty-page {
            --fm-ink: #141d38;
            --fm-muted: #44506a;
            color: #141d38;
            font-family: Inter, "Segoe UI", Roboto, Arial, sans-serif;
          }
          .faculty-page button,
          .faculty-page input,
          .faculty-page select,
          .faculty-page textarea { font-family: inherit; }

          /* Gold focus ring on everything clickable */
          .faculty-page button:focus-visible,
          .faculty-page input:focus-visible,
          .faculty-page select:focus-visible,
          .faculty-page textarea:focus-visible,
          .faculty-page a:focus-visible,
          .faculty-page [tabindex]:focus-visible {
            outline: 3px solid #c19a52;
            outline-offset: 2px;
          }

          /* Headings and labels heavier, body a little heavier */
          .fm-hero h1 { font-weight: 850; }
          .fm-workspace-title h2,
          .fm-filter-heading h3,
          .fm-modal-head h2 { font-weight: 850; }
          .fm-stat strong { font-weight: 850; }
          .fm-stat-label,
          .fm-filter-group h4,
          .fm-table th,
          .fm-field label,
          .fm-detail-section h3,
          .fm-hero-kicker { font-weight: 900; }
          .fm-hero-description,
          .fm-workspace-title p,
          .fm-filter-heading p,
          .fm-check,
          .fm-table td,
          .fm-result-count,
          .fm-pagination-info,
          .fm-page-size,
          .fm-help,
          .fm-import-instruction,
          .fm-notice { font-weight: 600; }

          /* Hero */
          .fm-hero { border: 2px solid #c19a52; box-shadow: 0 16px 38px #20294535; }
          .fm-hero-kicker { color: #f3d99f; }
          .fm-hero-description { color: #eef1f8; }
          .fm-hero-caption { color: #e6e9f2; font-weight: 800; }
          .fm-refresh { border-width: 2px; font-weight: 800; }

          /* Notices */
          .fm-notice { border-width: 2px; }
          .fm-notice.success { color: #0f4d31; border-color: #1f7a4d; background: #e3f5ea; }
          .fm-notice.error { color: #8a1c24; border-color: #b3333b; background: #fde8e9; }

          /* Stat cards */
          .fm-stat { border: 2px solid #c19a52; background: #fffaf0; box-shadow: 0 8px 20px #20294524; }
          .fm-stat-label { color: #44506a; }
          .fm-stat strong { color: #141d38; }
          .fm-stat small { color: #44506a; font-weight: 600; }
          .fm-stat-icon { color: #202945; background: #f3e3bd; }
          .fm-stat.active-card { border-color: #14583a; background: #1c6b44; }
          .fm-stat.inactive-card { border-color: #7d1d24; background: #a3262e; }
          .fm-stat.active-card .fm-stat-label,
          .fm-stat.active-card strong,
          .fm-stat.active-card small,
          .fm-stat.inactive-card .fm-stat-label,
          .fm-stat.inactive-card strong,
          .fm-stat.inactive-card small { color: #fff; }

          /* Workspace panel */
          .fm-workspace { border: 2px solid #c19a52; background: #fffdf8; box-shadow: 0 14px 34px #20294526; }
          .fm-workspace-heading { background: linear-gradient(120deg, #26335a, #3a4a78); }
          .fm-workspace-title h2 { color: #fff; }
          .fm-workspace-title p { color: #eef1f8; }
          .fm-title-icon { border: 2px solid #d5b875; color: #f6dca0; background: #ffffff1f; }
          .fm-content { background: #fffdf8; }

          /* Buttons */
          .fm-btn { border: 2px solid #c19a52; color: #141d38; background: #fff; font-weight: 800; }
          .fm-btn:hover { background: #fbf1d9; border-color: #a77e34; }
          .fm-btn.primary { color: #fff; border-color: #202945; background: #202945; }
          .fm-btn.primary:hover { background: #303b5d; border-color: #303b5d; }
          .fm-btn:disabled { opacity: .55; }

          /* Filter panel (lighter navy) */
          .fm-filter-shell { border: 2px solid #c19a52; background: linear-gradient(125deg, #2a3862, #3b4b7a); box-shadow: 0 10px 26px #20294535; }
          .fm-filter-heading h3 { color: #fff; }
          .fm-filter-heading p { color: #eef1f8; }
          .fm-filter-heading-icon { color: #f6dca0; background: #ffffff22; }
          .fm-subtle-btn { border: 2px solid #ffffff66; color: #fff; background: #ffffff1a; font-weight: 800; }
          .fm-subtle-btn:hover { border-color: #f3d99f; background: #ffffff2e; }
          .fm-filter-group { border: 2px solid #ffffff40; background: #ffffff14; }
          .fm-filter-group h4 { color: #f6dca0; }
          .fm-check { color: #fff; }
          .fm-check:hover { color: #f6dca0; }
          .fm-check input { accent-color: #e0b866; }

          /* Search and inputs: white with gold borders */
          .fm-search svg { color: #44506a; }
          .fm-search input,
          .fm-input,
          .fm-page-size select {
            color: #141d38;
            background: #fff;
            border: 2px solid #c19a52;
            font-weight: 600;
          }
          .fm-search input::placeholder,
          .fm-input::placeholder { color: #5b6783; opacity: 1; }
          .fm-search input:focus,
          .fm-input:focus,
          .fm-page-size select:focus { border-color: #8a6420; box-shadow: 0 0 0 3px #c19a5250; }
          .fm-input:disabled { color: #44506a; background: #f1ede2; }
          .fm-result-count { color: #44506a; }
          .fm-result-count strong { color: #141d38; }

          /* Table */
          .fm-table-frame { border: 2px solid #c19a52; background: #fff; box-shadow: 0 8px 22px #2029451f; }
          .fm-table th { color: #fff; font-weight: 900; }
          .fm-table td { color: #2a3552; border-bottom: 1.5px solid #dcc58c; }
          .fm-table td strong,
          .fm-person-name { color: #141d38; font-weight: 800; }
          .fm-person-sub { color: #44506a; font-weight: 600; }
          .fm-person-avatar { border: 2px solid #c19a52; color: #202945; background: #f6e8c4; }

          /* Type and status pills: solid fills, white text */
          .fm-type-pill { color: #fff; border: 2px solid #202945; background: #202945; font-weight: 800; }
          .fm-type-pill.visiting { color: #fff; border-color: #7a5818; background: #8a6420; }
          .fm-status { font-weight: 800; }
          .fm-status.active { color: #fff; background: #1c6b44; }
          .fm-status.inactive { color: #fff; background: #a3262e; }
          .fm-status::before { background: #fff; }

          /* Row action buttons. The eye (view details) is the most visible. */
          .fm-icon-btn { border: 2px solid #c19a52; color: #202945; background: #fff; }
          .fm-icon-btn:hover { border-color: #8a6420; color: #202945; background: #fbf1d9; }
          .fm-icon-btn.danger { border-color: #a3262e; color: #a3262e; background: #fff; }
          .fm-icon-btn.danger:hover { color: #fff; border-color: #a3262e; background: #a3262e; }
          .fm-icon-btn.view { color: #f6dca0; border-color: #202945; background: #202945; box-shadow: 0 4px 10px #20294540; }
          .fm-icon-btn.view:hover { color: #202945; border-color: #c19a52; background: #f6dca0; }

          /* Pagination */
          .fm-pagination { border-top: 2px solid #c19a52; background: #fff6df; }
          .fm-pagination-info { color: #44506a; }
          .fm-pagination-info strong { color: #141d38; }
          .fm-page-size { color: #44506a; font-weight: 700; }
          .fm-page-btn { border: 2px solid #c19a52; color: #141d38; background: #fff; font-weight: 800; }
          .fm-page-btn:hover:not(:disabled) { border-color: #8a6420; color: #141d38; background: #fbf1d9; }
          .fm-page-btn.active { color: #fff; border-color: #202945; background: #202945; }
          .fm-page-btn:disabled { opacity: .5; }
          .fm-empty,
          .fm-table-footer { color: #44506a; font-weight: 700; }

          /* Popups */
          .fm-modal-backdrop { background: #0e1630c4; animation: fm-fade-in .25s ease both; }
          .fm-modal { border: 2px solid #c19a52; box-shadow: 0 28px 90px #0b122878; animation: fm-pop-in .32s cubic-bezier(.2,.8,.25,1) both; }
          .fm-modal-head h2 { color: #141d38; }
          .fm-modal-head p { color: #44506a; font-weight: 600; }
          .fm-close { border: 2px solid #c19a52; color: #202945; background: #fff; }
          .fm-close:hover { color: #fff; border-color: #a3262e; background: #a3262e; }
          .fm-field label { color: #141d38; }
          .fm-help { color: #2a3552; border: 2px solid #dcc58c; background: #fff6df; }

          .fm-import-option { border: 2px solid #c19a52; background: #fff; }
          .fm-import-option:hover,
          .fm-import-option.selected { border-color: #8a6420; background: #fbf1d9; }
          .fm-import-option-icon { color: #202945; background: #f3e3bd; }
          .fm-import-option strong { color: #141d38; font-weight: 850; }
          .fm-import-option small { color: #44506a; font-weight: 600; }
          .fm-import-upload-area { border: 2px solid #c19a52; background: #fff6df; }
          .fm-import-instruction { color: #2a3552; }
          .fm-file-input { color: #141d38; font-weight: 600; }

          /* Faculty details popup (opened by the eye button) */
          .fm-detail-modal .fm-modal-head { border-bottom: 2px solid #c19a52; background: #fff6df; }
          .fm-detail-banner { background: linear-gradient(115deg, #26335a, #3b4b7a 72%, #80653c); }
          .fm-detail-avatar { border: 2px solid #e7cc91; color: #f6dca0; background: #ffffff22; }
          .fm-detail-identity strong { color: #fff; font-weight: 850; }
          .fm-detail-identity span { color: #eef1f8; font-weight: 600; }
          .fm-detail-status { color: #fff; background: #1c6b44; font-weight: 900; }
          .fm-detail-status.inactive { background: #a3262e; }
          .fm-detail-section { border: 2px solid #c19a52; background: #fffaf0; }
          .fm-detail-section h3 { color: #202945; }
          .fm-detail-item { border: 1.5px solid #dcc58c; background: #fff; }
          .fm-detail-item span { color: #44506a; font-weight: 800; }
          .fm-detail-item strong { color: #141d38; font-weight: 800; }
        }

        /* ---------- PART B: 150% SCALE (wider than 900px only) ---------- */
        @media screen and (min-width: 901px) {

          /* Hero */
          .fm-hero { min-height: 285px; gap: 33px; padding: 45px 48px; margin-bottom: 30px; border-radius: 28px; }
          .fm-hero-kicker { gap: 12px; margin-bottom: 18px; font-size: 16px; letter-spacing: 2.5px; }
          .fm-hero-kicker svg { width: 20px; height: 20px; }
          .fm-hero h1 { font-size: clamp(40px, 3.6vw, 56px); }
          .fm-hero-description { max-width: 780px; margin-top: 15px; font-size: 18px; line-height: 1.7; }
          .fm-hero-side { gap: 18px; }
          .fm-hero-seal { width: 92px; height: 92px; border-radius: 26px; }
          .fm-hero-seal svg { width: 44px; height: 44px; }
          .fm-hero-caption { font-size: 14px; letter-spacing: 1.6px; }
          .fm-refresh { min-height: 54px; gap: 12px; padding: 0 24px; border-radius: 14px; font-size: 16px; }
          .fm-refresh svg { width: 20px; height: 20px; }

          /* Notices */
          .fm-notice { gap: 15px; padding: 18px 24px; margin-bottom: 27px; border-radius: 16px; font-size: 17px; }
          .fm-notice svg { width: 26px; height: 26px; flex: 0 0 auto; }

          /* Stats */
          .fm-stats { gap: 20px; margin-bottom: 30px; }
          .fm-stat { min-height: 132px; padding: 23px 27px; border-radius: 20px; }
          .fm-stat-top { gap: 15px; }
          .fm-stat-label { font-size: 16px; letter-spacing: .5px; }
          .fm-stat-icon { width: 50px; height: 50px; border-radius: 14px; }
          .fm-stat-icon svg { width: 26px; height: 26px; }
          .fm-stat strong { margin-top: 12px; font-size: 45px; }
          .fm-stat small { margin-top: 9px; font-size: 16px; }

          /* Workspace heading */
          .fm-workspace { border-radius: 26px; }
          .fm-workspace-heading { gap: 22px; padding: 30px 33px; border-radius: 24px 24px 0 0; }
          .fm-workspace-title { gap: 18px; }
          .fm-title-icon { width: 60px; height: 60px; border-radius: 17px; }
          .fm-title-icon svg { width: 28px; height: 28px; }
          .fm-workspace-title h2 { font-size: 26px; }
          .fm-workspace-title p { margin-top: 6px; font-size: 16px; }
          .fm-actions { gap: 12px; }
          .fm-btn { min-height: 54px; gap: 10px; padding: 0 24px; border-radius: 14px; font-size: 16px; }
          .fm-btn svg { width: 20px; height: 20px; }

          .fm-content { padding: 30px 33px 33px; }

          /* Filters */
          .fm-filter-shell { padding: 26px; margin-bottom: 26px; border-radius: 20px; }
          .fm-filter-heading { gap: 20px; }
          .fm-filter-heading-main { gap: 17px; }
          .fm-filter-heading-icon { width: 50px; height: 50px; border-radius: 14px; }
          .fm-filter-heading-icon svg { width: 24px; height: 24px; }
          .fm-filter-heading h3 { font-size: 20px; }
          .fm-filter-heading p { margin-top: 5px; font-size: 16px; }
          .fm-filter-tools { gap: 12px; }
          .fm-subtle-btn { min-height: 46px; gap: 9px; padding: 0 20px; border-radius: 12px; font-size: 16px; }
          .fm-subtle-btn svg { width: 18px; height: 18px; }
          .fm-filter-grid { gap: 21px; margin-top: 21px; }
          .fm-filter-group { padding: 21px; border-radius: 16px; }
          .fm-filter-group h4 { margin-bottom: 15px; font-size: 16px; letter-spacing: 1px; }
          .fm-check { gap: 12px; padding: 7px 4px; font-size: 16px; }
          .fm-check input { width: 22px; height: 22px; }
          .fm-department-list { max-height: 165px; }

          /* Search */
          .fm-search-toolbar { gap: 18px; margin: 24px 0 20px; }
          .fm-search { min-width: 330px; max-width: 660px; }
          .fm-search svg { left: 20px; width: 24px; height: 24px; }
          .fm-search input { height: 58px; padding: 0 20px 0 58px; border-radius: 14px; font-size: 17px; }
          .fm-result-count { font-size: 16px; }

          /* Table */
          .fm-table-frame { border-radius: 18px; }
          .fm-table th { padding: 20px 21px; font-size: 15px; letter-spacing: 1px; }
          .fm-table td { padding: 20px 21px; font-size: 16px; }
          .fm-table td strong { font-size: 16px; }
          .fm-person-cell { gap: 14px; }
          .fm-person-avatar { width: 46px; height: 46px; border-radius: 14px; }
          .fm-person-avatar svg { width: 23px; height: 23px; }
          .fm-person-sub { margin-top: 4px; font-size: 14px; }
          .fm-type-pill { padding: 8px 14px; border-radius: 9px; font-size: 14px; }
          .fm-status { gap: 9px; padding: 8px 14px; border-radius: 30px; font-size: 14px; }
          .fm-status::before { width: 8px; height: 8px; }
          .fm-row-actions { gap: 10px; }
          .fm-icon-btn { width: 46px; height: 46px; border-radius: 12px; }
          .fm-icon-btn svg { width: 22px; height: 22px; }
          .fm-empty { padding: 60px 22px !important; font-size: 17px; }
          .fm-empty svg { width: 26px; height: 26px; }
          .fm-table-footer { padding: 24px; font-size: 16px; }

          /* Pagination */
          .fm-pagination { gap: 20px; padding: 21px 20px; }
          .fm-pagination-info { font-size: 16px; }
          .fm-pagination-controls { gap: 8px; }
          .fm-page-btn { min-width: 48px; height: 48px; padding: 0 12px; border-radius: 11px; font-size: 16px; }
          .fm-page-btn svg { width: 20px; height: 20px; }
          .fm-page-size { gap: 11px; font-size: 16px; }
          .fm-page-size select { height: 48px; padding: 0 36px 0 14px; border-radius: 11px; font-size: 16px; }

          /* Popups */
          .fm-modal-backdrop { padding: 24px; }
          .fm-modal { width: min(100%, 700px); max-height: 90vh; padding: 36px; border-radius: 26px; }
          .fm-modal-head { gap: 18px; margin-bottom: 30px; }
          .fm-modal-head h2 { font-size: 27px; }
          .fm-modal-head p { margin-top: 8px; font-size: 16px; }
          .fm-close { width: 50px; height: 50px; flex: 0 0 auto; border-radius: 13px; }
          .fm-close svg { width: 24px; height: 24px; }
          .fm-form-grid { gap: 21px; }
          .fm-field { gap: 9px; }
          .fm-field label { font-size: 16px; }
          .fm-input { height: 58px; padding: 0 17px; border-radius: 13px; font-size: 17px; }
          .fm-help { padding: 17px 18px; border-radius: 13px; font-size: 16px; line-height: 1.6; }
          .fm-modal-actions { gap: 12px; margin-top: 30px; }

          /* Excel import popup */
          .fm-import-modal { width: min(100%, 900px); }
          .fm-import-options { gap: 18px; }
          .fm-import-option { gap: 17px; padding: 21px; border-radius: 17px; }
          .fm-import-option-icon { width: 57px; height: 57px; border-radius: 15px; }
          .fm-import-option-icon svg { width: 28px; height: 28px; }
          .fm-import-option strong { font-size: 18px; }
          .fm-import-option small { margin-top: 6px; font-size: 16px; }
          .fm-import-upload-area { margin-top: 24px; padding: 24px; border-radius: 17px; }
          .fm-import-instruction { margin-bottom: 18px; font-size: 16px; }
          .fm-import-error { gap: 12px; margin-top: 18px; padding: 15px 17px; border-radius: 12px; font-size: 16px; }
          .fm-file-input { font-size: 16px; }
          .fm-file-input::file-selector-button { min-height: 46px; padding: 0 20px; font-size: 16px; font-weight: 800; border-radius: 11px; }

          /* Faculty details popup: bigger, header stays, content scrolls on its own */
          .fm-detail-modal { width: min(100%, 1000px); max-height: 92vh; padding: 0; display: flex; flex-direction: column; overflow: hidden; }
          .fm-detail-modal .fm-modal-head { flex: 0 0 auto; padding: 30px 36px; margin: 0; }
          .fm-detail-banner { flex: 0 0 auto; gap: 24px; padding: 27px 36px; }
          .fm-detail-identity { gap: 20px; }
          .fm-detail-avatar { width: 72px; height: 72px; border-radius: 20px; }
          .fm-detail-avatar svg { width: 34px; height: 34px; }
          .fm-detail-identity strong { font-size: 26px; }
          .fm-detail-identity span { margin-top: 6px; font-size: 16px; }
          .fm-detail-status { padding: 10px 18px; border-radius: 30px; font-size: 15px; letter-spacing: 1px; }
          .fm-detail-content { flex: 1 1 auto; min-height: 0; max-height: none; gap: 21px; padding: 30px 36px 36px; overflow-y: auto; }
          .fm-detail-section { padding: 24px; border-radius: 17px; }
          .fm-detail-section h3 { gap: 12px; margin-bottom: 18px; font-size: 16px; letter-spacing: 1px; }
          .fm-detail-section h3 svg { width: 22px; height: 22px; }
          .fm-detail-grid { gap: 15px; }
          .fm-detail-item { padding: 16px 18px; border-radius: 12px; }
          .fm-detail-item span { margin-bottom: 8px; font-size: 14px; }
          .fm-detail-item strong { font-size: 17px; }
        }

        /* ===========================================================
           UI UPGRADE — FIXED 30% / 70% LAYOUT
           Left: title, counts, notices, filters, search.
           Right: directory header + list. Only the list scrolls.
           =========================================================== */
        @media screen {
          .fm-left-panel {
            display: flex;
            flex-direction: column;
            gap: 16px;
            min-width: 0;
            padding: 18px;
            color: #fff;
            background: linear-gradient(155deg, #202945 0%, #2a3862 58%, #1c263f 100%);
            border-right: 3px solid #c19a52;
          }
          .fm-left-panel > * { flex: 0 0 auto; margin: 0; }

          /* Header becomes a compact title block */
          .fm-left-panel .fm-hero {
            min-height: 0;
            flex-direction: column;
            align-items: flex-start;
            gap: 14px;
            padding: 0 0 16px;
            border: 0;
            border-bottom: 2px solid #ffffff33;
            border-radius: 0;
            background: transparent;
            box-shadow: none;
            overflow: visible;
          }
          .fm-left-panel .fm-hero::before,
          .fm-left-panel .fm-hero::after { display: none; }
          .fm-left-panel .fm-hero-description { max-width: none; }
          .fm-left-panel .fm-hero-seal,
          .fm-left-panel .fm-hero-caption { display: none; }
          .fm-left-panel .fm-hero-side { display: flex; align-items: flex-start; }

          /* Counts: Matching on top, Active + Inactive side by side */
          .fm-left-panel .fm-stats { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
          .fm-left-panel .fm-stat:first-child { grid-column: 1 / -1; }
          .fm-left-panel .fm-stat { min-height: 0; }
          .fm-left-panel .fm-stat small { display: none; }

          /* Filters in one column */
          .fm-left-panel .fm-filter-shell { margin: 0; background: #ffffff14; }
          .fm-left-panel .fm-filter-heading p { display: none; }
          .fm-left-panel .fm-filter-grid { grid-template-columns: 1fr; }
          .fm-left-panel .fm-filter-group:last-child { grid-column: auto; }
          .fm-left-panel .fm-check-list,
          .fm-left-panel .fm-department-list { display: flex; flex-wrap: wrap; gap: 4px 18px; }
          .fm-left-panel .fm-department-list { max-height: 150px; overflow-y: auto; }

          /* Search */
          .fm-left-panel .fm-search-toolbar { display: flex; flex-direction: column; align-items: stretch; gap: 10px; margin: 0; }
          .fm-left-panel .fm-search { width: 100%; min-width: 0; max-width: none; }
          .fm-left-panel .fm-result-count { color: #eef1f8; text-align: left; }
          .fm-left-panel .fm-result-count strong { color: #f6dca0; }

          /* Right side */
          .fm-right-panel {
            min-width: 0;
            border: 0;
            border-radius: 0;
            background: #f5f4f0;
            box-shadow: none;
          }
          .fm-right-panel .fm-workspace-heading { border-radius: 0; }
          .fm-right-panel .fm-right-content { background: #f5f4f0; }
        }

        /* Desktop: whole page fixed, only the list scrolls */
        @media screen and (min-width: 901px) {
          html,
          body,
          #root {
            width: 100%;
            height: 100%;
            min-height: 0;
            margin: 0;
            overflow: hidden !important;
          }
          .faculty-page {
            position: fixed;
            inset: 108px 0 0 0;
            z-index: 20;
            width: 100%;
            height: calc(100vh - 108px);
            height: calc(100dvh - 108px);
            max-width: none;
            margin: 0;
            padding: 0;
            overflow: hidden;
            background: #f5f4f0;
            animation: none;
          }
          .fm-print-area { width: 100%; height: 100%; }
          .fm-split {
            display: grid;
            grid-template-columns: 30% 70%;
            width: 100%;
            height: 100%;
            min-height: 0;
            overflow: hidden;
          }
          .fm-left-panel {
            height: 100%;
            min-height: 0;
            padding: 24px clamp(18px, 1.7vw, 30px);
            overflow-x: hidden;
            overflow-y: auto;          /* safety net on very short screens; set to hidden to forbid */
            scrollbar-width: thin;
            scrollbar-color: #c19a52 transparent;
          }
          .fm-left-panel .fm-hero { gap: 15px; padding: 0 0 18px; margin: 0; border-radius: 0; }
          .fm-left-panel .fm-hero h1 { font-size: clamp(27px, 2.2vw, 38px); }
          .fm-left-panel .fm-hero-kicker { margin-bottom: 12px; font-size: 14px; letter-spacing: 2px; }
          .fm-left-panel .fm-hero-description { margin-top: 10px; font-size: 16px; line-height: 1.55; }
          .fm-left-panel .fm-stats { gap: 12px; margin: 0; }
          .fm-left-panel .fm-stat { padding: 14px 18px; border-radius: 16px; }
          .fm-left-panel .fm-stat strong { margin-top: 4px; font-size: 38px; }
          .fm-left-panel .fm-stat-icon { width: 42px; height: 42px; }
          .fm-left-panel .fm-filter-shell { padding: 18px; margin: 0; border-radius: 18px; }
          .fm-left-panel .fm-filter-heading { flex-wrap: wrap; gap: 12px; }
          .fm-left-panel .fm-filter-heading-icon { width: 42px; height: 42px; }
          .fm-left-panel .fm-filter-heading h3 { font-size: 19px; }
          .fm-left-panel .fm-filter-grid { gap: 12px; margin-top: 16px; }
          .fm-left-panel .fm-filter-group { padding: 14px 16px; }
          .fm-left-panel .fm-filter-group h4 { margin-bottom: 8px; }
          .fm-left-panel .fm-subtle-btn { min-height: 42px; padding: 0 14px; }
          .fm-left-panel .fm-search-toolbar { margin: 0; }
          .fm-left-panel .fm-search input { height: 54px; }

          .fm-right-panel {
            display: flex;
            flex-direction: column;
            height: 100%;
            min-height: 0;
            overflow: hidden;
          }
          .fm-right-panel .fm-workspace-heading { flex: 0 0 auto; padding: 26px clamp(22px, 2.3vw, 36px); }
          .fm-right-panel .fm-right-content {
            flex: 1 1 auto;
            display: flex;
            flex-direction: column;
            min-height: 0;
            padding: 26px clamp(22px, 2.3vw, 36px) 28px;
            overflow: hidden;
          }
          .fm-right-panel .fm-table-frame {
            flex: 1 1 auto;
            display: flex;
            flex-direction: column;
            min-height: 0;
          }
          .fm-right-panel .fm-table-scroll {
            flex: 1 1 auto;
            min-height: 0;
            overflow: auto;
            overscroll-behavior: contain;
            scrollbar-gutter: stable;
            -webkit-overflow-scrolling: touch;
          }
          .fm-right-panel .fm-table th { position: sticky; top: 0; z-index: 2; }
          .fm-right-panel .fm-pagination { flex: 0 0 auto; }
        }

        /* Narrower desktops: keep the split but tighten the left side */
        @media screen and (min-width: 901px) and (max-width: 1250px) {
          .fm-left-panel .fm-hero-description { display: none; }
          .fm-left-panel .fm-stat strong { font-size: 32px; }
          .fm-left-panel .fm-btn,
          .fm-left-panel .fm-subtle-btn { font-size: 15px; }
          .fm-right-panel .fm-btn { padding: 0 16px; }
        }

        /* Tablet and phone: normal flow, stacked, page scrolls as usual */
        @media screen and (max-width: 900px) {
          .fm-split { display: block; }
          .fm-left-panel { padding: 16px; border-right: 0; border-bottom: 3px solid #c19a52; }
          .fm-left-panel .fm-filter-group:last-child { grid-column: auto; }
          .fm-right-panel .fm-right-content { padding: 16px; }
        }
      `}</style>

      <div className="fm-print-area">
        <div className="fm-split">
          <aside className="fm-left-panel fm-no-print">
        {/* Header */}
        <header className="fm-hero fm-no-print">
          <div>
            <p className="fm-hero-kicker">
              <ShieldCheck size={13} /> Administration / Faculty
            </p>
            <h1>Faculty Management</h1>
            <p className="fm-hero-description">
              A central workspace to manage faculty information, monitor
              department records, and maintain your institute's faculty
              directory.
            </p>
          </div>

          <div className="fm-hero-side">
            <div className="fm-hero-seal">
              <GraduationCap size={30} />
            </div>
            <span className="fm-hero-caption">Faculty administration</span>
            <button
              className="fm-refresh"
              onClick={loadFaculty}
              disabled={loading || working}
            >
              <RefreshCw size={13} /> Refresh records
            </button>
          </div>
        </header>

        {notice.text && (
          <div className={`fm-notice ${notice.type} fm-no-print`}>
            {notice.type === "success" ? (
              <CheckCircle2 size={17} />
            ) : (
              <AlertCircle size={17} />
            )}
            <span>{notice.text}</span>
          </div>
        )}

        {/* Statistics */}
        <section className="fm-stats fm-no-print">
          <div className="fm-stat">
            <div className="fm-stat-top">
              <span className="fm-stat-label">Matching Faculty</span>
              <div className="fm-stat-icon"><Users size={16} /></div>
            </div>
            <strong>{filteredFaculty.length}</strong>
            <small>Matching current filters</small>
          </div>

          <div className="fm-stat active-card">
            <div className="fm-stat-top">
              <span className="fm-stat-label">Active Faculty</span>
              <div className="fm-stat-icon"><ShieldCheck size={16} /></div>
            </div>
            <strong>{activeCount}</strong>
            <small>In current listing</small>
          </div>

          <div className="fm-stat inactive-card">
            <div className="fm-stat-top">
              <span className="fm-stat-label">Inactive Faculty</span>
              <div className="fm-stat-icon"><UserX size={16} /></div>
            </div>
            <strong>{inactiveCount}</strong>
            <small>In current listing</small>
          </div>
        </section>

            {/* Filters */}
            <section className="fm-filter-shell fm-no-print">
              <div className="fm-filter-heading">
                <div className="fm-filter-heading-main">
                  <div className="fm-filter-heading-icon">
                    <SlidersHorizontal size={16} />
                  </div>
                  <div>
                    <h3>Refine Faculty Listing</h3>
                    <p>Combine filters to find exactly the records you need.</p>
                  </div>
                </div>

                <div className="fm-filter-tools">
                  <button className="fm-subtle-btn" onClick={resetFilters}>
                    <RotateCcw size={12} /> Reset all
                  </button>
                  <button
                    className="fm-subtle-btn"
                    onClick={() => setFiltersExpanded((value) => !value)}
                    aria-expanded={filtersExpanded}
                  >
                    {filtersExpanded ? "Collapse" : "Expand"}
                    <ChevronDown
                      size={13}
                      style={{
                        transform: filtersExpanded ? "rotate(180deg)" : "none",
                        transition: ".2s",
                      }}
                    />
                  </button>
                </div>
              </div>

              {filtersExpanded && (
                <div className="fm-filter-grid">
                  <div className="fm-filter-group">
                    <h4>Faculty Type</h4>
                    <div className="fm-check-list">
                      {TYPE_OPTIONS.map((option) => (
                        <label className="fm-check" key={option.value}>
                          <input
                            type="checkbox"
                            checked={selectedTypes.includes(option.value)}
                            onChange={() =>
                              toggleSelection(
                                option.value,
                                selectedTypes,
                                setSelectedTypes
                              )
                            }
                          />
                          {option.label}
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="fm-filter-group">
                    <h4>Department</h4>
                    <div className="fm-department-list">
                      <label className="fm-check">
                        <input
                          type="checkbox"
                          checked={selectedDepartments.includes("ALL")}
                          onChange={() =>
                            toggleSelection(
                              "ALL",
                              selectedDepartments,
                              setSelectedDepartments
                            )
                          }
                        />
                        All Departments
                      </label>

                      {departmentOptions.map((department) => (
                        <label className="fm-check" key={department}>
                          <input
                            type="checkbox"
                            checked={selectedDepartments.includes(department)}
                            onChange={() =>
                              toggleSelection(
                                department,
                                selectedDepartments,
                                setSelectedDepartments
                              )
                            }
                          />
                          {department}
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="fm-filter-group">
                    <h4>Faculty Status</h4>
                    <div className="fm-check-list">
                      {STATUS_OPTIONS.map((option) => (
                        <label className="fm-check" key={option.value}>
                          <input
                            type="checkbox"
                            checked={selectedStatuses.includes(option.value)}
                            onChange={() =>
                              toggleSelection(
                                option.value,
                                selectedStatuses,
                                setSelectedStatuses
                              )
                            }
                          />
                          {option.label}
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </section>

            {/* Search */}
            <div className="fm-search-toolbar fm-no-print">
              <div className="fm-search">
                <Search size={15} />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search by teacher ID, name, phone, department..."
                />
              </div>

              <div className="fm-result-count">
                Showing <strong>{filteredFaculty.length}</strong> matching
                records
              </div>
            </div>

          </aside>

          <section className="fm-workspace fm-right-panel">
          <div className="fm-workspace-heading">
            <div className="fm-workspace-title">
              <div className="fm-title-icon"><Building2 size={18} /></div>
              <div>
                <h2>Faculty Directory</h2>
                <p>Browse, filter and manage faculty records</p>
              </div>
            </div>

            <div className="fm-actions fm-no-print">
              {isVisitingIncluded && (
                <button className="fm-btn primary" onClick={openAddModal}>
                  <Plus size={14} /> Add Visiting Faculty
                </button>
              )}

              {isPermanentIncluded && (
                <button
                  className="fm-btn"
                  onClick={openImportModal}
                  disabled={working}
                >
                  <Upload size={14} /> Permanent Faculty
                </button>
              )}

              <button
                className="fm-btn"
                onClick={printListing}
                disabled={loading || !filteredFaculty.length}
              >
                <Printer size={14} /> Print
              </button>

              <button
                className="fm-btn primary"
                onClick={downloadExcel}
                disabled={loading || !filteredFaculty.length}
              >
                <FileDown size={14} /> Excel
              </button>
            </div>
          </div>

          <div className="fm-content fm-right-content">
            {/* Print heading */}
            <div className="fm-print-heading">
              <h1>DPP Institute of Technology</h1>
              <p>Faculty Management — Faculty Listing</p>
              <p>
                Faculty Type: {filterDescription.typeLabel} | Department:{" "}
                {filterDescription.departmentLabel} | Status:{" "}
                {filterDescription.statusLabel}
              </p>
              <p>
                Records: {filteredFaculty.length} | Printed:{" "}
                {new Date().toLocaleString()}
              </p>
            </div>

            {/* Faculty table */}
            <div className="fm-table-frame">
              <div className="fm-table-scroll">
                <table className="fm-table">
                  <thead>
                    <tr>
                      <th>TEACHER ID</th>
                      <th>FACULTY NAME</th>
                      <th>PHONE NUMBER</th>
                      <th>DEPARTMENT</th>
                      <th>FACULTY TYPE</th>
                      <th>STATUS</th>
                      <th className="fm-no-print">ACTIONS</th>
                    </tr>
                  </thead>

                  <tbody>
                    {loading ? (
                      <tr>
                        <td colSpan="7" className="fm-empty">
                          <LoaderCircle size={18} />
                          Loading faculty records...
                        </td>
                      </tr>
                    ) : paginatedFaculty.length === 0 ? (
                      <tr>
                        <td colSpan="7" className="fm-empty">
                          No faculty records found for the selected filters.
                        </td>
                      </tr>
                    ) : (
                      paginatedFaculty.map((person, index) => {
                        const type = getFacultyType(person);
                        const active = isFacultyActive(person);

                        return (
                          <tr
                            key={person.teacherId || `${person.name}-${index}`}
                            style={{
                              animationDelay: `${Math.min(index, 12) * 25}ms`,
                            }}
                          >
                            <td><strong>{person.teacherId || "—"}</strong></td>

                            <td>
                              <div className="fm-person-cell">
                                <div className="fm-person-avatar">
                                  <UserRound size={15} />
                                </div>
                                <div>
                                  <span className="fm-person-name">
                                    {person.name || "—"}
                                  </span>
                                  <span className="fm-person-sub">
                                    Faculty member
                                  </span>
                                </div>
                              </div>
                            </td>

                            <td>{person.phoneNumber || "—"}</td>
                            <td>{person.deptId || "—"}</td>

                            <td>
                              <span
                                className={`fm-type-pill ${
                                  type === "VISITING" ? "visiting" : ""
                                }`}
                              >
                                {type === "PERMANENT"
                                  ? "Permanent"
                                  : type === "VISITING"
                                    ? "Visiting"
                                    : type}
                              </span>
                            </td>

                            <td>
                              <span
                                className={`fm-status ${
                                  active ? "active" : "inactive"
                                }`}
                              >
                                {active ? "Active" : "Inactive"}
                              </span>
                            </td>

                            <td className="fm-no-print">
                              <div className="fm-row-actions">
                                <button
                                  className="fm-icon-btn view"
                                  type="button"
                                  title="View Faculty Details"
                                  aria-label={`View details for ${person.name || person.teacherId}`}
                                  onClick={() => setSelectedFaculty(person)}
                                >
                                  <Eye size={14} />
                                </button>

                                {type === "VISITING" && active && (
                                  <button
                                    className="fm-icon-btn"
                                    title="Edit Visiting Faculty"
                                    onClick={() => openEditModal(person)}
                                    disabled={working}
                                  >
                                    <Pencil size={14} />
                                  </button>
                                )}

                                {active && (
                                  <button
                                    className="fm-icon-btn danger"
                                    title="Deactivate faculty"
                                    onClick={() => deactivateFaculty(person)}
                                    disabled={working}
                                  >
                                    <UserX size={14} />
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              {/* Table information and pagination */}
              {!loading && filteredFaculty.length > 0 && (
                <div className="fm-pagination fm-no-print">
                  <div className="fm-pagination-info">
                    Showing <strong>{firstVisibleRecord}–{lastVisibleRecord}</strong>{" "}
                    of <strong>{filteredFaculty.length}</strong> faculty members
                  </div>

                  <div className="fm-pagination-controls">
                    <button
                      className="fm-page-btn"
                      title="First page"
                      onClick={() => setCurrentPage(1)}
                      disabled={currentPage === 1}
                    >
                      <ChevronsLeft size={14} />
                    </button>

                    <button
                      className="fm-page-btn"
                      title="Previous page"
                      onClick={() =>
                        setCurrentPage((page) => Math.max(1, page - 1))
                      }
                      disabled={currentPage === 1}
                    >
                      <ChevronLeft size={14} />
                    </button>

                    {getPageNumbers().map((page) => (
                      <button
                        key={page}
                        className={`fm-page-btn ${
                          currentPage === page ? "active" : ""
                        }`}
                        onClick={() => setCurrentPage(page)}
                        aria-current={currentPage === page ? "page" : undefined}
                      >
                        {page}
                      </button>
                    ))}

                    <button
                      className="fm-page-btn"
                      title="Next page"
                      onClick={() =>
                        setCurrentPage((page) =>
                          Math.min(totalPages, page + 1)
                        )
                      }
                      disabled={currentPage === totalPages}
                    >
                      <ChevronRight size={14} />
                    </button>

                    <button
                      className="fm-page-btn"
                      title="Last page"
                      onClick={() => setCurrentPage(totalPages)}
                      disabled={currentPage === totalPages}
                    >
                      <ChevronsRight size={14} />
                    </button>
                  </div>

                  <label className="fm-page-size">
                    Rows per page
                    <select
                      value={pageSize}
                      onChange={(event) =>
                        setPageSize(Number(event.target.value))
                      }
                    >
                      <option value={10}>10</option>
                      <option value={25}>25</option>
                      <option value={50}>50</option>
                    </select>
                  </label>
                </div>
              )}

              {loading && (
                <div className="fm-table-footer fm-no-print">
                  Loading faculty records...
                </div>
              )}

              {!loading && filteredFaculty.length === 0 && (
                <div className="fm-table-footer fm-no-print">
                  No matching faculty records.
                </div>
              )}
            </div>
          </div>
        </section>
        </div>
      </div>

      {/* Permanent faculty Excel import/deactivation popup */}
      {importModalOpen && (
        <div
          className="fm-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeImportModal();
          }}
        >
          <section
            className="fm-modal fm-import-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="fm-import-title"
          >
            <div className="fm-modal-head">
              <div>
                <h2 id="fm-import-title">Permanent Faculty Management</h2>
                <p>Choose an operation, select the Excel file and upload it.</p>
              </div>
              <button
                className="fm-close"
                onClick={closeImportModal}
                disabled={working}
                aria-label="Close import dialog"
              >
                <X size={17} />
              </button>
            </div>

            <div className="fm-import-options">
              <button
                type="button"
                className={`fm-import-option ${importMode === "add" ? "selected" : ""}`}
                onClick={() => chooseImportMode("add")}
                disabled={working}
              >
                <span className="fm-import-option-icon"><FileSpreadsheet size={19} /></span>
                <span><strong>Add Faculty</strong><small>Import new permanent faculty records</small></span>
              </button>
              <button
                type="button"
                className={`fm-import-option ${importMode === "deactivate" ? "selected" : ""}`}
                onClick={() => chooseImportMode("deactivate")}
                disabled={working}
              >
                <span className="fm-import-option-icon"><UserX size={19} /></span>
                <span><strong>Deactivate Faculty</strong><small>Deactivate records using Teacher IDs</small></span>
              </button>
            </div>

            {importMode && (
              <div className="fm-import-upload-area">
                <div className="fm-import-instruction">
                  {importMode === "add"
                    ? "Select the authority Excel file containing teacherId, name, phoneNumber, facultyType and deptId columns."
                    : "Select the authority Excel file containing the teacherId column for faculty members to deactivate."}
                </div>
                <input
                  ref={importMode === "add" ? regularInputRef : deactivateInputRef}
                  className="fm-file-input"
                  type="file"
                  accept=".xlsx,.xls"
                  disabled={working}
                  onChange={(event) => {
                    setImportError("");
                    const file = event.target.files?.[0] || null;
                    if (importMode === "add") setRegularUpload(file);
                    else setDeactivationUpload(file);
                  }}
                />
                {importError && (
                  <div className="fm-notice error fm-import-error" role="alert">
                    <AlertCircle size={16} />
                    <span>{importError}</span>
                  </div>
                )}
                <div className="fm-modal-actions">
                  <button type="button" className="fm-btn" onClick={() => chooseImportMode("")} disabled={working}>
                    Back
                  </button>
                  <button
                    type="button"
                    className="fm-btn primary"
                    disabled={working || !(importMode === "add" ? regularUpload : deactivationUpload)}
                    onClick={() => importMode === "add"
                      ? uploadExcel(regularUpload, "/admin/faculty/regular/upload", "Permanent Faculty import")
                      : uploadExcel(deactivationUpload, "/admin/faculty/regular/deactivate", "Permanent Faculty deactivation")}
                  >
                    {working ? <><LoaderCircle size={14} className="fm-spin" /> Uploading...</> : <><Upload size={14} /> {importMode === "add" ? "Upload Faculty Excel" : "Upload Deactivation Excel"}</>}
                  </button>
                </div>
              </div>
            )}
          </section>
        </div>
      )}

      {/* Add / Edit Visiting Faculty modal */}
      {modalOpen && (
        <div
          className="fm-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
        >
          <section
            className="fm-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="fm-modal-title"
          >
            <div className="fm-modal-head">
              <div>
                <h2 id="fm-modal-title">
                  {editing ? "Edit Visiting Faculty" : "Add Visiting Faculty"}
                </h2>
                <p>
                  {editing
                    ? "Update the faculty member's information."
                    : "Enter the details of the new faculty member."}
                </p>
              </div>

              <button
                className="fm-close"
                onClick={closeModal}
                disabled={working}
                aria-label="Close dialog"
              >
                <X size={17} />
              </button>
            </div>

            <form onSubmit={handleSaveVisitingFaculty}>
              <div className="fm-form-grid">
                <div className="fm-field">
                  <label htmlFor="fm-teacher-id">Teacher ID *</label>
                  <input
                    id="fm-teacher-id"
                    className="fm-input"
                    name="teacherId"
                    value={form.teacherId}
                    onChange={handleFormChange}
                    disabled={editing}
                    required
                    placeholder="Example: VF001"
                  />
                </div>

                <div className="fm-field">
                  <label htmlFor="fm-name">Faculty Name *</label>
                  <input
                    id="fm-name"
                    className="fm-input"
                    name="name"
                    value={form.name}
                    onChange={handleFormChange}
                    required
                    placeholder="Enter full name"
                  />
                </div>

                <div className="fm-field">
                  <label htmlFor="fm-phone">Phone Number *</label>
                  <input
                    id="fm-phone"
                    className="fm-input"
                    name="phoneNumber"
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel"
                    maxLength={10}
                    value={form.phoneNumber}
                    onChange={handleFormChange}
                    onBlur={() => setPhoneTouched(true)}
                    required
                    aria-invalid={phoneTouched && !!getPhoneError(form.phoneNumber)}
                    placeholder="10-digit mobile number"
                  />
                  {phoneTouched && getPhoneError(form.phoneNumber) && (
                    <small style={{ color: "#b3261e", fontWeight: 700, marginTop: 6, display: "block" }}>
                      {getPhoneError(form.phoneNumber)}
                    </small>
                  )}
                </div>

                <div className="fm-field">
                  <label htmlFor="fm-dept">Department ID</label>
                  <input
                    id="fm-dept"
                    className="fm-input"
                    name="deptId"
                    value={form.deptId}
                    onChange={handleFormChange}
                    placeholder="MCA"
                  />
                </div>

                <div className="fm-help">
                  Faculty type is automatically set to <strong>VISITING</strong>.
                  New Visiting Faculty records are created as active.
                </div>
              </div>

              <div className="fm-modal-actions">
                <button
                  type="button"
                  className="fm-btn"
                  onClick={closeModal}
                  disabled={working}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="fm-btn primary"
                  disabled={working}
                >
                  {working
                    ? "Saving..."
                    : editing
                      ? "Save changes"
                      : "Add faculty"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {/* Read-only Faculty Details popup opened by the eye button */}
      {selectedFaculty && (
        <div
          className="fm-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSelectedFaculty(null);
          }}
        >
          <section
            className="fm-modal fm-detail-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="fm-faculty-detail-title"
          >
            <div className="fm-modal-head">
              <div>
                <h2 id="fm-faculty-detail-title">Faculty Details</h2>
                <p>Read-only faculty information</p>
              </div>
              <button
                type="button"
                className="fm-close"
                onClick={() => setSelectedFaculty(null)}
                aria-label="Close faculty details"
              >
                <X size={17} />
              </button>
            </div>

            <div className="fm-detail-banner">
              <div className="fm-detail-identity">
                <div className="fm-detail-avatar"><UserRound size={22} /></div>
                <div>
                  <strong>{safeText(selectedFaculty.name) || "—"}</strong>
                  <span>Teacher ID: {safeText(selectedFaculty.teacherId) || "—"}</span>
                </div>
              </div>
              <span className={`fm-detail-status ${isFacultyActive(selectedFaculty) ? "" : "inactive"}`}>
                {isFacultyActive(selectedFaculty) ? "ACTIVE" : "INACTIVE"}
              </span>
            </div>

            <div className="fm-detail-content">
              <section className="fm-detail-section">
                <h3><UserRound size={15} /> PERSONAL & CONTACT INFORMATION</h3>
                <div className="fm-detail-grid">
                  <div className="fm-detail-item"><span>Faculty Name</span><strong>{safeText(selectedFaculty.name) || "—"}</strong></div>
                  <div className="fm-detail-item"><span>Teacher ID</span><strong>{safeText(selectedFaculty.teacherId) || "—"}</strong></div>
                  <div className="fm-detail-item"><span>Phone Number</span><strong>{safeText(selectedFaculty.phoneNumber) || "—"}</strong></div>
                  <div className="fm-detail-item"><span>Alternate Phone Number</span><strong>{safeText(selectedFaculty.alternatePhoneNumber) || "—"}</strong></div>
                  <div className="fm-detail-item"><span>Email Address</span><strong>{safeText(selectedFaculty.email) || "—"}</strong></div>
                </div>
              </section>

              <section className="fm-detail-section">
                <h3><GraduationCap size={15} /> EMPLOYMENT & ACADEMIC INFORMATION</h3>
                <div className="fm-detail-grid">
                  <div className="fm-detail-item"><span>Department</span><strong>{safeText(selectedFaculty.deptId) || "—"}</strong></div>
                  <div className="fm-detail-item"><span>Faculty Type</span><strong>{getFacultyType(selectedFaculty) === "PERMANENT" ? "Permanent" : getFacultyType(selectedFaculty) === "VISITING" ? "Visiting" : getFacultyType(selectedFaculty)}</strong></div>
                  <div className="fm-detail-item"><span>Educational Details</span><strong>{safeText(selectedFaculty.educationalDetails) || "—"}</strong></div>
                  <div className="fm-detail-item"><span>Account Status</span><strong>{isFacultyActive(selectedFaculty) ? "Active" : "Inactive"}</strong></div>
                </div>
              </section>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}