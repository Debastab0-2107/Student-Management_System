package com.example.demo.serviceimpl;

import java.nio.charset.StandardCharsets;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import org.springframework.web.util.HtmlUtils;

import com.example.demo.dto.request.ContactMessageRequest;
import com.example.demo.service.ContactEmailService;

import jakarta.mail.internet.MimeMessage;

@Service
public class ContactEmailServiceImpl implements ContactEmailService {

    private static final Pattern YOUR_NAME_PATTERN =
            Pattern.compile("\\[\\s*your\\s+name\\s*]|\\{\\s*your\\s+name\\s*}", Pattern.CASE_INSENSITIVE);
    private static final Pattern RECIPIENT_NAME_PATTERN =
            Pattern.compile("\\[\\s*recipient'?s?\\s+name\\s*]|\\{\\s*recipient'?s?\\s+name\\s*}", Pattern.CASE_INSENSITIVE);
    private static final Pattern YOUR_EMAIL_PATTERN =
            Pattern.compile("\\[\\s*your\\s+email\\s*]|\\{\\s*your\\s+email\\s*}", Pattern.CASE_INSENSITIVE);

    private final JavaMailSender mailSender;
    private final String fromEmail;
    private final String recipientEmail;
    private final String recipientName;

    public ContactEmailServiceImpl(
            JavaMailSender mailSender,
            @Value("${spring.mail.username}") String fromEmail,
            @Value("${app.contact.recipient-email:dpp202526@gmail.com}") String recipientEmail,
            @Value("${app.contact.recipient-name:DPP Institute of Technology Team}") String recipientName) {

        this.mailSender = mailSender;
        this.fromEmail = fromEmail;
        this.recipientEmail = recipientEmail;
        this.recipientName = recipientName;
    }

    private String stripHeaderBreaks(String value) {
        return value == null ? "" : value.replaceAll("[\\r\\n]+", " ").trim();
    }

    private String fillPlaceholders(String text, String senderName, String senderEmail) {
        if (text == null || text.isEmpty()) {
            return "";
        }
        String result = YOUR_NAME_PATTERN.matcher(text)
                .replaceAll(Matcher.quoteReplacement(senderName));
        result = RECIPIENT_NAME_PATTERN.matcher(result)
                .replaceAll(Matcher.quoteReplacement(recipientName));
        result = YOUR_EMAIL_PATTERN.matcher(result)
                .replaceAll(Matcher.quoteReplacement(senderEmail));
        return result;
    }

    @Override
    public void sendContactMessage(ContactMessageRequest request) {
        String name = stripHeaderBreaks(request.getName());
        String senderEmail = stripHeaderBreaks(request.getEmail());
        String category = stripHeaderBreaks(request.getCategory());
        String subject = stripHeaderBreaks(request.getSubject());
        String rawBody = request.getMessage() == null ? "" : request.getMessage().trim();
        String body = fillPlaceholders(rawBody, name, senderEmail);

        String safeName = HtmlUtils.htmlEscape(name);
        String safeEmail = HtmlUtils.htmlEscape(senderEmail);
        String safeCategory = HtmlUtils.htmlEscape(category);
        String safeSubject = HtmlUtils.htmlEscape(subject);
        String safeBody = HtmlUtils.htmlEscape(body).replace("\n", "<br/>");

        String plainText =
                "NEW CONTACT MESSAGE — DPP INSTITUTE OF TECHNOLOGY\n\n"
                + "Name: " + name + "\n"
                + "Email: " + senderEmail + "\n"
                + "Enquiry Type: " + category + "\n"
                + "Subject: " + subject + "\n\n"
                + "Message:\n"
                + body + "\n\n"
                + "---\n"
                + "Reply directly to this email to respond to " + name + ".";

        String html =
                "<div style=\"font-family:Georgia,serif;background:#f7f4ef;padding:28px;color:#1f1c18;\">"
                + "<div style=\"max-width:620px;margin:0 auto;background:#ffffff;border:1px solid #e4ddd2;border-radius:14px;overflow:hidden;\">"
                + "<div style=\"background:#211116;color:#ead2bf;padding:22px 26px;border-bottom:3px solid #c89b7b;\">"
                + "<div style=\"font-size:11px;letter-spacing:2px;text-transform:uppercase;opacity:0.85;\">DPP Institute of Technology</div>"
                + "<h2 style=\"margin:6px 0 0;font-size:22px;color:#ffffff;\">New Contact Form Message</h2>"
                + "</div>"
                + "<div style=\"padding:24px 26px;font-size:15px;line-height:1.6;\">"
                + "<table style=\"width:100%;border-collapse:collapse;margin-bottom:18px;\">"
                + "<tr><td style=\"padding:8px 0;color:#6a5a52;width:130px;font-weight:bold;\">Name</td><td style=\"padding:8px 0;\">" + safeName + "</td></tr>"
                + "<tr><td style=\"padding:8px 0;color:#6a5a52;font-weight:bold;\">Email</td><td style=\"padding:8px 0;\"><a href=\"mailto:" + safeEmail + "\" style=\"color:#211116;\">" + safeEmail + "</a></td></tr>"
                + "<tr><td style=\"padding:8px 0;color:#6a5a52;font-weight:bold;\">Enquiry Type</td><td style=\"padding:8px 0;\">" + safeCategory + "</td></tr>"
                + "<tr><td style=\"padding:8px 0;color:#6a5a52;font-weight:bold;\">Subject</td><td style=\"padding:8px 0;\">" + safeSubject + "</td></tr>"
                + "</table>"
                + "<div style=\"padding:16px 18px;background:#fbf7f4;border-left:4px solid #c89b7b;border-radius:6px;\">"
                + "<div style=\"font-size:12px;text-transform:uppercase;letter-spacing:1.2px;color:#8c5a3e;font-weight:bold;margin-bottom:8px;\">Message</div>"
                + "<div>" + safeBody + "</div>"
                + "</div>"
                + "<p style=\"margin:18px 0 0;font-size:12px;color:#7a6c66;\">Reply directly to this email to respond to " + safeName + " (" + safeEmail + ").</p>"
                + "</div></div></div>";

        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper =
                    new MimeMessageHelper(message, true, StandardCharsets.UTF_8.name());

            // Keeps sender's name visible in Gmail while authenticating via your SMTP account
            helper.setFrom(fromEmail, name + " (via DPP Contact)");
            helper.setTo(recipientEmail);
            helper.setReplyTo(senderEmail, name);
            helper.setSubject("[Contact - " + category + "] " + subject);
            helper.setText(plainText, html);

            mailSender.send(message);
        } catch (Exception e) {
            throw new IllegalStateException("Unable to send contact message email.", e);
        }
    }
}
