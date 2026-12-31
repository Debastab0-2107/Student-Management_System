### Mysql faculty table creation query [Priyanshu, 28/10/26]
	CREATE TABLE faculty (
	    teacher_id   VARCHAR(50)  NOT NULL,
	    name         VARCHAR(100) NOT NULL,
	    phone_number VARCHAR(20)  DEFAULT NULL,
	    faculty_type VARCHAR(30)  NOT NULL,
	    dept_id      VARCHAR(50)  DEFAULT NULL,
	    status       TINYINT(1)   NOT NULL DEFAULT 1,
	    PRIMARY KEY (teacher_id)
	);

### Mysql student table creation query [Priyanshu, 28/10/26]
	CREATE TABLE student (
    student_id           VARCHAR(50)  NOT NULL,
    name                 VARCHAR(100) NOT NULL,
    phone_number         VARCHAR(20)  DEFAULT NULL,
    email                VARCHAR(150) DEFAULT NULL,
    year_of_admission    VARCHAR(20)  DEFAULT NULL,
    date_of_birth        VARCHAR(30)  DEFAULT NULL,
    course_id            VARCHAR(50)  DEFAULT NULL,
    session_id           VARCHAR(50)  DEFAULT NULL,
    current_semester_id  VARCHAR(50)  DEFAULT NULL,
    password_hash        VARCHAR(255) DEFAULT NULL,
    must_change_password TINYINT(1)   NOT NULL DEFAULT 1,
    father_name          VARCHAR(100) NOT NULL DEFAULT '',
    father_phone_number  VARCHAR(20)  NOT NULL,
    mother_name          VARCHAR(100) NOT NULL DEFAULT '',
    mother_phone_number  VARCHAR(20)  NOT NULL,

    PRIMARY KEY (student_id)
	);

### Mysql subject table creation query [Priyanshu, 28/10/26]
	CREATE TABLE subject (
	    subject_id   VARCHAR(50)  NOT NULL,
	    subject_name VARCHAR(100) NOT NULL,
	    course_id    VARCHAR(50)  NULL DEFAULT NULL,
	    semester_id  VARCHAR(50)  NULL DEFAULT NULL,
	    PRIMARY KEY (subject_id)
	);

### Mysql CA Marks upload table creation query	[Priyanshu,20/10/2026]
	## SQL Query:
	USE mca_student_management;
	CREATE TABLE CA_MARKS (
	    marks_id    VARCHAR(50)  NOT NULL,
	    student_id  VARCHAR(50)  NOT NULL,
	    teacher_id  VARCHAR(50)  NOT NULL,
	    subject_id  VARCHAR(50)  NOT NULL,
	    total_marks DECIMAL(5,2) NOT NULL,
	    sem         VARCHAR(20)  NOT NULL,
	    ca_no       INT          NOT NULL,
    CONSTRAINT pk_ca_marks PRIMARY KEY (marks_id),
    CONSTRAINT chk_ca_marks_nonnegative CHECK (total_marks >= 0),
    CONSTRAINT chk_ca_marks_ca_no CHECK (ca_no > 0)
	);
	
### Mysql Teacher Credentials table creation query	[Priyanshu, 20/10/26]
	USE mca_student_management;
	
	CREATE TABLE teacher_credentials (
	    teacher_id VARCHAR(50) PRIMARY KEY,
	    password_hash VARCHAR(255) NOT NULL,
	    must_change_password TINYINT(1) NOT NULL DEFAULT 1,

    CONSTRAINT fk_teacher_credentials_faculty
        FOREIGN KEY (teacher_id)
        REFERENCES faculty(teacher_id)
	);
	
### Mysql Marks_ID_Sequence table creation query	[Priyanshu, 20/10/26]
	USE mca_student_management;	
	CREATE TABLE IF NOT EXISTS marks_id_sequence (
	    sequence_name VARCHAR(50) PRIMARY KEY,
	    next_value BIGINT NOT NULL
	);	
	INSERT INTO marks_id_sequence (sequence_name, next_value)
	VALUES ('TEST_MARKS', 2)
	ON DUPLICATE KEY UPDATE sequence_name = VALUES(sequence_name);
	
	SELECT * FROM marks_id_sequence;
	
