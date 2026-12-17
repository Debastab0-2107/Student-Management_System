
package com.example.demo.serviceimpl;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import com.example.demo.service.StudentEmailService;

@Service
public class StudentEmailServiceImpl
        implements StudentEmailService {

    private final JavaMailSender mailSender;
    private final String fromEmail;

    public StudentEmailServiceImpl(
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

        message.setSubject(
                "Student Password Reset - DPP Institute");

        message.setText(
                "Dear Student,\n\n"
                + "We received a request to reset your "
                + "Student Management System password.\n\n"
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
    
    @Override
    public void sendResultReleasedEmail(
            String recipientEmail,
            String studentName,
            String semester) {

        SimpleMailMessage message = new SimpleMailMessage();

        message.setFrom(fromEmail);
        message.setTo(recipientEmail);

        message.setSubject(
                "Result Released - DPP Institute of Technology");

        message.setText(
                "Dear " +studentName+",\n\n"
                + "Your result for Semester " + semester
                + " has been successfully released.\n\n"
                + "Please log in to the DPP Student Management System "
                + "to view your result.\n\n"
                + "Regards,\n"
                + "Examination Department\n"
                + "DPP Institute of Technology"
        );

        mailSender.send(message);
    }
}
