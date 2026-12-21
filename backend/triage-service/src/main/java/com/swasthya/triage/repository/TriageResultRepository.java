package com.swasthya.triage.repository;

import com.swasthya.triage.entity.TriageResult;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface TriageResultRepository extends JpaRepository<TriageResult, Long> {
    List<TriageResult> findByPatientIdOrderByCreatedAtDesc(Long patientId);
    Optional<TriageResult> findTopByPatientIdOrderByCreatedAtDesc(Long patientId);
}