### Mysql ADMIN_CREDENTIALS table creation query	[Priyanshu, 02/11/26]
	CREATE TABLE ADMIN_CREDENTIALS (
	    username VARCHAR(100) NOT NULL PRIMARY KEY,
	    password_hash VARCHAR(100) NOT NULL,
	    password_changed TINYINT(1) NOT NULL DEFAULT 0,
	    CONSTRAINT chk_admin_password_changed
	        CHECK (password_changed IN (0, 1))
	);

### MySql Student table update for student De-Activation :----- [Parambrata , 02/11/2026 at 17:33 pm]
		##Update Student Table:[run below SQL command]
		ALTER TABLE student ADD COLUMN is_active BOOLEAN NOT NULL DEFAULT TRUE;
		
		
### MySql Student table semester_id will now start from 1 :----- [Debastab , 02/11/2026 at 7:58 pm]		
		ALTER TABLE student MODIFY COLUMN current_semester_id VARCHAR(50) DEFAULT '1';
		
### MySql Subject table field addition for active/inactive subjects	[Priyanshu, 06/11/26, 03:16am, 07/11/26, 02:55am]
	USE mca_student_management;
	ALTER TABLE subject ADD COLUMN is_active TINYINT(1) NOT NULL DEFAULT 1;
	
### Verify the Student table
	SELECT student_id, name, is_active FROM student;

### CA Number field Removal [Priyanshu, 07/11/26, 04:30am]
	ALTER TABLE ca_marks DROP COLUMN ca_no, ADD CONSTRAINT uq_ca_marks_student_subject_sem
    UNIQUE (student_id, subject_id, sem);
    
### [Debastab, 08/11/26, 10:50am] changing the faculty table in sql
	ALTER TABLE faculty
    ADD COLUMN alternate_phone_number VARCHAR(20) NULL,
    ADD COLUMN educational_details TEXT NULL,
    ADD COLUMN email VARCHAR(150) NULL;	
    
    DESC faculty;
    
## [Parambrata, 08/11/2026 , 07:26 pm] add roll and reg no field in student table and make them unique field
	ALTER TABLE student
	ADD COLUMN university_roll_no VARCHAR(50) NULL,
	ADD COLUMN university_registration_no VARCHAR(100) NULL;
	
	//For making them unique field run below queries:----
	CREATE UNIQUE INDEX uk_student_university_roll
	ON student(university_roll_no);

	CREATE UNIQUE INDEX uk_student_university_reg
	ON student(university_registration_no);
   
### First 5rows of table [Priyanshu, 10/11/26, 05:30am]
	SELECT * FROM student LIMIT 5;
	SELECT * FROM subject LIMIT 5;
	
### Student table view [Priyanshu, 10/11/26, 08:00pm]
	SELECT student_id, name, current_semester_id, is_active FROM student WHERE session_id = '2026-28' AND course_id = 'MCA' ORDER BY student_id;
	
### Entire Batch Status [Priyanshu, 10/11/26, 08:12pm]
	SELECT    current_semester_id,    is_active,    COUNT(*) AS total_students FROM student 	WHERE 	session_id = '2026-28'  AND course_id = 'MCA' GROUP BY current_semester_id, 	is_active ORDER BY 	current_semester_id, is_active;
	+---------------------+-----------+----------------+
	| current_semester_id | is_active | total_students |
	+---------------------+-----------+----------------+
	| 2                   |         0 |              1 |
	| 5                   |         1 |             24 |
	+---------------------+-----------+----------------+
	
### batch de-activation 
	SELECT    student_id,    name,    session_id,    course_id,    current_semester_id,    	is_active FROM student WHERE session_id = '2026-28'  AND course_id = 'MCA'  AND 	current_semester_id = '4'  AND is_active = 1;
	Result: Empty set (0.05 sec)
	
