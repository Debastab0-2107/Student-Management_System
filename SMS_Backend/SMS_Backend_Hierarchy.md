## Project Structure (actual)

```text
SMS_Backend/
|-- pom.xml
|-- mvnw / mvnw.cmd
|-- SQLQuery.md
|-- URL.md
|-- SMS_Backend_Hierarchy.md
\-- src/
    |-- main/
    |   |-- java/com/example/demo/
    |   |   |-- DemoApplication.java
    |   |   |
    |   |   |-- config/
    |   |   |   |-- SecurityConfig.java
    |   |   |   |-- HibernateConfig.java
    |   |   |   |-- CorsConfig.java
    |   |   |   |-- PasswordConfig.java
    |   |   |   \-- WebMvcConfig.java
    |   |   |
    |   |   |-- Controller/
    |   |   |   |-- AdminController.java
    |   |   |   |-- AdminCAMarksController.java
    |   |   |   |-- AdminTodoController.java
    |   |   |   |-- AuthController.java
    |   |   |   |-- CAMarksController.java
    |   |   |   |-- EnvTestController.java
    |   |   |   |-- FacultyCAMarksController.java
    |   |   |   |-- FacultyController.java
    |   |   |   |-- FacultyPasswordResetController.java
    |   |   |   |-- FacultyStudentController.java
    |   |   |   |-- FacultyTodoController.java
    |   |   |   |-- GitTestController1.java
    |   |   |   |-- MarksController.java
    |   |   |   |-- SemesterResultAdminController.java
    |   |   |   |-- StudentController.java
    |   |   |   |-- StudentTodoController.java
    |   |   |   |-- SubjectController.java
    |   |   |   |-- SubjectTeacherAssignmentController.java
    |   |   |   |-- TeacherAuthController.java
    |   |   |   |-- TeacherCredentialController.java
    |   |   |   |-- TeacherPasswordController.java
    |   |   |   \-- TeacherProfileController.java
    |   |   |
    |   |   |-- dao/
    |   |   |   |-- AdminCredentialsDao.java
    |   |   |   |-- AdminTodoTaskDao.java
    |   |   |   |-- CAMarksDao.java
    |   |   |   |-- FacultyDao.java
    |   |   |   |-- FacultyPasswordResetDao.java
    |   |   |   |-- FacultyTodoTaskDao.java
    |   |   |   |-- MarksDao.java
    |   |   |   |-- StudentDao.java
    |   |   |   |-- StudentTodoTaskDao.java
    |   |   |   |-- SubjectDao.java
    |   |   |   \-- SubjectTeacherAssignmentDao.java
    |   |   |
    |   |   |-- daoimpl/
    |   |   |   |-- AdminCredentialsDaoImpl.java
    |   |   |   |-- AdminTodoTaskDaoImpl.java
    |   |   |   |-- CAMarksDaoImpl.java
    |   |   |   |-- FacultyDaoImpl.java
    |   |   |   |-- FacultyPasswordResetDaoImpl.java
    |   |   |   |-- FacultyTodoTaskDaoImpl.java
    |   |   |   |-- MarksDaoImpl.java
    |   |   |   |-- StudentDaoImpl.java
    |   |   |   |-- StudentTodoTaskDaoImpl.java
    |   |   |   |-- SubjectDaoImpl.java
    |   |   |   \-- SubjectTeacherAssignmentDaoImpl.java
    |   |   |
    |   |   |-- service/
    |   |   |   |-- AdminTodoTaskService.java
    |   |   |   |-- AuthService.java
    |   |   |   |-- CAMarksService.java
    |   |   |   |-- ExcelService.java
    |   |   |   |-- FacultyCAService.java
    |   |   |   |-- FacultyEmailService.java
    |   |   |   |-- FacultyPasswordResetService.java
    |   |   |   |-- FacultyTodoTaskService.java
    |   |   |   |-- ResultService.java
    |   |   |   |-- SemesterResultService.java
    |   |   |   |-- StudentTodoTaskService.java
    |   |   |   |-- SubjectService.java
    |   |   |   \-- SubjectTeacherAssignmentService.java
    |   |   |
    |   |   |-- serviceimpl/
    |   |   |   |-- AdminTodoTaskServiceImpl.java
    |   |   |   |-- AuthServiceImpl.java
    |   |   |   |-- CAMarksServiceImpl.java
    |   |   |   |-- ExcelServiceImpl.java
    |   |   |   |-- FacultyCAServiceImpl.java
    |   |   |   |-- FacultyEmailServiceImpl.java
    |   |   |   |-- FacultyPasswordResetServiceImpl.java
    |   |   |   |-- FacultyTodoTaskServiceImpl.java
    |   |   |   |-- ResultServiceImpl.java
    |   |   |   |-- SemesterResultServiceImpl.java
    |   |   |   |-- StudentTodoTaskServiceImpl.java
    |   |   |   |-- SubjectServiceImpl.java
    |   |   |   \-- SubjectTeacherAssignmentServiceImpl.java
    |   |   |
    |   |   |-- model/
    |   |   |   |-- AdminCredentials.java
    |   |   |   |-- AdminTodoTask.java
    |   |   |   |-- CAMarks.java
    |   |   |   |-- Faculty.java
    |   |   |   |-- FacultyPasswordReset.java
    |   |   |   |-- FacultyTodoTask.java
    |   |   |   |-- Marks.java
    |   |   |   |-- Student.java
    |   |   |   |-- StudentSemesterResult.java
    |   |   |   |-- StudentSubjectResult.java
    |   |   |   |-- StudentTodoTask.java
    |   |   |   |-- Subject.java
    |   |   |   \-- SubjectTeacherAssignment.java
    |   |   |
    |   |   |-- dto/
    |   |   |   |-- request/
    |   |   |   |   |-- AdminChangePasswordRequest.java
    |   |   |   |   |-- AdminTodoRequest.java
    |   |   |   |   |-- AdminTodoStatusRequest.java
    |   |   |   |   |-- BatchDeactivationRequest.java
    |   |   |   |   |-- BatchPromotionRequest.java
    |   |   |   |   |-- ChangePasswordRequest.java
    |   |   |   |   |-- FacultyDeactivateExcelRow.java
    |   |   |   |   |-- FacultyExcelRow.java
    |   |   |   |   |-- FacultyTodoRequest.java
    |   |   |   |   |-- LoginRequest.java
    |   |   |   |   |-- SemesterResultExcelRow.java
    |   |   |   |   |-- StudentExcelRow.java
    |   |   |   |   |-- StudentLoginRequest.java
    |   |   |   |   |-- StudentProfileUpdateRequest.java
    |   |   |   |   |-- StudentTodoRequest.java
    |   |   |   |   |-- SubjectExcelRow.java
    |   |   |   |   \-- UniversityIdentifierExcelRow.java
    |   |   |   \-- response/
    |   |   |       |-- AdminTodoResponse.java
    |   |   |       |-- ApiResponse.java
    |   |   |       |-- FacultyCAStudentResponse.java
    |   |   |       |-- FacultyStudentResponse.java
    |   |   |       |-- FacultyTodoResponse.java
    |   |   |       |-- FacultyTodoSummaryResponse.java
    |   |   |       |-- LoginResponse.java
    |   |   |       |-- StudentResultResponse.java
    |   |   |       |-- StudentTodoResponse.java
    |   |   |       |-- StudentTodoSummaryResponse.java
    |   |   |       \-- SubjectTeacherAssignmentResponse.java
    |   |   |
    |   |   |-- Security/
    |   |   |   |-- JwtAuthenticationFilter.java
    |   |   |   |-- JwtUtil.java
    |   |   |   \-- ... (security helpers)
    |   |   |
    |   |   |-- exception/
    |   |   |   \-- ... (global/validation exception handlers)
    |   |   |
    |   |   |-- util/
    |   |   |   \-- ... (utility helpers)
    |   |   |
    |   |   \-- POJO/
    |   |       \-- ... (plain objects / helper payload classes)
    |   |
    |   \-- resources/
    |       |-- application.properties
    |       |-- AdminCredentials.hbm.xml
    |       |-- AdminTodoTask.hbm.xml
    |       |-- CAMarks.hbm.xml
    |       |-- Faculty.hbm.xml
    |       |-- FacultyTodoTask.hbm.xml
    |       |-- Marks.hbm.xml
    |       |-- Student.hbm.xml
    |       |-- StudentSemesterResult.hbm.xml
    |       |-- StudentSubjectResult.hbm.xml
    |       |-- StudentTodoTask.hbm.xml
    |       |-- Subject.hbm.xml
    |       \-- SubjectTeacherAssignment.hbm.xml
    |
    \-- test/
        \-- java/com/example/demo/
            \-- ... (tests)
```

