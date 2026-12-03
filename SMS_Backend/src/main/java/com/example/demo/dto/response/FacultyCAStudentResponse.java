package com.example.demo.dto.response;

import java.math.BigDecimal;

public class FacultyCAStudentResponse {

    private String studentId;
    private String name;
    private String sessionId;
    private String currentSemesterId;
    private String marksId;
    private BigDecimal totalMarks;
    private boolean uploaded;

    public FacultyCAStudentResponse(
            String studentId,
            String name,
            String sessionId,
            String currentSemesterId,
            String marksId,
            BigDecimal totalMarks) {

        this.studentId = studentId;
        this.name = name;
        this.sessionId = sessionId;
        this.currentSemesterId = currentSemesterId;
        this.marksId = marksId;
        this.totalMarks = totalMarks;
        this.uploaded = marksId != null;
    }

    public String getStudentId() {
        return studentId;
    }

    public String getName() {
        return name;
    }

    public String getSessionId() {
        return sessionId;
    }

    public String getCurrentSemesterId() {
        return currentSemesterId;
    }

    public String getMarksId() {
        return marksId;
    }

    public BigDecimal getTotalMarks() {
        return totalMarks;
    }

    public boolean isUploaded() {
        return uploaded;
    }
}