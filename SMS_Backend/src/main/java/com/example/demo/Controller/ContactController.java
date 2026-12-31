package com.example.demo.Controller;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.regex.Pattern;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.dto.request.ContactMessageRequest;
import com.example.demo.service.ContactEmailService;

import jakarta.servlet.http.HttpServletRequest;

@RestController
@RequestMapping("/api/contact")
public class ContactController {

    private static final Pattern EMAIL_PATTERN =
            Pattern.compile("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$");

    private static final int MAX_ATTEMPTS = 5;
    private static final long WINDOW_MILLIS = 10 * 60 * 1000L; // 10 minutes

    private final ConcurrentHashMap<String, AttemptWindow> attempts =
            new ConcurrentHashMap<>();

    private final ContactEmailService contactEmailService;

    public ContactController(ContactEmailService contactEmailService) {
        this.contactEmailService = contactEmailService;
    }

    @PostMapping
    public ResponseEntity<Map<String, String>> submitContactMessage(
            @RequestBody ContactMessageRequest request,
            HttpServletRequest httpRequest) {

        String ip = httpRequest.getRemoteAddr();
        if (!allowRequest(ip)) {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
                    .body(Map.of(
                            "message",
                            "Too many messages sent recently. Please wait a few minutes and try again."
                    ));
        }

        if (request == null
                || !StringUtils.hasText(request.getName())
                || !StringUtils.hasText(request.getEmail())
                || !StringUtils.hasText(request.getCategory())
                || !StringUtils.hasText(request.getSubject())
                || !StringUtils.hasText(request.getMessage())) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Please fill in all required fields."));
        }

        String email = request.getEmail().trim();
        if (!EMAIL_PATTERN.matcher(email).matches()) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Please enter a valid email address."));
        }

        if (request.getName().trim().length() > 120
                || email.length() > 180
                || request.getCategory().trim().length() > 80
                || request.getSubject().trim().length() > 200
                || request.getMessage().trim().length() > 5000) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "One or more fields exceed the allowed length."));
        }

        try {
            contactEmailService.sendContactMessage(request);
            return ResponseEntity.ok(
                    Map.of("message", "Your message has been sent successfully!")
            );
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of(
                            "message",
                            "Could not send your message right now. Please try again later or email us directly."
                    ));
        }
    }

    private boolean allowRequest(String key) {
        long now = System.currentTimeMillis();
        AttemptWindow window = attempts.compute(key, (k, existing) -> {
            if (existing == null || now - existing.startTime >= WINDOW_MILLIS) {
                return new AttemptWindow(now);
            }
            return existing;
        });

        synchronized (window) {
            if (window.count >= MAX_ATTEMPTS) {
                return false;
            }
            window.count++;
            return true;
        }
    }

    private static class AttemptWindow {
        private final long startTime;
        private int count;

        private AttemptWindow(long startTime) {
            this.startTime = startTime;
            this.count = 0;
        }
    }
}
