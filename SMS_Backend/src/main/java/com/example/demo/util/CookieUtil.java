
package com.example.demo.util;

import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletResponse;

public class CookieUtil {

    private static final String COOKIE_NAME = "sms_token";

    // Create HttpOnly authentication cookie
    public static void addTokenCookie(
            HttpServletResponse response, String token) {

        Cookie cookie = new Cookie(COOKIE_NAME, token);

        cookie.setHttpOnly(true);
        cookie.setPath("/");
        cookie.setMaxAge(15 * 60); // 15 minutes

        response.addCookie(cookie);
    }

    // Clear authentication cookie during logout
    public static void clearTokenCookie(
            HttpServletResponse response) {

        Cookie cookie = new Cookie(COOKIE_NAME, "");

        cookie.setHttpOnly(true);
        cookie.setPath("/");
        cookie.setMaxAge(0);

        response.addCookie(cookie);
    }
}
