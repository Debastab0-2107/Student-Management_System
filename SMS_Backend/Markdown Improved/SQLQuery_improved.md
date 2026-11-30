# 🗃️ Student Management System — SQL Query Reference

> **Database:** `mca_student_management` (MySQL)
> A running log of table creation scripts, schema migrations, and verification queries. Entries appear in the order they were recorded.

---

## 📑 Table Index

| Table | Purpose |
|-------|---------|
| `faculty` | Faculty records |
| `student` | Student records |
| `subject` | Subject master data |
| `CA_MARKS` | Continuous assessment marks |
| `teacher_credentials` | Teacher login credentials |
| `marks_id_sequence` | Marks ID sequence counter |
| `ADMIN_CREDENTIALS` | Admin login credentials |
| `subject_teacher_assignment` | Teacher ↔ subject ↔ session mapping |
| `student_subject_result` | Per-subject semester results |
| `student_semester_result` | Per-semester SGPA |

---

# 🏗️ Part 1 — Table Creation

### 🧑‍🏫 `faculty` table

> 📝 *Priyanshu · 28/10/26*

```sql
CREATE TABLE faculty (
    teacher_id   VARCHAR(50)  NOT NULL,
    name         VARCHAR(100) NOT NULL,
    phone_number VARCHAR(20)  DEFAULT NULL,
    faculty_type VARCHAR(30)  NOT NULL,
    dept_id      VARCHAR(50)  DEFAULT NULL,
    status       TINYINT(1)   NOT NULL DEFAULT 1,
    PRIMARY KEY (teacher_id)
);
```

---

### 🎓 `student` table

> 📝 *Priyanshu · 28/10/26*

```sql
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
```

---

### 📚 `subject` table

> 📝 *Priyanshu · 28/10/26*

```sql
CREATE TABLE subject (
    subject_id   VARCHAR(50)  NOT NULL,
    subject_name VARCHAR(100) NOT NULL,
    course_id    VARCHAR(50)  NULL DEFAULT NULL,
    semester_id  VARCHAR(50)  NULL DEFAULT NULL,
    PRIMARY KEY (subject_id)
);
```

---

### 📝 `CA_MARKS` table

> 📝 *Priyanshu · 20/10/2026*

```sql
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
```

