
package com.example.demo.service;

public interface FacultyEmailService {

    void sendPasswordResetEmail(
            String recipientEmail,
            String resetLink);
}