> Note: The tree above is a practical project map (key files/folders). Some helper files inside `Security/`, `exception/`, `util/`, and `POJO/` are grouped for readability.

---
	    
### Project GitHub Link
	https://github.com/Debastab0-2107/Student-Management_System
	
### admin credentials
	Body:
	{
    "username": "admin",
    "password": "admin123"
	}
	
### Update the FacultyServiceImpl.java [Priyanshu]
	I had modified the update() method of "FacultyServiceImpl.java" for uploading 	faculty records through admin's JWT token


### faculty[regular] upload(.xl) process through admin's JWT token [Priyanshu]
	POST:	http://localhost:8080/admin/faculty/regular/upload
	
### faculty[regular] de-activation process through admin's JWT token [Priyanshu]
	PUT:	http://localhost:8080/admin/faculty/regular/TEST_RF_2026_001/deactivate
	JSON Response:
	{
    	"teacherId": "TEST_RF_2026_001",
    	"status": false,
    	"message": "Regular faculty deactivated successfully"
	}
	
### Update AdminService.java and AdminServiceImple.java [Priyanshu]
	add the method in the interface and then implement the 	deactivateRegularFacultyById() method

### Add this deactivateRegularFacultyById in AdminController.java	[Priyanshu]
	
### faculty[visiting] upload process through admin's JWT token [Priyanshu]
	POST:	http://localhost:8080/admin/faculty/visiting
	Body â†’ raw â†’ JSON, containing teacherId, name, phoneNumber, and deptId.
	JSON Request Body:
	{
	  "teacherId": "TEST_VF_2026_003",
	  "name": "Test Visiting Faculty One",
	  "phoneNumber": "9000002003",
	  "facultyType": "VISITING",
	  "deptId": "MCA",
	  "status": true
	}

### faculty[visiting] de-activation process through admin's JWT token [Priyanshu]
	PUT:	http://localhost:8080/admin/faculty/visiting/TEST_VF_2026_004/deactivate

### Important: New regular faculty insertion rule	[Priyanshu]
	there is one distinction that is to be followed:
	when a new faculty arrives as a regular ones , if we want to add them with the 	existing (.xl) 	sheet then the records should be at 1st row, [XXX] don't put it at 	last or middle while 	uploading it through the JSON request
	

### Marks Upload of each student through Admin's token	[Priyanshu,20/10/2026]	
	##URL:
	POST:	http://localhost:8080/marks
	{
	    "marksId": "TEST_MARKS_001",
	    "studentId": "MCA2026001",
	    "subjectId": "MCAN-101",
	    "marks": 85.0
	}
	
### Marks review section	[Priyanshu]
	GET:	http://localhost:8080/marks/TEST_MARKS_001
	

###	Find out the active teachers	[Priyanshu]
	USE mca_student_management;
	SELECT teacher_id, name, faculty_type, status FROM faculty WHERE status = 1;
	
### Add the missing end-point through a controller class of teachers credentials	[Priyanshu]
	implement:
	TeacherCredentialController.java.

### Teacher Credentials through Admin's JWT token	[Priyanshu]
	POST:	http://localhost:8080/admin/teacher-credentials
	permanentfaculty@2026 or/ visitingfaculty@2026
	{
	  "teacherId": "TEST_RF_2026_002",
	  "initialPassword": "permanentfaculty@2026"
	}	
	
