package com.swasthya.prescription.repository;

import com.swasthya.prescription.entity.Prescription;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface PrescriptionRepository extends JpaRepository<Prescription, Long> {
    List<Prescription> findByPatientIdOrderByIssuedAtDesc(Long patientId);
    List<Prescription> findByDoctorIdOrderByIssuedAtDesc(Long doctorId);
}