### Select five randomly deactivated students [Priyanshu, 10/11/26, 08:59pm]
	SELECT student_id, is_active FROM student WHERE session_id = '2026-28' AND course_id = 	'MCA' AND current_semester_id = '4' AND is_active = 0 ORDER BY RAND() LIMIT 5;
	

### MySql subject_teacher_assignment table Creation [Priyanshu, 14/11/26, 03:30pm]
	CREATE TABLE subject_teacher_assignment (
    teacher_id VARCHAR(50) NOT NULL,
    subject_id VARCHAR(50) NOT NULL,
    session_id VARCHAR(50) NOT NULL,

    is_active TINYINT(1) NOT NULL DEFAULT 1,

    assigned_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP NOT NULL
        DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (teacher_id, subject_id, session_id),

    INDEX idx_assignment_subject_session
        (subject_id, session_id, is_active),

    CONSTRAINT fk_assignment_teacher
        FOREIGN KEY (teacher_id)
        REFERENCES faculty(teacher_id),

    CONSTRAINT fk_assignment_subject
        FOREIGN KEY (subject_id)
        REFERENCES subject(subject_id)

	) ENGINE=InnoDB
	  DEFAULT CHARSET=utf8mb4
	  COLLATE=utf8mb4_0900_ai_ci;
	  
### Students table view [Priyanshu, 14/11/26, 06:30pm]
	SELECT    session_id,    course_id,    current_semester_id,    is_active,    COUNT(*) AS total_students FROM student WHERE session_id = '2026-28'  AND course_id = 'MCA' GROUP BY    session_id,    course_id,    current_semester_id,    is_active ORDER BY current_semester_id, is_active;
	
### De-activate the existing assignment temporarily 
	UPDATE subject_teacher_assignment SET is_active = 0 WHERE teacher_id = 'TEST_RF_2026_004'  AND subject_id = 'MCAN-105'  AND session_id = '2026-28';

### After testing, restore the assignment:
	UPDATE subject_teacher_assignment SET is_active = 1 WHERE teacher_id = 'TEST_RF_2026_004'  AND subject_id = 'MCAN-105'  AND session_id = '2026-28';
	

## Create two table for semester marks upload by xl file [ Parambrata , 23/11/2026 , at 01:35 am]
		CREATE TABLE student_subject_result (

    result_id VARCHAR(36) NOT NULL,

    student_id VARCHAR(50) NOT NULL,

    subject_id VARCHAR(50) NOT NULL,

    semester_id VARCHAR(50) NOT NULL,

    theory_marks DECIMAL(5,2) NOT NULL,

    practical_marks DECIMAL(5,2) NOT NULL,

    ca_marks DECIMAL(5,2) NOT NULL,

    total_marks DECIMAL(5,2) NOT NULL,

    grade VARCHAR(10) NOT NULL,

    status VARCHAR(20) NOT NULL,

    PRIMARY KEY (result_id),

    CONSTRAINT fk_subject_result_student
        FOREIGN KEY (student_id)
        REFERENCES student(student_id),

    CONSTRAINT fk_subject_result_subject
        FOREIGN KEY (subject_id)
        REFERENCES subject(subject_id),

    CONSTRAINT uq_student_subject_semester
        UNIQUE (student_id, subject_id, semester_id)

		);
		
		
		CREATE TABLE student_semester_result (
    semester_result_id VARCHAR(36) NOT NULL,
    student_id VARCHAR(50) NOT NULL,
    semester_id VARCHAR(20) NOT NULL,
    sgpa DECIMAL(4,2) NULL,

    PRIMARY KEY (semester_result_id),

    CONSTRAINT uk_student_semester
        UNIQUE (student_id, semester_id),

    CONSTRAINT fk_semester_result_student
        FOREIGN KEY (student_id)
        REFERENCES student(student_id)
       ) ENGINE=InnoDB;
       
       
    >>Updation : -----------------
       UPDATE subject set semester_id = '1' WHERE subject_id = 'MCAN-101';
       [run same query for MCAN-102,103 and 104]
    
    >>Delete some record from student table IF present:-----------
    
	    DELETE FROM subject_teacher_assignment WHERE subject_id = 'MCA601';
	    DELETE FROM subject WHERE subject_id = 'MCA601';[run two queries]
	   
	    like this delete MCA602 and 3 and run both queries just change id value
    
    