### Add teacher authorization file in Controller package	[Priyanshu]
	com.example.demo.Controller.TeacherAuthController.java 

### Teacher Login	[Priyanshu]
	POST:	http://localhost:8080/auth/teacher/login
	JSON request body:
	{
	  "teacherId": "TEST_RF_2026_002",
	  "password": "teacher@2026"
	}

### POST handler addition in MarksController.java	[Priyanshu]

### Update SecurityConfig.java	[Priyanshu]
	add annotation @EnableMethodSecurity
	
### Set MarksId in MarksController.java	[Priyanshu]
	marks.setMarksId(java.util.UUID.randomUUID().toString());
	
### Teacher upload numbers through his JWt login token (.xl)	[Priyanshu]
	key:			Type:		Value:
	file			File		.xlsx file
	semesterId		Text		real sem id
	
### New table creation for admin password changes	[Priyanshu, 02/11/26]
	  Select Bearer Token then paste token (obtained after Admin login).

### Admin Password Changing [Priyanshu, 02/11/26]
	JSON request body:
	{
	    "currentPassword": "admin_current_password",
	    "newPassword": "admin_new_password"
	}
	
### Admin NEW Password	[Priyanshu, 02/11/26]
	username: admin
	old password: admin123
	new password: admin456
	
### Student successfully seen the Ca marks
	[
	    {
	        "marksId": "TEST_MARKS_001",
	        "subjectId": "MCAN-101",
	        "totalMarks": 24.50,
	        "sem": "SEM1",
	        "caNo": 1
	    }
	]
	
##UPDATED CLASS for student De-Activation:--
		[Student.java,Student.hbm.xml,StudentDao.java,StudentDaoImpl.java,StudentService.java,StudentServiceImpl.java,AdminService.java,AdminServiceImpl.java,AdminController.java, AuthServiceImpl.java,JwtAuthenticationFilter.java
		Create a class :PasswordEncoderConfig and Modify SecurityConfig.java]
		
##UPDATED the AdminController for getting the list of students and getting semester id in frontend :-- Debastab 
		AdminController.java ( method name : getAllStudents())----2nd nov 7.08pm
		Student.java ( added attribute SemesterId and getter and setter )---- 2nd nov 8pm
		Student.hbm.xml ( added a property in line 101 -106 )---- 2nd nov 8pm
		StudentServiceImpl.java ( added line 141 - 147 )---- 2nd nov 8pm
		/StudentController.java (line 254, ) ---- 2nd nov 8pm
		
### Changes for doing (admin Subject upload through (.xlxs) file not using his own JWT token)	[Priyanshu, 05/11/26, 03:36am]
	1.	Update SubjectController.java [3 mapping added for 3 CRUD methods]
	2. Make another xl file containing subject details for upload
	3. Create SubjectExcelRow.java
	4. Create SubjectExcelParser.java
	5.	Update SubjectDao.java and Update SubjectDaoImpl.java
	6.	Update SubjectService.java and Update SubjectServiceImpl.java
	7. Update AdminController.java
	
### Faculty can view all student details
	1. Create FacultyStudentResponse.java
	2. Create FacultyStudentService.java
	3. Create FacultyStudentServiceImpl.java
	4. Create FacultyStudentController.java
	5. Update SecurityConfig.java
	
### Testing of Subjects uploaded through admins JWt token in xl file [Priyanshu, 06/11/26, 02:50am]
	 1. just admin login 
	 2. then by using his token, he can upload the subject (.xl) file to the existing db table of subject

### One field added in Subject table for maintaining active/inactive subject status
	is_active(0,1)
	
### Subject module updated	[Priyanshu, 06/11/26, 03:50am]
	1. Subject.java
	2. Subject.hbm.xml[Update Hibernate mapping]
	3. SubjectService.java
	4. SubjectServiceImpl.java
	5. SubjectController.java
	6. AdminController.java
	7. SubjectExcelParser.java
	8. SubjectDao.java
	9. SubjectDaoImpl.java
	
### Subject CRUD[By Admin] Integration Testing is done [Priyanshu, 06/11/26, 04:15am]

### One field added in Student table for maintaining active/inactive subject status [Priyanshu, 07/11/26, 02:55am]
	is_active(0,1) 

### Faculty should be able to open a student's details and see their CA marks semester-wise and subject-wise.	[Priyanshu, 07/11/26, 03:45am]
	1. FacultyStudentController.java
	2. CAMarksDao.java
	3. CAMarksDaoImpl.java
	4. CAMarksService.java
	5. CAMarksServiceImpl.java
	6. FacultyCAMarksController.java

### There is only one CA, no CA classifications(CA1, CA2...) needed [Priyanshu, 07/11/26, 04:30am]
	Path: src/main/java/com/example/demo/model/CAMarks.java
	Path: src/main/resources/CAMarks.hbm.xml
	Path: src/main/java/com/example/demo/dao/CAMarksDao.java
	Path: src/main/java/com/example/demo/daoimpl/CAMarksDaoImpl.java
	Path: src/main/java/com/example/demo/service/CAMarksService.java
	Path: src/main/java/com/example/demo/serviceimpl/CAMarksServiceImpl.java
	Path: src/main/java/com/example/demo/Controller/CAMarksController.java
	Path: src/main/java/com/example/demo/Controller/FacultyStudentController.java
	Path: src/main/java/com/example/demo/Controller/FacultyCAMarksController.java
	Path: src/main/java/com/example/demo/Controller/StudentController.java
	
### Resolve Subject model related class problems [Priyanshu, 07/11/26, 01:00pm]
	SubjectDaoImpl.java
	SubjectController.java
	SubjectDao.java
	
### Testing of the above Solved Problem	[Priyanshu, 07/11/26, 03:00pm]
	Through URLs for checking de-activation and updation 
	
	
