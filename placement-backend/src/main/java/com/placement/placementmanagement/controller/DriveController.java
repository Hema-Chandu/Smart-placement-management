
package com.placement.placementmanagement.controller;

import com.placement.placementmanagement.dto.PlacementDriveDTO;
import com.placement.placementmanagement.entity.PlacementDrive;
import com.placement.placementmanagement.service.PlacementDriveService;
import com.placement.placementmanagement.service.ApplicationService;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/drives")
public class DriveController {

    private final PlacementDriveService driveService;
    private final ApplicationService applicationService;

    public DriveController(
            PlacementDriveService driveService,
            ApplicationService applicationService) {
        this.driveService = driveService;
        this.applicationService = applicationService;
    }

    @PostMapping
    public PlacementDriveDTO addDrive(@RequestBody PlacementDrive drive) {
        return driveService.addDrive(drive);
    }

    @GetMapping
    public List<PlacementDriveDTO> getAllDrives() {
        return driveService.getAllDrives();
    }

    @GetMapping("/open")
    public List<PlacementDriveDTO> getOpenDrives() {
        return driveService.getOpenDrives();
    }

    @GetMapping("/{id}")
    public PlacementDriveDTO getDriveById(@PathVariable Long id) {
        return driveService.getDriveById(id);
    }

    @GetMapping("/{driveId}/eligibility/{studentId}")
    public boolean checkEligibility(
            @PathVariable Long driveId,
            @PathVariable Long studentId) {
        return applicationService.checkEligibility(studentId, driveId);
    }

    @PutMapping("/{id}")
    public PlacementDriveDTO updateDrive(
            @PathVariable Long id,
            @RequestBody PlacementDrive drive) {
        return driveService.updateDrive(id, drive);
    }

    @DeleteMapping("/{id}")
    public String deleteDrive(@PathVariable Long id) {
        driveService.deleteDrive(id);
        return "Placement drive deleted successfully";
    }
}
