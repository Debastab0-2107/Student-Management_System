
package com.example.demo.Controller;

import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.example.demo.dto.request.StudentForgotPasswordRequest;
import com.example.demo.dto.request.StudentResetPasswordRequest;
import com.example.demo.service.StudentPasswordResetService;

@RestController
@RequestMapping("/auth/student")
public class StudentPasswordResetController {

    private final StudentPasswordResetService resetService;

    public StudentPasswordResetController(
            StudentPasswordResetService resetService) {

        this.resetService = resetService;
    }

    // POST /auth/student/forgot-password
    @PostMapping("/forgot-password")
    public ResponseEntity<?> forgotPassword(
            @RequestBody StudentForgotPasswordRequest request) {

        if (request == null
                || request.getStudentId() == null
                || request.getStudentId().isBlank()
                || request.getEmail() == null
                || request.getEmail().isBlank()) {

            return ResponseEntity.badRequest().body(
                    Map.of("message",
                            "Student ID and email are required"));
        }

        try {

            resetService.requestPasswordReset(
                    request.getStudentId(),
                    request.getEmail());

        } catch (IllegalArgumentException e) {

            // Same response prevents revealing whether
            // a Student ID or email exists.
        }

        return ResponseEntity.ok(
                Map.of("message",
                        "If the details are valid, a password reset email will be sent."));
    }

    // POST /auth/student/reset-password
    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(
            @RequestBody StudentResetPasswordRequest request) {

        if (request == null
                || request.getToken() == null
                || request.getToken().isBlank()
                || request.getNewPassword() == null
                || request.getNewPassword().isBlank()) {

            return ResponseEntity.badRequest().body(
                    Map.of("message",
                            "Token and new password are required"));
        }

        try {

            resetService.resetPassword(
                    request.getToken(),
                    request.getNewPassword());

            return ResponseEntity.ok(
                    Map.of("message",
                            "Password reset successfully"));

        } catch (IllegalArgumentException e) {

            return ResponseEntity.badRequest().body(
                    Map.of("message", e.getMessage()));
        }
    }
}
