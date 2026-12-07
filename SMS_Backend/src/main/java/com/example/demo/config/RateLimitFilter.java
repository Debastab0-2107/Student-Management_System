
package com.example.demo.config;

import java.io.IOException;
import java.util.concurrent.ConcurrentHashMap;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.web.filter.OncePerRequestFilter;

public class RateLimitFilter extends OncePerRequestFilter {

    private final int maxAttempts;
    private final long windowMillis;

    private final ConcurrentHashMap<String, AttemptWindow> attempts =
            new ConcurrentHashMap<>();

    public RateLimitFilter(int maxAttempts, long windowMillis) {
        this.maxAttempts = maxAttempts;
        this.windowMillis = windowMillis;
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain)
            throws ServletException, IOException {

        String path = request.getServletPath();

        // Apply rate limiting only to login endpoints
        if (!path.equals("/auth/login")
                && !path.equals("/auth/student/login")) {

            filterChain.doFilter(request, response);
            return;
        }

        String key = request.getRemoteAddr() + ":" + path;
        long currentTime = System.currentTimeMillis();

        AttemptWindow window = attempts.compute(key, (k, existing) -> {

            if (existing == null
                    || currentTime - existing.startTime >= windowMillis) {
                return new AttemptWindow(currentTime);
            }

            return existing;
        });

        synchronized (window) {

            if (window.count >= maxAttempts) {
                response.setStatus(429);
                response.setContentType("application/json");
                response.getWriter().write(
                    "{\"message\":\"Too many login requests. Please try again later.\"}"
                );
                return;
            }

            window.count++;
        }

        filterChain.doFilter(request, response);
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
