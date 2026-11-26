package com.example.demo.dto.request;
import java.math.BigDecimal;

/**
 * Represents one subject-wise result row imported from the
 * authority-provided semester result Excel workbook.
 *
 * This class only holds Excel data. It does not calculate
 * Total, Grade, Status, or SGPA.
 */
public class SemesterResultExcelRow {
	
	private String studentId;
    private String name;
    private String batch;
    private String semester;

    private String subjectId;

    private BigDecimal theoryMarks;
    private BigDecimal practicalMarks;
    private BigDecimal caMarks;

    private BigDecimal totalMarks;
    private String grade;
    private String status;

    // SGPA is semester-level data and may be blank in merged rows.
    private BigDecimal sgpa;

    public SemesterResultExcelRow() {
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

    public String getBatch() {
        return batch;
    }

    public void setBatch(String batch) {
        this.batch = batch;
    }

    public String getSemester() {
        return semester;
    }

    public void setSemester(String semester) {
        this.semester = semester;
    }

    public String getSubjectId() {
        return subjectId;
    }

    public void setSubjectId(String subjectId) {
        this.subjectId = subjectId;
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

    public BigDecimal getSgpa() {
        return sgpa;
    }

    public void setSgpa(BigDecimal sgpa) {
        this.sgpa = sgpa;
    }
}
