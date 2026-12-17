
package com.placement.placementmanagement.controller;

import com.placement.placementmanagement.dto.RegisterRequestDTO;
import com.placement.placementmanagement.dto.LoginRequestDTO;
import com.placement.placementmanagement.dto.ApiResponseDTO;
import com.placement.placementmanagement.entity.User;
import com.placement.placementmanagement.entity.Student;
import com.placement.placementmanagement.repository.UserRepository;
import com.placement.placementmanagement.repository.StudentRepository;
import com.placement.placementmanagement.security.JwtService;

import jakarta.validation.Valid;

import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import java.util.Map;
import java.util.HashMap;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:5173")
public class AuthController {

    private final UserRepository userRepository;
    private final StudentRepository studentRepository;
    private final JwtService jwtService;

    private final BCryptPasswordEncoder encoder =
            new BCryptPasswordEncoder();

    public AuthController(
            UserRepository userRepository,
            StudentRepository studentRepository,
            JwtService jwtService) {

        this.userRepository = userRepository;
        this.studentRepository = studentRepository;
        this.jwtService = jwtService;
    }

    // REGISTER
    @PostMapping("/register")
    public ResponseEntity<?> register(
            @Valid @RequestBody RegisterRequestDTO request) {

        if (userRepository.existsByEmail(request.getEmail())) {
            return ResponseEntity.badRequest().body(
                    new ApiResponseDTO(
                            false,
                            "Email already registered",
                            null
                    )
            );
        }

        User user = new User();

        user.setName(request.getName());
        user.setEmail(request.getEmail());
        user.setPassword(encoder.encode(request.getPassword()));
        user.setRole(User.Role.STUDENT);

        User savedUser = userRepository.save(user);

        Map<String, Object> responseData = new HashMap<>();

        responseData.put("id", savedUser.getId());
        responseData.put("name", savedUser.getName());
        responseData.put("email", savedUser.getEmail());
        responseData.put("role", savedUser.getRole());
        responseData.put("studentId", null);

        return ResponseEntity.status(HttpStatus.CREATED).body(
                new ApiResponseDTO(
                        true,
                        "Registration successful",
                        responseData
                )
        );
    }

    // LOGIN
    @PostMapping("/login")
    public ResponseEntity<?> login(
            @Valid @RequestBody LoginRequestDTO request) {

        User user = userRepository.findByEmail(request.getEmail())
                .orElse(null);

        if (user == null ||
                !encoder.matches(
                        request.getPassword(),
                        user.getPassword())) {

            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(
                    new ApiResponseDTO(
                            false,
                            "Invalid email or password",
                            null
                    )
            );
        }

        String token = jwtService.generateToken(
                user.getEmail(),
                user.getRole().name()
        );

        Map<String, Object> responseData = new HashMap<>();

        responseData.put("id", user.getId());
        responseData.put("name", user.getName());
        responseData.put("email", user.getEmail());
        responseData.put("role", user.getRole());
        responseData.put("token", token);

        // Fetch Student ID for student accounts
        if (user.getRole() == User.Role.STUDENT) {

            Optional<Student> student =
                    studentRepository.findByUserId(user.getId());

            responseData.put(
                    "studentId",
                    student.map(Student::getId).orElse(null)
            );

        } else {
            responseData.put("studentId", null);
        }

        return ResponseEntity.ok(
                new ApiResponseDTO(
                        true,
                        "Login successful",
                        responseData
                )
        );
    }
}
