package com.swasthya.doctor.repository;

import com.swasthya.doctor.entity.Doctor;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface DoctorRepository extends JpaRepository<Doctor, Long> {
    List<Doctor> findByStatus(String status);
    List<Doctor> findByStatusIn(List<String> statuses);
    Optional<Doctor> findByUserId(Long userId);
    Optional<Doctor> findByEmail(String email);
}
