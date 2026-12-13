
package com.example.demo.serviceimpl;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.HexFormat;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.util.UriUtils;

import com.example.demo.dao.FacultyDao;
import com.example.demo.dao.FacultyPasswordResetDao;
import com.example.demo.model.Faculty;
import com.example.demo.model.FacultyPasswordReset;
import com.example.demo.service.FacultyEmailService;
import com.example.demo.service.FacultyPasswordResetService;

@Service
public class FacultyPasswordResetServiceImpl
        implements FacultyPasswordResetService {

    private final FacultyDao facultyDao;
    private final FacultyPasswordResetDao resetDao;
    private final JdbcTemplate jdbcTemplate;
    private final PasswordEncoder passwordEncoder;
    private final FacultyEmailService emailService;

    private final String resetPasswordUrl;

    private static final SecureRandom SECURE_RANDOM =
            new SecureRandom();

    private static final int TOKEN_VALIDITY_MINUTES = 15;

    public FacultyPasswordResetServiceImpl(
            FacultyDao facultyDao,
            FacultyPasswordResetDao resetDao,
            JdbcTemplate jdbcTemplate,
            PasswordEncoder passwordEncoder,
            FacultyEmailService emailService,
            @Value("${app.frontend.reset-password-url}")
            String resetPasswordUrl) {

        this.facultyDao = facultyDao;
        this.resetDao = resetDao;
        this.jdbcTemplate = jdbcTemplate;
        this.passwordEncoder = passwordEncoder;
        this.emailService = emailService;
        this.resetPasswordUrl = resetPasswordUrl;
    }

    // ==========================================
    // REQUEST PASSWORD RESET
    // ==========================================

    @Override
    @Transactional
    public void requestPasswordReset(
            String teacherId,
            String email) {

        if (isBlank(teacherId) || isBlank(email)) {
            return;
        }

        teacherId = teacherId.trim();
        email = email.trim();

        // Find faculty member.
        Faculty faculty = facultyDao.findById(teacherId);

        // Do not proceed for missing or inactive faculty.
        if (faculty == null || !faculty.isStatus()) {
            return;
        }

        // Verify registered email.
        if (isBlank(faculty.getEmail())
                || !faculty.getEmail().trim()
                        .equalsIgnoreCase(email)) {
            return;
        }

        // Ensure login credentials exist.
        Integer credentialCount = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM teacher_credentials " +
                "WHERE teacher_id = ?",
                Integer.class,
                teacherId
        );

        if (credentialCount == null || credentialCount == 0) {
            return;
        }

        // Generate a secure random token.
        String rawToken = generateSecureToken();

        // Store only its SHA-256 hash.
        String tokenHash = hashToken(rawToken);

        // Invalidate previous reset tokens.
        resetDao.invalidatePreviousTokens(teacherId);

        // Prepare reset-token record.
        FacultyPasswordReset reset =
                new FacultyPasswordReset();

        reset.setTeacherId(teacherId);
        reset.setTokenHash(tokenHash);

        reset.setExpiresAt(
                LocalDateTime.now()
                        .plusMinutes(TOKEN_VALIDITY_MINUTES));

        reset.setUsed(false);

        // Save reset-token record.
        resetDao.save(reset);

        // Create the link sent to faculty email.
        String resetLink =
                resetPasswordUrl + "?token=" +
                UriUtils.encodeQueryParam(
                        rawToken,
                        StandardCharsets.UTF_8);

        // Send reset link.
        emailService.sendPasswordResetEmail(
                email,
                resetLink
        );
    }

    // ==========================================
    // RESET PASSWORD
    // ==========================================

    @Override
    @Transactional
    public boolean resetPassword(
            String token,
            String newPassword) {

        if (isBlank(token) || isBlank(newPassword)) {
            return false;
        }

        // Validate password using the existing project rule.
        String passwordPattern =
                "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)" +
                "(?=.*[@._-]).{8,}$";

        if (!newPassword.matches(passwordPattern)) {
            throw new IllegalArgumentException(
                    "Password must contain at least 8 characters, " +
                    "one uppercase letter, one lowercase letter, " +
                    "one number, and one special character " +
                    "(@ . - _)");
        }

        // Hash the received token before database lookup.
        String tokenHash = hashToken(token);

        Optional<FacultyPasswordReset> optionalReset =
                resetDao.findValidToken(tokenHash);

        if (optionalReset.isEmpty()) {
            return false;
        }

        FacultyPasswordReset reset = optionalReset.get();

        // Atomically consume the token.
        if (!resetDao.markAsUsed(reset.getId())) {
            return false;
        }

        // Hash the new password using existing PasswordEncoder.
        String newPasswordHash =
                passwordEncoder.encode(newPassword);

        // Update faculty credentials.
        int updatedRows = jdbcTemplate.update(
                "UPDATE teacher_credentials tc " +
                "JOIN faculty f ON f.teacher_id = tc.teacher_id " +
                "SET tc.password_hash = ?, " +
                "tc.must_change_password = 0 " +
                "WHERE tc.teacher_id = ? AND f.status = 1",

                newPasswordHash,
                reset.getTeacherId()
        );

        if (updatedRows == 0) {
            throw new IllegalStateException(
                    "Faculty password could not be updated");
        }

        // Invalidate any other outstanding reset tokens.
        resetDao.invalidatePreviousTokens(
                reset.getTeacherId());

        return true;
    }

    // ==========================================
    // TOKEN GENERATION
    // ==========================================

    private String generateSecureToken() {

        byte[] randomBytes = new byte[32];

        SECURE_RANDOM.nextBytes(randomBytes);

        return Base64.getUrlEncoder()
                .withoutPadding()
                .encodeToString(randomBytes);
    }

    // ==========================================
    // TOKEN HASHING
    // ==========================================

    private String hashToken(String token) {

        try {
            MessageDigest digest =
                    MessageDigest.getInstance("SHA-256");

            byte[] hash = digest.digest(
                    token.getBytes(StandardCharsets.UTF_8));

            return HexFormat.of().formatHex(hash);

        } catch (NoSuchAlgorithmException exception) {

            throw new IllegalStateException(
                    "SHA-256 algorithm is unavailable",
                    exception);
        }
    }

    private boolean isBlank(String value) {
        return value == null || value.trim().isEmpty();
    }
}
