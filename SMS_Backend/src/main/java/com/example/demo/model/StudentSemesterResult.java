package com.example.demo.model;
import java.math.BigDecimal;

/**
 * Stores semester-level academic result information.
 *
 * A student has one semester result record for each semester.
 * SGPA is stored separately from subject-wise marks because
 * it belongs to the complete semester, not an individual subject.
 */
public class StudentSemesterResult {
	private String semesterResultId;

    private Student student;

    private String semesterId;

    // Null when the student has failed in any subject.
    private BigDecimal sgpa;

    public StudentSemesterResult() {
    }

    public String getSemesterResultId() {
        return semesterResultId;
    }

    public void setSemesterResultId(String semesterResultId) {
        this.semesterResultId = semesterResultId;
    }

    public Student getStudent() {
        return student;
    }

    public void setStudent(Student student) {
        this.student = student;
    }

    public String getSemesterId() {
        return semesterId;
    }

    public void setSemesterId(String semesterId) {
        this.semesterId = semesterId;
    }

    public BigDecimal getSgpa() {
        return sgpa;
    }

    public void setSgpa(BigDecimal sgpa) {
        this.sgpa = sgpa;
    }
}
