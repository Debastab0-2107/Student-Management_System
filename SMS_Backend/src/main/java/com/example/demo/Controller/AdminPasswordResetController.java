
package com.example.demo.Controller;

import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.example.demo.dto.request.AdminForgotPasswordRequest;
import com.example.demo.dto.request.AdminResetPasswordRequest;
import com.example.demo.service.AdminPasswordResetService;

@RestController
@RequestMapping("/auth/admin")
public class AdminPasswordResetController {

    private final AdminPasswordResetService resetService;

    public AdminPasswordResetController(
            AdminPasswordResetService resetService) {

        this.resetService = resetService;
    }

    // POST /auth/admin/forgot-password
    @PostMapping("/forgot-password")
    public ResponseEntity<?> forgotPassword(
            @RequestBody AdminForgotPasswordRequest request) {

        if (request == null
                || request.getUsername() == null
                || request.getUsername().isBlank()
                || request.getEmail() == null
                || request.getEmail().isBlank()) {

            return ResponseEntity.badRequest().body(
                    Map.of("message",
                            "Admin username and email are required"));
        }

        try {
            resetService.requestPasswordReset(
                    request.getUsername(),
                    request.getEmail());

        } catch (IllegalArgumentException e) {

            // Do not reveal whether the Admin account exists.
        }

        return ResponseEntity.ok(
                Map.of("message",
                        "If the details are valid, a reset email will be sent."));
    }

    // POST /auth/admin/reset-password
    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(
            @RequestBody AdminResetPasswordRequest request) {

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
                            "Admin password reset successfully"));

        } catch (IllegalArgumentException e) {

            return ResponseEntity.badRequest().body(
                    Map.of("message", e.getMessage()));
        }
    }
}
