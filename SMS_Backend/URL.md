# Student Management System â€” API Endpoint's Reference

**Base URL:** `http://localhost:8080`

========================================================================================

## Authentication

- `POST http://localhost:8080/auth/login` â€” Admin's login
- `POST http://localhost:8080/auth/student/login` â€” Student login
- `POST http://localhost:8080/auth/teacher/login` â€” Faculty login

## Admin's â€” Student & Faculty

- `POST http://localhost:8080/admin/students/upload`
- `GET http://localhost:8080/admin/students`
- `POST http://localhost:8080/admin/faculty/regular/upload`
- `POST http://localhost:8080/admin/faculty/regular/deactivate`
- `PUT http://localhost:8080/admin/faculty/regular/{teacherId}/deactivate`
- `POST http://localhost:8080/admin/faculty/visiting`
- `GET http://localhost:8080/admin/faculty`
- `GET http://localhost:8080/admin/faculty/{teacherId}`
- `PUT http://localhost:8080/admin/faculty/visiting/{teacherId}`
- `PUT http://localhost:8080/admin/faculty/visiting/{teacherId}/deactivate`
- `POST http://localhost:8080/admin/teacher-credentials`

## Admin's Password Changing URL

- `PUT http://localhost:8080/admin/password`

## CA Marks Uploaded by Teacher

- `POST http://localhost:8080/ca-marks/upload/{semesterId}`

## Teacher â€” Student Details and Marks

- `GET http://localhost:8080/faculty/students` â€” View student details
- `GET http://localhost:8080/faculty/ca-marks` â€” View CA marks
- `GET http://localhost:8080/faculty/students/MCA2026001/ca-marks` â€” View CA marks for a specific student
- `GET http://localhost:8080/faculty/ca-marks/semester/SEM1` â€” View CA marks by semester

## Teacher â€” Profile Management

- `GET http://localhost:8080/faculty/profile` â€” Get the logged-in teacher's profile  
  **Added:** 08/11/2026, 11:36 AM IST
- `PUT http://localhost:8080/faculty/profile` â€” Update the logged-in teacher's profile  
  **Added:** 08/11/2026, 11:36 AM IST
- `PUT http://localhost:8080/faculty/password` â€” Change the logged-in teacher's password  
  **Added:** 08/11/2026, 11:36 AM IST

> **Authentication:** These teacher profile and password end points require the logged-in teacher's JWT token. In Thunder Client, add the header `Authorization: Bearer YOUR_TEACHER_TOKEN`.

## Marks Management

- `POST http://localhost:8080/marks`
- `GET http://localhost:8080/marks`
- `GET http://localhost:8080/marks/{marksId}`
- `PUT http://localhost:8080/marks/{marksId}`
- `DELETE http://localhost:8080/marks/{marksId}`
- `POST http://localhost:8080/marks/upload`

## Student

- `GET http://localhost:8080/student/profile`
- `PUT http://localhost:8080/student/profile`
- `PUT http://localhost:8080/student/password`
- `GET http://localhost:8080/student/ca-marks`

## Subject Management

- `POST http://localhost:8080/admin/subjects/upload`
- `GET http://localhost:8080/subject`
- `GET http://localhost:8080/subject/MCAN-103`
- `GET http://localhost:8080/subject/course/MCA/semester-wise`
- `POST http://localhost:8080/admin/subjects/update-upload`
- `POST http://localhost:8080/admin/subjects/deactivate-upload`
- `DELETE http://localhost:8080/subject/MCAN-101` â€” Delete without an XLSX file

## Testing & Development

- `GET http://localhost:8080/test-env`
- `GET http://localhost:8080/git-test-friend1`

## Student De-Activation by Admin's
- `PUT http://localhost:8080/admin/students/MCA2026007/deactivate`

**Note:** Replace example IDs such as `MCA2026001`, `MCA2026007`, `SEM1`, and `MCAN-103` with the required IDs when testing other records.

## University Roll and Registration No. Excel file uploaded by admin's side
- `POST http://localhost:8080/admin/students/university-identifiers/upload`

### Batch Promotion by Admin's Token
- `PUT http://localhost:8080/admin/students/promote-batch`

## Batch De-Activation by Admin's Token 
- `PUT http://localhost:8080/admin/students/deactivate-batch`

### Teacher-Subject assign by Admin's Token
- `POST http://localhost:8080/api/admin/upload/assignments`
- `GET http://localhost:8080/api/admin/upload/assignments`


##Test Semester marks upload through Excel Sheet
	>>Need admin login for JWT bearer token, 
	POST http://localhost:8080/admin/results/upload
	Authorization

		1. Select Body.
		2. Select form-data.
		3. Add the following key:
		Key	           |     Type	 | Value
		-------------------------------------------------------
		file(small letter)	 File	   add semester result Excel
	
