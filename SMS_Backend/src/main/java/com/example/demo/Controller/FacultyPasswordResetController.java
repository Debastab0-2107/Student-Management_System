
package com.example.demo.Controller;

import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.service.FacultyPasswordResetService;

@RestController
@RequestMapping("/faculty/password")
public class FacultyPasswordResetController {

    private final FacultyPasswordResetService resetService;

    public FacultyPasswordResetController(
            FacultyPasswordResetService resetService) {

        this.resetService = resetService;
    }

    // ==========================================
    // FORGOT PASSWORD
    // ==========================================

    @PostMapping("/forgot")
    public ResponseEntity<?> forgotPassword(
            @RequestBody ForgotPasswordRequest request) {

        if (request == null
                || isBlank(request.getTeacherId())
                || isBlank(request.getEmail())) {

            return ResponseEntity.badRequest().body(
                    Map.of("message",
                            "Teacher ID and email are required"));
        }

        resetService.requestPasswordReset(
                request.getTeacherId(),
                request.getEmail()
        );

        // Same response whether the account exists or not.
        return ResponseEntity.ok(
                Map.of("message",
                        "If the faculty details are valid, "
                        + "a password reset link will be sent "
                        + "to the registered email address."));
    }

    // ==========================================
    // RESET PASSWORD
    // ==========================================

    @PostMapping("/reset")
    public ResponseEntity<?> resetPassword(
            @RequestBody ResetPasswordRequest request) {

        if (request == null
                || isBlank(request.getToken())
                || isBlank(request.getNewPassword())) {

            return ResponseEntity.badRequest().body(
                    Map.of("message",
                            "Reset token and new password are required"));
        }

        try {

            boolean resetSuccessful =
                    resetService.resetPassword(
                            request.getToken(),
                            request.getNewPassword()
                    );

            if (!resetSuccessful) {
                return ResponseEntity.badRequest().body(
                        Map.of("message",
                                "Invalid or expired password reset link"));
            }

            return ResponseEntity.ok(
                    Map.of("message",
                            "Faculty password has been reset successfully"));

        } catch (IllegalArgumentException exception) {

            return ResponseEntity.badRequest().body(
                    Map.of("message", exception.getMessage()));
        }
    }

    private boolean isBlank(String value) {
        return value == null || value.trim().isEmpty();
    }

    // ==========================================
    // REQUEST DTOs
    // ==========================================

    public static class ForgotPasswordRequest {

        private String teacherId;
        private String email;

        public String getTeacherId() {
            return teacherId;
        }

        public void setTeacherId(String teacherId) {
            this.teacherId = teacherId;
        }

        public String getEmail() {
            return email;
        }

        public void setEmail(String email) {
            this.email = email;
        }
    }

    public static class ResetPasswordRequest {

        private String token;
        private String newPassword;

        public String getToken() {
            return token;
        }

        public void setToken(String token) {
            this.token = token;
        }

        public String getNewPassword() {
            return newPassword;
        }

        public void setNewPassword(String newPassword) {
            this.newPassword = newPassword;
        }
    }
}
