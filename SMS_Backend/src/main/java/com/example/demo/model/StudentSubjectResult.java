
package com.example.demo.model;

import java.math.BigDecimal;

/**
 * Stores the final marksheet result of one student
 * for one subject in a particular semester.
 *
 * Student and Subject are maintained as model references
 * so DAO and service operations can work with complete objects.
 */
public class StudentSubjectResult {

    private String resultId;

    private Student student;

    private Subject subject;

    private String semesterId;

    private BigDecimal theoryMarks;

    private BigDecimal practicalMarks;

    private BigDecimal caMarks;

    private BigDecimal totalMarks;

    private String grade;

    private String status;

    public StudentSubjectResult() {
    }

    public String getResultId() {
        return resultId;
    }

    public void setResultId(String resultId) {
        this.resultId = resultId;
    }

    public Student getStudent() {
        return student;
    }

    public void setStudent(Student student) {
        this.student = student;
    }

    public Subject getSubject() {
        return subject;
    }

    public void setSubject(Subject subject) {
        this.subject = subject;
    }

    public String getSemesterId() {
        return semesterId;
    }

    public void setSemesterId(String semesterId) {
        this.semesterId = semesterId;
    }

    public BigDecimal getTheoryMarks() {
        return theoryMarks;
    }

    public void setTheoryMarks(BigDecimal theoryMarks) {
        this.theoryMarks = theoryMarks;
    }

    public BigDecimal getPracticalMarks() {
        return practicalMarks;
    }

    public void setPracticalMarks(BigDecimal practicalMarks) {
        this.practicalMarks = practicalMarks;
    }

    public BigDecimal getCaMarks() {
        return caMarks;
    }

    public void setCaMarks(BigDecimal caMarks) {
        this.caMarks = caMarks;
    }

    public BigDecimal getTotalMarks() {
        return totalMarks;
    }

    public void setTotalMarks(BigDecimal totalMarks) {
        this.totalMarks = totalMarks;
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