> ℹ️ The `ca_no` column was later removed — see [CA Number Field Removal](#️-ca-number-field-removal).

---

### 🔐 `teacher_credentials` table

> 📝 *Priyanshu · 20/10/26*

```sql
USE mca_student_management;

CREATE TABLE teacher_credentials (
    teacher_id           VARCHAR(50)  PRIMARY KEY,
    password_hash        VARCHAR(255) NOT NULL,
    must_change_password TINYINT(1)   NOT NULL DEFAULT 1,

    CONSTRAINT fk_teacher_credentials_faculty
        FOREIGN KEY (teacher_id)
        REFERENCES faculty(teacher_id)
);
```

---

### 🔢 `marks_id_sequence` table

> 📝 *Priyanshu · 20/10/26*

```sql
USE mca_student_management;

CREATE TABLE IF NOT EXISTS marks_id_sequence (
    sequence_name VARCHAR(50) PRIMARY KEY,
    next_value    BIGINT NOT NULL
);

INSERT INTO marks_id_sequence (sequence_name, next_value)
VALUES ('TEST_MARKS', 2)
ON DUPLICATE KEY UPDATE sequence_name = VALUES(sequence_name);

SELECT * FROM marks_id_sequence;
```

---

### 🛡️ `ADMIN_CREDENTIALS` table

> 📝 *Priyanshu · 02/11/26*

```sql
CREATE TABLE ADMIN_CREDENTIALS (
    username         VARCHAR(100) NOT NULL PRIMARY KEY,
    password_hash    VARCHAR(100) NOT NULL,
    password_changed TINYINT(1)   NOT NULL DEFAULT 0,

    CONSTRAINT chk_admin_password_changed
        CHECK (password_changed IN (0, 1))
);
```

---

### 🧩 `subject_teacher_assignment` table

> 📝 *Priyanshu · 14/11/26, 03:30 PM*

```sql
CREATE TABLE subject_teacher_assignment (
    teacher_id  VARCHAR(50) NOT NULL,
    subject_id  VARCHAR(50) NOT NULL,
    session_id  VARCHAR(50) NOT NULL,

    is_active   TINYINT(1)  NOT NULL DEFAULT 1,

    assigned_at TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP,

    updated_at  TIMESTAMP   NOT NULL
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
```

---

### 🏁 Semester Result Tables (Excel-Based Marks Upload)

> 📝 *Parambrata · 23/11/2026, 01:35 AM*

Two tables are created for uploading semester marks through an Excel file.

```sql
CREATE TABLE student_subject_result (

    result_id       VARCHAR(36)  NOT NULL,

    student_id      VARCHAR(50)  NOT NULL,

    subject_id      VARCHAR(50)  NOT NULL,

    semester_id     VARCHAR(50)  NOT NULL,

    theory_marks    DECIMAL(5,2) NOT NULL,

    practical_marks DECIMAL(5,2) NOT NULL,

    ca_marks        DECIMAL(5,2) NOT NULL,

    total_marks     DECIMAL(5,2) NOT NULL,

    grade           VARCHAR(10)  NOT NULL,

    status          VARCHAR(20)  NOT NULL,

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
```

```sql
CREATE TABLE student_semester_result (
    semester_result_id VARCHAR(36)  NOT NULL,
    student_id         VARCHAR(50)  NOT NULL,
    semester_id        VARCHAR(20)  NOT NULL,
    sgpa               DECIMAL(4,2) NULL,

    PRIMARY KEY (semester_result_id),

    CONSTRAINT uk_student_semester
        UNIQUE (student_id, semester_id),

    CONSTRAINT fk_semester_result_student
        FOREIGN KEY (student_id)
        REFERENCES student(student_id)
) ENGINE=InnoDB;
```

#### 🔧 Follow-up: Update Subject Semesters

```sql
UPDATE subject SET semester_id = '1' WHERE subject_id = 'MCAN-101';
```

> Run the same query for `MCAN-102`, `MCAN-103` and `MCAN-104`.

#### 🧹 Follow-up: Delete Records If Present

Run **both** queries, then repeat for `MCA602` and `MCA603` by changing only the ID value:

```sql
DELETE FROM subject_teacher_assignment WHERE subject_id = 'MCA601';
DELETE FROM subject WHERE subject_id = 'MCA601';
```

---

# 🔄 Part 2 — Schema Migrations

### 🚫 Student De-Activation Column

> 📝 *Parambrata · 02/11/2026, 05:33 PM*

Update the `student` table by running:

```sql
ALTER TABLE student ADD COLUMN is_active BOOLEAN NOT NULL DEFAULT TRUE;
```

---

### 1️⃣ Semester IDs Now Start From 1

> 📝 *Debastab · 02/11/2026, 07:58 PM*

```sql
ALTER TABLE student MODIFY COLUMN current_semester_id VARCHAR(50) DEFAULT '1';
```

---

### 📚 Active/Inactive Flag for Subjects

> 📝 *Priyanshu · 06/11/26, 03:16 AM · 07/11/26, 02:55 AM*

```sql
USE mca_student_management;
ALTER TABLE subject ADD COLUMN is_active TINYINT(1) NOT NULL DEFAULT 1;
```

**Verify the `student` table:**

```sql
SELECT student_id, name, is_active FROM student;
```

---

### ✂️ CA Number Field Removal

> 📝 *Priyanshu · 07/11/26, 04:30 AM*

```sql
ALTER TABLE ca_marks
    DROP COLUMN ca_no,
    ADD CONSTRAINT uq_ca_marks_student_subject_sem
        UNIQUE (student_id, subject_id, sem);
```

---

### 🧑‍🏫 Extra Faculty Fields

> 📝 *Debastab · 08/11/26, 10:50 AM*

```sql
ALTER TABLE faculty
    ADD COLUMN alternate_phone_number VARCHAR(20)  NULL,
    ADD COLUMN educational_details    TEXT         NULL,
    ADD COLUMN email                  VARCHAR(150) NULL;

DESC faculty;
```

---

### 🪪 University Roll & Registration Numbers (Unique)

> 📝 *Parambrata · 08/11/2026, 07:26 PM*

Add the roll and registration number fields to the `student` table:

```sql
ALTER TABLE student
    ADD COLUMN university_roll_no         VARCHAR(50)  NULL,
    ADD COLUMN university_registration_no VARCHAR(100) NULL;
```

Make them unique by running:

```sql
CREATE UNIQUE INDEX uk_student_university_roll
    ON student(university_roll_no);

CREATE UNIQUE INDEX uk_student_university_reg
    ON student(university_registration_no);
```

---

# 🔍 Part 3 — Verification & Utility Queries

### 👀 First 5 Rows of Tables

> 📝 *Priyanshu · 10/11/26, 05:30 AM*

```sql
SELECT * FROM student LIMIT 5;
SELECT * FROM subject LIMIT 5;
```

---

### 📋 Student Table View

> 📝 *Priyanshu · 10/11/26, 08:00 PM*

```sql
SELECT student_id, name, current_semester_id, is_active
FROM student
WHERE session_id = '2026-28'
  AND course_id  = 'MCA'
ORDER BY student_id;
```

---

### 📊 Entire Batch Status

> 📝 *Priyanshu · 10/11/26, 08:12 PM*

```sql
SELECT
    current_semester_id,
    is_active,
    COUNT(*) AS total_students
FROM student
WHERE session_id = '2026-28'
  AND course_id  = 'MCA'
GROUP BY current_semester_id, is_active
ORDER BY current_semester_id, is_active;
```

**Sample output:**

```text
+---------------------+-----------+----------------+
| current_semester_id | is_active | total_students |
+---------------------+-----------+----------------+
| 2                   |         0 |              1 |
| 5                   |         1 |             24 |
+---------------------+-----------+----------------+
```

---

### 🔎 Batch De-Activation Check

```sql
SELECT
    student_id,
    name,
    session_id,
    course_id,
    current_semester_id,
    is_active
FROM student
WHERE session_id          = '2026-28'
  AND course_id           = 'MCA'
  AND current_semester_id = '4'
  AND is_active           = 1;
```

**Result:** `Empty set (0.05 sec)`

---

### 🎲 Select Five Random Deactivated Students

> 📝 *Priyanshu · 10/11/26, 08:59 PM*

```sql
SELECT student_id, is_active
FROM student
WHERE session_id          = '2026-28'
  AND course_id           = 'MCA'
  AND current_semester_id = '4'
  AND is_active           = 0
ORDER BY RAND()
LIMIT 5;
```

---

### 📈 Students Table View (Grouped)

> 📝 *Priyanshu · 14/11/26, 06:30 PM*

```sql
SELECT
    session_id,
    course_id,
    current_semester_id,
    is_active,
    COUNT(*) AS total_students
FROM student
WHERE session_id = '2026-28'
  AND course_id  = 'MCA'
GROUP BY
    session_id,
    course_id,
    current_semester_id,
    is_active
ORDER BY current_semester_id, is_active;
```

---

### ⏸️ Temporarily De-Activate an Existing Assignment

```sql
UPDATE subject_teacher_assignment
SET is_active = 0
WHERE teacher_id = 'TEST_RF_2026_004'
  AND subject_id = 'MCAN-105'
  AND session_id = '2026-28';
```

### ▶️ After Testing, Restore the Assignment

```sql
UPDATE subject_teacher_assignment
SET is_active = 1
WHERE teacher_id = 'TEST_RF_2026_004'
  AND subject_id = 'MCAN-105'
  AND session_id = '2026-28';
```
