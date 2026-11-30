# 🌐 Student Management System — API Endpoint Reference

> **Base URL:** `http://localhost:8080`
> All paths below are relative to the base URL. Replace example IDs such as `MCA2026001`, `MCA2026007`, `SEM1`, and `MCAN-103` with real IDs when testing other records.

---

## 📑 Table of Contents

1. [Authentication](#-authentication)
2. [Admin — Student & Faculty](#-admin--student--faculty)
3. [Admin — Password](#-admin--password)
4. [CA Marks (Teacher Upload)](#-ca-marks-teacher-upload)
5. [Teacher — Student Details & Marks](#-teacher--student-details--marks)
6. [Teacher — Profile Management](#-teacher--profile-management)
7. [Marks Management](#-marks-management)
8. [Student](#-student)
9. [Subject Management](#-subject-management)
10. [Testing & Development](#-testing--development)
11. [Admin — Student Lifecycle](#-admin--student-lifecycle)
12. [Admin — Teacher–Subject Assignment](#-admin--teachersubject-assignment)
13. [Semester Results](#-semester-results)

---

## 🔐 Authentication

| Method | Endpoint | Description |
|:------:|----------|-------------|
| `POST` | `/auth/login` | Admin login |
| `POST` | `/auth/student/login` | Student login |
| `POST` | `/auth/teacher/login` | Faculty login |

---

## 👥 Admin — Student & Faculty

| Method | Endpoint | Description |
|:------:|----------|-------------|
| `POST` | `/admin/students/upload` | Upload students |
| `GET` | `/admin/students` | List students |
| `POST` | `/admin/faculty/regular/upload` | Upload regular faculty |
| `POST` | `/admin/faculty/regular/deactivate` | Deactivate regular faculty |
| `PUT` | `/admin/faculty/regular/{teacherId}/deactivate` | Deactivate a regular faculty member by ID |
| `POST` | `/admin/faculty/visiting` | Add visiting faculty |
| `GET` | `/admin/faculty` | List faculty |
| `GET` | `/admin/faculty/{teacherId}` | Get a faculty member by ID |
| `PUT` | `/admin/faculty/visiting/{teacherId}` | Update visiting faculty |
| `PUT` | `/admin/faculty/visiting/{teacherId}/deactivate` | Deactivate visiting faculty |
| `POST` | `/admin/teacher-credentials` | Create teacher credentials |

---

## 🔑 Admin — Password

| Method | Endpoint | Description |
|:------:|----------|-------------|
| `PUT` | `/admin/password` | Change admin password |

---

## 📝 CA Marks (Teacher Upload)

| Method | Endpoint | Description |
|:------:|----------|-------------|
| `POST` | `/ca-marks/upload/{semesterId}` | CA marks uploaded by a teacher |

---

## 🧑‍🏫 Teacher — Student Details & Marks

| Method | Endpoint | Description |
|:------:|----------|-------------|
| `GET` | `/faculty/students` | View student details |
| `GET` | `/faculty/ca-marks` | View CA marks |
| `GET` | `/faculty/students/MCA2026001/ca-marks` | View CA marks for a specific student |
| `GET` | `/faculty/ca-marks/semester/SEM1` | View CA marks by semester |

---

## 🪪 Teacher — Profile Management

| Method | Endpoint | Description | Added |
|:------:|----------|-------------|-------|
| `GET` | `/faculty/profile` | Get the logged-in teacher's profile | 08/11/2026, 11:36 AM IST |
| `PUT` | `/faculty/profile` | Update the logged-in teacher's profile | 08/11/2026, 11:36 AM IST |
| `PUT` | `/faculty/password` | Change the logged-in teacher's password | 08/11/2026, 11:36 AM IST |

> 🔒 **Authentication:** These teacher profile and password endpoints require the logged-in teacher's JWT token.
> In Thunder Client, add the header:
>
> ```http
> Authorization: Bearer YOUR_TEACHER_TOKEN
> ```

---

## 📊 Marks Management

| Method | Endpoint | Description |
|:------:|----------|-------------|
| `POST` | `/marks` | Create marks |
| `GET` | `/marks` | List marks |
| `GET` | `/marks/{marksId}` | Get marks by ID |
| `PUT` | `/marks/{marksId}` | Update marks |
| `DELETE` | `/marks/{marksId}` | Delete marks |
| `POST` | `/marks/upload` | Upload marks |

---

## 🎓 Student

| Method | Endpoint | Description |
|:------:|----------|-------------|
| `GET` | `/student/profile` | View own profile |
| `PUT` | `/student/profile` | Update own profile |
| `PUT` | `/student/password` | Change own password |
| `GET` | `/student/ca-marks` | View own CA marks |

---

## 📚 Subject Management

| Method | Endpoint | Description |
|:------:|----------|-------------|
| `POST` | `/admin/subjects/upload` | Upload subjects (XLSX) |
| `GET` | `/subject` | List subjects |
| `GET` | `/subject/MCAN-103` | Get a subject by ID |
| `GET` | `/subject/course/MCA/semester-wise` | Subjects for a course, grouped by semester |
| `POST` | `/admin/subjects/update-upload` | Update subjects via upload |
| `POST` | `/admin/subjects/deactivate-upload` | Deactivate subjects via upload |
| `DELETE` | `/subject/MCAN-101` | Delete a subject without an XLSX file |

---

## 🧪 Testing & Development

| Method | Endpoint |
|:------:|----------|
| `GET` | `/test-env` |
| `GET` | `/git-test-friend1` |

---

## 🔄 Admin — Student Lifecycle

> 🔒 All endpoints in this section use the **Admin's JWT token**.

| Method | Endpoint | Description |
|:------:|----------|-------------|
| `PUT` | `/admin/students/MCA2026007/deactivate` | Deactivate a single student |
| `POST` | `/admin/students/university-identifiers/upload` | Upload the University Roll & Registration No. Excel file |
| `PUT` | `/admin/students/promote-batch` | Batch promotion |
| `PUT` | `/admin/students/deactivate-batch` | Batch deactivation |

---

## 🧩 Admin — Teacher–Subject Assignment

> 🔒 Uses the **Admin's JWT token**.

| Method | Endpoint | Description |
|:------:|----------|-------------|
| `POST` | `/api/admin/upload/assignments` | Upload teacher–subject assignments |
| `GET` | `/api/admin/upload/assignments` | View assignments |

---

## 🏁 Semester Results

### 📤 Upload Semester Marks via Excel (Admin)

> 🔒 Requires an admin login to obtain the JWT bearer token.

```http
POST http://localhost:8080/admin/results/upload
Authorization: Bearer YOUR_ADMIN_JWT_TOKEN
```

**Body → `form-data`:**

| Key | Type | Value |
|-----|:----:|-------|
| `file` (lowercase) | File | Semester result Excel file |

### 🎓 Student — Fetch Own Result

> 📝 *Parambrata · 28/11/26, 11:17 AM*

```http
GET http://localhost:8080/student/results
```

Log in as any student first, then authorize the request:

| Tab | Setting | Value |
|-----|---------|-------|
| **Authorization** | Type | `Bearer Token` |
| **Authorization** | Token | Paste the JWT received after student login |
| **Headers** | `Authorization` | `Bearer YOUR_JWT_TOKEN` |

### 🧑‍🏫 Teacher / Faculty — Result View

> 📝 *Priyanshu · 28/11/26, 02:00 PM*

| Method | Endpoint | Description |
|:------:|----------|-------------|
| `GET` | `/faculty/results/{studentId}` | Individual student result |
| `GET` | `/faculty/results` | All students' results |

### 🛡️ Admin — Result View

> 📝 *Priyanshu · 28/11/26, 04:50 PM*

| Method | Endpoint | Description |
|:------:|----------|-------------|
| `GET` | `/admin/results/{studentId}` | Individual student result |
| `GET` | `/admin/results` | All students' results |
