
package com.example.demo.dao;

import java.util.Optional;

import com.example.demo.model.StudentPasswordReset;

public interface StudentPasswordResetDao {

    // Invalidate previous unused tokens for this student.
    void invalidatePreviousTokens(String studentId);

    // Save a newly generated reset token hash.
    void save(StudentPasswordReset resetToken);

    // Find an unused and non-expired token.
    Optional<StudentPasswordReset> findValidToken(
            String tokenHash);

    // Mark the token as used.
    boolean markAsUsed(Long id);
}
