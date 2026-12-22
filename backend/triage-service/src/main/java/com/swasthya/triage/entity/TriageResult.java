package com.swasthya.triage.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "TRIAGE_RESULT")
public class TriageResult {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long patientId;
    private Integer systolicBP;
    private Integer diastolicBP;
    private Integer sugarLevel;
    private Double temperature;
    private Integer heartRate;
    private Integer oxygenLevel;

    @Column(length = 1000)
    private String symptomsJson;

    private String riskLevel; // "LOW", "MEDIUM", "HIGH"
    private Integer riskScore; // 0 to 100
    private String triageTag; // "Routine", "Priority", "Urgent"

    @Column(length = 1000)
    private String recommendation;

    private String primaryDiagnosis;
    private String confidenceRate;

    private LocalDateTime createdAt;

    public TriageResult() {
        this.createdAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getPatientId() { return patientId; }
    public void setPatientId(Long patientId) { this.patientId = patientId; }

    public Integer getSystolicBP() { return systolicBP; }
    public void setSystolicBP(Integer systolicBP) { this.systolicBP = systolicBP; }

    public Integer getDiastolicBP() { return diastolicBP; }
    public void setDiastolicBP(Integer diastolicBP) { this.diastolicBP = diastolicBP; }

    public Integer getSugarLevel() { return sugarLevel; }
    public void setSugarLevel(Integer sugarLevel) { this.sugarLevel = sugarLevel; }

    public Double getTemperature() { return temperature; }
    public void setTemperature(Double temperature) { this.temperature = temperature; }

    public Integer getHeartRate() { return heartRate; }
    public void setHeartRate(Integer heartRate) { this.heartRate = heartRate; }

    public Integer getOxygenLevel() { return oxygenLevel; }
    public void setOxygenLevel(Integer oxygenLevel) { this.oxygenLevel = oxygenLevel; }

    public String getSymptomsJson() { return symptomsJson; }
    public void setSymptomsJson(String symptomsJson) { this.symptomsJson = symptomsJson; }

    public String getRiskLevel() { return riskLevel; }
    public void setRiskLevel(String riskLevel) { this.riskLevel = riskLevel; }

    public Integer getRiskScore() { return riskScore; }
    public void setRiskScore(Integer riskScore) { this.riskScore = riskScore; }

    public String getTriageTag() { return triageTag; }
    public void setTriageTag(String triageTag) { this.triageTag = triageTag; }

    public String getRecommendation() { return recommendation; }
    public void setRecommendation(String recommendation) { this.recommendation = recommendation; }

    public String getPrimaryDiagnosis() { return primaryDiagnosis; }
    public void setPrimaryDiagnosis(String primaryDiagnosis) { this.primaryDiagnosis = primaryDiagnosis; }

    public String getConfidenceRate() { return confidenceRate; }
    public void setConfidenceRate(String confidenceRate) { this.confidenceRate = confidenceRate; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
