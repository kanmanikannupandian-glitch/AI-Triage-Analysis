package com.swasthya.triage.service;

import com.swasthya.triage.dto.TriageRequest;
import com.swasthya.triage.dto.TriageResponse;
import com.swasthya.triage.entity.TriageResult;

import java.util.List;

public interface TriageService {
    TriageResponse assessTriage(TriageRequest request);
    TriageResult getLatestResult(Long patientId);
    List<TriageResult> getPatientHistory(Long patientId);
    List<TriageResult> getAllTriageResults();
}
