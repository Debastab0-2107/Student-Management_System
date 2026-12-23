
package com.example.demo.config;
import org.springframework.beans.factory.annotation.Value;
import java.util.List;
import java.util.function.Supplier;

import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.security.web.csrf.CsrfTokenRequestHandler;
import org.springframework.security.web.csrf.CsrfTokenRequestAttributeHandler;
import org.springframework.security.web.csrf.XorCsrfTokenRequestAttributeHandler;
import org.springframework.util.StringUtils;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.security.web.csrf.CookieCsrfTokenRepository;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;



@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    public SecurityConfig(
            JwtAuthenticationFilter jwtAuthenticationFilter) {

        this.jwtAuthenticationFilter = jwtAuthenticationFilter;
    }

    // ==========================================
    // COMMON SECURITY CONFIGURATION
    // Student, Admin and Faculty
    // ==========================================

    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http ,
            @Value("${security.rate-limit.max-attempts}")
            int maxAttempts,

            @Value("${security.rate-limit.window-millis}")
            long windowMillis ) throws Exception {

        http

            // Enable CORS for React frontend cookie requests
            .cors(cors -> {})

         // UPDATED: Enable CSRF protection for HttpOnly cookie authentication.
         // Native/mobile clients using Authorization: Bearer are not cookie-authenticated,
         // so CSRF is not required for those requests. Web cookie flow remains protected.
            .csrf(csrf -> csrf
                .csrfTokenRepository(
                    CookieCsrfTokenRepository.withHttpOnlyFalse()
                )
                .csrfTokenRequestHandler(new SpaCsrfTokenRequestHandler())
                .ignoringRequestMatchers(request -> {
                    String auth = request.getHeader("Authorization");
                    return auth != null && auth.startsWith("Bearer ");
                })
            )

            // JWT authentication remains stateless
            .sessionManagement(session ->
                session.sessionCreationPolicy(
                    SessionCreationPolicy.STATELESS))

            .authorizeHttpRequests(auth -> auth

                // ==================================
                // PUBLIC LOGIN ENDPOINTS
                // ==================================

                

            		.requestMatchers(
            		        "/auth/login",
            		        "/auth/student/login",
            		        "/auth/teacher/login",
            		        "/auth/csrf"
            		    ).permitAll()
                // ==================================
                // STUDENT LOGOUT
                // STUDENT ONLY
                // ==================================

                .requestMatchers("/auth/student/logout")
                .hasRole("STUDENT")

                // ==================================
                // ADMIN ACCESS
                // ==================================

                .requestMatchers(
                    "/admin/**",
                    "/api/admin/**"
                ).hasRole("ADMIN")

                // ==================================
                // STUDENT ACCESS
                // ==================================

                .requestMatchers("/student/**")
                .hasRole("STUDENT")

             // ==================================
             // FACULTY AND STUDENT PASSWORD RECOVERY
             // PUBLIC ENDPOINTS
             // ==================================

                .requestMatchers(
                	    "/faculty/password/forgot",
                	    "/faculty/password/reset",
                	    "/auth/student/forgot-password",
                	    "/auth/student/reset-password"
                	).permitAll()

             // ==================================
             // FACULTY ACCESS
             // TEACHER ONLY
             // ==================================

             .requestMatchers("/faculty/**")
             .hasRole("TEACHER")

                // ==================================
                // OTHER ENDPOINTS
                // ==================================

                .anyRequest().authenticated()
            )
         // Read JWT from HttpOnly cookie
            .addFilterBefore(
                jwtAuthenticationFilter,
                UsernamePasswordAuthenticationFilter.class
            )
            .addFilterBefore(
            	    new RateLimitFilter(maxAttempts, windowMillis),
            	    JwtAuthenticationFilter.class
            	);
            

        return http.build();
    }

    // ==========================================
    // COMMON CORS CONFIGURATION
    // Student, Admin and Faculty
    // ==========================================

    @Bean
    public CorsConfigurationSource corsConfigurationSource(
            @Value("${app.cors.allowed-origins:http://localhost:5173}") String allowedOrigins) {

        CorsConfiguration config = new CorsConfiguration();

        // Configurable origins for web frontend and local/mobile dev clients.
        List<String> origins = java.util.Arrays.stream((allowedOrigins == null ? "http://localhost:5173" : allowedOrigins).split(","))
                .map(String::trim)
                .filter(v -> !v.isEmpty())
                .toList();
        config.setAllowedOriginPatterns(origins);

        // Allowed HTTP methods
        config.setAllowedMethods(
            List.of(
                "GET",
                "POST",
                "PUT",
                "PATCH",
                "DELETE",
                "OPTIONS"
            )
        );

        // Allowed request headers
        config.setAllowedHeaders(
        	    List.of("Authorization", "Content-Type", "Accept", "X-XSRF-TOKEN")
        		);

        // IMPORTANT: Required for browser cookies
        config.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source =
                new UrlBasedCorsConfigurationSource();

        source.registerCorsConfiguration("/**", config);

        return source;
    }
 // UPDATED: Handles CSRF tokens for React frontend
    private static final class SpaCsrfTokenRequestHandler
            implements CsrfTokenRequestHandler {

        private final CsrfTokenRequestHandler plain =
                new CsrfTokenRequestAttributeHandler();

        private final CsrfTokenRequestHandler xor =
                new XorCsrfTokenRequestAttributeHandler();

        @Override
        public void handle(
                jakarta.servlet.http.HttpServletRequest request,
                jakarta.servlet.http.HttpServletResponse response,
                Supplier<CsrfToken> csrfToken) {

            // Keep Spring Security's default BREACH protection
            xor.handle(request, response, csrfToken);

            // Generate the CSRF cookie
            csrfToken.get();
        }

        @Override
        public String resolveCsrfTokenValue(
                jakarta.servlet.http.HttpServletRequest request,
                CsrfToken csrfToken) {

            String headerValue = request.getHeader(
                    csrfToken.getHeaderName());

            // React sends the plain token in the request header
            return StringUtils.hasText(headerValue)
                    ? plain.resolveCsrfTokenValue(request, csrfToken)
                    : xor.resolveCsrfTokenValue(request, csrfToken);
        }
    }
}