### Changing the faculty files for extra features for three fields alternate pg, email, educational details	[Debastab, 08/11/26, 10.59am]
	File path:src/main/java/com/example/demo/model/Faculty.java
	File path:src/main/resources/Faculty.hbm.xml
	File path:src/main/java/com/example/demo/dao/FacultyDao.java--updateprofile() method added
	File path:src/main/java/com/example/demo/daoimpl/FacultyDaoImpl.java--updateprofile() method added
	File path:src/main/java/com/example/demo/service/FacultyService.java---updatePRofile() method added
	File path:src/main/java/com/example/demo/serviceimpl/FacultyServiceImpl.java---updatePRofile() method added
	** CREATED: File path: src/main/java/com/example/demo/Controller/TeacherProfileController.java
	** CREATED: File path: src/main/java/com/example/demo/Controller/TeacherCredentialController.java
	

### Changing the following classes for the direct credential entry of faculty	[Debastab, 10/11/26, 10.59am]
	File path:src/main/java/com/example/demo/dao/FacultyDao.java ---added a method: Faculty saveWithCredentials()
	File path: src/main/java/com/example/demo/daoimpl/FacultyDaoImpl.java----addea a method : Faculty saveWithCredentials()
	File path:src/main/java/com/example/demo/serviceimpl/FacultyServiceImpl.java
### Profile updation for individual faculty	[Priyanshu, 10/11/26, 04:31pm]
	JSON Body:
	{
	    "teacherId" : "TEST_RF_2026_004",
	    "name": "Test Regular Faculty Four",
	    "phoneNumber": "9000001004",
	    "alternatePhoneNumber" : "7984568295",
	    "email": "teacher@example.com",
	    "educationalDetails": "MCA, PhD",
	    "facultyType": "REGULAR"
	}
	
###  Batch promotion [Priyanshu, 10/11/26, 06:52pm]
	1. Add the promotion request DTO class  BatchPromotionRequest.java
	2. Update StudentDao.java
	3. Update StudentDaoImpl.java
	4. Update StudentService.java
	5. Update StudentServiceImpl.java
	6. Update AdminService.java
	7. Update AdminServiceImpl.java
	8. Update AdminController.java
	
### Required 
	Content-Type: application/json
	Authorization: Bearer YOUR_ADMIN_JWT_TOKEN
	JSOn Body:
	{
    	"sessionId": "2026-28",
    	"courseId": "MCA",
    	"currentSemesterId": "1" //2,3,4
	}

### Student Login Body [Priyanshu, 10/11/26, 07:56pm]
	{
	    "studentId": "MCA2026003",
	    "password": "student@26"
	}
	
### Batch De-activation [Priyanshu, 10/11/26, 08:48pm]
	1. Create the request DTO BatchDeactivationRequest.java
	2. Update StudentService.java
	3. Update StudentDao.java
	4. Update StudentDaoImpl.java
	5. Update StudentServiceImpl.java
	6. Update AdminController.java
	
### Batch De-activation JSON Body [Priyanshu, 10/11/26, 08:50pm]
	Content-Type: application/json
	Authorization: Bearer YOUR_ADMIN_JWT_TOKEN
	{
    "sessionId": "2026-28",
    "courseId": "MCA",
    "semesterId": "4"
	}
	
### New table created for subjec-wise teacher assignment [Priyanshu, 14/11/26, 03:30pm]
	Updated classes/files
	- CAMarksController.java
	- SecurityConfig.java
	- HibernateConfig.java
	- SubjectTeacherAssignment.hbm.xml
	New classes
	- SubjectTeacherAssignment.java
	- SubjectTeacherAssignmentDao.java
	- SubjectTeacherAssignmentDaoImpl.java
	- SubjectTeacherAssignmentService.java
	- SubjectTeacherAssignmentServiceImpl.java
	- SubjectTeacherAssignmentController.java
###  Valid and Invalid both types of xlsx sheets are made then validation checking [Priyanshu, 14/11/26, 08:58pm]
	../TestData/~$Valid_Teacher_CA_Marks_Upload.xlsx
        ../TextData/Invalid_Teacher_CA_Marks_Upload.xlsx
        
	


### NChanges done in following files for frontend value response getting [Debastab, 14/11/26, 10:00pm]
     File path : SMS_Backend/src/main/java/com/example/demo/Controller/StudentController.java-- updated  for the uni roll and uni reg

### Problem1: a mismatched Excel teacher ID is rejected. However, it does not prove that a teacher is restricted to their assigned subjects. [Priyanshu, 16/11/26, 12:41pm] 
	1. Modify SubjectTeacherAssignmentDao.java
	2. Modify SubjectTeacherAssignmentDaoImpl.java
	3. Modify SubjectTeacherAssignmentServiceImpl.java

### Test those  [Priyanshu, 16/11/26, 01:10pm]
	Test 1 â€” Correct teacher, active assignment, correct semester
	Test 2 â€” Correct teacher, unassigned subject
	Test 3 â€” Correct teacher, deactivated assignment
	Test 4 â€” Verify inactive faculty cannot upload marks

### Problem2: Verify student belongs to the selected semester. [Priyanshu, 16/11/26, 05:55pm]
### Problem3: Verify subject belongs to the selected semester. [Priyanshu, 16/11/26, 06:16pm]
	1. Modify dao/SubjectTeacherAssignmentDao.java
	2. Modify daoimpl/SubjectTeacherAssignmentDaoImpl.java
	3. Modify serviceimpl/SubjectTeacherAssignmentServiceImpl.java
	
### [Debastab, 18/11/26, 10:10pm] Changong for viewing of student list
    1. modified : SMS_Backend/src/main/java/com/example/demo/Controller/AdminController.java in getAllStudents() 
    
### [Debastab, 19/11/26, 5:10pm] Subjectâ€“Faculty Assignment Management: Excel-Based Assignment and UI-Based Update/Delete
    CREATED :SMS_Backend/src/main/java/com/example/demo/dto/response--SubjectTeacherAssignmentResponse class 
    ADDED :SMS_Backend/src/main/java/com/example/demo/dao/SubjectTeacherAssignmentDao.java--getActiveAssignments() 
    ADDED :SMS_Backend/src/main/java/com/example/demo/daoimpl/SubjectTeacherAssignmentDaoImpl.java--getActiveAssignments() 
    ADDED: SMS_Backend/src/main/java/com/example/demo/service/SubjectTeacherAssignmentService.java--getActiveAssignments()
    ADDED: SMS_Backend/src/main/java/com/example/demo/serviceimpl/SubjectTeacherAssignmentService.java--getActiveAssignments()
    ADDED: SMS_Backend/src/main/java/com/example/demo/Controller/SubjectTeacherAssignmentController.java--getAssignments()
    

