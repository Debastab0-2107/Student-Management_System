
package com.example.demo.dao;

import java.util.Optional;

import com.example.demo.model.FacultyPasswordReset;

public interface FacultyPasswordResetDao {

    // Invalidate all previous unused reset tokens
    // belonging to the faculty member.
    void invalidatePreviousTokens(String teacherId);

    // Save a newly generated reset token hash.
    void save(FacultyPasswordReset resetToken);

    // Find an unused, non-expired token.
    Optional<FacultyPasswordReset> findValidToken(
            String tokenHash);

    // Mark a token as used.
    boolean markAsUsed(Long id);
    

    // Check whether faculty login credentials exist.
    boolean hasCredentials(String teacherId);

    // Update the faculty password.
    int updatePassword(
            String teacherId,
            String newPasswordHash);

}
