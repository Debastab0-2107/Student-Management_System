# Student To-Do List (Personal)

## Overview
Personal To-Do List for authenticated students. Each student can manage only their own tasks.

## Ownership / Security
- Owner key: authenticated student student_id from JWT subject (Authentication.getName()), resolved by existing Spring Security/JWT filter.
- Backend enforces ownership on every read/write/delete by 	odo_id + student_id (DAO queries scoped). No studentId is accepted from the client for ownership.
- Endpoints are under /student/todos and protected by existing SecurityConfig rule: /student/** requires STUDENT.
- CSRF/session model unchanged: cookie JWT (sms_token, HttpOnly) + XSRF-TOKEN / X-XSRF-TOKEN, Axios withCredentials.

## DB (manual run only)
Table: student_todo_task (SQL in SMS_Backend/SQLQuery.md)
- 	odo_id BIGINT PK AUTO_INCREMENT
- student_id VARCHAR(50) NOT NULL FK -> student(student_id) ON DELETE CASCADE ON UPDATE CASCADE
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
- GET /student/todos?status=&priority=&q=&sort=
- GET /student/todos/summary
- GET /student/todos/{todoId}
- POST /student/todos
- PUT /student/todos/{todoId}
- PATCH /student/todos/{todoId}/complete
- PATCH /student/todos/{todoId}/reopen
- DELETE /student/todos/{todoId}

Sort: 
ewest (default), oldest, due_asc, due_desc, priority, status.

## Frontend
- Page: SMS_Frontend/src/pages/student/StudentTodoList.jsx
- Route: /student/todo-list (inside protected StudentLayout route)
- Sidebar nav item added: "To-Do List".

## Validation / Status Rules
- 	itle required (trimmed, max 255)
- description optional (max 5000)
- priority default MEDIUM; status default PENDING
- complete => status COMPLETED + completed_at set
- reopen => status PENDING + completed_at cleared
- edit preserves/computes completed_at consistently based on status

## Manual verification checklist
- Run SQL in SMS_Backend/SQLQuery.md (student_todo_task section).
- Login as student; create/list/edit/complete/reopen/delete tasks.
- Confirm student A cannot access student B task IDs (API returns not found/denied behavior via ownership filter).
- Confirm faculty/admin cannot call /student/todos (role-protected).