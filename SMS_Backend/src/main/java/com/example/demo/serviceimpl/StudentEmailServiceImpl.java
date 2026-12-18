
package com.example.demo.serviceimpl;

import java.nio.charset.StandardCharsets;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ClassPathResource;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import org.springframework.web.util.HtmlUtils;

import com.example.demo.service.StudentEmailService;

import jakarta.mail.internet.MimeMessage;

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

        try {

            MimeMessage message =
                    mailSender.createMimeMessage();

            MimeMessageHelper helper =
                    new MimeMessageHelper(message, true, StandardCharsets.UTF_8.name());

            ClassPathResource templateResource =
                    new ClassPathResource(
                            "templates/email/student-password-reset.html");

            String html = new String(
                    templateResource.getInputStream().readAllBytes(),
                    StandardCharsets.UTF_8);

            String safeResetLink =
                    HtmlUtils.htmlEscape(resetLink);

            html = html.replace(
                    "{{RESET_LINK}}",
                    safeResetLink);

            String plainText =
                    "DPP INSTITUTE OF TECHNOLOGY\n\n"
                    + "Hello, Student!\n\n"
                    + "We received a request to reset the password "
                    + "associated with your student account.\n\n"
                    + "Reset your password using this link:\n"
                    + resetLink + "\n\n"
                    + "This link expires in 15 minutes and can "
                    + "only be used once.\n\n"
                    + "If you did not request this change, "
                    + "you can safely ignore this email.\n\n"
                    + "Your academics. Your progress. Your future.\n\n"
                    + "DPP Institute of Technology";

            helper.setFrom(fromEmail);
            helper.setTo(recipientEmail);

            helper.setSubject(
                    "Reset Your Password | DPP Institute of Technology");

            helper.setText(plainText, html);

            mailSender.send(message);

        } catch (Exception e) {

            throw new IllegalStateException(
                    "Unable to send student password reset email",
                    e);
        }
    }

    @Override
    public void sendResultReleasedEmail(
            String recipientEmail,
            String studentName,
            String semester) {

        // Existing semester result email is intentionally
        // kept unchanged. It will be redesigned separately.

        SimpleMailMessage message =
                new SimpleMailMessage();

        message.setFrom(fromEmail);
        message.setTo(recipientEmail);

        message.setSubject(
                "Result Released - DPP Institute of Technology");

        message.setText(
                "Dear " + studentName + ",\n\n"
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