### Student marks upload through EXCEL sheet [Parambrata , 22/11/2026 at 03:52 pm]
	change in springboot:
		Create MarksPolicy.java(util),SemesterResultExcelRow.java(dto.request),StudentSubjectResult.java(model),StudentSemesterResult.java(model)
	SemesterResultValidationException.java(/exception)
	SemesterResultDao[This is interface] (/dao)
	SemesterResultDaoImpl(/daoimpl)
	SemesterResultExcelParser.java(util)
	SemesterResultService[interface](/service)
	SemesterResultServiceImpl(/serviceimpl)
	SemesterResultAdminController(/controller)
	
	Update:-----
      GlobalExceptionHandler.java
	
	
	
		Inside "/resource" create below files:----------
		StudentSubjectResult.hbm.xml
		StudentSemesterResult.hbm.xml
		
### Changing thses parts [Debastab , 26/11/2026 at 03:52 pm]
    src/main/java/com/example/demo/dao/SubjectDao.java-added reactive()
    src/main/java/com/example/demo/daoimpl/SubjectDaoImpl.java-added reactive()
    src/main/java/com/example/demo/serviceimpl/SubjectServiceImpl.java---changed the createSubject()
    src/main/java/com/example/demo/serviceimpl/SubjectServiceImpl.java---changed the importSubjectsFromExcel()
    
### Changing for student viewing result [Debastab , 28/11/2026 at 10:10 am]
    StudentController() updated
    
## Each student can view their own result[Parambrata , 28/11/26 at 11:04 am]
      modification of class:---------
      StudentController.java
      SemesterResultService.java
      SemesterResultServiceImpl.java
      SemesterResultDao.java
      SemesterResultDaoImpl.java	
      
      Create new class(/dto.response):--
      StudentResultResponse.java
      
### Admin & faculty update in class [Priyanshu, 28/11/26, 05:30pm]
	SemesterResultService.java
	SemesterResultServiceImpl.java --> normalize() method
	SemesterResultDao.java
	SemesterResultDaoImpl.java
	FacultyStudentController.java
	SemesterResultAdminController.java
	
### Course name should be added + drop-down choice of course name in Studnet's result view [Priyanshu, 01/12/26, 02:30am]
### What should change in each view? 
	User role	Course selection		Backend behaviour
	Student		No manual selection		Automatically use the logged-in student's course
	Faculty		MCA / BCA dropdown		Display results belonging to selected course
	Admin		MCA / BCA dropdown		Display results belonging to selected course, or all courses	
	
### Class changes [Priyanshu, 01/12/26, 02:50am]
	No.	Class								Modification
	1	SemesterResultDao.java				Accept courseId in student retrieval
	2	SemesterResultDaoImpl.java			HQL course filtering
	3	SemesterResultService.java			Add course-filtered method parameters
	4	SemesterResultServiceImpl.java		Filter results and include courseId in response
	5	FacultyStudentController.java		Accept courseId query parameter
	6	SemesterResultAdminController.java	Accept courseId query parameter

### Individual testing of Result view [Priyanshu, 01/12/26, 03:00 - 03:30am]
	1. Student -- ok
	2. Faculty -- ok 
	3. Admin -- ok
	
### CourseId/course name showed in CA-Marks view also [Priyanshu, 01/12/26, 11:10am - 12:10pm]
	1. add AdminCAMarksController.java
	2. update StudentController.java
	3. update AdminController.java
	4. update FacultyCAMarksController.java
	5. update CAMarksDao.java
    6. update CAMarksDaoImpl.java
    7. update CAMarksService.java
    8. update CAMarksServiceImpl.java

### Sem marks acc to courses [Debastab, 01/12/26, 11:06pm]
	1. updated SemesterResultServiceImpl.java
	
	
### Only assigned teacher to a subject can see that ca marks  [Debastab, 02/12/26, 11:06am]
	1. UPDATED - src/main/java/com/example/demo/serviceimpl/SubjectTeacherAssignmentServiceImpl.java--validateTeacherCanUpload() [step  4 part)U
    2. ADDED - src/main/java/com/example/demo/dao/SubjectTeacherAssignmentDao.java--getActiveAssignmentsByTeacherId()
	3. ADDED - src/main/java/com/example/demo/dao/SubjectTeacherAssignmentDaoIMPl.java--getActiveAssignmentsByTeacherId()	
    4. ADDED - src/main/java/com/example/demo/service/SubjectTeacherAssignmentService.java---getActiveAssignmentsByTeacherId
	6.ADDED - src/main/java/com/example/demo/service/SubjectTeacherAssignmentServiceImpl.java---getActiveAssignmentsByTeacherId
	7. ADDED -  src/main/java/com/example/demo/Controller/FacultyCAMarksController.java---getActiveAssignmentsForLoggedInTeacher() --- API for assigned teachers
	8. CREATED new class :src/main/java/com/example/demo/dto/response/FacultyCAStudentResponse.java
	9. ADDED - src/main/java/com/example/demo/dao/CAMarksDao.java--findAssignedStudentsWithCAMarks
	10. ADDED - src/main/java/com/example/demo/dao/CAMarksDaoImpl.java--findAssignedStudentsWithCAMarks
	11. ADDED - src/main/java/com/example/demo/serviceimpl/CAMarksService.java---- getAssignedStudentsWithCAMarks()
	12. ADDED - src/main/java/com/example/demo/serviceimpl/CAMarksServiceImpl.java---- getAssignedStudentsWithCAMarks().	
     13. UPDATED - src/main/java/com/example/demo/daoimpl/CAMarksDaoImpl.java----findAssignedStudentsWithCAMarks() [support numeric and SEM-prefixed student semester values]
     14. UPDATED - src/main/java/com/example/demo/serviceimpl/CAMarksServiceImpl.java----validateCAMarks() [allow DAO-generated marksId for new records]
     15. UPDATED - src/main/java/com/example/demo/Controller/FacultyCAMarksController.java----getAssignedStudentsWithCAMarks() [add semester format validation]
     16. UPDATED - src/main/java/com/example/demo/service/CAMarksService.java----uploadFacultyCAMarks()
     17. UPDATED - src/main/java/com/example/demo/serviceimpl/CAMarksServiceImpl.java----validateCAMarks(), uploadFacultyCAMarks(), constructor dependency injection
     18. UPDATED - src/main/java/com/example/demo/daoimpl/CAMarksDaoImpl.java----findAssignedStudentsWithCAMarks() [numeric semester values only]
     19. UPDATED - src/main/java/com/example/demo/Controller/FacultyCAMarksController.java----getCAMarksBySemester(), getAssignedStudentsWithCAMarks(), uploadFacultyCAMarks()
     20. UPDATED - src/main/java/com/example/demo/config/HibernateConfig.java----sessionFactory() [corrected CA_Marks.hbm.xml resource registration]
     21. UPDATED - src/main/java/com/example/demo/daoimpl/CAMarksDaoImpl.java----saveOrUpdateAll(), findBySemesterIdAndCourseId(), findAssignedStudentsWithCAMarks()
     
     
     
