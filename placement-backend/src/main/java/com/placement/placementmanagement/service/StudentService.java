
package com.placement.placementmanagement.service;

import com.placement.placementmanagement.dto.StudentDTO;
import com.placement.placementmanagement.entity.Student;
import com.placement.placementmanagement.entity.User;
import com.placement.placementmanagement.repository.StudentRepository;
import com.placement.placementmanagement.repository.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.nio.file.Path;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class StudentService {

    private final StudentRepository studentRepository;
    private final UserRepository userRepository;
    private final ResumeStorageService resumeStorageService;

    public StudentService(
            StudentRepository studentRepository,
            UserRepository userRepository,
            ResumeStorageService resumeStorageService) {

        this.studentRepository = studentRepository;
        this.userRepository = userRepository;
        this.resumeStorageService = resumeStorageService;
    }

    // Add Student
    public StudentDTO addStudent(StudentDTO dto) {

        if (studentRepository.existsByUsn(dto.getUsn())) {
            throw new RuntimeException("USN already exists");
        }

        User user = userRepository.findById(dto.getUserId())
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        Student student = new Student();

        student.setUser(user);
        student.setUsn(dto.getUsn());
        student.setBranch(dto.getBranch());
        student.setCgpa(dto.getCgpa());
        student.setGraduationYear(dto.getGraduationYear());
        student.setBacklogs(dto.getBacklogs());
        student.setPhone(dto.getPhone());
        student.setSkills(dto.getSkills());
        student.setResumeUrl(dto.getResumeUrl());

        Student savedStudent = studentRepository.save(student);

        return convertToDTO(savedStudent);
    }

    // Get All Students
    public List<StudentDTO> getAllStudents() {

        return studentRepository.findAll()
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    // Get Student By ID
    public StudentDTO getStudentById(Long id) {

        Student student = studentRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Student not found"));

        return convertToDTO(student);
    }

    // Update Student
    public StudentDTO updateStudent(Long id, StudentDTO dto) {

        Student student = studentRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Student not found"));

        if (!student.getUsn().equals(dto.getUsn())
                && studentRepository.existsByUsn(dto.getUsn())) {
            throw new RuntimeException("USN already exists");
        }

        student.setUsn(dto.getUsn());
        student.setBranch(dto.getBranch());
        student.setCgpa(dto.getCgpa());
        student.setGraduationYear(dto.getGraduationYear());
        student.setBacklogs(dto.getBacklogs());
        student.setPhone(dto.getPhone());
        student.setSkills(dto.getSkills());

        // Preserve the existing resume unless a new PDF is uploaded
        Student updatedStudent = studentRepository.save(student);

        return convertToDTO(updatedStudent);
    }

    // Upload Student Resume
    public StudentDTO uploadResume(
            Long studentId,
            MultipartFile file,
            String loggedInEmail) {

        Student student = studentRepository.findById(studentId)
                .orElseThrow(() ->
                        new RuntimeException("Student not found"));

        // Verify profile ownership
        if (!student.getUser().getEmail().equalsIgnoreCase(loggedInEmail)) {
            throw new RuntimeException(
                    "You are not authorized to upload this resume."
            );
        }

        String fileName = resumeStorageService.storeResume(file);

        student.setResumeUrl(fileName);

        Student savedStudent = studentRepository.save(student);

        return convertToDTO(savedStudent);
    }

    // Get Student Resume
    public Path getResume(
            Long studentId,
            String loggedInEmail,
            boolean isAdmin) {

        Student student = studentRepository.findById(studentId)
                .orElseThrow(() ->
                        new RuntimeException("Student not found"));

        // Students can access only their own resume
        if (!isAdmin &&
                !student.getUser().getEmail().equalsIgnoreCase(loggedInEmail)) {

            throw new RuntimeException(
                    "You are not authorized to view this resume."
            );
        }

        if (student.getResumeUrl() == null ||
                student.getResumeUrl().isBlank()) {

            throw new RuntimeException("No resume uploaded.");
        }

        return resumeStorageService.getResumePath(student.getResumeUrl());
    }

    // Delete Student
    public void deleteStudent(Long id) {

        Student student = studentRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Student not found"));

        studentRepository.delete(student);
    }

    // Convert Entity to DTO
    private StudentDTO convertToDTO(Student student) {

        StudentDTO dto = new StudentDTO();

        dto.setId(student.getId());
        dto.setUserId(student.getUser().getId());
        dto.setUsn(student.getUsn());
        dto.setBranch(student.getBranch());
        dto.setCgpa(student.getCgpa());
        dto.setGraduationYear(student.getGraduationYear());
        dto.setBacklogs(student.getBacklogs());
        dto.setPhone(student.getPhone());
        dto.setSkills(student.getSkills());
        dto.setResumeUrl(student.getResumeUrl());

        return dto;
    }
}
