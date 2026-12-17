package com.placement.placementmanagement.repository;

import com.placement.placementmanagement.entity.Student;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface StudentRepository extends JpaRepository<Student, Long> {

    Optional<Student> findByUsn(String usn);

    boolean existsByUsn(String usn);

    Optional<Student> findByUserId(Long userId);
}
