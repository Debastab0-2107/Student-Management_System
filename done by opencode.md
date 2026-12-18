# Done by OpenCode

## Branch / safety
- Worked on `experiment/origin-main` (based on latest `origin/main`).
- Did **not** work on `debastab-branch`.
- Did **not** execute any database-changing SQL. SQL was prepared, shown, and executed only after explicit user confirmation (user ran it in MySQL CLI).

## Task completed
Implemented a database-backed, Admin-only To-Do List feature (experimental) following existing SMS architecture and auth patterns.

## Key implementation details
- Ownership is derived from authenticated Spring Security context (`Authentication.getName()`), not frontend input.
- All backend To-Do operations are scoped by `admin_username` + `todo_id`.
- Used native Hibernate XML mapping pattern (no Spring Data JPA / no annotation entity mapping / no separate JDBC architecture).
- Preserved `hibernate.hbm2ddl.auto=none`, cookie JWT (`sms_token`), CSRF (`XSRF-TOKEN` / `X-XSRF-TOKEN`), and frontend Axios credential flow.

## Files changed/added
### Backend (new)
- `SMS_Backend/src/main/java/com/example/demo/model/AdminTodoTask.java`
- `SMS_Backend/src/main/resources/AdminTodoTask.hbm.xml`
- `SMS_Backend/src/main/java/com/example/demo/dao/AdminTodoTaskDao.java`
- `SMS_Backend/src/main/java/com/example/demo/daoimpl/AdminTodoTaskDaoImpl.java`
- `SMS_Backend/src/main/java/com/example/demo/service/AdminTodoTaskService.java`
- `SMS_Backend/src/main/java/com/example/demo/serviceimpl/AdminTodoTaskServiceImpl.java`
- `SMS_Backend/src/main/java/com/example/demo/Controller/AdminTodoController.java`
- `SMS_Backend/src/main/java/com/example/demo/dto/request/AdminTodoRequest.java`
- `SMS_Backend/src/main/java/com/example/demo/dto/request/AdminTodoStatusRequest.java`
- `SMS_Backend/src/main/java/com/example/demo/dto/response/AdminTodoResponse.java`

### Backend (modified)
- `SMS_Backend/src/main/java/com/example/demo/config/HibernateConfig.java` (registered `AdminTodoTask.hbm.xml`)
- `SMS_Backend/src/main/java/com/example/demo/exception/GlobalExceptionHandler.java` (added clear handlers for `IllegalArgumentException` / `AccessDeniedException`)

### Frontend (new/modified)
- `SMS_Frontend/src/pages/admin/AdminTodoList.jsx` (new admin To-Do page)
- `SMS_Frontend/src/App.jsx` (added `/admin/todo-list` route)
- `SMS_Frontend/src/pages/admin/AdminLayout.jsx` (added nav item)
- `SMS_Frontend/src/pages/admin/AdminDashboard.jsx` (added dashboard card)

### Docs (new/modified)
- `SMS_Backend/SQLQuery.md` (appended executed/confirmed Admin To-Do SQL)
- `SMS_Backend/URL.md` (appended Admin To-Do endpoints)
- `SMS_Backend/SMS_Backend_Hierarchy.md` (updated with Admin To-Do structure)
- `Admin_Todo_List.md` (feature doc)
- `done by opencode.md` (this report)

## Validation
- MySQL SQL execution: user confirmed success (table + indexes created; DESCRIBE/SHOW INDEX output provided).
- Backend compile: `.\mvnw -q -DskipTests compile` (SMS_Backend) — PASS.
- Frontend build: `npm run build` (SMS_Frontend) — PASS.

## Remaining manual smoke test (recommended)
- Start backend + frontend, login as admin, test create/list/edit/status-toggle/delete on "To-Do List" page and confirm tasks persist/reload correctly.

---

## 2026-03-15 (Faculty + Student To-Do List implementation, SQL NOT executed)

- Implemented Faculty + Student personal To-Do modules on experiment/origin-main (Admin To-Do kept intact).
- Ownership: faculty uses authenticated teacher_id (JWT subject / Authentication.getName(), TEACHER role; works for Permanent+Visiting). Student uses authenticated student_id. All DAO/service operations scoped by todo_id + owner id.
- Backend: native Hibernate XML models/mappings/DAO/service/controller/DTOs for faculty_todo_task and student_todo_task; mappings registered in HibernateConfig; no ddl-auto/security/JWT/CSRF changes.
- Frontend: FacultyTodoList.jsx + StudentTodoList.jsx with real APIs (CRUD, complete/reopen, search/filter/sort, summary). Routes: /faculty/permanent/todo-list, /faculty/visiting/todo-list, /student/todo-list. Nav: faculty dashboard card + student sidebar item.
- SQL prepared ONLY (not executed): added faculty_todo_task + student_todo_task CREATE/INDEX/FK/verification blocks to SMS_Backend/SQLQuery.md (plus optional commented admin completed_at ALTER).
- Docs updated: SQLQuery.md, URL.md, SMS_Backend_Hierarchy.md, Faculty_Todo_List.md, Student_Todo_List.md, done by opencode.md.
- Validation: backend compile PASS (mvnw -q -DskipTests compile). Frontend build PASS (npm run build).
- Remaining manual: run SQL in MySQL, then smoke-test both roles (including cross-user/role access denial).

