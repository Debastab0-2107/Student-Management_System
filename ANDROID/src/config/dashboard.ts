import type { IoniconsProps } from "@expo/vector-icons";

export type DashboardModule = {
  title: string;
  description: string;
  icon: IoniconsProps["name"];
};

export type DashboardSection = {
  title: string;
  subtitle: string;
  modules: DashboardModule[];
};

export type DashboardConfig = {
  roleLabel: string;
  greeting: string;
  title: string;
  subtitle: string;
  sections: DashboardSection[];
};

/**
 * Role-specific dashboard layouts.
 * These describe the workspace areas supported for each role. No sample or
 * fabricated records are displayed — live data comes only from the backend.
 */
export const dashboardConfig: Record<"student" | "admin" | "permanent" | "visiting", DashboardConfig> = {
  student: {
    roleLabel: "Student Portal",
    greeting: "Welcome back",
    title: "Student Dashboard",
    subtitle: "Your academic information in one place.",
    sections: [
      {
        title: "Academic overview",
        subtitle: "Your progress and campus profile",
        modules: [
          { title: "Profile", description: "Personal details and account status", icon: "person-outline" },
          { title: "Attendance", description: "Subject-wise attendance summary", icon: "calendar-check-outline" },
          { title: "CA marks", description: "Internal / continuous assessment marks", icon: "ribbon-outline" },
          { title: "University marks", description: "Semester and university results", icon: "trophy-outline" },
        ],
      },
      {
        title: "Campus life",
        subtitle: "Schedule, updates and tasks",
        modules: [
          { title: "Routine", description: "Class timetable and schedule", icon: "time-outline" },
          { title: "Notices", description: "Announcements from the institute", icon: "megaphone-outline" },
          { title: "To-Do", description: "Upcoming academic tasks and reminders", icon: "checkbox-outline" },
        ],
      },
    ],
  },
  admin: {
    roleLabel: "Admin Console",
    greeting: "Operations overview",
    title: "Admin Dashboard",
    subtitle: "Manage students, faculty, subjects, and academic operations.",
    sections: [
      {
        title: "Management",
        subtitle: "People, courses and assignments",
        modules: [
          { title: "Student management", description: "Student records and credentials", icon: "people-outline" },
          { title: "Faculty management", description: "Permanent and visiting faculty", icon: "briefcase-outline" },
          { title: "Subject management", description: "Subjects, departments and semesters", icon: "book-outline" },
          { title: "University management", description: "University-related records and results", icon: "library-outline" },
        ],
      },
      {
        title: "Operations",
        subtitle: "Planning and communication",
        modules: [
          { title: "Schedules", description: "Class routine and timetable management", icon: "calendar-outline" },
          { title: "Notices", description: "Publish and review campus notices", icon: "megaphone-outline" },
          { title: "To-Do", description: "Administrative tasks and follow-ups", icon: "checkbox-outline" },
        ],
      },
    ],
  },
  permanent: {
    roleLabel: "Permanent Faculty",
    greeting: "Teaching workspace",
    title: "Permanent Faculty",
    subtitle: "Teaching, students, and CA marks workspace.",
    sections: [
      {
        title: "Academics",
        subtitle: "Classes, marks and student records",
        modules: [
          { title: "Assigned subjects", description: "Subjects and classes assigned to you", icon: "book-outline" },
          { title: "CA marks", description: "Continuous assessment entry and review", icon: "ribbon-outline" },
          { title: "Student information", description: "Student details for your classes", icon: "people-outline" },
          { title: "Semester results", description: "Result overview and academic records", icon: "trophy-outline" },
        ],
      },
      {
        title: "Workspace",
        subtitle: "Profile, schedule and updates",
        modules: [
          { title: "Teacher profile", description: "Your faculty profile and credentials", icon: "person-outline" },
          { title: "Class routine", description: "Teaching timetable and schedule", icon: "time-outline" },
          { title: "Notices", description: "Institute announcements", icon: "megaphone-outline" },
          { title: "To-Do", description: "Pending teaching tasks and reminders", icon: "checkbox-outline" },
        ],
      },
    ],
  },
  visiting: {
    roleLabel: "Visiting Faculty",
    greeting: "Teaching workspace",
    title: "Visiting Faculty",
    subtitle: "Assigned-subject workspace for visiting faculty.",
    sections: [
      {
        title: "Assigned work",
        subtitle: "Only features supported for visiting faculty",
        modules: [
          { title: "Assigned classes", description: "Subjects and classes assigned to you", icon: "book-outline" },
          { title: "Attendance", description: "Class attendance for assigned sessions", icon: "calendar-check-outline" },
          { title: "CA marks", description: "Marks entry for assigned subjects", icon: "ribbon-outline" },
          { title: "Class routine", description: "Your teaching schedule", icon: "time-outline" },
        ],
      },
      {
        title: "Updates & account",
        subtitle: "Campus notices and account security",
        modules: [
          { title: "Notices", description: "Institute announcements", icon: "megaphone-outline" },
          { title: "To-Do", description: "Pending tasks and reminders", icon: "checkbox-outline" },
          { title: "Account", description: "Profile and password security", icon: "shield-checkmark-outline" },
        ],
      },
    ],
  },
};
