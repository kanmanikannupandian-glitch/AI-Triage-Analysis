package com.swasthya.triage.dto;

import java.util.List;

public class TriageResponse {
    private Long triageResultId;
    private String riskLevel; // "LOW", "MEDIUM", "HIGH"
    private Integer riskScore; // 0 to 100
    private String triageTag; // "Routine", "Priority", "Urgent"
    private String recommendation;
    private List<String> symptoms;
    private String primaryDiagnosis;
    private String confidenceRate;

    public TriageResponse() {}

    public TriageResponse(Long triageResultId, String riskLevel, Integer riskScore, String triageTag, String recommendation, List<String> symptoms, String primaryDiagnosis, String confidenceRate) {
        this.triageResultId = triageResultId;
        this.riskLevel = riskLevel;
        this.riskScore = riskScore;
        this.triageTag = triageTag;
        this.recommendation = recommendation;
        this.symptoms = symptoms;
        this.primaryDiagnosis = primaryDiagnosis;
        this.confidenceRate = confidenceRate;
    }

    public Long getTriageResultId() { return triageResultId; }
    public void setTriageResultId(Long triageResultId) { this.triageResultId = triageResultId; }

    public String getRiskLevel() { return riskLevel; }
    public void setRiskLevel(String riskLevel) { this.riskLevel = riskLevel; }

    public Integer getRiskScore() { return riskScore; }
    public void setRiskScore(Integer riskScore) { this.riskScore = riskScore; }

    public String getTriageTag() { return triageTag; }
    public void setTriageTag(String triageTag) { this.triageTag = triageTag; }

    public String getRecommendation() { return recommendation; }
    public void setRecommendation(String recommendation) { this.recommendation = recommendation; }

    public List<String> getSymptoms() { return symptoms; }
    public void setSymptoms(List<String> symptoms) { this.symptoms = symptoms; }

    public String getPrimaryDiagnosis() { return primaryDiagnosis; }
    public void setPrimaryDiagnosis(String primaryDiagnosis) { this.primaryDiagnosis = primaryDiagnosis; }

    public String getConfidenceRate() { return confidenceRate; }
    public void setConfidenceRate(String confidenceRate) { this.confidenceRate = confidenceRate; }
}
