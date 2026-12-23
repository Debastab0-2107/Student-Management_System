package com.example.demo.config;

import java.io.IOException;
import java.util.List;

import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import com.example.demo.util.JwtUtil;
import com.example.demo.service.StudentService;
import com.example.demo.model.Student;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

/*
 * JwtAuthenticationFilter
 * -----------------------
 * Reads the JWT supplied in the HTTP Authorization header
 * and establishes the authenticated user inside Spring Security.
 *
 * Expected header:
 *
 * Authorization: Bearer <JWT>
 *
 * Flow:
 *
 * HTTP Request
 *      ↓
 * JwtAuthenticationFilter
 *      ↓
 * JwtUtil
 *      ↓
 * SecurityContext
 *      ↓
 * Controller
 */
@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    /*
     * Utility responsible for validating and extracting
     * information from JWT tokens.
     */
    private final JwtUtil jwtUtil;
    
    private final StudentService studentService;

    /*
     * Constructor-based dependency injection.
     */
    public JwtAuthenticationFilter(
            JwtUtil jwtUtil,
            StudentService studentService) {

        this.jwtUtil = jwtUtil;
        this.studentService = studentService;
    }

    /*
     * Executes once for every HTTP request.
     */
    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain)
            throws ServletException, IOException {

    	// ==========================================
        // COMMON: READ JWT FROM HTTPONLY COOKIE
        // Student, Admin and Faculty
        // ==========================================
    	String token = null;

        Cookie[] cookies = request.getCookies();

        if (cookies != null) {
            for (Cookie cookie : cookies) {

                if ("sms_token".equals(cookie.getName())) {
                    token = cookie.getValue();
                    break;
                }
            }
        }

        // Mobile/native clients may send Authorization: Bearer <token>.
        // Web cookie authentication remains the primary path and fallback.
        if (token == null || token.trim().isEmpty()) {
            String authHeader = request.getHeader("Authorization");
            if (authHeader != null && authHeader.startsWith("Bearer ")) {
                String bearer = authHeader.substring(7).trim();
                if (!bearer.isEmpty()) {
                    token = bearer;
                }
            }
        }

        if (token == null || token.trim().isEmpty()) {
            filterChain.doFilter(request, response);
            return;
        }
  

     // ==========================================
        // COMMON: VALIDATE JWT
        // Student, Admin and Faculty
        // ==========================================

        if (jwtUtil.isTokenValid(token)) {

            String username = jwtUtil.extractUsername(token);

            String role = jwtUtil.extractRole(token);

            // ==========================================
            // STUDENT ONLY:
            // Active status + tokenVersion validation
            // ==========================================

            if ("STUDENT".equalsIgnoreCase(role)) {

                Student student =
                        studentService.findByStudentId(username);

                if (student == null || !student.isActive()) {

                    SecurityContextHolder.clearContext();

                    response.sendError(
                            HttpServletResponse.SC_UNAUTHORIZED,
                            "Student account is inactive or not found");

                    return;
                }

                long jwtVersion =
                        jwtUtil.extractTokenVersion(token);

                long databaseVersion =
                        student.getTokenVersion();

                if (jwtVersion < 0
                        || jwtVersion != databaseVersion) {

                    SecurityContextHolder.clearContext();

                    response.sendError(
                            HttpServletResponse.SC_UNAUTHORIZED,
                            "Token has been revoked. Please login again");

                    return;
                }
            }

            // ==========================================
            // FACULTY:
            // Common JWT validation only for now
            // No tokenVersion check
            // ==========================================

            else if ("TEACHER".equalsIgnoreCase(role)) {

                // No additional database validation for now
            }

            // ==========================================
            // ADMIN:
            // Common JWT validation only for now
            // No tokenVersion check
            // ==========================================

            else if ("ADMIN".equalsIgnoreCase(role)) {

                // No additional database validation for now
            }

            // ==========================================
            // COMMON: SET SPRING SECURITY AUTHENTICATION
            // Student, Admin and Faculty
            // ==========================================

            SimpleGrantedAuthority authority =
                    new SimpleGrantedAuthority("ROLE_" + role);

            UsernamePasswordAuthenticationToken authentication =
                    new UsernamePasswordAuthenticationToken(
                            username,
                            null,
                            List.of(authority));

            SecurityContextHolder
                    .getContext()
                    .setAuthentication(authentication);
        }

        filterChain.doFilter(request, response);
    }
}