## 2026-03-15 (User-confirmed manual SQL execution)
- User manually executed the Faculty/Student To-Do SQL in MySQL (output provided).
- Confirmed: aculty_todo_task and student_todo_task created successfully with expected columns (including completed_at), FK to faculty.teacher_id / student.student_id (utf8mb4_unicode_ci), status/priority CHECKs, and owner-scoped indexes. DESCRIBE/SHOW INDEX/SHOW CREATE outputs match the backend Hibernate mappings and service expectations.
- No DB-changing SQL was executed by the agent. Remaining: runtime smoke test (permanent+visiting faculty and student CRUD/complete/reopen/filter/search/sort, persistence, cross-user isolation, role access).

---

## Detailed class/file-level change log (Faculty + Student To-Do, 2026-03-15)

### Backend — NEW classes/resources (Faculty To-Do)
- SMS_Backend/src/main/java/com/example/demo/model/FacultyTodoTask.java
  - New Hibernate model (POJO) for aculty_todo_task. Fields: 	odoId, 	eacherId (owner), 	itle, description, priority, status, dueDate, completedAt, createdAt, updatedAt + getters/setters.
- SMS_Backend/src/main/resources/FacultyTodoTask.hbm.xml
  - New native Hibernate XML mapping for FacultyTodoTask -> aculty_todo_task (identity 	odo_id, owner 	eacher_id, LocalDate/LocalDateTime types, completed_at mapped).
- SMS_Backend/src/main/java/com/example/demo/dao/FacultyTodoTaskDao.java
  - New DAO interface. Owner-scoped methods: save, findByIdAndTeacherId, findAllByTeacherId(filters/search/sort), countByTeacherId, countByTeacherIdAndStatus, update, deleteByIdAndTeacherId.
- SMS_Backend/src/main/java/com/example/demo/daoimpl/FacultyTodoTaskDaoImpl.java
  - New DAO impl using SessionFactory/HQL (native Hibernate). All reads/writes scoped by 	eacher_id (+ 	odo_id where applicable). Supports status/priority/search/sort and summary counts.
- SMS_Backend/src/main/java/com/example/demo/dto/request/FacultyTodoRequest.java
  - New request DTO (	itle, description, priority, status, dueDate).
- SMS_Backend/src/main/java/com/example/demo/dto/response/FacultyTodoResponse.java
  - New response DTO (includes 	odoId, task fields, completedAt, timestamps; no owner id exposed).
- SMS_Backend/src/main/java/com/example/demo/dto/response/FacultyTodoSummaryResponse.java
  - New summary DTO (	otal, pending, inProgress, completed).
- SMS_Backend/src/main/java/com/example/demo/service/FacultyTodoTaskService.java
  - New service interface for faculty todo CRUD/status/summary operations.
- SMS_Backend/src/main/java/com/example/demo/serviceimpl/FacultyTodoTaskServiceImpl.java
  - New service impl. Validates input (title required/max 255, description max 5000, date format), normalizes status/priority/sort, defaults PENDING/MEDIUM, sets timestamps/completedAt rules (complete sets completedAt, reopen clears), enforces owner via DAO lookups, throws IllegalArgumentException for not found/validation.
- SMS_Backend/src/main/java/com/example/demo/Controller/FacultyTodoController.java
  - New REST controller at /faculty/todos. Uses Authentication.getName() as authenticated 	eacher_id owner (works for Permanent + Visiting faculty). Endpoints: list (filters/sort/q), summary, get, create, update, complete, reopen, delete.

### Backend — NEW classes/resources (Student To-Do)
- SMS_Backend/src/main/java/com/example/demo/model/StudentTodoTask.java
  - New Hibernate model for student_todo_task (owner studentId + same task fields/completedAt/timestamps).
- SMS_Backend/src/main/resources/StudentTodoTask.hbm.xml
  - New native Hibernate XML mapping for StudentTodoTask -> student_todo_task (owner student_id).
- SMS_Backend/src/main/java/com/example/demo/dao/StudentTodoTaskDao.java
  - New owner-scoped DAO interface (by studentId).
- SMS_Backend/src/main/java/com/example/demo/daoimpl/StudentTodoTaskDaoImpl.java
  - New Hibernate SessionFactory/HQL DAO impl; all queries scoped by student_id (+ 	odo_id).
- SMS_Backend/src/main/java/com/example/demo/dto/request/StudentTodoRequest.java
  - New request DTO.
- SMS_Backend/src/main/java/com/example/demo/dto/response/StudentTodoResponse.java
  - New response DTO.
- SMS_Backend/src/main/java/com/example/demo/dto/response/StudentTodoSummaryResponse.java
  - New summary DTO.
- SMS_Backend/src/main/java/com/example/demo/service/StudentTodoTaskService.java
  - New service interface.
- SMS_Backend/src/main/java/com/example/demo/serviceimpl/StudentTodoTaskServiceImpl.java
  - New service impl (same validation/status/timestamp rules; owner = authenticated student_id).
- SMS_Backend/src/main/java/com/example/demo/Controller/StudentTodoController.java
  - New REST controller at /student/todos using Authentication.getName() as authenticated student_id.

### Backend — MODIFIED classes
- SMS_Backend/src/main/java/com/example/demo/config/HibernateConfig.java
  - Registered new mappings: FacultyTodoTask.hbm.xml and StudentTodoTask.hbm.xml.
  - No other config/security/ddl-auto changes (hibernate.hbm2ddl.auto=none preserved).