## Update the ca table : Debastab 2nd dec:
     ALTER TABLE ca_marks
     MODIFY COLUMN ca_no INT NOT NULL DEFAULT 1;
    ====================     
     USE mca_student_management;

    ALTER TABLE ca_marks
    ADD CONSTRAINT uq_ca_student_subject_sem
    UNIQUE (student_id, subject_id, sem);
    

### One column add in student table [ Parambrata ,at 12:04 ]
     
     ALTER TABLE student ADD COLUMN token_version BIGINT NOT NULL DEFAULT 0;
     
     
### Database changes [Priyanshu, 08/12/26, 03:12am]
	START TRANSACTION;
	-- 1. CA marks
	UPDATE ca_marks SET sem = TRIM(
	    REPLACE(
	        REPLACE(UPPER(sem), 'SEMESTER', ''),
	        'SEM', ''
	    )
	)
	WHERE UPPER(TRIM(sem))REGEXP '^(SEM|SEMESTER)[[:space:]]*[0-9]+$';
	
	-- 2. Subject-wise results
	UPDATE student_subject_result SET semester_id = TRIM(
	    REPLACE(
	        REPLACE(UPPER(semester_id), 'SEMESTER', ''),
	        'SEM', ''
	    )
	)
	WHERE UPPER(TRIM(semester_id))
	REGEXP '^(SEM|SEMESTER)[[:space:]]*[0-9]+$';
	
	-- 3. Semester-wise results
	UPDATE student_semester_result SET semester_id = TRIM(
	    REPLACE(
	        REPLACE(UPPER(semester_id), 'SEMESTER', ''),
	        'SEM', ''
	    )
	)
	WHERE UPPER(TRIM(semester_id))REGEXP '^(SEM|SEMESTER)[[:space:]]*[0-9]+$';
	
	-- 4. Subject master
	UPDATE subject SET semester_id = TRIM(
	    REPLACE(
	        REPLACE(UPPER(semester_id), 'SEMESTER', ''),
	        'SEM', ''
	    )
	)
	WHERE UPPER(TRIM(semester_id)) REGEXP '^(SEM|SEMESTER)[[:space:]]*[0-9]+$';
	
	-- 5. Student master
	UPDATE student
	SET current_semester_id = TRIM(
	    REPLACE(
	        REPLACE(UPPER(current_semester_id), 'SEMESTER', ''),
	        'SEM', ''
	    )
	)
	WHERE UPPER(TRIM(current_semester_id)) REGEXP '^(SEM|SEMESTER)[[:space:]]*[0-9]+$';
	COMMIT;
	
### Verify the tables 
	SELECT sem, COUNT(*) FROM ca_marks GROUP BY sem;SELECT semester_id, COUNT(*) FROM student_subject_result GROUP BY semester_id;SELECT semester_id, COUNT(*) FROM student_semester_result GROUP BY semester_id;SELECT semester_id, COUNT(*) FROM subject GROUP BY semester_id;SELECT current_semester_id, COUNT(*) FROM student GROUP BY current_semester_id;
	
