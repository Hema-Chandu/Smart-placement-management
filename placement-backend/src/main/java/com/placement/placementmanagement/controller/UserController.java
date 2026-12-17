
package com.placement.placementmanagement.controller;

import com.placement.placementmanagement.entity.User;
import com.placement.placementmanagement.repository.UserRepository;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserRepository userRepository;

    private final BCryptPasswordEncoder encoder =
            new BCryptPasswordEncoder();

    public UserController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    // GET ALL USERS (without exposing passwords)
    @GetMapping
    public ResponseEntity<?> getAllUsers() {

        List<Map<String, Object>> users =
                userRepository.findAll().stream()
                        .map(user -> Map.<String, Object>of(
                                "id", user.getId(),
                                "name", user.getName(),
                                "email", user.getEmail(),
                                "role", user.getRole().name()
                        ))
                        .toList();

        return ResponseEntity.ok(users);
    }

    // CREATE NEW ADMIN
    @PostMapping("/admin")
    public ResponseEntity<?> createAdmin(
            @RequestBody Map<String, String> request) {

        String name = request.get("name");
        String email = request.get("email");
        String password = request.get("password");

        if (name == null || name.isBlank()
                || email == null || email.isBlank()
                || password == null || password.length() < 8) {

            return ResponseEntity.badRequest().body(
                    Map.of("message",
                            "Provide name, email and a password of at least 8 characters.")
            );
        }

        if (userRepository.existsByEmail(email)) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(
                    Map.of("message", "Email already registered.")
            );
        }

        User admin = new User();
        admin.setName(name);
        admin.setEmail(email);
        admin.setPassword(encoder.encode(password));
        admin.setRole(User.Role.ADMIN);

        User savedAdmin = userRepository.save(admin);

        return ResponseEntity.status(HttpStatus.CREATED).body(
                Map.of(
                        "message", "Admin created successfully.",
                        "id", savedAdmin.getId(),
                        "name", savedAdmin.getName(),
                        "email", savedAdmin.getEmail(),
                        "role", savedAdmin.getRole().name()
                )
        );
    }

    // DELETE STUDENT
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteStudent(@PathVariable Long id) {

        // Check whether user exists
        User student = userRepository.findById(id).orElse(null);

        if (student == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(
                    Map.of("message", "User not found.")
            );
        }

        // Prevent deletion of Admin accounts
        if (student.getRole() != User.Role.STUDENT) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(
                    Map.of("message", "Admin accounts cannot be deleted using this endpoint.")
            );
        }

        // Delete student
        userRepository.delete(student);

        return ResponseEntity.ok(
                Map.of("message", "Student deleted successfully.")
        );
    }
}
