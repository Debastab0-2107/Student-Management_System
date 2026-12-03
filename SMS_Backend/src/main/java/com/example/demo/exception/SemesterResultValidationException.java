package com.example.demo.exception;

/**
 * Custom exception for semester result Excel validation errors.
 *
 * Used when uploaded result data contains invalid marks,
 * incorrect totals, grades, statuses, or student/subject details.
 */
public class SemesterResultValidationException extends RuntimeException {

    public SemesterResultValidationException(String message) {
        super(message);
    }

    public SemesterResultValidationException(String message, Throwable cause) {
        super(message, cause);
    }
}