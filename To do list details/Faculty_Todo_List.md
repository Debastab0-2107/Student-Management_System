# Faculty To-Do List (Personal)

## Overview
Personal To-Do List for authenticated faculty users (both **Permanent** and **Visiting**). Each faculty user can manage only their own tasks.

## Ownership / Security
- Owner key: authenticated faculty 	eacher_id from JWT subject (Authentication.getName()), resolved by existing Spring Security/JWT filter.
- Both Permanent and Visiting faculty authenticate as ROLE_TEACHER (see TeacherAuthController), so the same module serves both.
- Backend enforces ownership on every read/write/delete by 	odo_id + teacher_id (DAO queries scoped). No 	eacherId is accepted from the client for ownership.
- Endpoints are under /faculty/todos and protected by existing SecurityConfig rule: /faculty/** requires TEACHER.
- CSRF/session model unchanged: cookie JWT (sms_token, HttpOnly) + XSRF-TOKEN / X-XSRF-TOKEN, Axios withCredentials.

## DB (manual run only)
Table: aculty_todo_task (SQL in SMS_Backend/SQLQuery.md)
- 	odo_id BIGINT PK AUTO_INCREMENT
- 	eacher_id VARCHAR(50) NOT NULL FK -> aculty(teacher_id) ON DELETE CASCADE ON UPDATE CASCADE
- 	itle VARCHAR(255) NOT NULL
- description TEXT NULL
- priority VARCHAR(10) NOT NULL DEFAULT 'MEDIUM' (LOW/MEDIUM/HIGH)
- status VARCHAR(20) NOT NULL DEFAULT 'PENDING' (PENDING/IN_PROGRESS/COMPLETED)
- due_date DATE NULL
- completed_at DATETIME NULL
- created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
- updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
- Indexes: owner, owner+status, owner+priority, owner+due_date, owner+created_at

## API
- GET /faculty/todos?status=&priority=&q=&sort=
- GET /faculty/todos/summary
- GET /faculty/todos/{todoId}
- POST /faculty/todos
- PUT /faculty/todos/{todoId}
- PATCH /faculty/todos/{todoId}/complete
- PATCH /faculty/todos/{todoId}/reopen
- DELETE /faculty/todos/{todoId}

Sort: 
ewest (default), oldest, due_asc, due_desc, priority, status.

## Frontend
- Page: SMS_Frontend/src/pages/faculty/FacultyTodoList.jsx
- Routes: /faculty/permanent/todo-list and /faculty/visiting/todo-list (ProtectedRoute TEACHER + facultyType)
- Dashboard card added in FacultyDashboard.jsx ("To-Do List") for both faculty types.

## Validation / Status Rules
- 	itle required (trimmed, max 255)
- description optional (max 5000)
- priority default MEDIUM; status default PENDING
- complete => status COMPLETED + completed_at set
- reopen => status PENDING + completed_at cleared
- edit preserves/computes completed_at consistently based on status

## Manual verification checklist
- Run SQL in SMS_Backend/SQLQuery.md (faculty_todo_task section).
- Login as Permanent faculty and Visiting faculty; create/list/edit/complete/reopen/delete tasks.
- Confirm faculty A cannot access faculty B task IDs (API returns not found/denied behavior via ownership filter).
- Confirm student/admin cannot call /faculty/todos (role-protected).