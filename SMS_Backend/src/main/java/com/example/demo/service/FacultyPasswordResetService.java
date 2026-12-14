
package com.example.demo.service;

public interface FacultyPasswordResetService {

    // Request a password reset email.
    void requestPasswordReset(String teacherId, String email);

    // Validate reset token and update the faculty password.
    boolean resetPassword(String token, String newPassword);
}