### Backend — NOT changed (intentionally preserved)
- AdminTodoTask model/mapping/DAO/service/controller/DTOs and Admin To-Do behavior were kept intact (used only as reference).
- SecurityConfig.java, JWT filter/util, CORS/CSRF config, auth controllers/services, student/faculty profile controllers unchanged.
- No pom.xml / build config changes.

### Frontend — NEW files
- SMS_Frontend/src/pages/faculty/FacultyTodoList.jsx
  - New faculty personal To-Do page (used by both Permanent and Visiting routes). Real API integration via shared pi (Axios, withCredentials+CSRF). Supports load/list, summary cards, create/edit, complete/reopen, delete, search/filter/sort, loading/error/empty states. Uses authenticated backend ownership (no owner sent).
- SMS_Frontend/src/pages/student/StudentTodoList.jsx
  - New student personal To-Do page (same UX/behavior) wired to /student/todos APIs.

### Frontend — MODIFIED files
- SMS_Frontend/src/App.jsx
  - Added imports for FacultyTodoList and StudentTodoList.
  - Added protected routes: /faculty/permanent/todo-list (TEACHER+PERMANENT), /faculty/visiting/todo-list (TEACHER+VISITING), /student/todo-list (STUDENT, inside StudentLayout).
- SMS_Frontend/src/pages/faculty/FacultyDashboard.jsx
  - Added CheckSquare icon import.
  - Added "To-Do List" service card (available to both faculty types).
  - Updated vailableCount (6/4 -> 7/5).
  - Updated openService() to navigate 	odo -> ${facultyBase}/todo-list (fix for card click not opening).
- SMS_Frontend/src/components/layout/Sidebar.jsx
  - Added ListTodo icon import.
  - Added student nav item: To-Do List -> /student/todo-list.
  - Bug fix during verification: missing ListTodo import caused runtime ReferenceError/white screen; fixed by adding the import.

### SQL / Docs — MODIFIED or ADDED
- SMS_Backend/SQLQuery.md
  - Appended manual-run Faculty/Student To-Do SQL section (pre-checks, create tables, indexes, FKs, post-checks, optional admin completed_at note). Reformatted for clarity with date/time stamp and STEP labels after user request. (No SQL executed by agent.)
- SMS_Backend/URL.md
  - Added Faculty and Student To-Do endpoint sections with ownership/auth notes.
- SMS_Backend/SMS_Backend_Hierarchy.md
  - Added new todo controllers/DAOs/DTOs/models/services/serviceimpls/HBM mappings.
- Faculty_Todo_List.md (new)
  - Feature/module documentation for faculty todo (ownership, API, DB, UI, validation, manual verification).
- Student_Todo_List.md (new)
  - Feature/module documentation for student todo.
- done by opencode.md
  - Updated with implementation/SQL/validation status and this detailed class/file-level log.

### Validation (executed)
- Backend: cd SMS_Backend && .\mvnw -q -DskipTests compile — PASS.
- Frontend: cd SMS_Frontend && npm run build — PASS (after JSX/route/import fixes).

### Manual / user-confirmed (not executed by agent)
- User manually executed Faculty/Student To-Do SQL in MySQL CLI; DESCRIBE/SHOW INDEX/SHOW CREATE outputs confirmed tables/FKs/indexes/checks.
- Remaining manual smoke test: runtime CRUD/complete/reopen/filter/search/sort/persistence + cross-user/role access checks in running app.

---

## 2026-12-18, 01:46pm — Student Forgot Password (email reset link, frontend integration)

### Branch / safety
- Worked on a fresh `experiment/next-task` created from local `debastab-branch` at `29d62e4`.
- No merge into `debastab-branch` and no push were performed.
- The existing `student_password_reset_tokens` table was reused only. No CREATE/ALTER/DROP/INSERT SQL was executed by the agent.
- Backend was inspected only. No backend file was modified.

### What was inspected first
- `StudentPasswordResetController.java`: confirmed paths `/auth/student/forgot-password` and `/auth/student/reset-password`.
- `StudentForgotPasswordRequest.java`: fields `studentId`, `email`.
- `StudentResetPasswordRequest.java`: fields `token`, `newPassword`.
- `StudentPasswordResetServiceImpl.java`: pair verification, 15-minute token, SHA-256 hash, single-use consumption, BCrypt update, token-version increment.
- `StudentEmailServiceImpl.java` + `application.properties`: `JavaMailSender`, configured sender, reset link built from `app.frontend.student-reset-password-url`.
- `SecurityConfig.java`: both reset endpoints are `permitAll()`; CSRF remains enabled.
- `GlobalExceptionHandler.java`: generic 500 response; no stack trace is sent to the browser.
- Frontend `StudentLogin.jsx`, `ForgotPassword.jsx`, `VerifyOtp.jsx`, `App.jsx`, `api.js`, `auth.js`, and `AdminChangePassword.jsx` (password rules).
- Confirmed reset URL default: `http://localhost:5173/student/reset-password`; `.env` has no `STUDENT_RESET_PASSWORD_URL` override.

### Frontend — created
- `SMS_Frontend/src/pages/auth/StudentForgotPassword.jsx`
  - Dedicated Student page with Student ID + registered email fields.
  - Client validation, trimming, loading/disabled state, generic success message, retry/back navigation, friendly errors.
- `SMS_Frontend/src/pages/auth/ResetPassword.jsx`
  - Dedicated reset page; token read from `useSearchParams`.
  - New/confirm password fields with independent Show/Hide controls.
  - Reused project password rules, mismatch validation, missing-token state, success state, invalid-link state.
  - No token stored in localStorage/sessionStorage and no automatic login.
