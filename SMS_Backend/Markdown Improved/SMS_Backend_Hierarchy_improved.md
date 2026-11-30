# 🏛️ Student Management System — Backend Hierarchy & Change Log

> Backend structure, API test payloads, and a running log of changes made by the team.
> **Contributors:** Priyanshu · Debastab · Parambrata

---

## 📑 Table of Contents

1. [Project Hierarchy](#-project-hierarchy)
2. [Repository](#-repository)
3. [Admin Credentials](#-admin-credentials)
4. [Change Log](#-change-log)

---

## 🌳 Project Hierarchy

```text
src/main/java/com/yourproject/studentmanagement/
│
├── StudentManagementApplication.java
│
├── config/
│   ├── SecurityConfig.java
│   ├── JwtConfig.java
│   └── RestClientConfig.java
│
├── controller/
│   ├── AuthController.java
│   ├── AdminController.java
│   ├── FacultyController.java
│   ├── StudentController.java
│   │
│   └── FacultyCaMarksController.java       ← YOUR OCR entry point
│
├── service/
│   ├── AuthService.java
│   ├── AdminService.java
│   ├── FacultyService.java
│   ├── StudentService.java
│   │
│   ├── CaMarksOcrService.java              ← YOUR service interface
│   │
│   └── impl/
│       ├── AuthServiceImpl.java
│       ├── AdminServiceImpl.java
│       ├── FacultyServiceImpl.java
│       ├── StudentServiceImpl.java
│       │
│       └── CaMarksOcrServiceImpl.java      ← YOUR implementation
│
├── dao/
│   ├── StudentDao.java
│   ├── FacultyDao.java
│   ├── MarksDao.java
│   ├── SubjectDao.java
│   │
│   ├── CaMarksOcrDao.java                  ← OCR staging data
│   │
│   └── impl/
│       ├── StudentDaoImpl.java
│       ├── FacultyDaoImpl.java
│       ├── MarksDaoImpl.java
│       ├── SubjectDaoImpl.java
│       │
│       └── CaMarksOcrDaoImpl.java
│
├── model/
│   ├── Student.java
│   ├── Faculty.java
│   ├── Subject.java
│   ├── Marks.java
│   │
│   └── CaMarksOcrResult.java               ← OCR result/staging model
│
├── dto/
│   ├── request/
│   │   ├── LoginRequest.java
│   │   └── CaMarksOcrRequest.java
│   │
│   └── response/
│       ├── LoginResponse.java
│       ├── CaMarksOcrResponse.java
│       └── ApiResponse.java
│
├── client/
│   └── OcrMicroserviceClient.java          ← Calls Python service
│
├── exception/
│   ├── GlobalExceptionHandler.java
│   ├── OcrServiceException.java
│   └── FileValidationException.java
│
└── util/
    ├── FileValidator.java
    └── JwtUtil.java
```

> ℹ️ The change-log entries below use the live package layout `src/main/java/com/example/demo/` (with `Controller`, `daoimpl`, and `serviceimpl` packages), which differs from the planned tree above.

---

## 🔗 Repository

**GitHub:** <https://github.com/Debastab0-2107/Student-Management_System>

---

## 🔑 Admin Credentials

> ⚠️ **Development/testing only.** Do not commit real credentials to a public repository.

**Login body:**

```json
{
    "username": "admin",
    "password": "admin123"
}
```

---

# 📜 Change Log

---

## 🧑‍🏫 Faculty Management

### Update `FacultyServiceImpl.java`

> 📝 *Priyanshu*

Modified the `update()` method of `FacultyServiceImpl.java` to support uploading faculty records through the admin's JWT token.

---

### Faculty [Regular] — Upload (.xlsx) via Admin JWT

> 📝 *Priyanshu*

```http
POST http://localhost:8080/admin/faculty/regular/upload
```

---

### Faculty [Regular] — De-Activation via Admin JWT

> 📝 *Priyanshu*

```http
PUT http://localhost:8080/admin/faculty/regular/TEST_RF_2026_001/deactivate
```

**JSON response:**

```json
{
    "teacherId": "TEST_RF_2026_001",
    "status": false,
    "message": "Regular faculty deactivated successfully"
}
```

---

### Update `AdminService.java` and `AdminServiceImpl.java`

> 📝 *Priyanshu*

Add the method in the interface, then implement `deactivateRegularFacultyById()`.

### Add `deactivateRegularFacultyById` in `AdminController.java`

> 📝 *Priyanshu*

---

### Faculty [Visiting] — Upload via Admin JWT

> 📝 *Priyanshu*

```http
POST http://localhost:8080/admin/faculty/visiting
```

**Body →** `raw` → `JSON`, containing `teacherId`, `name`, `phoneNumber`, and `deptId`.

```json
{
  "teacherId": "TEST_VF_2026_003",
  "name": "Test Visiting Faculty One",
  "phoneNumber": "9000002003",
  "facultyType": "VISITING",
  "deptId": "MCA",
  "status": true
}
```

---

### Faculty [Visiting] — De-Activation via Admin JWT

> 📝 *Priyanshu*

```http
PUT http://localhost:8080/admin/faculty/visiting/TEST_VF_2026_004/deactivate
```

---

### ⚠️ Important: New Regular Faculty Insertion Rule

> 📝 *Priyanshu*

When a new faculty member arrives as a **regular** one and is added to the existing `.xlsx` sheet, their record must be placed in the **1st row**.

> ❌ Do **not** put it at the last row or in the middle when uploading it through the JSON request.

---

### Find Active Teachers

> 📝 *Priyanshu*

```sql
USE mca_student_management;
SELECT teacher_id, name, faculty_type, status FROM faculty WHERE status = 1;
```

---

### Add the Missing Teacher-Credentials Endpoint

> 📝 *Priyanshu*

Implement `TeacherCredentialController.java`.

### Teacher Credentials via Admin JWT

> 📝 *Priyanshu*

```http
POST http://localhost:8080/admin/teacher-credentials
```

```json
{
  "teacherId": "TEST_RF_2026_002",
  "initialPassword": "teacher@2026"
}
```

### Add Teacher Authorization File in Controller Package

> 📝 *Priyanshu*

```text
com.example.demo.Controller.TeacherAuthController.java
```

### Teacher Login

> 📝 *Priyanshu*

```http
POST http://localhost:8080/auth/teacher/login
```

```json
{
  "teacherId": "TEST_RF_2026_002",
  "password": "teacher@2026"
}
```

---

### Faculty Extra Fields — Alternate Phone, Email, Educational Details

> 📝 *Debastab · 08/11/26, 10:59 AM*

| Type | File path | Change |
|------|-----------|--------|
| Modified | `src/main/java/com/example/demo/model/Faculty.java` | — |
| Modified | `src/main/resources/Faculty.hbm.xml` | — |
| Modified | `src/main/java/com/example/demo/dao/FacultyDao.java` | `updateprofile()` method added |
| Modified | `src/main/java/com/example/demo/daoimpl/FacultyDaoImpl.java` | `updateprofile()` method added |
| Modified | `src/main/java/com/example/demo/service/FacultyService.java` | `updateProfile()` method added |
| Modified | `src/main/java/com/example/demo/serviceimpl/FacultyServiceImpl.java` | `updateProfile()` method added |
| ✅ Created | `src/main/java/com/example/demo/Controller/TeacherProfileController.java` | — |
| ✅ Created | `src/main/java/com/example/demo/Controller/TeacherCredentialController.java` | — |

---

### Direct Credential Entry of Faculty

> 📝 *Debastab · 10/11/26, 10:59 AM*

| File path | Change |
|-----------|--------|
| `src/main/java/com/example/demo/dao/FacultyDao.java` | Added method `Faculty saveWithCredentials()` |
| `src/main/java/com/example/demo/daoimpl/FacultyDaoImpl.java` | Added method `Faculty saveWithCredentials()` |
| `src/main/java/com/example/demo/serviceimpl/FacultyServiceImpl.java` | Updated |

---

### Profile Update for an Individual Faculty Member

> 📝 *Priyanshu · 10/11/26, 04:31 PM*

```json
{
    "teacherId": "TEST_RF_2026_004",
    "name": "Test Regular Faculty Four",
    "phoneNumber": "9000001004",
    "alternatePhoneNumber": "7984568295",
    "email": "teacher@example.com",
    "educationalDetails": "MCA, PhD",
    "facultyType": "REGULAR"
}
```

---

## 📊 Marks & CA Marks

### Marks Upload for Each Student via Admin Token

> 📝 *Priyanshu · 20/10/2026*

```http
POST http://localhost:8080/marks
```

```json
{
    "marksId": "TEST_MARKS_001",
    "studentId": "MCA2026001",
    "subjectId": "MCAN-101",
    "marks": 85.0
}
```

### Marks Review

> 📝 *Priyanshu*

```http
GET http://localhost:8080/marks/TEST_MARKS_001
```

### Code Changes for Marks

> 📝 *Priyanshu*

**POST handler addition in `MarksController.java`.**

**Update `SecurityConfig.java`:** add the annotation `@EnableMethodSecurity`.

**Set `marksId` in `MarksController.java`:**

```java
marks.setMarksId(java.util.UUID.randomUUID().toString());
```

---

### Teacher Uploads Marks via JWT Login Token (.xlsx)

> 📝 *Priyanshu*

| Key | Type | Value |
|-----|:----:|-------|
| `file` | File | `.xlsx` file |
| `semesterId` | Text | Real semester ID |

---

### Student Successfully Viewed CA Marks

Sample response:

```json
[
    {
        "marksId": "TEST_MARKS_001",
        "subjectId": "MCAN-101",
        "totalMarks": 24.50,
        "sem": "SEM1",
        "caNo": 1
    }
]
```

---

### Faculty Can View a Student's CA Marks Semester-Wise and Subject-Wise

> 📝 *Priyanshu · 07/11/26, 03:45 AM*

1. `FacultyStudentController.java`
2. `CAMarksDao.java`
3. `CAMarksDaoImpl.java`
4. `CAMarksService.java`
5. `CAMarksServiceImpl.java`
6. `FacultyCAMarksController.java`

---

### Only One CA — No CA Classifications (CA1, CA2…)

> 📝 *Priyanshu · 07/11/26, 04:30 AM*

```text
src/main/java/com/example/demo/model/CAMarks.java
src/main/resources/CAMarks.hbm.xml
src/main/java/com/example/demo/dao/CAMarksDao.java
src/main/java/com/example/demo/daoimpl/CAMarksDaoImpl.java
src/main/java/com/example/demo/service/CAMarksService.java
src/main/java/com/example/demo/serviceimpl/CAMarksServiceImpl.java
src/main/java/com/example/demo/Controller/CAMarksController.java
src/main/java/com/example/demo/Controller/FacultyStudentController.java
src/main/java/com/example/demo/Controller/FacultyCAMarksController.java
src/main/java/com/example/demo/Controller/StudentController.java
```

---

## 🔐 Admin Password

### New Table for Admin Password Changes

> 📝 *Priyanshu · 02/11/26*

Select **Bearer Token**, then paste the token obtained after Admin login.

### Admin Password Changing

> 📝 *Priyanshu · 02/11/26*

```json
{
    "currentPassword": "admin_current_password",
    "newPassword": "admin_new_password"
}
```

### Admin New Password

> 📝 *Priyanshu · 02/11/26*

> ⚠️ **Development/testing only.**

| Field | Value |
|-------|-------|
| Username | `admin` |
| Old password | `admin123` |
| New password | `admin456` |

---

## 🎓 Student De-Activation & Listing

### Updated Classes for Student De-Activation

- `Student.java`
- `Student.hbm.xml`
- `StudentDao.java`
- `StudentDaoImpl.java`
- `StudentService.java`
- `StudentServiceImpl.java`
- `AdminService.java`
- `AdminServiceImpl.java`
- `AdminController.java`
- `AuthServiceImpl.java`
- `JwtAuthenticationFilter.java`
- **Create** a class `PasswordEncoderConfig` and **modify** `SecurityConfig.java`.

### `AdminController` Update — Student List & Semester ID in Frontend

> 📝 *Debastab · 02/11*

| Time | File | Change |
|------|------|--------|
| 7:08 PM | `AdminController.java` | Method `getAllStudents()` |
| 8:00 PM | `Student.java` | Added attribute `SemesterId` with getter and setter |
| 8:00 PM | `Student.hbm.xml` | Added a property (lines 101–106) |
| 8:00 PM | `StudentServiceImpl.java` | Added lines 141–147 |
| 8:00 PM | `StudentController.java` | Line 254 |

### Active/Inactive Field Added to Student Table

> 📝 *Priyanshu · 07/11/26, 02:55 AM*

`is_active` (`0`, `1`)

### Student Viewing List — Change

> 📝 *Debastab · 18/11/26, 10:10 PM*

Modified `getAllStudents()` in `SMS_Backend/src/main/java/com/example/demo/Controller/AdminController.java`.

### Frontend Value Response (University Roll & Registration)

> 📝 *Debastab · 14/11/26, 10:00 PM*

Updated `SMS_Backend/src/main/java/com/example/demo/Controller/StudentController.java` for the university roll and registration numbers.

### Student Login Body

> 📝 *Priyanshu · 10/11/26, 07:56 PM*

> ⚠️ **Development/testing only.**

```json
{
    "studentId": "MCA2026003",
    "password": "student@26"
}
```

---

## 📚 Subject Module

### Admin Subject Upload via `.xlsx` (Without Using Their Own JWT Token)

> 📝 *Priyanshu · 05/11/26, 03:36 AM*

1. Update `SubjectController.java` *(3 mappings added for 3 CRUD methods)*.
2. Make another Excel file containing subject details for upload.
3. Create `SubjectExcelRow.java`.
4. Create `SubjectExcelParser.java`.
5. Update `SubjectDao.java` and `SubjectDaoImpl.java`.
6. Update `SubjectService.java` and `SubjectServiceImpl.java`.
7. Update `AdminController.java`.

### Testing Subjects Uploaded via Admin JWT Token (Excel)

> 📝 *Priyanshu · 06/11/26, 02:50 AM*

1. Admin logs in.
2. Using their token, they can upload the subject (`.xlsx`) file to the existing `subject` DB table.

### Active/Inactive Field Added to Subject Table

`is_active` (`0`, `1`)

### Subject Module Updated

> 📝 *Priyanshu · 06/11/26, 03:50 AM*

1. `Subject.java`
2. `Subject.hbm.xml` *(update Hibernate mapping)*
3. `SubjectService.java`
4. `SubjectServiceImpl.java`
5. `SubjectController.java`
6. `AdminController.java`
7. `SubjectExcelParser.java`
8. `SubjectDao.java`
9. `SubjectDaoImpl.java`

### Subject CRUD (By Admin) — Integration Testing Done

> 📝 *Priyanshu · 06/11/26, 04:15 AM*

### Resolve Subject Model Class Problems

> 📝 *Priyanshu · 07/11/26, 01:00 PM*

- `SubjectDaoImpl.java`
- `SubjectController.java`
- `SubjectDao.java`

### Testing of the Above Fix

> 📝 *Priyanshu · 07/11/26, 03:00 PM*

Tested through URLs for checking de-activation and updating.

### Subject Changes

> 📝 *Debastab · 26/11/2026, 03:52 PM*

| File | Change |
|------|--------|
| `src/main/java/com/example/demo/dao/SubjectDao.java` | Added `reactive()` |
| `src/main/java/com/example/demo/daoimpl/SubjectDaoImpl.java` | Added `reactive()` |
| `src/main/java/com/example/demo/serviceimpl/SubjectServiceImpl.java` | Changed `createSubject()` |
| `src/main/java/com/example/demo/serviceimpl/SubjectServiceImpl.java` | Changed `importSubjectsFromExcel()` |

---

## 👩‍🏫 Faculty Student Details

### Faculty Can View All Student Details

1. Create `FacultyStudentResponse.java`
2. Create `FacultyStudentService.java`
3. Create `FacultyStudentServiceImpl.java`
4. Create `FacultyStudentController.java`
5. Update `SecurityConfig.java`

---

## 🔄 Batch Operations

### Batch Promotion

> 📝 *Priyanshu · 10/11/26, 06:52 PM*

1. Add the promotion request DTO class `BatchPromotionRequest.java`.
2. Update `StudentDao.java`
3. Update `StudentDaoImpl.java`
4. Update `StudentService.java`
5. Update `StudentServiceImpl.java`
6. Update `AdminService.java`
7. Update `AdminServiceImpl.java`
8. Update `AdminController.java`

**Required headers and body:**

```http
Content-Type: application/json
Authorization: Bearer YOUR_ADMIN_JWT_TOKEN
```

```json
{
    "sessionId": "2026-28",
    "courseId": "MCA",
    "currentSemesterId": "1"
}
```

> `currentSemesterId` can be `1`, `2`, `3` or `4`.

---

### Batch De-Activation

> 📝 *Priyanshu · 10/11/26, 08:48 PM*

1. Create the request DTO `BatchDeactivationRequest.java`.
2. Update `StudentService.java`
3. Update `StudentDao.java`
4. Update `StudentDaoImpl.java`
5. Update `StudentServiceImpl.java`
6. Update `AdminController.java`

### Batch De-Activation — JSON Body

> 📝 *Priyanshu · 10/11/26, 08:50 PM*

```http
Content-Type: application/json
Authorization: Bearer YOUR_ADMIN_JWT_TOKEN
```

```json
{
    "sessionId": "2026-28",
    "courseId": "MCA",
    "semesterId": "4"
}
```

---

## 🧩 Subject–Teacher Assignment

### New Table for Subject-Wise Teacher Assignment

> 📝 *Priyanshu · 14/11/26, 03:30 PM*

**Updated classes/files:**

- `CAMarksController.java`
- `SecurityConfig.java`
- `HibernateConfig.java`
- `SubjectTeacherAssignment.hbm.xml`

**New classes:**

- `SubjectTeacherAssignment.java`
- `SubjectTeacherAssignmentDao.java`
- `SubjectTeacherAssignmentDaoImpl.java`
- `SubjectTeacherAssignmentService.java`
- `SubjectTeacherAssignmentServiceImpl.java`
- `SubjectTeacherAssignmentController.java`

### Valid and Invalid `.xlsx` Sheets — Validation Check

> 📝 *Priyanshu · 14/11/26, 08:58 PM*

```text
../TestData/~$Valid_Teacher_CA_Marks_Upload.xlsx
../TextData/Invalid_Teacher_CA_Marks_Upload.xlsx
```

### Problem 1: Teacher Restricted to Assigned Subjects?

> 📝 *Priyanshu · 16/11/26, 12:41 PM*

A mismatched Excel teacher ID is rejected. However, that does not prove a teacher is restricted to their assigned subjects.

1. Modify `SubjectTeacherAssignmentDao.java`
2. Modify `SubjectTeacherAssignmentDaoImpl.java`
3. Modify `SubjectTeacherAssignmentServiceImpl.java`

### Tests to Run

> 📝 *Priyanshu · 16/11/26, 01:10 PM*

| # | Scenario |
|:-:|----------|
| 1 | Correct teacher, active assignment, correct semester |
| 2 | Correct teacher, unassigned subject |
| 3 | Correct teacher, deactivated assignment |
| 4 | Verify inactive faculty cannot upload marks |

### Problem 2: Verify Student Belongs to the Selected Semester

> 📝 *Priyanshu · 16/11/26, 05:55 PM*

### Problem 3: Verify Subject Belongs to the Selected Semester

> 📝 *Priyanshu · 16/11/26, 06:16 PM*

Applies to Problems 2 and 3:

1. Modify `dao/SubjectTeacherAssignmentDao.java`
2. Modify `daoimpl/SubjectTeacherAssignmentDaoImpl.java`
3. Modify `serviceimpl/SubjectTeacherAssignmentServiceImpl.java`

### Subject–Faculty Assignment Management: Excel-Based Assignment and UI-Based Update/Delete

> 📝 *Debastab · 19/11/26, 05:10 PM*

| Type | File | Change |
|------|------|--------|
| ✅ Created | `SMS_Backend/src/main/java/com/example/demo/dto/response/SubjectTeacherAssignmentResponse` | Class |
| Added | `SMS_Backend/src/main/java/com/example/demo/dao/SubjectTeacherAssignmentDao.java` | `getActiveAssignments()` |
| Added | `SMS_Backend/src/main/java/com/example/demo/daoimpl/SubjectTeacherAssignmentDaoImpl.java` | `getActiveAssignments()` |
| Added | `SMS_Backend/src/main/java/com/example/demo/service/SubjectTeacherAssignmentService.java` | `getActiveAssignments()` |
| Added | `SMS_Backend/src/main/java/com/example/demo/serviceimpl/SubjectTeacherAssignmentService.java` | `getActiveAssignments()` |
| Added | `SMS_Backend/src/main/java/com/example/demo/Controller/SubjectTeacherAssignmentController.java` | `getAssignments()` |

---

## 🏁 Semester Results

### Student Marks Upload via Excel Sheet

> 📝 *Parambrata · 22/11/2026, 03:52 PM*

**Spring Boot — create:**

| Class | Package |
|-------|---------|
| `MarksPolicy.java` | `util` |
| `SemesterResultExcelRow.java` | `dto.request` |
| `StudentSubjectResult.java` | `model` |
| `StudentSemesterResult.java` | `model` |
| `SemesterResultValidationException.java` | `exception` |
| `SemesterResultDao` *(interface)* | `dao` |
| `SemesterResultDaoImpl` | `daoimpl` |
| `SemesterResultExcelParser.java` | `util` |
| `SemesterResultService` *(interface)* | `service` |
| `SemesterResultServiceImpl` | `serviceimpl` |
| `SemesterResultAdminController` | `controller` |

**Update:** `GlobalExceptionHandler.java`

**Inside `/resource`, create:**

- `StudentSubjectResult.hbm.xml`
- `StudentSemesterResult.hbm.xml`

---

### Student Viewing Result

> 📝 *Debastab · 28/11/2026, 10:10 AM*

`StudentController()` updated.

### Each Student Can View Their Own Result

> 📝 *Parambrata · 28/11/26, 11:04 AM*

**Modify:**

- `StudentController.java`
- `SemesterResultService.java`
- `SemesterResultServiceImpl.java`
- `SemesterResultDao.java`
- `SemesterResultDaoImpl.java`

**Create new class** (`dto.response`): `StudentResultResponse.java`

### Admin & Faculty Update

> 📝 *Priyanshu · 28/11/26, 05:30 PM*

- `SemesterResultService.java`
- `SemesterResultServiceImpl.java` → `normalize()` method
- `SemesterResultDao.java`
- `SemesterResultDaoImpl.java`
- `FacultyStudentController.java`
- `SemesterResultAdminController.java`
