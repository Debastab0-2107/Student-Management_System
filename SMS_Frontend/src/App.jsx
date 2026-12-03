import { Route, Routes } from "react-router-dom";

// PUBLIC PAGES
import LandingPage from "./pages/landing/LandingPage";
import ProgramsPage from "./pages/programs/ProgramsPage";
import ContactPage from "./pages/contact/ContactPage";

// LOGIN PAGES
import StudentLogin from "./pages/auth/StudentLogin";
import AdminLogin from "./pages/auth/AdminLogin";
import FacultyLogin from "./pages/auth/FacultyLogin";

// STUDENT PAGES
import StudentDashboard from "./pages/student/StudentDashboard";
import StudentSemesterResults from "./pages/student/StudentSemesterResults";
import StudentFeaturePage from "./pages/student/StudentFeaturePage";
import StudentProfile from "./pages/student/StudentProfile";
import ClassRoutine from "./pages/student/ClassRoutine";
import CourseOverview from "./pages/student/CourseOverview";
import Announcements from "./pages/student/Announcements";
import StudentLayout from "./components/layout/StudentLayout";
import StudentCAResult from "./pages/student/StudentCAResult";

// ADMIN PAGES
import AdminLayout from "./pages/admin/AdminLayout";
import AdminDashboard from "./pages/admin/AdminDashboard";
import FacultyManagement from "./pages/admin/FacultyManagement";
import AdminChangePassword from "./pages/admin/AdminChangePassword";
import AdminSectionPlaceholder from "./pages/admin/AdminSectionPlaceholder";
import SubjectManagement from "./pages/admin/SubjectManagement";

import StudentManagement, {
  StudentList,
} from "./pages/admin/StudentManagement";

import AdminSemesterResults from "./pages/admin/AdminSemesterResults";

// NEW: ADMIN INTERNAL (CA) MARKS
import AdminCAMarks from "./pages/admin/AdminCAMarks";

// FACULTY PAGES
import FacultyDashboard from "./pages/faculty/FacultyDashboard";
import FacultyProfile from "./pages/faculty/FacultyProfile";
import FacultyNotices from "./pages/faculty/FacultyNotices";
import FacultyRoutine from "./pages/faculty/FacultyRoutine";
import FacultyStudents from "./pages/faculty/FacultyStudents";
import FacultySemesterResults from "./pages/faculty/FacultySemesterResults";
import FacultyCAMarks from "./pages/faculty/FacultyCAMarks";

export default function App() {
  return (
    <Routes>
      {/* PUBLIC */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/programs" element={<ProgramsPage />} />
      <Route path="/contact" element={<ContactPage />} />

      {/* LOGIN */}
      <Route path="/login/student" element={<StudentLogin />} />
      <Route path="/login/admin" element={<AdminLogin />} />
      <Route path="/login/faculty" element={<FacultyLogin />} />

      {/* STUDENT */}
      <Route path="/student" element={<StudentLayout />}>
        <Route path="dashboard" element={<StudentDashboard />} />
        <Route path="profile" element={<StudentProfile />} />
        <Route path="routine" element={<ClassRoutine />} />
        <Route path="course-overview" element={<CourseOverview />} />
        <Route path="announcements" element={<Announcements />} />
        <Route path="university-marks" element={<StudentSemesterResults />} />
        <Route path="notices" element={<Announcements />} />
        <Route path=":feature" element={<StudentFeaturePage />} />
        <Route path="ca-marks" element={<StudentCAResult />} />
      </Route>

      {/* ADMIN */}
      <Route path="/admin" element={<AdminLayout />}>
        <Route path="dashboard" element={<AdminDashboard />} />

        <Route path="students" element={<StudentManagement />} />
        <Route path="students/list" element={<StudentList />} />

        {/* ADMIN SEMESTER RESULTS */}
        <Route
          path="semester-results"
          element={<AdminSemesterResults />}
        />

        {/* NEW: ADMIN INTERNAL (CA) MARKS */}
        <Route
          path="ca-marks"
          element={<AdminCAMarks />}
        />

        <Route path="faculty" element={<FacultyManagement />} />
        <Route path="password" element={<AdminChangePassword />} />
        <Route path="subjects" element={<SubjectManagement />} />

        <Route
          path="university"
          element={<AdminSectionPlaceholder type="university" />}
        />
      </Route>

      {/* PERMANENT FACULTY */}
      <Route
        path="/faculty/permanent/dashboard"
        element={<FacultyDashboard />}
      />

      <Route
        path="/faculty/permanent/profile"
        element={<FacultyProfile />}
      />

      <Route
        path="/faculty/permanent/notices"
        element={<FacultyNotices />}
      />

      <Route
        path="/faculty/permanent/routine"
        element={<FacultyRoutine />}
      />

      <Route
        path="/faculty/permanent/students"
        element={<FacultyStudents />}
      />

      <Route
        path="/faculty/permanent/semester-results"
        element={<FacultySemesterResults />}
      />

      <Route
        path="/faculty/permanent/ca-results"
        element={<FacultyCAMarks />}
      />

      {/* VISITING FACULTY */}
      <Route
        path="/faculty/visiting/dashboard"
        element={<FacultyDashboard />}
      />

      <Route
        path="/faculty/visiting/profile"
        element={<FacultyProfile />}
      />

      <Route
        path="/faculty/visiting/notices"
        element={<FacultyNotices />}
      />

      <Route
        path="/faculty/visiting/routine"
        element={<FacultyRoutine />}
      />

      <Route
        path="/faculty/visiting/ca-results"
        element={<FacultyCAMarks />}
      />

      {/* FALLBACK */}
      <Route path="*" element={<LandingPage />} />
    </Routes>
  );
}