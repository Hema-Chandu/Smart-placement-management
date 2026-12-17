
package com.placement.placementmanagement.service;

import com.placement.placementmanagement.entity.Application;
import com.placement.placementmanagement.entity.Student;
import com.placement.placementmanagement.entity.PlacementDrive;
import com.placement.placementmanagement.repository.ApplicationRepository;
import com.placement.placementmanagement.repository.StudentRepository;
import com.placement.placementmanagement.repository.PlacementDriveRepository;
import org.springframework.stereotype.Service;

import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class ApplicationService {

    private final ApplicationRepository applicationRepository;
    private final StudentRepository studentRepository;
    private final PlacementDriveRepository driveRepository;

    public ApplicationService(
            ApplicationRepository applicationRepository,
            StudentRepository studentRepository,
            PlacementDriveRepository driveRepository) {

        this.applicationRepository = applicationRepository;
        this.studentRepository = studentRepository;
        this.driveRepository = driveRepository;
    }

    // Check student eligibility and return a specific reason if not eligible
    public String getEligibilityMessage(Long studentId, Long driveId) {

        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new RuntimeException("Student not found"));

        PlacementDrive drive = driveRepository.findById(driveId)
                .orElseThrow(() -> new RuntimeException("Placement drive not found"));

        // 1. CGPA validation
        double studentCgpa = student.getCgpa() == null
                ? 0.0
                : student.getCgpa();

        double minimumCgpa = drive.getMinCgpa() == null
                ? 0.0
                : drive.getMinCgpa();

        if (studentCgpa < minimumCgpa) {
            return "Your CGPA is " + studentCgpa
                    + ". This drive requires a minimum CGPA of "
                    + minimumCgpa + ". You are not eligible to apply.";
        }

        // 2. Branch validation
        if (drive.getEligibleBranches() != null
                && !drive.getEligibleBranches().trim().isEmpty()) {

            List<String> branches = Arrays.stream(
                            drive.getEligibleBranches().split(","))
                    .map(String::trim)
                    .map(String::toUpperCase)
                    .collect(Collectors.toList());

            String studentBranch = student.getBranch() == null
                    ? ""
                    : student.getBranch().trim().toUpperCase();

            if (studentBranch.equals("INFORMATION SCIENCE")) {
                studentBranch = "ISE";
            }

            if (studentBranch.equals("COMPUTER SCIENCE")) {
                studentBranch = "CSE";
            }

            if (!branches.contains(studentBranch)) {
                return "Your branch (" + studentBranch
                        + ") is not eligible for this placement drive. "
                        + "Eligible branches: " + drive.getEligibleBranches();
            }
        }

        // 3. Backlog validation
        int backlogs = student.getBacklogs() == null
                ? 0
                : student.getBacklogs();

        if (drive.getMaxBacklogs() != null
                && backlogs > drive.getMaxBacklogs()) {

            return "You have " + backlogs
                    + " backlogs. This drive allows a maximum of "
                    + drive.getMaxBacklogs() + " backlogs.";
        }

        return null;
    }

    // Retain the boolean eligibility method
    public boolean checkEligibility(Long studentId, Long driveId) {
        return getEligibilityMessage(studentId, driveId) == null;
    }

    // Apply for a placement drive
    public Application applyForDrive(Long studentId, Long driveId) {

        String eligibilityMessage = getEligibilityMessage(studentId, driveId);

        if (eligibilityMessage != null) {
            throw new IllegalArgumentException(eligibilityMessage);
        }

        if (applicationRepository.existsByStudentIdAndDriveId(studentId, driveId)) {
            throw new IllegalArgumentException(
                    "You have already applied for this placement drive."
            );
        }

        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new RuntimeException("Student not found"));

        PlacementDrive drive = driveRepository.findById(driveId)
                .orElseThrow(() -> new RuntimeException("Placement drive not found"));

        Application application = new Application();
        application.setStudent(student);
        application.setDrive(drive);

        return applicationRepository.save(application);
    }

    public List<Application> getAllApplications() {
        return applicationRepository.findAll();
    }

    public List<Application> getStudentApplications(Long studentId) {
        return applicationRepository.findByStudentId(studentId);
    }

    public List<Application> getDriveApplications(Long driveId) {
        return applicationRepository.findByDriveId(driveId);
    }

    public List<Application> getDriveApplicationsByStatus(
            Long driveId,
            Application.ApplicationStatus status) {

        return applicationRepository.findByDriveIdAndStatus(driveId, status);
    }

    public Application updateApplicationStatus(
            Long id,
            Application.ApplicationStatus status) {

        Application application = applicationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Application not found"));

        application.setStatus(status);

        return applicationRepository.save(application);
    }
}
