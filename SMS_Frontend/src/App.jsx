
/*
 * MAIN APPLICATION ROUTING
 *
 * 1. Public pages and login pages remain accessible without a role.
 * 2. Student routes require STUDENT role metadata.
 * 3. Admin routes require ADMIN role metadata.
 * 4. Faculty routes require TEACHER role metadata and the correct faculty type.
 * 5. ProtectedRoute prevents normal browser Back/Forward navigation from
 *    rendering protected routes after client-side session metadata is cleared.
 *
 * IMPORTANT:
 * These are frontend navigation checks. The backend must validate the
 * HttpOnly sms_token cookie on every protected API request.
 */

import { Route, Routes } from "react-router-dom";

// AUTHENTICATION
import ProtectedRoute from "./pages/auth/ProtectedRoute";

// PUBLIC PAGES
import LandingPage from "./pages/landing/LandingPage";
import ProgramsPage from "./pages/programs/ProgramsPage";
import ContactPage from "./pages/contact/ContactPage";

// LOGIN PAGES
import StudentLogin from "./pages/auth/StudentLogin";
import AdminLogin from "./pages/auth/AdminLogin";
import FacultyLogin from "./pages/auth/FacultyLogin";
import ForgotPassword from "./pages/auth/ForgotPassword";
import VerifyOtp from "./pages/auth/VerifyOtp";
import StudentForgotPassword from "./pages/auth/StudentForgotPassword";
import ResetPassword from "./pages/auth/ResetPassword";
import AdminForgotPassword from "./pages/auth/AdminForgotPassword";
import AdminResetPassword from "./pages/auth/AdminResetPassword";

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
import AdminTodoList from "./pages/admin/AdminTodoList";

import StudentManagement, {
  StudentList,
} from "./pages/admin/StudentManagement";

import AdminSemesterResults from "./pages/admin/AdminSemesterResults";

// ADMIN INTERNAL (CA) MARKS
import AdminCAMarks from "./pages/admin/AdminCAMarks";

// FACULTY PAGES
import FacultyDashboard from "./pages/faculty/FacultyDashboard";
import FacultyProfile from "./pages/faculty/FacultyProfile";
import FacultyNotices from "./pages/faculty/FacultyNotices";
import FacultyTodoList from "./pages/faculty/FacultyTodoList";
import StudentTodoList from "./pages/student/StudentTodoList";
import FacultyRoutine from "./pages/faculty/FacultyRoutine";
import FacultyStudents from "./pages/faculty/FacultyStudents";
import FacultySemesterResults from "./pages/faculty/FacultySemesterResults";
import FacultyCAMarks from "./pages/faculty/FacultyCAMarks";

