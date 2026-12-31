
package com.example.demo.serviceimpl;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import com.example.demo.service.AdminEmailService;

@Service
public class AdminEmailServiceImpl
        implements AdminEmailService {

    private final JavaMailSender mailSender;
    private final String fromEmail;

    public AdminEmailServiceImpl(
            JavaMailSender mailSender,
            @Value("${spring.mail.username}") String fromEmail) {

        this.mailSender = mailSender;
        this.fromEmail = fromEmail;
    }

    @Override
    public void sendAdminPasswordResetEmail(
            String recipientEmail,
            String resetLink) {

        SimpleMailMessage message = new SimpleMailMessage();

        message.setFrom(fromEmail);
        message.setTo(recipientEmail);

        message.setSubject(
                "Admin Password Reset - DPP Institute");

        message.setText(
                "Dear Admin,\n\n"
                + "We received a request to reset your "
                + "Admin account password.\n\n"
                + "Click the link below to reset your password:\n\n"
                + resetLink + "\n\n"
                + "This link is valid for 15 minutes "
                + "and can be used only once.\n\n"
                + "If you did not request this reset, "
                + "please ignore this email.\n\n"
                + "Regards,\n"
                + "DPP Institute of Technology"
        );

        mailSender.send(message);
    }
}
