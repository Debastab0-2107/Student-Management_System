
package com.example.demo.service;

public interface StudentEmailService {

    void sendPasswordResetEmail(
            String recipientEmail,
            String resetLink);
    
    void sendResultReleasedEmail(
            String recipientEmail,
            String studentName,
            String semester);
}
