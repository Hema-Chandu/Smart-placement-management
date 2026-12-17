package com.placement.placementmanagement.repository;

import com.placement.placementmanagement.entity.PlacementDrive;
import com.placement.placementmanagement.entity.PlacementDrive.DriveStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface PlacementDriveRepository
        extends JpaRepository<PlacementDrive, Long> {

    List<PlacementDrive> findByStatus(DriveStatus status);

    List<PlacementDrive> findByCompanyId(Long companyId);
}
