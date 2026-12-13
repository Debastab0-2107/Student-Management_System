# Student Management System — API Endpoint's Reference

**Base URL:** `http://localhost:8080`

========================================================================================

## Authentication

- `POST http://localhost:8080/auth/login` — Admin's login
- `POST http://localhost:8080/auth/student/login` — Student login
- `POST http://localhost:8080/auth/teacher/login` — Faculty login

## Admin's — Student & Faculty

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

## Teacher — Student Details and Marks

- `GET http://localhost:8080/faculty/students` — View student details
- `GET http://localhost:8080/faculty/ca-marks` — View CA marks
- `GET http://localhost:8080/faculty/students/MCA2026001/ca-marks` — View CA marks for a specific student
- `GET http://localhost:8080/faculty/ca-marks/semester/SEM1` — View CA marks by semester

## Teacher — Profile Management

- `GET http://localhost:8080/faculty/profile` — Get the logged-in teacher's profile  
  **Added:** 08/11/2026, 11:36 AM IST
- `PUT http://localhost:8080/faculty/profile` — Update the logged-in teacher's profile  
  **Added:** 08/11/2026, 11:36 AM IST
- `PUT http://localhost:8080/faculty/password` — Change the logged-in teacher's password  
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
- `DELETE http://localhost:8080/subject/MCAN-101` — Delete without an XLSX file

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
	
**### Faculty CA Marks – Assigned Teacher Access and Marks Management [Debastab, 02/12/26, 03:38pm]**

    1. GET [http://localhost:8080/faculty/ca-marks/assignments](http://localhost:8080/faculty/ca-marks/assignments) — Get assigned subjects for the logged-in teacher.
    2. GET [http://localhost:8080/faculty/ca-marks/subject/SUB001/students?sessionId=2025-2027&semesterId=1](http://localhost:8080/faculty/ca-marks/subject/SUB001/students?sessionId=2025-2027&semesterId=1) — Get assigned students and their existing CA marks for a particular subject.
    3. GET [http://localhost:8080/faculty/ca-marks/semester/1?courseId=MCA](http://localhost:8080/faculty/ca-marks/semester/1?courseId=MCA) — View CA marks by semester with a course filter.
    4. POST [http://localhost:8080/faculty/ca-marks/upload](http://localhost:8080/faculty/ca-marks/upload) — Upload new CA marks or update existing marks.
    **Note:** All endpoints require the logged-in teacher's Bearer JWT token.
	
	
### 1. Faculty Forgot Password	[Priyanshu, 14/12/26, 03:10pm]
	POST http://localhost:8080/faculty/password/forgot
###	2. Faculty Reset Password	[Priyanshu, 14/12/26, 03:10pm]
	POST http://localhost:8080/faculty/password/reset