##Student fetch their own result[Parambrata, 28/11/26 at 11:17 am]
    GET    http://localhost:8080/student/results	
    
    need to login of any student then 
    Authorization tab
    - Type: Bearer Token
    - Token: Paste the JWT token received after student login.

    Headers tab
		Key	                  |   Value
		-------------------------------------------
		Authorization	Bearer      YOUR_JWT_TOKEN

### Teacher / Faculty Result view [Priyanshu, 28/11/26, 02:00pm]
	- Individual student result: GET http://localhost:8080/faculty/results/{studentId}
	- All students' results: GET http://localhost:8080/faculty/results
	
### Admin Result view [Priyanshu, 28/11/26, 04:50pm]
	- Individual student result: GET http://localhost:8080/admin/results/{studentId}
	- All students' results: GET http://localhost:8080/admin/results
	
### Teacher view with the filter of particular course name [Priyanshu, 01/12/26, 03:15am]
	GET http://localhost:8080/faculty/results?courseId=MCA
	GET	http://localhost:8080/faculty/results?courseId=BCA
	
### Admin view sem result with the filter of particular course name [Priyanshu, 01/12/26, 03:20am]
	GET http://localhost:8080/admin/results?courseId=MCA	
	GET http://localhost:8080/admin/results?courseId=BCA	
	
### Admin view CA Marks with the filter of particular course name [Priyanshu, 01/12/26, 12:00]
	GET http://localhost:8080/admin/ca-marks/semester/SEM1?courseId=MCA

### Teacher view CA Marks with the filter of particular course name [Priyanshu, 01/12/26, 12:03pm]
	GET http://localhost:8080/faculty/ca-marks/semester/1?courseId=MCA
	GET http://localhost:8080/faculty/ca-marks/semester/1?courseId=BCA
	