### Update the tables [Priyanshu, 08/12/26, 03:35am]
	START TRANSACTION;
	
	1. UPDATE ca_marks SET sem = TRIM(REGEXP_REPLACE(UPPER(sem), '^SEMESTER[[:space:]]*|^SEM[[:space:]]*', ''))WHERE UPPER(TRIM(sem)) REGEXP '^SEM(ESTER)?[[:space:]]*[0-9]+$';
	2. UPDATE student_subject_result SET semester_id = TRIM(REGEXP_REPLACE(UPPER(semester_id), '^SEMESTER[[:space:]]*|^SEM[[:space:]]*', ''))WHERE UPPER(TRIM(semester_id)) REGEXP '^SEM(ESTER)?[[:space:]]*[0-9]+$';
	3. UPDATE student_semester_result SET semester_id = TRIM(REGEXP_REPLACE(UPPER(semester_id), '^SEMESTER[[:space:]]*|^SEM[[:space:]]*', ''))WHERE UPPER(TRIM(semester_id)) REGEXP '^SEM(ESTER)?[[:space:]]*[0-9]+$';
	4. UPDATE subject SET semester_id = TRIM(REGEXP_REPLACE(UPPER(semester_id), '^SEMESTER[[:space:]]*|^SEM[[:space:]]*', ''))WHERE UPPER(TRIM(semester_id)) REGEXP '^SEM(ESTER)?[[:space:]]*[0-9]+$';		[###OPTIONAL###]
	5. UPDATE student SET current_semester_id = TRIM(REGEXP_REPLACE(UPPER(current_semester_id), '^SEMESTER[[:space:]]*|^SEM[[:space:]]*', ''))WHERE UPPER(TRIM(current_semester_id)) REGEXP '^SEM(ESTER)?[[:space:]]*[0-9]+$';	[###OPTIONAL###]
	
### Hibernate generates a query that MySQL cannot execute. [Priyanshu, 08/12/26, 03:56am]
	-- ALTER TABLE student ADD COLUMN token_version BIGINT NOT NULL DEFAULT 0;
	
### Admin-only To-Do List (Admin task ownership by authenticated admin username) [Debastab OpenCode, 15/12/2026]
	-- CONFIRMED EXECUTED BY USER in MySQL CLI on mca_student_management.
	-- Reason for corrected collation: admin_credentials.username is utf8mb4_unicode_ci.

	START TRANSACTION;

	CREATE TABLE IF NOT EXISTS admin_todo_task (
	    todo_id        BIGINT       NOT NULL AUTO_INCREMENT,
	    admin_username VARCHAR(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
	    title          VARCHAR(255) NOT NULL,
	    description    TEXT         NULL,
	    priority       VARCHAR(20)  NOT NULL DEFAULT 'MEDIUM',
	    status         VARCHAR(20)  NOT NULL DEFAULT 'PENDING',
	    due_date       DATE         NULL,
	    created_at     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
	    updated_at     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

	    CONSTRAINT pk_admin_todo_task PRIMARY KEY (todo_id),

	    CONSTRAINT fk_admin_todo_task_admin
	        FOREIGN KEY (admin_username)
	        REFERENCES admin_credentials(username)
	        ON DELETE CASCADE
	        ON UPDATE CASCADE,

	    CONSTRAINT chk_admin_todo_task_status
	        CHECK (status IN ('PENDING', 'COMPLETED')),

	    CONSTRAINT chk_admin_todo_task_priority
	        CHECK (priority IN ('LOW', 'MEDIUM', 'HIGH'))
	) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

	CREATE INDEX idx_admin_todo_task_admin_username ON admin_todo_task (admin_username);
	CREATE INDEX idx_admin_todo_task_admin_status ON admin_todo_task (admin_username, status);
	CREATE INDEX idx_admin_todo_task_admin_due_date ON admin_todo_task (admin_username, due_date);
	CREATE INDEX idx_admin_todo_task_admin_created_at ON admin_todo_task (admin_username, created_at);

	-- Verification queries (run after execution)
	-- DESCRIBE admin_todo_task;
	-- SHOW INDEX FROM admin_todo_task;

### Faculty + Student Personal To-Do List (Personal Task Tables) [OpenCode, 15/03/2026 | Date/Time stamp: 2026-03-15, manual MySQL CLI run confirmed by user]
	-- STATUS: CONFIRMED EXECUTED BY USER in MySQL CLI (database: mca_student_management).
	-- PURPOSE:
	--   1) Create faculty_todo_task (owner = faculty.teacher_id, works for Permanent + Visiting faculty)
	--   2) Create student_todo_task (owner = student.student_id)
	-- IMPORTANT:
	--   - Run manually in MySQL CLI only. DO NOT run via application startup / Hibernate ddl-auto.
	--   - Keep collation as utf8mb4_unicode_ci to match existing faculty/student tables.

	-- ============================================================
	-- STEP 0 (PRE-CHECKS) - Run first (read-only)
	-- ============================================================
	-- Confirm you are on the correct DB and owner columns/collations match:
	-- SELECT DATABASE();
	-- SHOW CREATE TABLE faculty;
	-- SHOW CREATE TABLE student;
	-- SHOW FULL COLUMNS FROM faculty LIKE 'teacher_id';
	-- SHOW FULL COLUMNS FROM student LIKE 'student_id';
	--
	-- Expected owner keys:
	--   faculty.teacher_id  VARCHAR(50) PRIMARY KEY (utf8mb4_unicode_ci)
	--   student.student_id  VARCHAR(50) PRIMARY KEY (utf8mb4_unicode_ci)

	-- ============================================================
	-- OPTIONAL (ONLY IF NEEDED LATER) - Admin To-Do completed_at
	-- ============================================================
	-- Admin To-Do SQL was already executed earlier without completed_at.
	-- Current Admin code does NOT require this column.
	-- Run only if you want schema consistency with Faculty/Student todo tables:
	-- ALTER TABLE admin_todo_task
	--   ADD COLUMN completed_at DATETIME NULL DEFAULT NULL AFTER due_date;

	-- ============================================================
	-- STEP 1 - Create FACULTY To-Do table (paste/run this block)
	-- ============================================================
	CREATE TABLE IF NOT EXISTS faculty_todo_task (
	    todo_id      BIGINT       NOT NULL AUTO_INCREMENT,
	    teacher_id   VARCHAR(50)  NOT NULL,
	    title        VARCHAR(255) NOT NULL,
	    description  TEXT         NULL,
	    priority     VARCHAR(10)  NOT NULL DEFAULT 'MEDIUM',
	    status       VARCHAR(20)  NOT NULL DEFAULT 'PENDING',
	    due_date     DATE         NULL,
	    completed_at DATETIME     NULL,
	    created_at   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
	    updated_at   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

	    CONSTRAINT pk_faculty_todo_task PRIMARY KEY (todo_id),

	    CONSTRAINT fk_faculty_todo_task_teacher
	        FOREIGN KEY (teacher_id)
	        REFERENCES faculty (teacher_id)
	        ON DELETE CASCADE
	        ON UPDATE CASCADE,

	    CONSTRAINT chk_faculty_todo_task_status
	        CHECK (status IN ('PENDING', 'IN_PROGRESS', 'COMPLETED')),

	    CONSTRAINT chk_faculty_todo_task_priority
	        CHECK (priority IN ('LOW', 'MEDIUM', 'HIGH'))
	) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

	-- STEP 1B - Indexes for faculty_todo_task (run after STEP 1)
	CREATE INDEX idx_faculty_todo_task_teacher_id ON faculty_todo_task (teacher_id);
	CREATE INDEX idx_faculty_todo_task_teacher_status ON faculty_todo_task (teacher_id, status);
	CREATE INDEX idx_faculty_todo_task_teacher_priority ON faculty_todo_task (teacher_id, priority);
	CREATE INDEX idx_faculty_todo_task_teacher_due_date ON faculty_todo_task (teacher_id, due_date);
	CREATE INDEX idx_faculty_todo_task_teacher_created_at ON faculty_todo_task (teacher_id, created_at);

	-- ============================================================
	-- STEP 2 - Create STUDENT To-Do table (paste/run this block)
	-- ============================================================
	CREATE TABLE IF NOT EXISTS student_todo_task (
	    todo_id      BIGINT       NOT NULL AUTO_INCREMENT,
	    student_id   VARCHAR(50)  NOT NULL,
	    title        VARCHAR(255) NOT NULL,
	    description  TEXT         NULL,
	    priority     VARCHAR(10)  NOT NULL DEFAULT 'MEDIUM',
	    status       VARCHAR(20)  NOT NULL DEFAULT 'PENDING',
	    due_date     DATE         NULL,
	    completed_at DATETIME     NULL,
	    created_at   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
	    updated_at   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

	    CONSTRAINT pk_student_todo_task PRIMARY KEY (todo_id),

	    CONSTRAINT fk_student_todo_task_student
	        FOREIGN KEY (student_id)
	        REFERENCES student (student_id)
	        ON DELETE CASCADE
	        ON UPDATE CASCADE,

	    CONSTRAINT chk_student_todo_task_status
	        CHECK (status IN ('PENDING', 'IN_PROGRESS', 'COMPLETED')),

	    CONSTRAINT chk_student_todo_task_priority
	        CHECK (priority IN ('LOW', 'MEDIUM', 'HIGH'))
	) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

	-- STEP 2B - Indexes for student_todo_task (run after STEP 2)
	CREATE INDEX idx_student_todo_task_student_id ON student_todo_task (student_id);
	CREATE INDEX idx_student_todo_task_student_status ON student_todo_task (student_id, status);
	CREATE INDEX idx_student_todo_task_student_priority ON student_todo_task (student_id, priority);
	CREATE INDEX idx_student_todo_task_student_due_date ON student_todo_task (student_id, due_date);
	CREATE INDEX idx_student_todo_task_student_created_at ON student_todo_task (student_id, created_at);

	-- ============================================================
	-- STEP 3 (POST-CHECKS) - Run after CREATE (read-only verification)
	-- ============================================================
	-- DESCRIBE faculty_todo_task;
	-- SHOW INDEX FROM faculty_todo_task;
	-- SHOW CREATE TABLE faculty_todo_task;
	--
	-- DESCRIBE student_todo_task;
	-- SHOW INDEX FROM student_todo_task;
	-- SHOW CREATE TABLE student_todo_task;

	-- ============================================================
	-- STEP 4 (OPTIONAL SANITY CHECKS) - FK/data sanity (read-only)
	-- ============================================================
	-- SELECT teacher_id, name, faculty_type FROM faculty LIMIT 5;
	-- SELECT student_id, name FROM student LIMIT 5;
	-- SELECT * FROM faculty_todo_task WHERE teacher_id NOT IN (SELECT teacher_id FROM faculty);
	-- SELECT * FROM student_todo_task WHERE student_id NOT IN (SELECT student_id FROM student);
	
	
### Student pass token table for FORGOT PASSWORD[Parambrata , 17/12/2026 at 02:56 pm ]
	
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

### Faculty pass token table for FORGOT PASSWORD	[Priyanshu , 18/12/2026 at 08:53 pm ]
	CREATE TABLE faculty_password_reset_tokens (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    teacher_id VARCHAR(50) NOT NULL,
    token_hash CHAR(64) NOT NULL,
    expires_at DATETIME NOT NULL,
    used TINYINT(1) NOT NULL DEFAULT 0,
    created_at DATETIME NOT NULL DEFAULT 	CURRENT_TIMESTAMP,

    UNIQUE KEY uk_reset_token_hash (token_hash),
    INDEX idx_reset_teacher_id (teacher_id),
    INDEX idx_reset_expiry (expires_at),

    CONSTRAINT fk_reset_faculty
        FOREIGN KEY (teacher_id)
        REFERENCES faculty(teacher_id)
        ON DELETE CASCADE

	) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 	COLLATE=utf8mb4_0900_ai_ci;
	
	DESC faculty_password_reset_tokens;
	SHOW CREATE TABLE faculty_password_reset_tokens;
	
	
	
###Admin forgot-reset password [ Parambrata ,31/12/26 at 01:23am]
	USE mca_student_management;

	CREATE TABLE admin_password_reset_tokens (
	    id BIGINT PRIMARY KEY AUTO_INCREMENT,
	    admin_username VARCHAR(100) NOT NULL,
	    token_hash VARCHAR(255) NOT NULL UNIQUE,
	    expires_at DATETIME NOT NULL,
	    used BOOLEAN NOT NULL DEFAULT FALSE,
	    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
	);