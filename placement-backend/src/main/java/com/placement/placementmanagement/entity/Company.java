package com.placement.placementmanagement.entity;




import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter

@Entity
@Table(name = "companies")

public class Company {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String companyName;

    private String location;

    private String website;

    private String description;

    private String hrEmail;

    private String contactNumber;
    private String industry;
}
