
package com.example.demo.Controller;

import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.dto.request.LoginRequest;
import com.example.demo.service.AuthService;
import com.example.demo.util.CookieUtil;

import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.web.csrf.CsrfToken;

/**
 * AuthController
 *
 * REST controller responsible for application authentication.
 *
 * Supports:
 * 1. Admin login  - POST /auth/login
 * 2. Student login - POST /auth/student/login
 *
 * Successful login stores JWT inside an HttpOnly cookie.
 */
@RestController
@RequestMapping("/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    // ==========================================
    // ADMIN LOGIN
    // ==========================================

    /**
     * Authenticates the department administrator.
     *
     * POST /auth/login
     */
    @PostMapping("/login")
    public ResponseEntity<?> login(
            @RequestBody LoginRequest request,
            HttpServletResponse response) {

        if (request == null
                || request.getUsername() == null
                || request.getUsername().trim().isEmpty()
                || request.getPassword() == null
                || request.getPassword().trim().isEmpty()) {

            return ResponseEntity.badRequest()
                    .body(Map.of(
                            "message",
                            "Username and password are required"));
        }

        try {

            String token = authService.loginAdmin(
                    request.getUsername(),
                    request.getPassword());

            // NEW: Store Admin JWT in HttpOnly cookie
            CookieUtil.addTokenCookie(response, token);

            // JWT remains in HttpOnly cookie for web. Also returned as accessToken for native/mobile clients.
            return ResponseEntity.ok(
                    Map.of(
                            "message", "Admin login successful",
                            "role", "ADMIN",
                            "accessToken", token));

        } catch (IllegalArgumentException e) {

            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of(
                            "message",
                            e.getMessage()));
        }
    }

    
 // Initialize CSRF token for Student, Admin and Teacher
    @GetMapping("/csrf")
    public ResponseEntity<?> getCsrfToken(CsrfToken csrfToken) {

        // Force generation of the CSRF token
        csrfToken.getToken();

        return ResponseEntity.ok(
            Map.of("message", "CSRF token initialized")
        );
    }
    // ==========================================
    // STUDENT LOGIN
    // ==========================================

    /**
     * Authenticates a student.
     *
     * POST /auth/student/login
     */
    @PostMapping("/student/login")
    public ResponseEntity<?> studentLogin(
            @RequestBody StudentLoginRequest request,
            HttpServletResponse response) {

        if (request == null
                || request.getStudentId() == null
                || request.getStudentId().trim().isEmpty()
                || request.getPassword() == null
                || request.getPassword().trim().isEmpty()) {

            return ResponseEntity.badRequest()
                    .body(Map.of(
                            "message",
                            "Student ID and password are required"));
        }

        try {

            String token = authService.loginStudent(
                    request.getStudentId(),
                    request.getPassword());

            // NEW: Store Student JWT in HttpOnly cookie
            CookieUtil.addTokenCookie(response, token);

            // JWT remains in HttpOnly cookie for web. Also returned as accessToken for native/mobile clients.
            return ResponseEntity.ok(
                    Map.of(
                            "message", "Student login successful",
                            "studentId", request.getStudentId().trim(),
                            "role", "STUDENT",
                            "accessToken", token));

        } catch (IllegalArgumentException e) {

            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of(
                            "message",
                            e.getMessage()));
        }
    }
    /**
     * Request DTO used specifically for student authentication.
     *
     * Keeping this request object separate from the admin
     * LoginRequest makes the two authentication contracts explicit.
     */
    // ==========================================
    // STUDENT LOGIN REQUEST DTO
    // ==========================================

    public static class StudentLoginRequest {

        private String studentId;

        private String password;

        public StudentLoginRequest() {
        }

        public String getStudentId() {
            return studentId;
        }

        public void setStudentId(String studentId) {
            this.studentId = studentId;
        }

        public String getPassword() {
            return password;
        }

        public void setPassword(String password) {
            this.password = password;
        }
    }
}