- `Student_Forgot_Password.md` — deleted at the user's request on 18-12-2026, 01:54 PM; its full content was copied into this file below.
  - Full flow, API contract, routes, token URL, database note, testing procedure, and honest validation status.

### Frontend — updated
- `SMS_Frontend/src/services/auth.js`
  - Added `requestStudentPasswordReset({ studentId, email })` and `resetStudentPassword({ token, newPassword })` using the existing shared `api.js` Axios instance.
- `SMS_Frontend/src/App.jsx`
  - Added public routes `/student/forgot-password` and `/student/reset-password` before the protected `/student` parent route.
- `SMS_Frontend/src/pages/auth/StudentLogin.jsx`
  - Forgot password link now points to `/student/forgot-password`.
- `SMS_Frontend/src/pages/auth/ForgotPassword.jsx`
  - Removed the Student option from the shared OTP form; preserved the page and route for Admin/Faculty.
  - Added a link to the dedicated Student reset-link flow.

### Docs — updated
- `SMS_Backend/URL.md`
  - Documented both Student reset APIs, exact JSON bodies, frontend routes, and configured email-link URL.
- `done by opencode.md`
  - This activity entry.
- `SMS_Backend/SQLQuery.md`
  - Not changed: the user-executed token-table entry already existed, so no duplicate was added.
- `SMS_Backend/SMS_Backend_Hierarchy.md`
  - Not changed: no backend file was modified in this task.

### UI/UX note
- The UI follows the existing Student Login navy/gold visual language, responsive two-column layout, readable labels, inline errors, visible focus states, and reduced-motion handling.
- No app-wide design system was persisted. The skill search script could not run because Python is not available in this environment, so the existing Student Login page was used as the visual reference.

### Detailed file-level change log

#### Frontend — CREATED
- `SMS_Frontend/src/pages/auth/StudentForgotPassword.jsx`
  - New dedicated Student page, scoped `sfp-*` CSS, navy/gold Student Login visual language.
  - Imports `requestStudentPasswordReset` from `src/services/auth.js`.
  - State: `studentId`, `email`, `loading`, `error`, `submitted`.
  - Client checks: non-empty trimmed Student ID, non-empty trimmed email, basic email pattern.
  - `handleSubmit` guards against duplicate submission, sets loading, calls the shared API helper, then shows the generic success card.
  - Success text exactly matches the privacy-preserving flow; `Send another link` resets the form.
  - Error mapping: no response → server unavailable; `403` → refresh/CSRF; `400` → check details; other → generic. No raw backend messages.
  - Accessibility: real `<label htmlFor>`, `role="alert"` for errors, `role="status"` for success, visible focus states, disabled inputs while loading.

- `SMS_Frontend/src/pages/auth/ResetPassword.jsx`
  - New dedicated reset page, scoped `rp-*` CSS, same visual family as Student Login/Forgot Password.
  - Imports `resetStudentPassword` from `src/services/auth.js`.
  - Reads `token` with `useSearchParams()`; trims it; never writes it to localStorage/sessionStorage.
  - Missing token renders an invalid-link card instead of the password form.
  - Reused `PASSWORD_RULES` from `AdminChangePassword.jsx`: 8+ chars, uppercase, lowercase, number, and `@ . - _` special character.
  - Independent Show/Hide controls for New Password and Confirm New Password with `aria-label`s.
  - Validates required fields, all password rules, confirmation match, duplicate submission.
  - Success state shows `Your password has been reset successfully.` and `Back to Student Login`; no auto-login, no OTP.
  - `400`/`404` from the backend is converted to the required generic invalid/expired-link message.

- `Student_Forgot_Password.md` — deleted at the user's request on 18-12-2026, 01:54 PM after its details were copied into this file below.
  - New feature document with flow, actual API contract, exact JSON bodies, frontend routes, email-link format, page behaviour, inspected backend files, database status, manual testing procedure, validation results, and pending work.

#### Frontend — UPDATED
- `SMS_Frontend/src/services/auth.js`
  - Added `import api from "./api";`.
  - Added `requestStudentPasswordReset({ studentId, email })` → `POST /auth/student/forgot-password`.
  - Added `resetStudentPassword({ token, newPassword })` → `POST /auth/student/reset-password`.
  - Both helpers return `response.data` and use the existing shared Axios instance only.

- `SMS_Frontend/src/App.jsx`
  - Added imports for `StudentForgotPassword` and `ResetPassword`.
  - Added public routes before the protected `/student` parent:
    - `/student/forgot-password`
    - `/student/reset-password`
  - This ordering prevents `ProtectedRoute` from capturing `/student/forgot-password` via the child `:feature` route.

- `SMS_Frontend/src/pages/auth/StudentLogin.jsx`
  - Only the Forgot Password link changed: `/forgot-password` → `/student/forgot-password`.
  - Login request, validation, cookie handling, dashboard redirect, and error messages were not touched.

- `SMS_Frontend/src/pages/auth/ForgotPassword.jsx`
  - Removed the `Student` option from the shared role dropdown and set the default to `FACULTY`.
  - Added a link to `/student/forgot-password`.
  - Kept `/forgot-password`, Admin/Faculty options, and the `/verify-otp` success link intact.
  - `VerifyOtp.jsx` and its route were not deleted or otherwise changed.
  - User confirmed on 18/12/26 to keep `VerifyOtp.jsx` because the shared Admin/Faculty ForgotPassword page still links to `/verify-otp`.

