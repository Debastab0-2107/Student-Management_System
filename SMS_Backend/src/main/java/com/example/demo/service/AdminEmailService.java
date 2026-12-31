
package com.example.demo.service;

public interface AdminEmailService {

    void sendAdminPasswordResetEmail(
            String recipientEmail,
            String resetLink);
}