### Backend security feature adding [ Parambrata , at 12:03 pm ] 
	   
	Modified / Existing classes
		1. Student.java
		2. Student.hbm.xml
		3. StudentDao.java
		4. StudentDaoImpl.java
		5. StudentService.java
		6. StudentServiceImpl.java
		7. AuthService.java
		8. AuthServiceImpl.java
		9. JwtUtil.java
		10. AuthController.java
		11. JwtAuthenticationFilter.java
		12. SecurityConfig.java
	
	Newly Created classes
		1. CookieUtil.java
		2. RateLimitFilter.java
		
	Modified configuration file
		1. application.properties
	     
### HTTPOnly JWT Cookie authentication for the Teacher login by storing the JWT in the existing sms_token cookie and removing it from the response body, while preserving existing authentication logic. [Priyanshu , 07/12/26, 08:50pm] 	
	1. Updated TeacherAuthController.java
	2. Updated SecurityConfig.java	     

### Token view Changes when teacher/student login [Priyanshu , 07/12/26, 09:00pm]      
	--Status should be 200 OK for valid credentials.
	--Response body should not contain token.
	--Check Postman's Cookies section for sms_token.
	--Confirm that the cookie has the HttpOnly attribute.
	

### Database changes (SEM1 to 1) [Priyanshu, 08/12/26, 03:09am]
	1. ca_marks
	2. student_semester_result
	3. student_subject_result
	4. EXTRA COLUMN ADDED token_version IN STUDENT TABLE
	
### Back-end changes [Priyanshu, 08/12/26, 03:30am]
	1. update CAMarksServiceImpl.java
	2. update CAMarksController.java
	3. update AdminCAMarksController.java
	4. update SemesterResultServiceImpl.java Replaced the complete normalizeSemester() method
	
### testing done till single user perspective [Priyanshu, 08/12/26, 04:20am]
	
### listen one thing that i finally understand, just agree either clarify clearly [Priyanshu, 09/12/26, 01:28am]
	1. teacher1 login- under a clear new request[teacher1 credentials]
	2. teacher2 login- under a clear new request[teacher2 credentials]]
	3. teacher3 login- under a clear new request[teacher3 credentials]]
	4. teacher4 login- under a clear new request[teacher4 credentials]]
	5. teacher1 student view- under a clear new request[teacher1 bearer(sms_token) token]
	6. teacher2 student view- under a clear new request[teacher2 bearer(sms_token) token]
	7. teacher3 student view- under a clear new request[teacher3 bearer(sms_token) token]
	8. teacher4 student view- under a clear new request[teacher4 bearer(sms_token) token]

### testing done till multiple teacher perspective [Priyanshu, 09/12/26, 02:00am]
### Special URL:
	1. POST http://localhost:8080/auth/teacher/login
	2. GET http://localhost:8080/faculty/results?courseId=BCA	or MCA
	


### JUST MAKING THE URL ca-marks toi internal-marks [Debastab, 12/12/26, 12:20am]
	1. CAMarksController.java
	2. FacultyCAMarksController.java
	3. FacultyStudentController.java
	4. StudentController.java
	5. AdminCAMarksController.java
	
### The purpose of the faculty_password_reset_tokens table is to temporarily store password-reset requests for faculty members without changing the existing faculty login or credential tables. [Priyanshu, 13/12/26, 09:35pm]
	
	
### Your existing FacultyDaoImpl uses Hibernate, while TeacherPasswordController uses JdbcTemplate for operations on teacher_credentials.

### For the new reset-token table [Priyanshu, 13/12/26 to 14/12/26, 09:50pm-03:10am]
	1. Create FacultyPasswordReset.java
	2. Create FacultyPasswordResetDao.java
	3. Create FacultyPasswordResetDaoImpl.java
	4. Create FacultyPasswordResetService.java
	5. Create FacultyEmailService.java
	6. Create FacultyPasswordResetServiceImpl.java
	7. Add the email dependency
	8. Add the frontend reset URL
	9. Create FacultyEmailServiceImpl.java
	10. Add SMTP configuration to application.properties
	11. Add email credentials to your .env
	12. Update .env.example.example
	13. Create FacultyPasswordResetController.java
	14. Update SecurityConfig.java
	15. GlobalExceptionHandler.java
	