#### Documentation — UPDATED
- `SMS_Backend/URL.md`
  - Added a timestamped Student password reset section with both API endpoint bodies/responses, CSRF notes, frontend routes, configured email-link URL, and a note that the backend was not modified.
- `done by opencode.md`
  - Added this timestamped activity entry and detailed file-level log.
- `SMS_Backend/SQLQuery.md`
  - Not changed. The user-executed `student_password_reset_tokens` CREATE TABLE entry already existed at line 512 with the 17/12/2026 timestamp; no duplicate was added.
- `SMS_Backend/SMS_Backend_Hierarchy.md`
  - Not changed. No backend file was modified in this task.

### Validation (actual commands run)
- `cd SMS_Frontend && npm run build` — **PASS**. Vite 8.3.4, 2234 modules transformed, built in 892ms. Only the existing chunk-size warning appeared.
- `npx --no-install eslint src/pages/auth/StudentForgotPassword.jsx src/pages/auth/ResetPassword.jsx src/services/auth.js src/App.jsx` — **PASS** (exit 0, no output).
- `git diff --check` — **PASS**. One informational LF→CRLF conversion warning for `ForgotPassword.jsx`; no whitespace errors.
- `cd SMS_Frontend && npm run lint` — **FAILED** with `71 problems (66 errors, 5 warnings)`. The identical result was recorded before this task’s changes, so no new lint error was introduced. The two errors in touched files (`Leaf` unused in `ForgotPassword.jsx`, existing `setState` in `StudentLogin.jsx` `useEffect`) were already present.
- Backend compile: **not run**, because no backend source/resource file was changed.
- Live email delivery, real reset-link opening, real token consumption, and browser click-through regression: **not tested by the agent**. These require valid SMTP credentials, both servers running, and a real student account. Do not treat the build result as proof of email delivery.

---

## 18-12-2026, 01:54 PM — Full Student Forgot Password feature document copied here

The standalone `Student_Forgot_Password.md` file was deleted at the user's request. Its full content is preserved below.

### Student Forgot Password — Email Reset Link (copied from deleted Student_Forgot_Password.md)

**Implemented on:** `experiment/next-task` (created from local `debastab-branch` at `29d62e4`)
**Original activity timestamp:** 18/12/26, 01:46pm
**Copied into this file at:** 18-12-2026, 01:54 PM
**Method:** Email reset link. **No OTP** is used in the Student flow.

---

#### 1. Scope and decisions

- The Student now has a dedicated forgot-password flow.
- The Student must enter **both** Student ID and registered email address.
- The backend verifies the pair against the same active student account.
- The public response is generic whether or not the pair matches an account.
- The existing `student_password_reset_tokens` table is reused; it was not recreated, altered, or populated by the agent.
- The existing backend reset implementation was inspected and used as-is. No backend file was modified.
- Admin and Faculty navigation remains on the existing shared `/forgot-password` and `/verify-otp` pages.
- `VerifyOtp.jsx` was intentionally kept after user confirmation because the shared Admin/Faculty page still links to `/verify-otp`; only the Student flow was disconnected from OTP.

---

#### 2. Actual API contract used

##### A. Request reset link

```http
POST /auth/student/forgot-password
Content-Type: application/json
X-XSRF-TOKEN: <token from XSRF-TOKEN cookie>
```

```json
{
  "studentId": "MCA2026003",
  "email": "student@example.com"
}
```

Successful response (`200`):

```json
{
  "message": "If the details are valid, a password reset email will be sent."
}
```

Missing-field response (`400`):

```json
{
  "message": "Student ID and email are required"
}
```

##### B. Reset password

```http
POST /auth/student/reset-password
Content-Type: application/json
X-XSRF-TOKEN: <token from XSRF-TOKEN cookie>
```

```json
{
  "token": "GENERATED_TOKEN_FROM_EMAIL_LINK",
  "newPassword": "NewPassword@26"
}
```

Successful response (`200`):

```json
{
  "message": "Password reset successfully"
}
```

Invalid/expired/already-used token response (`400`) uses a `message` field. The frontend converts these into one clear invalid-link message.

##### C. CSRF / cookies

The frontend uses the existing shared Axios instance in `src/services/api.js`:

- `baseURL` from `VITE_API_BASE_URL` or `http://localhost:8080`
- `withCredentials: true`
- `XSRF-TOKEN` cookie read by JavaScript
- `X-XSRF-TOKEN` header set on unsafe methods
- CSRF bootstrap through `GET /auth/csrf`
- JWT remains in the backend HttpOnly `sms_token` cookie

No second Axios instance was created.

---

#### 3. Frontend routes

| Route | Component | Access | Purpose |
|---|---|---|---|
| `/login/student` | `StudentLogin` | Public | Student login; Forgot password link points to the Student flow |
| `/student/forgot-password` | `StudentForgotPassword` | Public | Enter Student ID + registered email |
| `/student/reset-password?token=...` | `ResetPassword` | Public | Enter and confirm new password |
| `/forgot-password` | `ForgotPassword` | Public | Preserved for Admin/Faculty |
| `/verify-otp` | `VerifyOtp` | Public | Preserved; no longer linked from Student flow |

The public reset routes are declared before the protected `/student` parent route so they are not blocked by `ProtectedRoute`.

---

#### 4. Email link format

The backend already contains:

