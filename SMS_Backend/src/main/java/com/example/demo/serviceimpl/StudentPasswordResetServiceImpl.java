
package com.example.demo.serviceimpl;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Base64;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.demo.dao.StudentDao;
import com.example.demo.dao.StudentPasswordResetDao;
import com.example.demo.model.Student;
import com.example.demo.model.StudentPasswordReset;
import com.example.demo.service.StudentEmailService;
import com.example.demo.service.StudentPasswordResetService;

@Service
public class StudentPasswordResetServiceImpl
        implements StudentPasswordResetService {

    private final StudentDao studentDao;
    private final StudentPasswordResetDao resetDao;
    private final StudentEmailService emailService;
    private final PasswordEncoder passwordEncoder;

    private final String resetPageUrl;

    private final SecureRandom secureRandom = new SecureRandom();

    public StudentPasswordResetServiceImpl(
            StudentDao studentDao,
            StudentPasswordResetDao resetDao,
            StudentEmailService emailService,
            PasswordEncoder passwordEncoder,
            @Value("${app.frontend.student-reset-password-url}")
            String resetPageUrl) {

        this.studentDao = studentDao;
        this.resetDao = resetDao;
        this.emailService = emailService;
        this.passwordEncoder = passwordEncoder;
        this.resetPageUrl = resetPageUrl;
    }

    // STEP 1: Student requests password reset.
    @Override
    @Transactional
    public void requestPasswordReset(
            String studentId,
            String email) {

        if (studentId == null || studentId.isBlank()
                || email == null || email.isBlank()) {

            throw new IllegalArgumentException(
                    "Student ID and email are required");
        }

        Student searchStudent = new Student();
        searchStudent.setStudentId(studentId.trim());

        Student student =
                studentDao.findByStudentId(searchStudent);

        // Do not reveal whether a Student ID exists.
        if (student == null
                || !student.isActive()
                || student.getEmail() == null
                || !student.getEmail().equalsIgnoreCase(
                        email.trim())) {

            throw new IllegalArgumentException(
                    "If the details are valid, a reset email will be sent");
        }

        // Generate a cryptographically secure random token.
        byte[] randomBytes = new byte[32];
        secureRandom.nextBytes(randomBytes);

        String rawToken = Base64.getUrlEncoder()
                .withoutPadding()
                .encodeToString(randomBytes);

        // Store only the SHA-256 hash in the database.
        String tokenHash = hashToken(rawToken);

        // Invalidate earlier unused reset tokens.
        resetDao.invalidatePreviousTokens(
                student.getStudentId());

        StudentPasswordReset reset =
                new StudentPasswordReset();

        reset.setStudentId(student.getStudentId());
        reset.setTokenHash(tokenHash);
        reset.setExpiresAt(
                LocalDateTime.now().plusMinutes(15));
        reset.setUsed(false);

        resetDao.save(reset);

        // Send the original token through email.
        String resetLink =
                resetPageUrl + "?token=" + rawToken;

        emailService.sendPasswordResetEmail(
                student.getEmail(),
                resetLink);
    }

    // STEP 2: Student submits new password.
    @Override
    @Transactional
    public void resetPassword(
            String token,
            String newPassword) {

        if (token == null || token.isBlank()) {
            throw new IllegalArgumentException(
                    "Reset token is required");
        }

        if (newPassword == null || newPassword.length() < 8) {
            throw new IllegalArgumentException(
                    "Password must contain at least 8 characters");
        }

        // Hash the received token before database lookup.
        String tokenHash = hashToken(token);

        StudentPasswordReset reset =
                resetDao.findValidToken(tokenHash)
                        .orElseThrow(() ->
                                new IllegalArgumentException(
                                        "Invalid or expired reset link"));

        // Mark token as used; only one request can consume it.
        boolean marked = resetDao.markAsUsed(reset.getId());

        if (!marked) {
            throw new IllegalArgumentException(
                    "Reset link is invalid, expired or already used");
        }

        // Generate BCrypt hash for the new password.
        String passwordHash =
                passwordEncoder.encode(newPassword);

        // Update Student password.
        boolean updated = studentDao.updatePassword(
                reset.getStudentId(),
                passwordHash,
                false);

        if (!updated) {
            throw new IllegalStateException(
                    "Unable to update student password");
        }

        // Invalidate previously issued Student JWTs.
        Student student = new Student();
        student.setStudentId(reset.getStudentId());

        studentDao.incrementTokenVersion(student);
    }

    // SHA-256 token hashing.
    private String hashToken(String token) {

        try {
            MessageDigest digest =
                    MessageDigest.getInstance("SHA-256");

            byte[] hash = digest.digest(
                    token.getBytes(StandardCharsets.UTF_8));

            return Base64.getEncoder()
                    .encodeToString(hash);

        } catch (NoSuchAlgorithmException ex) {

            throw new IllegalStateException(
                    "SHA-256 algorithm is unavailable", ex);
        }
    }
}
