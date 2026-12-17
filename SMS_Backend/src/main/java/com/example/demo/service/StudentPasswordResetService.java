
package com.example.demo.service;

public interface StudentPasswordResetService {

    // Verify student details and send reset email.
    void requestPasswordReset(
            String studentId,
            String email);

    // Validate token and update student password.
    void resetPassword(
            String token,
            String newPassword);
}
