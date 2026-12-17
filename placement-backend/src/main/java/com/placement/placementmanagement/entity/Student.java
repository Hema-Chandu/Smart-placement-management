package com.placement.placementmanagement.entity;



import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter


@Entity
@Table(name = "students")

public class Student {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne
    @JoinColumn(name = "user_id", unique = true, nullable = false)
    private User user;

    @Column(unique = true, nullable = false)
    private String usn;

    private String branch;

    private Double cgpa;

    private Integer graduationYear;

    private Integer backlogs;

    private String phone;

    private String skills;

    private String resumeUrl;
}