export default function App() {
  return (
    <Routes>
      {/* PUBLIC PAGES */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/programs" element={<ProgramsPage />} />
      <Route path="/contact" element={<ContactPage />} />

      {/* LOGIN PAGES */}
      <Route path="/login/student" element={<StudentLogin />} />
      <Route path="/login/admin" element={<AdminLogin />} />
      <Route path="/login/faculty" element={<FacultyLogin />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/verify-otp" element={<VerifyOtp />} />

      {/* STUDENT PASSWORD RESET — PUBLIC EMAIL LINK FLOW
          These routes must stay above the protected /student parent route. */}
      <Route
        path="/student/forgot-password"
        element={<StudentForgotPassword />}
      />
      <Route path="/student/reset-password" element={<ResetPassword />} />

      {/* ADMIN PASSWORD RESET — PUBLIC EMAIL LINK FLOW
          These routes must stay above the protected /admin parent route. */}
      <Route
        path="/admin/forgot-password"
        element={<AdminForgotPassword />}
      />
      <Route path="/admin/reset-password" element={<AdminResetPassword />} />

      {/* STUDENT ROUTES */}
      <Route
        path="/student"
        element={
          <ProtectedRoute role="STUDENT">
            <StudentLayout />
          </ProtectedRoute>
        }
      >
        <Route path="dashboard" element={<StudentDashboard />} />
        <Route path="profile" element={<StudentProfile />} />
        <Route path="routine" element={<ClassRoutine />} />
        <Route path="course-overview" element={<CourseOverview />} />
        <Route path="announcements" element={<Announcements />} />
        <Route
          path="university-marks"
          element={<StudentSemesterResults />}
        />
        <Route path="notices" element={<Announcements />} />
        <Route path=":feature" element={<StudentFeaturePage />} />
        <Route path="internal-marks" element={<StudentCAResult />} />
        <Route path="todo-list" element={<StudentTodoList />} />
      </Route>

      {/* ADMIN ROUTES */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute role="ADMIN">
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route path="dashboard" element={<AdminDashboard />} />

        <Route path="students" element={<StudentManagement />} />
        <Route path="students/list" element={<StudentList />} />

        {/* ADMIN SEMESTER RESULTS */}
        <Route
          path="semester-results"
          element={<AdminSemesterResults />}
        />

        {/* ADMIN INTERNAL (CA) MARKS */}
        <Route
          path="internal-marks"
          element={<AdminCAMarks />}
        />

        <Route path="faculty" element={<FacultyManagement />} />
        <Route path="password" element={<AdminChangePassword />} />
        <Route path="subjects" element={<SubjectManagement />} />
        <Route path="todo-list" element={<AdminTodoList />} />

        <Route
          path="university"
          element={<AdminSectionPlaceholder type="university" />}
        />
      </Route>

      {/* PERMANENT FACULTY ROUTES */}
      <Route
        path="/faculty/permanent/dashboard"
        element={
          <ProtectedRoute role="TEACHER" facultyType="PERMANENT">
            <FacultyDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/faculty/permanent/profile"
        element={
          <ProtectedRoute role="TEACHER" facultyType="PERMANENT">
            <FacultyProfile />
          </ProtectedRoute>
        }
      />

      <Route
        path="/faculty/permanent/notices"
        element={
          <ProtectedRoute role="TEACHER" facultyType="PERMANENT">
            <FacultyNotices />
          </ProtectedRoute>
        }
      />

      <Route
        path="/faculty/permanent/todo-list"
        element={
          <ProtectedRoute role="TEACHER" facultyType="PERMANENT">
            <FacultyTodoList />
          </ProtectedRoute>
        }
      />

      <Route
        path="/faculty/permanent/routine"
        element={
          <ProtectedRoute role="TEACHER" facultyType="PERMANENT">
            <FacultyRoutine />
          </ProtectedRoute>
        }
      />

      <Route
        path="/faculty/permanent/students"
        element={
          <ProtectedRoute role="TEACHER" facultyType="PERMANENT">
            <FacultyStudents />
          </ProtectedRoute>
        }
      />

      <Route
        path="/faculty/permanent/semester-results"
        element={
          <ProtectedRoute role="TEACHER" facultyType="PERMANENT">
            <FacultySemesterResults />
          </ProtectedRoute>
        }
      />

      {/* PERMANENT FACULTY INTERNAL MARKS */}
      <Route
        path="/faculty/permanent/internal-marks"
        element={
          <ProtectedRoute role="TEACHER" facultyType="PERMANENT">
            <FacultyCAMarks />
          </ProtectedRoute>
        }
      />

      {/* VISITING FACULTY ROUTES */}
      <Route
        path="/faculty/visiting/dashboard"
        element={
          <ProtectedRoute role="TEACHER" facultyType="VISITING">
            <FacultyDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/faculty/visiting/profile"
        element={
          <ProtectedRoute role="TEACHER" facultyType="VISITING">
            <FacultyProfile />
          </ProtectedRoute>
        }
      />

      <Route
        path="/faculty/visiting/notices"
        element={
          <ProtectedRoute role="TEACHER" facultyType="VISITING">
            <FacultyNotices />
          </ProtectedRoute>
        }
      />

      <Route
        path="/faculty/visiting/todo-list"
        element={
          <ProtectedRoute role="TEACHER" facultyType="VISITING">
            <FacultyTodoList />
          </ProtectedRoute>
        }
      />

      <Route
        path="/faculty/visiting/routine"
        element={
          <ProtectedRoute role="TEACHER" facultyType="VISITING">
            <FacultyRoutine />
          </ProtectedRoute>
        }
      />

      {/* VISITING FACULTY INTERNAL MARKS */}
      <Route
        path="/faculty/visiting/internal-marks"
        element={
          <ProtectedRoute role="TEACHER" facultyType="VISITING">
            <FacultyCAMarks />
          </ProtectedRoute>
        }
      />

      {/* FALLBACK */}
      <Route path="*" element={<LandingPage />} />
    </Routes>
  );
}
