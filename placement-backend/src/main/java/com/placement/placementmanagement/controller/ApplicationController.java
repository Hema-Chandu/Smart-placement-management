
package com.placement.placementmanagement.controller;

import com.placement.placementmanagement.entity.Application;
import com.placement.placementmanagement.service.ApplicationService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/applications")
@CrossOrigin(origins = "http://localhost:5173")
public class ApplicationController {

    private final ApplicationService applicationService;

    public ApplicationController(ApplicationService applicationService) {
        this.applicationService = applicationService;
    }

    @PostMapping
    public Application applyForDrive(@RequestBody ApplyRequest request) {

        return applicationService.applyForDrive(
                request.getStudentId(),
                request.getDriveId()
        );
    }

    @GetMapping
    public List<Application> getAllApplications() {
        return applicationService.getAllApplications();
    }

    @GetMapping("/student/{studentId}")
    public List<Application> getStudentApplications(
            @PathVariable Long studentId) {

        return applicationService.getStudentApplications(studentId);
    }

    @GetMapping("/drive/{driveId}")
    public List<Application> getDriveApplications(
            @PathVariable Long driveId) {

        return applicationService.getDriveApplications(driveId);
    }

    // Filter applications by drive and status
    @GetMapping("/drive/{driveId}/status/{status}")
    public List<Application> getDriveApplicationsByStatus(
            @PathVariable Long driveId,
            @PathVariable Application.ApplicationStatus status) {

        return applicationService.getDriveApplicationsByStatus(driveId, status);
    }

    @PutMapping("/{id}/status")
    public Application updateApplicationStatus(
            @PathVariable Long id,
            @RequestBody Application.ApplicationStatus status) {

        return applicationService.updateApplicationStatus(id, status);
    }

    // Return meaningful error messages to the frontend
    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<Map<String, String>> handleValidationError(
            IllegalArgumentException exception) {

        return ResponseEntity
                .status(HttpStatus.BAD_REQUEST)
                .body(Map.of("message", exception.getMessage()));
    }

    public static class ApplyRequest {

        private Long studentId;
        private Long driveId;

        public Long getStudentId() {
            return studentId;
        }

        public void setStudentId(Long studentId) {
            this.studentId = studentId;
        }

        public Long getDriveId() {
            return driveId;
        }

        public void setDriveId(Long driveId) {
            this.driveId = driveId;
        }
    }
}
