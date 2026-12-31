
package com.example.demo.service;

public interface AdminPasswordResetService {

    // Verify Admin details and send password-reset link.
    void requestPasswordReset(
            String username,
            String email);

    // Validate reset token and update Admin password.
    void resetPassword(
            String token,
            String newPassword);
}
