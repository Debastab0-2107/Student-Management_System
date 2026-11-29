package com.example.demo.dto.response;

import java.math.BigDecimal;
import java.util.List;

/*
 * Response DTO for the Student Result View feature.
 *
 * This class defines the JSON structure returned to React.
 *
 * It contains:
 * 1. Student information.
 * 2. Semester-wise SGPA.
 * 3. Subject-wise marks, grades and pass/fail status.
 *
 * We use a DTO instead of directly returning Hibernate entities.
 */
public class StudentResultResponse {

    private String studentId;

    private String name;

    private List<SemesterResult> semesterResults;

    public StudentResultResponse() {
    }

    public StudentResultResponse(
            String studentId,
            String name,
            List<SemesterResult> semesterResults) {

        this.studentId = studentId;
        this.name = name;
        this.semesterResults = semesterResults;
    }

    public String getStudentId() {
        return studentId;
    }

    public void setStudentId(String studentId) {
        this.studentId = studentId;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public List<SemesterResult> getSemesterResults() {
        return semesterResults;
    }

    public void setSemesterResults(List<SemesterResult> semesterResults) {
        this.semesterResults = semesterResults;
    }

    /*
     * Nested DTO:
     * Represents one semester's result.
     */
    public static class SemesterResult {

        private String semester;

        private BigDecimal sgpa;

        private List<SubjectResult> subjects;

        public SemesterResult() {
        }

        public SemesterResult(
                String semester,
                BigDecimal sgpa,
                List<SubjectResult> subjects) {

            this.semester = semester;
            this.sgpa = sgpa;
            this.subjects = subjects;
        }

        public String getSemester() {
            return semester;
        }

        public void setSemester(String semester) {
            this.semester = semester;
        }

        public BigDecimal getSgpa() {
            return sgpa;
        }

        public void setSgpa(BigDecimal sgpa) {
            this.sgpa = sgpa;
        }

        public List<SubjectResult> getSubjects() {
            return subjects;
        }

        public void setSubjects(List<SubjectResult> subjects) {
            this.subjects = subjects;
        }
    }

    /*
     * Nested DTO:
     * Represents one subject's result.
     */
    public static class SubjectResult {

        private String subjectId;

        private String subjectName;

        private BigDecimal theory;

        private BigDecimal practical;

        private BigDecimal ca;

        private BigDecimal total;

        private String grade;

        private String status;

        public SubjectResult() {
        }

        public SubjectResult(
                String subjectId,
                String subjectName,
                BigDecimal theory,
                BigDecimal practical,
                BigDecimal ca,
                BigDecimal total,
                String grade,
                String status) {

            this.subjectId = subjectId;
            this.subjectName = subjectName;
            this.theory = theory;
            this.practical = practical;
            this.ca = ca;
            this.total = total;
            this.grade = grade;
            this.status = status;
        }

        public String getSubjectId() {
            return subjectId;
        }

        public void setSubjectId(String subjectId) {
            this.subjectId = subjectId;
        }

        public String getSubjectName() {
            return subjectName;
        }

        public void setSubjectName(String subjectName) {
            this.subjectName = subjectName;
        }

        public BigDecimal getTheory() {
            return theory;
        }

        public void setTheory(BigDecimal theory) {
            this.theory = theory;
        }

        public BigDecimal getPractical() {
            return practical;
        }

        public void setPractical(BigDecimal practical) {
            this.practical = practical;
        }

        public BigDecimal getCa() {
            return ca;
        }

        public void setCa(BigDecimal ca) {
            this.ca = ca;
        }

        public BigDecimal getTotal() {
            return total;
        }

        public void setTotal(BigDecimal total) {
            this.total = total;
        }

        public String getGrade() {
            return grade;
        }

        public void setGrade(String grade) {
            this.grade = grade;
        }

        public String getStatus() {
            return status;
        }

        public void setStatus(String status) {
            this.status = status;
        }
    }
}