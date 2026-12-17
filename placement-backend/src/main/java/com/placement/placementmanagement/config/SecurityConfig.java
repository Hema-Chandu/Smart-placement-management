
package com.placement.placementmanagement.config;

import com.placement.placementmanagement.security.JwtAuthenticationFilter;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import org.springframework.http.HttpMethod;

import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;

import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    public SecurityConfig(JwtAuthenticationFilter jwtAuthenticationFilter) {
        this.jwtAuthenticationFilter = jwtAuthenticationFilter;
    }

    // CORS Configuration
    @Bean
    public CorsConfigurationSource corsConfigurationSource() {

        CorsConfiguration configuration = new CorsConfiguration();

        configuration.setAllowedOrigins(
                List.of("http://localhost:5173")
        );

        configuration.setAllowedMethods(
                List.of("GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS")
        );

        configuration.setAllowedHeaders(List.of("*"));

        configuration.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source =
                new UrlBasedCorsConfigurationSource();

        source.registerCorsConfiguration("/**", configuration);

        return source;
    }

    // Spring Security Configuration
    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http) throws Exception {

        http
                .cors(cors ->
                        cors.configurationSource(corsConfigurationSource())
                )

                .csrf(csrf -> csrf.disable())

                .formLogin(form -> form.disable())

                .httpBasic(basic -> basic.disable())

                .sessionManagement(session ->
                        session.sessionCreationPolicy(
                                SessionCreationPolicy.STATELESS
                        )
                )

                .authorizeHttpRequests(auth -> auth

                        // Allow CORS preflight requests
                        .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()

                        // Authentication APIs
                        .requestMatchers("/api/auth/**").permitAll()


                        // =========================
                        // STUDENT PROFILE APIs
                        // =========================

                        // Create student profile
                        .requestMatchers(HttpMethod.POST, "/api/students")
                        .hasRole("STUDENT")

                        // Get all students - Admin only
                        .requestMatchers(HttpMethod.GET, "/api/students")
                        .hasRole("ADMIN")

                        // Get individual student profile
                        .requestMatchers(HttpMethod.GET, "/api/students/*")
                        .hasAnyRole("STUDENT", "ADMIN")

                        // Update student profile
                        .requestMatchers(HttpMethod.PUT, "/api/students/*")
                        .hasAnyRole("STUDENT", "ADMIN")

                        // Upload resume - Student only
                        .requestMatchers(
                                HttpMethod.POST,
                                "/api/students/*/resume"
                        ).hasRole("STUDENT")

                        // View/download resume
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/students/*/resume"
                        ).hasAnyRole("STUDENT", "ADMIN")

                        // Delete student - Admin only
                        .requestMatchers(HttpMethod.DELETE, "/api/students/**")
                        .hasRole("ADMIN")


                        // =========================
                        // APPLICATION APIs
                        // =========================

                        // Student applies for a drive
                        .requestMatchers(HttpMethod.POST, "/api/applications")
                        .hasRole("STUDENT")

                        // Student views their applications
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/applications/student/**"
                        ).hasRole("STUDENT")

                        // Admin views all applications
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/applications"
                        ).hasRole("ADMIN")

                        // Admin views applications for a drive
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/applications/drive/**"
                        ).hasRole("ADMIN")

                        // Admin updates application status
                        .requestMatchers(
                                HttpMethod.PUT,
                                "/api/applications/*/status"
                        ).hasRole("ADMIN")

                        // Other application management APIs
                        .requestMatchers("/api/applications/**")
                        .hasRole("ADMIN")


                        // =========================
                        // COMPANY APIs
                        // =========================

                        // Anyone can view companies
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/companies/**"
                        ).permitAll()

                        // Admin manages companies
                        .requestMatchers("/api/companies/**")
                        .hasRole("ADMIN")


                        // =========================
                        // PLACEMENT DRIVE APIs
                        // =========================

                        // Anyone can view placement drives
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/drives/**"
                        ).permitAll()

                        // Admin manages placement drives
                        .requestMatchers("/api/drives/**")
                        .hasRole("ADMIN")


                        // =========================
                        // USER APIs
                        // =========================

                        // Admin manages users
                        .requestMatchers("/api/users/**")
                        .hasRole("ADMIN")


                        // Any other endpoint requires authentication
                        .anyRequest().authenticated()
                );

        // JWT Authentication Filter
        http.addFilterBefore(
                jwtAuthenticationFilter,
                UsernamePasswordAuthenticationFilter.class
        );

        return http.build();
    }
}