```properties
app.frontend.student-reset-password-url=${STUDENT_RESET_PASSWORD_URL:http://localhost:5173/student/reset-password}
```

The reset email link is therefore:

```text
http://localhost:5173/student/reset-password?token=GENERATED_TOKEN
```

The local `SMS_Backend/.env` does not override `STUDENT_RESET_PASSWORD_URL`, so the default URL above is used.

---

#### 5. Page behaviour

##### Student Forgot Password page

- Required Student ID (trimmed).
- Required registered email (trimmed and format-validated).
- Button: `Send Reset Link`.
- Prevents duplicate submission while loading.
- Shows a spinner while the request is running.
- Success message:

  > If your Student ID and registered email address match our records, a password reset link has been sent to your email address. Please check your inbox.

- Provides `Back to Student Login` and `Send another link`.
- Errors are friendly:
  - missing ID / missing email / invalid email are checked in the browser,
  - network errors say the backend may not be running,
  - `403` suggests refreshing the page (CSRF),
  - `400` asks the user to check the entered details,
  - other server errors are generic.
- No raw Java exception message or stack trace is shown.

##### Reset Password page

- Reads `token` from the query string with `useSearchParams`.
- Does not store the token in `localStorage` or `sessionStorage`.
- Missing token: password form is not rendered; the page shows:

  > This password reset link is invalid or has expired. Please request a new password reset link.

  and links to `/student/forgot-password`.

- Fields:
  - New Password
  - Confirm New Password
  - separate Show/Hide buttons for each field
- Password requirements reused from the existing project policy:
  - at least 8 characters
  - at least one uppercase letter
  - at least one lowercase letter
  - at least one number
  - at least one special character from `@ . - _`
- Confirms both passwords match.
- Prevents duplicate submission while loading.
- On success shows:

  > Your password has been reset successfully.

- Provides `Back to Student Login`.
- Does not log the student in automatically and does not require OTP.

---

#### 6. Backend files inspected (not changed)

- `Controller/StudentPasswordResetController.java`
- `dto/request/StudentForgotPasswordRequest.java`
- `dto/request/StudentResetPasswordRequest.java`
- `service/StudentPasswordResetService.java`
- `serviceimpl/StudentPasswordResetServiceImpl.java`
- `service/StudentEmailService.java`
- `serviceimpl/StudentEmailServiceImpl.java`
- `config/SecurityConfig.java`
- `exception/GlobalExceptionHandler.java`
- `daoimpl/StudentPasswordResetDaoImpl.java`
- `config/HibernateConfig.java`
- `src/main/resources/application.properties`
- `SMS_Backend/.env` (non-secret keys only; password not read or printed)

Confirmed from the backend:

- Both endpoints are `permitAll()` in `SecurityConfig`.
- CSRF remains enabled.
- The reset DTO property names are exactly `token` and `newPassword`.
- Token hashing, expiry, single-use consumption, password hashing, password update and token-version increment are already implemented in `StudentPasswordResetServiceImpl`.
- SMTP configuration is already externalized through `application.properties` and `.env`.

---

#### 7. Database status

The table below already existed and was executed by the user; the agent did **not** run or modify it:

```sql
CREATE TABLE student_password_reset_tokens (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    student_id VARCHAR(50) NOT NULL,
    token_hash VARCHAR(255) NOT NULL UNIQUE,
    expires_at DATETIME NOT NULL,
    used BOOLEAN NOT NULL DEFAULT FALSE,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_student_reset_token
        FOREIGN KEY (student_id)
        REFERENCES student(student_id)
        ON DELETE CASCADE
);
```

It is already documented in `SMS_Backend/SQLQuery.md` with the historical entry:

> `### Student pass token table for FORGOT PASSWORD [Parambrata, 17/12/2026 at 02:56 pm]`

No duplicate SQL entry was added.

---

#### 8. Manual testing procedure

##### Forgot Password

1. Start the backend and frontend (`localhost:8080` and `localhost:5173`).
2. Open `/login/student` and click `Forgot password?`.
3. Confirm the page is `/student/forgot-password`.
4. Submit with empty fields, then an invalid email, and confirm inline messages appear.
5. Submit a matching Student ID + registered email.
6. Confirm the button shows `Sending reset link...` and is disabled during the request.
7. Confirm the generic success message appears.
8. Submit a deliberately mismatched pair and confirm the same generic response.
9. Check the STS/backend console for any SMTP exception if no email arrives.

##### Reset Password

1. Open the reset link from the email; it should contain `?token=...`.
2. Confirm `/student/reset-password?token=...` loads without login.
3. Open the same URL without `token` and confirm the invalid-link message.
4. Enter a weak password and confirm the unmet requirement feedback.
5. Enter mismatched passwords and confirm the mismatch error.
6. Use both Show/Hide controls.
7. Submit a valid password and confirm the success message.
8. Try the same link again and confirm it is rejected as invalid/used.
9. Click `Back to Student Login` and sign in with the new password.

##### Regression

- Student login still works.
- Student dashboard routes are unchanged.
- Admin and Faculty still use `/forgot-password` and `/verify-otp`.
- No OTP step appears in the Student flow.

---

#### 9. Validation status (actual commands run)

##### Passed

- `cd SMS_Frontend && npm run build` — **PASS**
  - Vite `8.3.4`
  - `2234` modules transformed
  - built in `892ms`
  - Only the existing chunk-size warning was reported (`index-l50syXrk.js` is larger than 500 kB after minification).
