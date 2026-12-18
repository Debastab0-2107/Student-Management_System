
package com.example.demo.serviceimpl;

import java.nio.charset.StandardCharsets;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import com.example.demo.service.FacultyEmailService;

import org.springframework.core.io.ClassPathResource;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.web.util.HtmlUtils;

import jakarta.mail.internet.MimeMessage;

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

        try {

            MimeMessage message =
                    mailSender.createMimeMessage();

            MimeMessageHelper helper =
                    new MimeMessageHelper(
                            message,
                            true,
                            StandardCharsets.UTF_8.name());

            ClassPathResource templateResource =
                    new ClassPathResource(
                            "templates/email/faculty-password-reset.html");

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
                    + "Dear Faculty Member,\n\n"
                    + "We received a request to reset the password "
                    + "associated with your faculty account at "
                    + "DPP Institute of Technology.\n\n"
                    + "Reset your password using this link:\n"
                    + resetLink + "\n\n"
                    + "This link expires in 15 minutes and can "
                    + "only be used once.\n\n"
                    + "If you did not request this change, "
                    + "you can safely ignore this email. "
                    + "Your existing password will remain unchanged.\n\n"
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
                    "Unable to send faculty password reset email",
                    e);
        }
    }
}