**### Faculty CA Marks â€“ Assigned Teacher Access and Marks Management [Debastab, 02/12/26, 03:38pm]**

    1. GET [http://localhost:8080/faculty/ca-marks/assignments](http://localhost:8080/faculty/ca-marks/assignments) â€” Get assigned subjects for the logged-in teacher.
    2. GET [http://localhost:8080/faculty/ca-marks/subject/SUB001/students?sessionId=2025-2027&semesterId=1](http://localhost:8080/faculty/ca-marks/subject/SUB001/students?sessionId=2025-2027&semesterId=1) â€” Get assigned students and their existing CA marks for a particular subject.
    3. GET [http://localhost:8080/faculty/ca-marks/semester/1?courseId=MCA](http://localhost:8080/faculty/ca-marks/semester/1?courseId=MCA) â€” View CA marks by semester with a course filter.
    4. POST [http://localhost:8080/faculty/ca-marks/upload](http://localhost:8080/faculty/ca-marks/upload) â€” Upload new CA marks or update existing marks.
    **Note:** All endpoints require the logged-in teacher's Bearer JWT token.
	
	
### 1. Faculty Forgot Password	[Priyanshu, 14/12/26, 03:10pm]
	POST http://localhost:8080/faculty/password/forgot
###	2. Faculty Reset Password	[Priyanshu, 14/12/26, 03:10pm]
	POST http://localhost:8080/faculty/password/reset
**Frontend faculty reset-link pages:** http://localhost:5173/faculty/forgot-password and http://localhost:5173/reset-password?token=GENERATED_TOKEN.
- Request body (forgot): teacherId + email
- Reset body: token + newPassword
- Public responses are generic and do not reveal whether Teacher ID and email matched.
- Reset token is read from query param and kept only in React component state.
## Admin's To-Do List (Admin-only, owner = authenticated admin username) [Debastab OPencode, 16/12/26, 9:33am]

- `GET http://localhost:8080/admin/todos` - List logged-in admin's tasks (optional query: `status=PENDING|COMPLETED`)
- `POST http://localhost:8080/admin/todos` - Create task for logged-in admin
- `GET http://localhost:8080/admin/todos/{todoId}` - Get one logged-in admin's task
- `PUT http://localhost:8080/admin/todos/{todoId}` - Update one logged-in admin's task
- `PATCH http://localhost:8080/admin/todos/{todoId}/status` - Update task status (`PENDING`/`COMPLETED`)
- `DELETE http://localhost:8080/admin/todos/{todoId}` - Delete one logged-in admin's task

**Body (POST/PUT):**
```json
{
  "title": "Prepare CA marks review",
  "description": "Check pending uploads",
  "priority": "HIGH",
  "status": "PENDING",
  "dueDate": "2026-12-20"
}
```

**Body (PATCH status):**
```json
{
  "status": "COMPLETED"
}
```


## Faculty To-Do List (TEACHER-only, owner = authenticated teacher_id / JWT subject)
Base path: `/faculty/todos` (protected by existing `/faculty/**` TEACHER rule)
- `GET /faculty/todos` (query: status, priority, q, sort)
- `GET /faculty/todos/summary`
- `GET /faculty/todos/{todoId}`
- `POST /faculty/todos`
- `PUT /faculty/todos/{todoId}`
- `PATCH /faculty/todos/{todoId}/complete`
- `PATCH /faculty/todos/{todoId}/reopen`
- `DELETE /faculty/todos/{todoId}`
Ownership: backend uses `Authentication.getName()` (teacher_id) and DAO scopes by `todo_id + teacher_id`. Works for Permanent and Visiting faculty (both TEACHER role).

## Student To-Do List (STUDENT-only, owner = authenticated student_id / JWT subject)
Base path: `/student/todos` (protected by existing `/student/**` STUDENT rule)
- `GET /student/todos` (query: status, priority, q, sort)
- `GET /student/todos/summary`
- `GET /student/todos/{todoId}`
- `POST /student/todos`
- `PUT /student/todos/{todoId}`
- `PATCH /student/todos/{todoId}/complete`
- `PATCH /student/todos/{todoId}/reopen`
- `DELETE /student/todos/{todoId}`
Ownership: backend uses `Authentication.getName()` (student_id) and DAO scopes by `todo_id + student_id`.

## Student Forgot Password & Reset Password URLs [Parambrata, 17/12/2026]

### Backend API URLs

- `POST http://localhost:8080/auth/student/forgot-password`
- `POST http://localhost:8080/auth/student/reset-password`

### Student Forgot Password — Email Reset Link (public) [Debastab OPencode, 18/12/26, 01:46 pm]

### 1. Request reset link

- `POST http://localhost:8080/auth/student/forgot-password`
- Body:

```json
{
  "studentId": "MCA2026003",
  "email": "student@example.com"
}
```

- `200` generic response:

```json
{
  "message": "If the details are valid, a password reset email will be sent."
}
```

- `400` when either field is blank:

```json
{
  "message": "Student ID and email are required"
}
```

- The backend verifies that the Student ID and email belong to the same active student. The public response does not reveal which value was wrong.
- The request uses the existing cookie/CSRF setup: `withCredentials: true`, `XSRF-TOKEN` cookie, and `X-XSRF-TOKEN` header.

### 2. Submit the new password

- `POST http://localhost:8080/auth/student/reset-password`
- Body:

```json
{
  "token": "GENERATED_TOKEN_FROM_EMAIL_LINK",
  "newPassword": "NewPassword@26"
}
```

- `200` response:

```json
{
  "message": "Password reset successfully"
}
```

- `400` response uses `message` for invalid/expired/already-used links or invalid password input. The frontend shows a generic invalid-link message and never renders stack traces.

### 3. Frontend routes and generated email link

- `http://localhost:5173/student/forgot-password` — Student ID + registered email form.
- `http://localhost:5173/student/reset-password?token=GENERATED_TOKEN` — reset password form opened from the email.

Backend configuration already present:

```properties
app.frontend.student-reset-password-url=${STUDENT_RESET_PASSWORD_URL:http://localhost:5173/student/reset-password}
```

- The backend appends `?token=...` to that configured URL.
- `STUDENT_RESET_PASSWORD_URL` was not set in the local `.env`, so the default `http://localhost:5173/student/reset-password` is used.
- No OTP endpoint is used in this Student flow.
- Backend was inspected only; no backend implementation was changed in this task.

### Admin forgot-reset password [Parambrata, 31/12/2026, at 01:54 am]

**Step 1. Initialize CSRF**

	In Postman, send:
	
	GET http://localhost:8080/auth/csrf
	
	Check that Postman receives the XSRF-TOKEN cookie.

**Step 2. Send Forgot Password request**

	POST
	
	http://localhost:8080/auth/admin/forgot-password
	
	Body → raw → JSON:
	
	{
	    "username": "admin",
	    "email": "your-configured-admin-email@gmail.com"
	}

**Step 3. Add request headers**

Go to Headers and add:

	| Key          | Value |
	| Content-Type | application/json |
	| X-XSRF-TOKEN | Paste your XSRF-TOKEN cookie value |
	
	Use the same process for the following URL:
	
	http://localhost:8080/auth/admin/reset-password

**Step 4. Test new Admin login**

	POST
	
	http://localhost:8080/auth/login