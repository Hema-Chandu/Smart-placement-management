
package com.placement.placementmanagement.controller;

import com.placement.placementmanagement.dto.StudentDTO;
import com.placement.placementmanagement.service.StudentService;

import jakarta.validation.Valid;

import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;

import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.nio.file.Path;
import java.util.List;

@RestController
@RequestMapping("/api/students")
@CrossOrigin(origins = "http://localhost:5173")
public class StudentController {

    private final StudentService studentService;

    public StudentController(StudentService studentService) {
        this.studentService = studentService;
    }

    // Add Student
    @PostMapping
    public ResponseEntity<StudentDTO> addStudent(
            @Valid @RequestBody StudentDTO dto) {

        StudentDTO savedStudent = studentService.addStudent(dto);

        return ResponseEntity.status(201).body(savedStudent);
    }

    // Get All Students
    @GetMapping
    public ResponseEntity<List<StudentDTO>> getAllStudents() {

        return ResponseEntity.ok(studentService.getAllStudents());
    }

    // Get Student By ID
    @GetMapping("/{id}")
    public ResponseEntity<StudentDTO> getStudentById(
            @PathVariable Long id) {

        return ResponseEntity.ok(studentService.getStudentById(id));
    }

    // Update Student
    @PutMapping("/{id}")
    public ResponseEntity<StudentDTO> updateStudent(
            @PathVariable Long id,
            @Valid @RequestBody StudentDTO dto) {

        return ResponseEntity.ok(
                studentService.updateStudent(id, dto)
        );
    }

    // Upload Student Resume (PDF only)
    @PostMapping(
            value = "/{id}/resume",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<StudentDTO> uploadResume(
            @PathVariable Long id,
            @RequestParam("file") MultipartFile file,
            Authentication authentication) {

        String email = authentication.getName();

        StudentDTO updatedStudent =
                studentService.uploadResume(id, file, email);

        return ResponseEntity.ok(updatedStudent);
    }

    // View or Download Student Resume
    @GetMapping("/{id}/resume")
    public ResponseEntity<Resource> getResume(
            @PathVariable Long id,
            Authentication authentication) throws Exception {

        String email = authentication.getName();

        boolean isAdmin = authentication.getAuthorities()
                .stream()
                .map(GrantedAuthority::getAuthority)
                .anyMatch(role -> role.equals("ROLE_ADMIN"));

        Path resumePath =
                studentService.getResume(id, email, isAdmin);

        Resource resource = new UrlResource(resumePath.toUri());

        if (!resource.exists() || !resource.isReadable()) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_PDF)
                .header(
                        HttpHeaders.CONTENT_DISPOSITION,
                        ContentDisposition.inline()
                                .filename("resume.pdf")
                                .build()
                                .toString()
                )
                .body(resource);
    }

    // Delete Student
    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteStudent(
            @PathVariable Long id) {

        studentService.deleteStudent(id);

        return ResponseEntity.ok("Student deleted successfully");
    }
}
