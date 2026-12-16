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
