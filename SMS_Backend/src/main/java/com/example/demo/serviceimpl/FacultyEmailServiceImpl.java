
package com.example.demo.serviceimpl;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import com.example.demo.service.FacultyEmailService;

@Service
public class FacultyEmailServiceImpl implements FacultyEmailService {

    private final JavaMailSender mailSender;
    private final String fromEmail;

    public FacultyEmailServiceImpl(
            JavaMailSender mailSender,
            @Value("${spring.mail.username}") String fromEmail) {

        this.mailSender = mailSender;
        this.fromEmail = fromEmail;
    }

    
    @Override
    public void sendPasswordResetEmail(
            String recipientEmail,
            String resetLink) {

        SimpleMailMessage message = new SimpleMailMessage();

        message.setFrom(fromEmail);
        message.setTo(recipientEmail);
        message.setSubject("Faculty Password Reset - Student Management System");

        message.setText(
                "Dear Faculty Member,\n\n"
                + "We received a request to reset your Student Management "
                + "System account password.\n\n"
                + "Click the link below to reset your password:\n\n"
                + resetLink + "\n\n"
                + "This link is valid for 15 minutes and can be used only once.\n\n"
                + "If you did not request this password reset, please ignore "
                + "this email. Your existing password will remain unchanged.\n\n"
                + "Regards,\n"
                + "Student Management System"
        );

        mailSender.send(message);
    }
    
    
    /*
    @Override
    public void sendPasswordResetEmail(
            String recipientEmail,
            String resetLink) {

        System.out.println("====================================");
        System.out.println("FACULTY PASSWORD RESET EMAIL");
        System.out.println("Recipient: " + recipientEmail);
        System.out.println("RESET LINK: " + resetLink);
        System.out.println("====================================");
    }
    */
}