### Console-based forgot & reset is implemented and tested [Priyanshu, 14/12/26, 03:03am]
	1. Faculty Forgot Password
	Body â†’ raw â†’ JSON:
	{
	    "teacherId": "BCA_Faculty_2026_001",
	    "email": "dpp202526@gmail.com"
	}

	2. ### this appears on STS Console	
	====================================
	FACULTY PASSWORD RESET EMAIL
	Recipient: dpp202526@gmail.com
	RESET LINK: http://localhost:5173/reset-password?token=R932FwEyknYvcSWuhZpIrWLvDkQO3zp2lGnonxouivE
	====================================

	next-->
	
	3. Faculty Reset Password
	Body → raw → JSON:
	2. Faculty Reset Password
	Body -> raw -> JSON:
	{
	    "token": "PASTE_RESET_TOKEN_FROM_STS_CONSOLE",
	    "newPassword": "NewPassword@123"
	}
	Expected response:
	{
	    "message": "Faculty password has been reset successfully"
	}
	
### What was the actual problem?	[Priyanshu, 14/12/26, 03:13am]
Your application was trying to connect to Gmail's SMTP server, but Gmail rejected the login credentials.

	Possible reasons include:
	1. Using your normal Gmail password instead of a Google App Password.
	2. Incorrect Google App Password (it must be the generated 16-character password).
	3. Two-Step Verification not enabled on the Google account.
	4. Incorrect spring.mail.username or spring.mail.password environment variables.
	5. Incorrect SMTP configuration.

## Personal To-Do List Module (Admin / Faculty / Student)

> Last updated: 2026-03-15 (manual MySQL SQL executed by user for all todo tables; no DB-changing SQL executed by agent)

### 1) Admin To-Do (added first) — [ DEABSTAB OPENCODE 2026-03-15]
**Scope/ownership**
- Admin-only personal todo module (owner = authenticated admin username from Authentication.getName()).
- All CRUD/status/delete operations are scoped by dmin_username + todo_id (no owner from frontend).
- Endpoints are under /admin/todos (already protected by existing ADMIN security rule).

**Backend (layered, native Hibernate XML)**
- Model: model/AdminTodoTask.java
- Hibernate mapping: 
esources/AdminTodoTask.hbm.xml (dmin_todo_task)
- DAO: dao/AdminTodoTaskDao.java -> daoimpl/AdminTodoTaskDaoImpl.java (SessionFactory/HQL, owner-scoped)
- Service: service/AdminTodoTaskService.java -> serviceimpl/AdminTodoTaskServiceImpl.java (validation/defaults/status rules)
- Controller: Controller/AdminTodoController.java (/admin/todos)
- DTOs: dto/request/AdminTodoRequest.java, dto/request/AdminTodoStatusRequest.java, dto/response/AdminTodoResponse.java

**Frontend (Admin section)**
- Page: SMS_Frontend/src/pages/admin/AdminTodoList.jsx
- Route: /admin/todo-list in SMS_Frontend/src/App.jsx (admin protected route)
- Navigation/UI: "To-Do List" nav item in SMS_Frontend/src/components/admin/AdminLayout.jsx and dashboard card in SMS_Frontend/src/pages/admin/AdminDashboard.jsx

**DB (manual SQL)**
- dmin_todo_task SQL prepared in SMS_Backend/SQLQuery.md and user-confirmed executed in MySQL CLI.

---

