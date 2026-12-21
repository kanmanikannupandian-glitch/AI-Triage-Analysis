package com.swasthya.triage.service;

import com.swasthya.triage.dto.TriageRequest;
import com.swasthya.triage.dto.TriageResponse;
import com.swasthya.triage.entity.TriageResult;
import com.swasthya.triage.repository.TriageResultRepository;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.Arrays;
import java.util.List;

@Service
public class TriageServiceImpl implements TriageService {

    @Autowired
    private TriageResultRepository triageRepository;

    @PostConstruct
    public void seedInitialTriageData() {
        if (triageRepository.count() == 0) {
            TriageResult r1 = new TriageResult();
            r1.setPatientId(1L);
            r1.setSystolicBP(120);
            r1.setDiastolicBP(80);
            r1.setSugarLevel(110);
            r1.setTemperature(98.6);
            r1.setHeartRate(72);
            r1.setOxygenLevel(98);
            r1.setSymptomsJson("Mild Fever, Seasonal Cough");
            r1.setRiskLevel("GREEN (Low)");
            r1.setRiskScore(20);
            r1.setTriageTag("GREEN (Low)");
            r1.setPrimaryDiagnosis("Mild Seasonal Upper Respiratory Infection");
            r1.setRecommendation("Rest, Hydration & Routine Teleconsultation");
            r1.setConfidenceRate("95.0%");

            TriageResult r2 = new TriageResult();
            r2.setPatientId(2L);
            r2.setSystolicBP(145);
            r2.setDiastolicBP(92);
            r2.setSugarLevel(160);
            r2.setTemperature(101.2);
            r2.setHeartRate(105);
            r2.setOxygenLevel(94);
            r2.setSymptomsJson("High Fever, Severe Fatigue");
            r2.setRiskLevel("YELLOW (Priority)");
            r2.setRiskScore(55);
            r2.setTriageTag("YELLOW (Priority)");
            r2.setPrimaryDiagnosis("Acute Febrile Illness / Possible Viral Infection");
            r2.setRecommendation("Consult General Physician within 24 hours");
            r2.setConfidenceRate("92.0%");

            triageRepository.saveAll(List.of(r1, r2));
        }
    }

    @Override
    public TriageResponse assessTriage(TriageRequest req) {
        double temp = req.getTemperature() != null ? req.getTemperature() : 98.6;
        int oxygen = req.getOxygenLevel() != null ? req.getOxygenLevel() : 98;
        int hr = req.getHeartRate() != null ? req.getHeartRate() : 72;
        int bpSys = req.getSystolicBP() != null ? req.getSystolicBP() : 120;
        List<String> symptoms = req.getSymptoms() != null ? req.getSymptoms() : List.of();

        boolean hasCriticalSymptom = symptoms.stream().anyMatch(s -> 
            s.equalsIgnoreCase("Chest Tightness") || 
            s.equalsIgnoreCase("Shortness of Breath") || 
            s.equalsIgnoreCase("Dizziness") ||
            s.equalsIgnoreCase("Severe Abdominal Pain")
        );

        boolean hasCriticalVitals = temp > 102.0 || oxygen < 90 || hr > 120 || bpSys > 160;

        String riskLevel;
        int score;
        String triageTag;
        String primaryDiagnosis;
        String recommendation;
        String confidence;

        if (hasCriticalSymptom || hasCriticalVitals) {
            riskLevel = "RED (Emergency)";
            triageTag = "RED (Emergency)";
            score = 90;
            confidence = "98.5%";
            primaryDiagnosis = "Critical Cardiovascular/Respiratory Evaluation Needed";
            recommendation = "Immediate Emergency Care & Doctor Consultation Required";
        } else if (temp > 100.0 || oxygen < 95 || hr > 100 || bpSys > 140) {
            riskLevel = "YELLOW (Priority)";
            triageTag = "YELLOW (Priority)";
            score = 55;
            confidence = "92.0%";
            primaryDiagnosis = "Acute Upper Respiratory / Febrile Illness";
            recommendation = "Consult General Physician within 24 hours";
        } else {
            riskLevel = "GREEN (Low)";
            triageTag = "GREEN (Low)";
            score = 20;
            confidence = "95.0%";
            primaryDiagnosis = "Mild Seasonal Symptoms / Normal Vitals";
            recommendation = "Rest, Hydration & Routine Teleconsultation";
        }

        // Save to Database
        TriageResult entity = new TriageResult();
        entity.setPatientId(req.getPatientId() != null ? req.getPatientId() : 1L);
        entity.setSystolicBP(req.getSystolicBP());
        entity.setDiastolicBP(req.getDiastolicBP());
        entity.setSugarLevel(req.getSugarLevel());
        entity.setTemperature(req.getTemperature());
        entity.setHeartRate(req.getHeartRate());
        entity.setOxygenLevel(req.getOxygenLevel());
        entity.setSymptomsJson(String.join(", ", symptoms));
        entity.setRiskLevel(riskLevel);
        entity.setRiskScore(score);
        entity.setTriageTag(triageTag);
        entity.setRecommendation(recommendation);
        entity.setPrimaryDiagnosis(primaryDiagnosis);
        entity.setConfidenceRate(confidence);

        TriageResult saved = triageRepository.save(entity);

        return new TriageResponse(
                saved.getId(),
                riskLevel,
                score,
                triageTag,
                recommendation,
                symptoms,
                primaryDiagnosis,
                confidence
        );
    }

    @Override
    public TriageResult getLatestResult(Long patientId) {
        if (patientId == null) return null;
        try {
            return triageRepository.findTopByPatientIdOrderByCreatedAtDesc(patientId)
                    .orElse(null);
        } catch (Exception e) {
            return null;
        }
    }

    @Override
    public List<TriageResult> getPatientHistory(Long patientId) {
        if (patientId == null) return List.of();
        try {
            return triageRepository.findByPatientIdOrderByCreatedAtDesc(patientId);
        } catch (Exception e) {
            return List.of();
        }
    }

    @Override
    public List<TriageResult> getAllTriageResults() {
        return triageRepository.findAll();
    }
}
