package com.placement.placementmanagement.entity;


import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import java.time.LocalDate;

@Getter
@Setter


@Entity
@Table(name = "placement_drives")

public class PlacementDrive {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "company_id", nullable = false)
    private Company company;

    private String jobRole;

    private Double packageLpa;

    private Double minCgpa;

    private String eligibleBranches;

    private Integer maxBacklogs;

    private LocalDate deadline;

    private String jobDescription;

    private String location;

    @Enumerated(EnumType.STRING)
    private DriveStatus status;

    public enum DriveStatus {
        OPEN,
        CLOSED
    }
}
