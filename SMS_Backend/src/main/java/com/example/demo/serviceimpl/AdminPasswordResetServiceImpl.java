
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

import com.example.demo.dao.AdminCredentialsDao;
import com.example.demo.dao.AdminPasswordResetDao;
import com.example.demo.model.AdminCredentials;
import com.example.demo.model.AdminPasswordReset;
import com.example.demo.service.AdminEmailService;
import com.example.demo.service.AdminPasswordResetService;

@Service
public class AdminPasswordResetServiceImpl
        implements AdminPasswordResetService {

    private final AdminPasswordResetDao resetDao;
    private final AdminCredentialsDao adminCredentialsDao;
    private final AdminEmailService emailService;
    private final PasswordEncoder passwordEncoder;

    private final String adminUsername;
    private final String adminEmail;
    private final String resetPageUrl;

    private final SecureRandom secureRandom = new SecureRandom();

    public AdminPasswordResetServiceImpl(
            AdminPasswordResetDao resetDao,
            AdminCredentialsDao adminCredentialsDao,
            AdminEmailService emailService,
            PasswordEncoder passwordEncoder,

            @Value("${auth.admin.username}")
            String adminUsername,

            @Value("${app.admin.email}")
            String adminEmail,

            @Value("${app.frontend.admin-reset-password-url}")
            String resetPageUrl) {

        this.resetDao = resetDao;
        this.adminCredentialsDao = adminCredentialsDao;
        this.emailService = emailService;
        this.passwordEncoder = passwordEncoder;
        this.adminUsername = adminUsername;
        this.adminEmail = adminEmail;
        this.resetPageUrl = resetPageUrl;
    }

    // STEP 1: Verify Admin username and registered email.
    @Override
    @Transactional
    public void requestPasswordReset(
            String username,
            String email) {

        if (username == null || username.isBlank()
                || email == null || email.isBlank()) {

            throw new IllegalArgumentException(
                    "Username and email are required");
        }

        // Admin identity and email must match configured values.
        if (!adminUsername.equals(username.trim())
                || !adminEmail.equalsIgnoreCase(email.trim())) {

            throw new IllegalArgumentException(
                    "Invalid Admin details");
        }

        // Generate a cryptographically secure random token.
        byte[] randomBytes = new byte[32];
        secureRandom.nextBytes(randomBytes);

        String rawToken = Base64.getUrlEncoder()
                .withoutPadding()
                .encodeToString(randomBytes);

        // Store only the token hash, never the original token.
        String tokenHash = hashToken(rawToken);

        // Invalidate older unused Admin reset tokens.
        resetDao.invalidatePreviousTokens(adminUsername);

        AdminPasswordReset reset = new AdminPasswordReset();

        reset.setAdminUsername(adminUsername);
        reset.setTokenHash(tokenHash);
        reset.setExpiresAt(
                LocalDateTime.now().plusMinutes(15));
        reset.setUsed(false);

        resetDao.save(reset);

        // Send the original token through the email link.
        String resetLink =
                resetPageUrl + "?token=" + rawToken;

        emailService.sendAdminPasswordResetEmail(
                adminEmail,
                resetLink);
    }

    // STEP 2: Validate token and update Admin password.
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

        String tokenHash = hashToken(token);

        AdminPasswordReset reset =
                resetDao.findValidToken(tokenHash)
                        .orElseThrow(() ->
                                new IllegalArgumentException(
                                        "Invalid or expired reset link"));

        // Ensure that a token can only be used once.
        boolean marked = resetDao.markAsUsed(reset.getId());

        if (!marked) {
            throw new IllegalArgumentException(
                    "Reset link is invalid or already used");
        }

        // Encode new Admin password using BCrypt.
        String passwordHash =
                passwordEncoder.encode(newPassword);

        AdminCredentials credentials =
                adminCredentialsDao.findByUsername(
                        reset.getAdminUsername());

        if (credentials == null) {

            // Handles an Admin who has not yet logged in
            // and therefore has no database credentials record.
            credentials = new AdminCredentials(
                    reset.getAdminUsername(),
                    passwordHash,
                    true);

            adminCredentialsDao.save(credentials);

        } else {

            credentials.setPasswordHash(passwordHash);
            credentials.setPasswordChanged(true);

            adminCredentialsDao.update(credentials);
        }
    }

    // SHA-256 hash of the original reset token.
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
