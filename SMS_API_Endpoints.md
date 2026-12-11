# SMS Portal: API Endpoints

Source: `SMS_Backend` controllers (Spring Boot).
Total mappings in code: **61** = **59 real endpoints** + 2 leftover test routes.

## Access rules (from `SecurityConfig`)

| Route pattern | Who can call it | Role |
|---|---|---|
| `/auth/**` | Anyone (login only) | Public |
| `/admin/**`, `/api/admin/**` | Administrator | ADMIN |
| `/faculty/**` | Permanent and visiting faculty | TEACHER |
| `/student/**` | Enrolled students | STUDENT |
| Everything else (`/marks`, `/subject`, `/ca-marks`) | Any signed-in user | Authenticated |

## Summary

| Group | Endpoints |
|---|---|
| 1. Authentication | 3 |
| 2. Admin: students and batches | 7 |
| 3. Admin: faculty and credentials | 9 |
| 4. Admin: subjects, assignments, results, CA overview | 9 |
| 5. Faculty | 12 |
| 6. Student | 5 |
| 7. Shared (marks, subjects, CA upload) | 14 |
| **Real endpoints** | **59** |
| 8. Leftover test routes | 2 |
| **Total in code** | **61** |

---

## 1. Authentication (public): 3

| Method | Endpoint | Use |
|---|---|---|
| POST | `/auth/login` | Admin login; returns a JWT |
| POST | `/auth/student/login` | Student login; returns a JWT (inactive accounts are rejected) |
| POST | `/auth/teacher/login` | Faculty login; returns a JWT |

## 2. Admin: students and batches (ADMIN): 7

| Method | Endpoint | Use |
|---|---|---|
| POST | `/admin/students/upload` | Bulk-add students from an Excel file |
| POST | `/admin/students/university-identifiers/upload` | Add university roll and registration numbers from Excel |
| GET | `/admin/students` | Student list for the admin page (password hashes excluded) |
| PUT | `/admin/students/{studentId}/deactivate` | Deactivate one student |
| PUT | `/admin/students/promote-batch` | Move a whole batch to the next semester |
| PUT | `/admin/students/deactivate-batch` | Deactivate a completed batch (final semester) |
| PUT | `/admin/password` | Admin changes their own password |

## 3. Admin: faculty and credentials (ADMIN): 9

| Method | Endpoint | Use |
|---|---|---|
| POST | `/admin/faculty/regular/upload` | Bulk-add regular faculty from Excel |
| POST | `/admin/faculty/regular/deactivate` | Bulk-deactivate regular faculty from Excel |
| PUT | `/admin/faculty/regular/{teacherId}/deactivate` | Deactivate one regular faculty member |
| POST | `/admin/faculty/visiting` | Add a visiting faculty member |
| GET | `/admin/faculty` | List all faculty (active and inactive) |
| GET | `/admin/faculty/{teacherId}` | Get one faculty member |
| PUT | `/admin/faculty/visiting/{teacherId}` | Update a visiting faculty member |
| PUT | `/admin/faculty/visiting/{teacherId}/deactivate` | Deactivate a visiting faculty member |
| POST | `/admin/teacher-credentials` | Create login credentials for a teacher |

## 4. Admin: subjects, assignments, results, CA overview (ADMIN): 9

| Method | Endpoint | Use |
|---|---|---|
| POST | `/admin/subjects/upload` | Add subjects from Excel |
| POST | `/admin/subjects/update-upload` | Update existing subjects from Excel |
| POST | `/admin/subjects/deactivate-upload` | Deactivate subjects from Excel |
| POST | `/api/admin/upload/assignments` | Upload teacher-to-subject assignments from Excel |
| GET | `/api/admin/upload/assignments` | List active teacher-subject assignments |
| POST | `/admin/results/upload` | Upload semester results from Excel (validated, then saved in one transaction) |
| GET | `/admin/results` | List all semester results |
| GET | `/admin/results/{studentId}` | Results for one student |
| GET | `/admin/ca-marks/semester/{semesterId}` | CA marks overview by semester (optional `?courseId=`) |

## 5. Faculty (TEACHER): 12

| Method | Endpoint | Use |
|---|---|---|
| GET | `/faculty/profile` | View own profile |
| PUT | `/faculty/profile` | Update own profile |
| PUT | `/faculty/password` | Change own password |
| GET | `/faculty/ca-marks/assignments` | Subjects assigned to the logged-in teacher |
| GET | `/faculty/ca-marks/subject/{subjectId}/students` | Student roster for an assigned subject (needs `sessionId`, `semesterId`) |
| POST | `/faculty/ca-marks/upload` | Upload CA marks by Excel (teacher ID is taken from the JWT) |
| GET | `/faculty/ca-marks/semester/{semesterId}` | CA marks for a semester (optional `?courseId=`) |
| GET | `/faculty/students` | List students |
| GET | `/faculty/students/{studentId}/ca-marks` | CA marks of one student |
| GET | `/faculty/ca-marks` | CA marks of all students |
| GET | `/faculty/results` | Semester results |
| GET | `/faculty/results/{studentId}` | Results of one student |

## 6. Student (STUDENT): 5

| Method | Endpoint | Use |
|---|---|---|
| GET | `/student/profile` | View own profile |
| PUT | `/student/profile` | Edit contact and family details |
| PUT | `/student/password` | Change password (forced on first login) |
| GET | `/student/ca-marks` | Own CA marks by subject |
| GET | `/student/results` | Own semester results and SGPA |

## 7. Shared, any signed-in user: 14

| Method | Endpoint | Use |
|---|---|---|
| POST | `/ca-marks/upload/{semesterId}` | Older CA marks Excel upload (code comment says teachers only) |
| POST | `/marks` | Create a marks record |
| GET | `/marks` | List all marks |
| GET | `/marks/{marksId}` | Get one marks record |
| PUT | `/marks/{marksId}` | Update a marks record |
| DELETE | `/marks/{marksId}` | Delete a marks record |
| POST | `/marks/upload` | Import marks from Excel (`studentId`, `subjectId`, `marks`) |
| POST | `/subject` | Create a subject |
| GET | `/subject` | List subjects |
| GET | `/subject/{subjectId}` | Get one subject |
| PUT | `/subject/{subjectId}` | Update a subject |
| DELETE | `/subject/{subjectId}` | Delete a subject |
| GET | `/subject/course/{courseId}/semester-wise` | Subjects of a course grouped by semester |
| GET | `/subject/course/{courseId}/semester/{semesterId}` | Subjects of a course for one semester |

## 8. Leftover test routes (remove before submission): 2

| Method | Endpoint | Use |
|---|---|---|
| GET | `/test-env` | Environment check |
| GET | `/git-test-friend1` | Git test |

---

## Notes

- `/marks`, `/subject` and `/ca-marks/upload/{semesterId}` only require a signed-in user, so a student token can call them. Add role rules in `SecurityConfig` if that is not intended.
- Controllers: 18 in code, 16 real plus the 2 test controllers (`EnvTestController`, `GitTestController1`).