- `npx --no-install eslint src/pages/auth/StudentForgotPassword.jsx src/pages/auth/ResetPassword.jsx src/services/auth.js src/App.jsx` — **PASS** (exit code `0`, no output).
- `git diff --check` — **PASS** (no whitespace errors). One informational LF→CRLF conversion warning was reported for `SMS_Frontend/src/pages/auth/ForgotPassword.jsx`; no error.

##### Failed, pre-existing

- `cd SMS_Frontend && npm run lint` — **FAILED** with `71 problems (66 errors, 5 warnings)`.
- The same command was run before any changes in this task and produced the same `66 errors, 5 warnings`, so no new lint problem was introduced.
- The two errors in files touched by this task are also pre-existing:
  - `ForgotPassword.jsx:11` — unused `Leaf` import.
  - `StudentLogin.jsx:39` — existing `setState` inside `useEffect`.
- No lint error was reported in the two newly created pages, `auth.js`, or `App.jsx`.

##### Not tested by the agent

- Live SMTP email delivery.
- Opening a real emailed reset link.
- Real token consumption / already-used token rejection.
- Browser click-through for Student Login, Admin, Faculty, CSRF, and dashboard regression.

These require running both servers with valid `.env` SMTP credentials and a real student account. No backend compile was run because no backend file was changed in this task.

---

#### 10. Pending / postponed

- Faculty Forgot Password is postponed and intentionally unchanged.
- Admin Forgot Password is intentionally unchanged.
- No backend changes were made, so no backend compile was required for this task.
- If the email does not arrive, verify `MAIL_USERNAME`, `MAIL_PASSWORD` (Gmail App Password), and optional `STUDENT_RESET_PASSWORD_URL`, then restart the backend.

---

## 18-12-2026, 02:07 PM — UI fixes: dashboard sparkle encoding and VerifyOtp-style reset page

### 1. Student Dashboard encoding fix
- Problem reported: `.ad-hero::after { content: "âœ¦"; ... }` showed garbled text.
- Cause: `âœ¦` is mojibake — the UTF-8 bytes for the `✦` sparkle icon (U+2726) were decoded as Windows-1252.
- Fixed in `SMS_Frontend/src/pages/student/StudentDashboard.jsx`:
  - CSS pseudo-element now uses `content: "\\2726";`. The JS template literal needs the doubled backslash; CSS receives `\2726`.
  - Hero ribbon now uses `{"\u2726"}` instead of the garbled text.
  - Related mojibake in the same file was also corrected: `â€”` → `\u2014`, `Â·` → `\u00B7`, and `Â©` → `\u00A9`.
- The same class of issue was noticed in `FacultyDashboard.jsx` and `FacultyProfile.jsx`, but those files were left untouched because they were outside this requested change.

### 2. Reset Password page redesign
- `SMS_Frontend/src/pages/auth/ResetPassword.jsx` was rewritten to follow the existing `VerifyOtp.jsx` design language:
  - Cream radial background with dotted overlay.
  - Decorative leaf SVG art.
  - Two-column shell with the visual panel on the right and the glass form card overlapping on the left.
  - Brand chip, floral media image, kicker, large Manrope heading, supporting copy and visual footer.
  - Frosted glass form card with the same shadow/border treatment and the same back-link style.
  - Navy gradient primary button on desktop; gold gradient primary button on mobile, matching VerifyOtp.
  - Success card, notice/info cards, links row, security note and copyright footer.
- Scoped CSS prefix changed from `rp-*` to `rsp-*` to avoid colliding with the landing page's existing `rp-*` classes.
- Responsive breakpoints mirror VerifyOtp: 1100px, 980px, max-height 760px desktop, 860px, 680px and 380px.
  - Desktop/tablet: grid layout, visual panel visible, form card overlaps the visual.
  - Phone: single-column block, visual panel hidden, card becomes a translucent standalone card, input/submit/rules sizes adapt, no horizontal scroll.
- Smooth animations were added with `rspPageIn`, `rspFadeUp` and `rspFadeIn`, plus `prefers-reduced-motion` handling.
- Accessibility retained: real labels, `role="alert"` errors, `role="status"` messages, `aria-live` password rules, aria-label on Show/Hide buttons, visible focus rings, and 44px+ toggle targets.
- All reset behaviour was preserved: token read from `useSearchParams`, no token storage, shared `api.js` helper, password rules, mismatch check, loading state, generic backend error mapping, success confirmation and Back to Student Login.
- This section supersedes the earlier `rp-*` visual description in the copied feature document above.

### 3. Visual / responsive verification
- A temporary iframe preview was opened at 1280×800 and 390×844, then deleted after measurement.
- Desktop measurement: shell `display:grid`, visual `display:flex`, card width 624px, input/submit 430px, navy submit gradient, no horizontal overflow.
- Phone measurement: shell `display:block`, visual `display:none`, card width 351px, input/submit 309px, gold submit gradient, no horizontal overflow.
- The same measurements were taken on `VerifyOtp.jsx` as a baseline; the reset page now uses the same grid-to-block switch, visual hiding, glass card treatment and button color behavior.
- Browser console showed no errors on the reset page.

