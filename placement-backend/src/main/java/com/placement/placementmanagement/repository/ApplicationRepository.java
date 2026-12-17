
package com.placement.placementmanagement.repository;

import com.placement.placementmanagement.entity.Application;
import com.placement.placementmanagement.entity.Application.ApplicationStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ApplicationRepository
        extends JpaRepository<Application, Long> {

    List<Application> findByStudentId(Long studentId);

    List<Application> findByDriveId(Long driveId);

    boolean existsByStudentIdAndDriveId(
            Long studentId, Long driveId);

    List<Application> findByStatus(ApplicationStatus status);

    List<Application> findByDriveIdAndStatus(
            Long driveId, ApplicationStatus status);
}
