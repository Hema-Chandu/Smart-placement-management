
package com.placement.placementmanagement.service;

import com.placement.placementmanagement.dto.PlacementDriveDTO;
import com.placement.placementmanagement.entity.Company;
import com.placement.placementmanagement.entity.PlacementDrive;
import com.placement.placementmanagement.repository.CompanyRepository;
import com.placement.placementmanagement.repository.PlacementDriveRepository;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class PlacementDriveService {

    private final PlacementDriveRepository driveRepository;
    private final CompanyRepository companyRepository;

    public PlacementDriveService(
            PlacementDriveRepository driveRepository,
            CompanyRepository companyRepository) {

        this.driveRepository = driveRepository;
        this.companyRepository = companyRepository;
    }

    // Convert PlacementDrive Entity into DTO
    private PlacementDriveDTO convertToDTO(PlacementDrive drive) {

        PlacementDriveDTO dto = new PlacementDriveDTO();

        dto.setId(drive.getId());

        if (drive.getCompany() != null) {
            dto.setCompanyId(drive.getCompany().getId());
            dto.setCompanyName(drive.getCompany().getCompanyName());
        }

        dto.setJobRole(drive.getJobRole());
        dto.setPackageLpa(drive.getPackageLpa());
        dto.setMinCgpa(drive.getMinCgpa());
        dto.setEligibleBranches(drive.getEligibleBranches());
        dto.setMaxBacklogs(drive.getMaxBacklogs());
        dto.setDeadline(drive.getDeadline());
        dto.setJobDescription(drive.getJobDescription());
        dto.setLocation(drive.getLocation());

        dto.setStatus(
                drive.getStatus() != null
                        ? drive.getStatus().name()
                        : null
        );

        return dto;
    }

    // Add Placement Drive
    public PlacementDriveDTO addDrive(PlacementDrive drive) {

        if (drive.getCompany() == null ||
                drive.getCompany().getId() == null) {
            throw new RuntimeException("Company ID is required");
        }

        Long companyId = drive.getCompany().getId();

        Company company = companyRepository.findById(companyId)
                .orElseThrow(() ->
                        new RuntimeException("Company not found"));

        drive.setCompany(company);

        if (drive.getStatus() == null) {
            drive.setStatus(PlacementDrive.DriveStatus.OPEN);
        }

        PlacementDrive savedDrive = driveRepository.save(drive);

        return convertToDTO(savedDrive);
    }

    // Get All Placement Drives
    public List<PlacementDriveDTO> getAllDrives() {

        return driveRepository.findAll()
                .stream()
                .map(this::convertToDTO)
                .toList();
    }

    // Get Placement Drive By ID
    public PlacementDriveDTO getDriveById(Long id) {

        PlacementDrive drive = driveRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Placement drive not found"));

        return convertToDTO(drive);
    }

    // Get All Open Placement Drives
    public List<PlacementDriveDTO> getOpenDrives() {

        return driveRepository
                .findByStatus(PlacementDrive.DriveStatus.OPEN)
                .stream()
                .map(this::convertToDTO)
                .toList();
    }

    // Update Placement Drive
    public PlacementDriveDTO updateDrive(
            Long id, PlacementDrive updatedDrive) {

        PlacementDrive drive = driveRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Placement drive not found"));

        if (updatedDrive.getCompany() != null &&
                updatedDrive.getCompany().getId() != null) {

            Company company = companyRepository
                    .findById(updatedDrive.getCompany().getId())
                    .orElseThrow(() ->
                            new RuntimeException("Company not found"));

            drive.setCompany(company);
        }

        drive.setJobRole(updatedDrive.getJobRole());
        drive.setPackageLpa(updatedDrive.getPackageLpa());
        drive.setMinCgpa(updatedDrive.getMinCgpa());
        drive.setEligibleBranches(updatedDrive.getEligibleBranches());
        drive.setMaxBacklogs(updatedDrive.getMaxBacklogs());
        drive.setDeadline(updatedDrive.getDeadline());
        drive.setJobDescription(updatedDrive.getJobDescription());
        drive.setLocation(updatedDrive.getLocation());

        if (updatedDrive.getStatus() != null) {
            drive.setStatus(updatedDrive.getStatus());
        }

        PlacementDrive savedDrive = driveRepository.save(drive);

        return convertToDTO(savedDrive);
    }

    // Delete Placement Drive
    public void deleteDrive(Long id) {

        PlacementDrive drive = driveRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Placement drive not found"));

        driveRepository.delete(drive);
    }
}
