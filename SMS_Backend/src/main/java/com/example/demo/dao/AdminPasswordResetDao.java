
package com.example.demo.dao;

import java.util.Optional;

import com.example.demo.model.AdminPasswordReset;

public interface AdminPasswordResetDao {

    // Invalidate previous unused reset tokens for this Admin.
    void invalidatePreviousTokens(String adminUsername);

    // Save the newly generated token hash.
    void save(AdminPasswordReset resetToken);

    // Find an unused and non-expired reset token.
    Optional<AdminPasswordReset> findValidToken(String tokenHash);

    // Mark the reset token as used after successful password reset.
    boolean markAsUsed(Long id);
}