### 4. Validation
- `cd SMS_Frontend && npm run build` — **PASS** after correcting the CSS escape. Vite 8.3.4, 2234 modules transformed, built in 891ms. Only the existing chunk-size warning appeared.
- `npx --no-install eslint src/pages/auth/ResetPassword.jsx` — **PASS** (exit 0, no output).
- `npx --no-install eslint src/pages/student/StudentDashboard.jsx` — 2 errors: unused `ChevronDown` and `LayoutDashboard` imports. Both were confirmed present in `HEAD`, so they are pre-existing and unrelated to this change.
- `git diff --check` — **PASS** after whitespace cleanup.
- Live reset API submission was not performed because it needs a running backend and a real emailed token; validation covered rendering, responsive layout and client-side error handling only.

### 5. Files changed in this follow-up
- `SMS_Frontend/src/pages/student/StudentDashboard.jsx` — fixed mojibake in CSS and JSX/JS text.
- `SMS_Frontend/src/pages/auth/ResetPassword.jsx` — redesigned to the VerifyOtp visual system with responsive and reduced-motion behavior.
- `done by opencode.md` — this activity entry.
- No backend file, SQL entry, API contract, route, or database state was changed in this follow-up.

---

## 18-12-2026, 07:30 PM — Faculty password reset link flow (same as Student)

### 1. New frontend files
- Added `SMS_Frontend/src/pages/auth/FacultyForgotPassword.jsx`:
  - Faculty-only email reset-link request page styled like `StudentForgotPassword.jsx` with faculty wording/icons.
  - Requires both Teacher ID and registered email.
  - Validates non-empty ID, non-empty email and basic email format.
  - Calls the shared Axios helper `requestFacultyPasswordReset`.
  - Shows a generic confirmation that does not reveal whether the details matched.
  - Provides `Send another link` and `Back to Faculty Login` links.
- Reused and generalized `SMS_Frontend/src/pages/auth/ResetPassword.jsx`:
  - Added a `mode` prop: `student` keeps the existing Student flow; default `faculty` serves the Faculty flow.
  - Faculty mode calls `resetFacultyPassword` and links to `/faculty/forgot-password` and `/login/faculty`.
  - Student behavior, password rules, token handling and design are unchanged.

### 2. Service helpers
- Added to `SMS_Frontend/src/services/auth.js`:
  - `requestFacultyPasswordReset({ teacherId, email })` → `POST /faculty/password/forgot`.
  - `resetFacultyPassword({ token, newPassword })` → `POST /faculty/password/reset`.
- Both helpers use the existing shared `api.js` instance, preserving cookie JWT, CSRF, CORS and base URL behavior.

### 3. Routing and navigation
- Added public routes in `SMS_Frontend/src/App.jsx`:
  - `/faculty/forgot-password` → `FacultyForgotPassword`.
  - `/reset-password` → `ResetPassword mode="faculty"`.
- Kept Student routes:
  - `/student/forgot-password` and `/student/reset-password` with `mode="student"`.
- Updated `SMS_Frontend/src/pages/auth/FacultyLogin.jsx` Forgot Password link from `/forgot-password` to `/faculty/forgot-password`.
- Updated `SMS_Frontend/src/pages/auth/ForgotPassword.jsx`:
  - Shared page is now documented as Admin navigation/support only.
  - Faculty option removed from the role selector.
  - Added link to the new Faculty reset-link flow while keeping the Student link.

### 4. Backend / API state
- No backend Java file, SQL, schema, token table or database state was changed.
- Existing backend endpoints were reused exactly:
  - `POST /faculty/password/forgot` with `{ teacherId, email }`.
  - `POST /faculty/password/reset` with `{ token, newPassword }`.
- Existing `app.frontend.reset-password-url` default is already `http://localhost:5173/reset-password`, which matches the new public Faculty reset route.
- Existing public access for `/faculty/password/forgot` and `/faculty/password/reset` in SecurityConfig remains unchanged.
- Existing Faculty token hashing, 15-minute expiry, single-use consumption, BCrypt password update and generic responses remain intact.

### 5. Documentation
- Updated `SMS_Backend/URL.md` under the Faculty Forgot/Reset Password entries with:
  - Frontend pages `/faculty/forgot-password` and `/reset-password?token=GENERATED_TOKEN`.
  - Request body fields.
  - Generic-response/privacy note.
  - Token storage note.
- No SQLQuery.md or backend hierarchy change was needed because no backend file/schema changed.

### 6. Validation
- `cd SMS_Frontend && npm run build` — PASS (Vite 8.3.4, 2235 modules transformed, built in 649ms; only the existing chunk-size warning).
- Targeted ESLint on the newly added/generalized reset files passed except pre-existing issues in touched legacy files:
  - `FacultyLogin.jsx`: pre-existing setState-in-effect and declaration-order errors (confirmed in HEAD).
  - `ForgotPassword.jsx`: pre-existing unused `Leaf` import (confirmed in HEAD).
  - New `FacultyForgotPassword.jsx`, generalized `ResetPassword.jsx`, `App.jsx` and `auth.js` had no new reported errors.
- Browser/DOM-level flow and SMTP delivery were not tested because they need a running backend, a valid faculty account and a real emailed token.

### 7. Files changed
- Added: `SMS_Frontend/src/pages/auth/FacultyForgotPassword.jsx`.
- Modified: `SMS_Frontend/src/pages/auth/ResetPassword.jsx`, `SMS_Frontend/src/services/auth.js`, `SMS_Frontend/src/App.jsx`, `SMS_Frontend/src/pages/auth/FacultyLogin.jsx`, `SMS_Frontend/src/pages/auth/ForgotPassword.jsx`, `SMS_Backend/URL.md`, `done by opencode.md`.
- No backend logic or database change.