### 2) Faculty To-Do (added) — [DEABSTAB OPENCODE 2026-03-15]
**Scope/ownership**
- Personal todo module for **Faculty** (works for both **Permanent** and **Visiting** faculty; same TEACHER auth flow).
- Owner = authenticated 	eacher_id from Authentication.getName() (JWT subject). No owner accepted from client.
- All CRUD/complete/reopen/delete queries scoped by 	eacher_id + todo_id.
- Endpoints under /faculty/todos (protected by existing /faculty/** -> TEACHER rule).

**Backend (layered, native Hibernate XML)**
- Model: model/FacultyTodoTask.java
- Hibernate mapping: 
esources/FacultyTodoTask.hbm.xml (aculty_todo_task, includes completed_at)
- DAO: dao/FacultyTodoTaskDao.java -> daoimpl/FacultyTodoTaskDaoImpl.java (owner-scoped filters/search/sort/summary)
- Service: service/FacultyTodoTaskService.java -> serviceimpl/FacultyTodoTaskServiceImpl.java (validation/defaults/status + completed_at rules)
- Controller: Controller/FacultyTodoController.java (/faculty/todos)
- DTOs: dto/request/FacultyTodoRequest.java, dto/response/FacultyTodoResponse.java, dto/response/FacultyTodoSummaryResponse.java
- Config registration: config/HibernateConfig.java registers FacultyTodoTask.hbm.xml (kept hibernate.hbm2ddl.auto=none)

**Frontend (Faculty section; both faculty types)**
- Page: SMS_Frontend/src/pages/faculty/FacultyTodoList.jsx (real API integration)
- Routes (protected, role + faculty type): /faculty/permanent/todo-list, /faculty/visiting/todo-list in SMS_Frontend/src/App.jsx
- Navigation/UI: "To-Do List" dashboard card + navigation handling in SMS_Frontend/src/pages/faculty/FacultyDashboard.jsx (	odo -> ${facultyBase}/todo-list)

**DB (manual SQL)**
- aculty_todo_task SQL (CREATE TABLE + indexes + FK to aculty.teacher_id + checks) added to SMS_Backend/SQLQuery.md; user-confirmed executed in MySQL CLI.

---

### 3) Student To-Do (added) — [DEABSTAB OPENCODE 2026-03-15]
**Scope/ownership**
- Personal todo module for **Student**.
- Owner = authenticated student_id from Authentication.getName() (JWT subject). No owner accepted from client.
- All CRUD/complete/reopen/delete queries scoped by student_id + todo_id.
- Endpoints under /student/todos (protected by existing /student/** -> STUDENT rule).

**Backend (layered, native Hibernate XML)**
- Model: model/StudentTodoTask.java
- Hibernate mapping: 
esources/StudentTodoTask.hbm.xml (student_todo_task, includes completed_at)
- DAO: dao/StudentTodoTaskDao.java -> daoimpl/StudentTodoTaskDaoImpl.java (owner-scoped filters/search/sort/summary)
- Service: service/StudentTodoTaskService.java -> serviceimpl/StudentTodoTaskServiceImpl.java (validation/defaults/status + completed_at rules)
- Controller: Controller/StudentTodoController.java (/student/todos)
- DTOs: dto/request/StudentTodoRequest.java, dto/response/StudentTodoResponse.java, dto/response/StudentTodoSummaryResponse.java
- Config registration: config/HibernateConfig.java registers StudentTodoTask.hbm.xml (kept hibernate.hbm2ddl.auto=none)

**Frontend (Student section)**
- Page: SMS_Frontend/src/pages/student/StudentTodoList.jsx (real API integration)
- Route (protected, inside StudentLayout): /student/todo-list in SMS_Frontend/src/App.jsx
- Navigation/UI: "To-Do List" item added in SMS_Frontend/src/components/layout/Sidebar.jsx

**DB (manual SQL)**
- student_todo_task SQL (CREATE TABLE + indexes + FK to student.student_id + checks) added to SMS_Backend/SQLQuery.md; user-confirmed executed in MySQL CLI.

---

### 4) Common notes (all To-Do modules)
- Architecture preserved: Model -> Hibernate XML Mapping -> DAO -> DAOImpl -> Service -> ServiceImpl -> Controller (no Spring Data JPA / no annotation entity mapping).
- Security preserved: cookie JWT (sms_token) + CSRF (XSRF-TOKEN / X-XSRF-TOKEN), no JWT in browser storage, no auth/CSRF bypass.
- DB changes were **manual only** (SQL in SQLQuery.md); agent did not execute DB-changing SQL.
- Validation status (2026-03-15): backend compile PASS (mvnw -q -DskipTests compile), frontend build PASS (
pm run build).


### FORGOT-RESET Password and Result Publish Email [Parambrata, 17/12/2026, at 07:28 pm]

**Vital Backend Notes – Student SMS**

### 1. Student Forgot Password & Reset Password

	| Package |       Class               | Action |

	| /model | StudentPasswordReset.java | CREATE |
	| /dao | StudentPasswordResetDao.java | CREATE |
	| /daoimpl | StudentPasswordResetDaoImpl.java | CREATE |
	| /service | StudentPasswordResetService.java | CREATE |
	| /serviceimpl | StudentPasswordResetServiceImpl.java | CREATE |
	| /service | StudentEmailService.java | CREATE |
	| /serviceimpl | StudentEmailServiceImpl.java | CREATE |
	| /dto/request | StudentForgotPasswordRequest.java | CREATE |
	| /dto/request | StudentResetPasswordRequest.java | CREATE |
	| /Controller | StudentPasswordResetController.java | CREATE |
	| /config | SecurityConfig.java | UPDATE |
	| Database | student_password_reset_tokens | CREATE TABLE |

Existing supporting classes used: StudentDao, StudentDaoImpl, Student.java, CookieUtil and JwtUtil (as applicable to the existing implementation).

### 2. Result Release Email Notification

	| Package | Class | Action |
	|---|---|---|
	| /service | StudentEmailService.java | UPDATE |
	| /serviceimpl | StudentEmailServiceImpl.java | UPDATE |
	| /serviceimpl | SemesterResultServiceImpl.java | UPDATE |

No new database table required.

### 3. Common Email Configuration

	| File | Action |
	|---|---|
	| .env | UPDATE – Gmail SMTP credentials |
	| application.properties | UPDATE – Spring Mail configuration |

---

### Faculty Forgot Password & Reset Password [Priyanshu, 18/12/26, at 04:20 am]

We moved SQL/JdbcTemplate code from the Service layer into the DAO layer to follow the project's architecture properly.

**Files updated:**

	- FacultyPasswordResetDao.java
	- FacultyPasswordResetDaoImpl.java
	- FacultyPasswordResetServiceImpl.java

### Here is what it does (Forgot/Reset) [Priyanshu, 18/12/26, at 04:20 pm]

	1. Generates a secure random token.
	2. Stores only the SHA-256 hash of the token in MySQL.
	3. Sets a 15-minute expiry.
	4. Sends the original token through email.
	5. Validates the token when the user resets their password.
	6. Hashes the new password using PasswordEncoder.
	7. Marks the token as used so it cannot be reused.
### Contact Us form automatically sends email to dpp202526@gmail.com [Debastab, 25/12/26, 12:27pm]

	1. ADDED - src/main/java/com/example/demo/dto/request/ContactMessageRequest.java -- ContactMessageRequest (name, email, category, subject, message)
	
	2. ADDED - src/main/java/com/example/demo/service/ContactEmailService.java -- sendContactMessage()
	
	3. ADDED - src/main/java/com/example/demo/serviceimpl/ContactEmailServiceImpl.java -- sendContactMessage(), stripHeaderBreaks()
	
	4. ADDED - src/main/java/com/example/demo/Controller/ContactController.java -- submitContactMessage(), allowRequest()
	
	5. UPDATED - src/main/java/com/example/demo/config/SecurityConfig.java -- securityFilterChain() (added "/api/contact" to permitAll)
	
	6. UPDATED - src/main/resources/application.properties -- app.contact.recipient-email (defaults to dpp202526@gmail.com)


### Admin forgot and reset password [Parambrata, 31/12/26 at 01:20 am]

1. New classes to CREATE

	| Package | Class |
	|---|---|
	| /model | AdminPasswordReset.java |
	| /dao | AdminPasswordResetDao.java |
	| /daoimpl | AdminPasswordResetDaoImpl.java |
	| /service | AdminPasswordResetService.java |
	| /serviceimpl | AdminPasswordResetServiceImpl.java |
	| /dto/request | AdminForgotPasswordRequest.java |
	| /dto/request | AdminResetPasswordRequest.java |
	| /Controller | AdminPasswordResetController.java |

2. Existing classes to UPDATE

	| Package | Class |
	|---|---|
	| /service | StudentEmailService.java |
	| /serviceimpl | StudentEmailServiceImpl.java |
	| /config | SecurityConfig.java |
	| /service and /serviceimpl | Existing Admin authentication service |
	| /config | Existing Admin authentication configuration |

Other changes:

	- .env – Add AUTH_ADMIN_EMAIL.
	- application.properties – Map the Admin email.
	- MySQL – Create admin_password_reset_tokens table.