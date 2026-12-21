package com.swasthya.triage.controller;

import com.swasthya.triage.dto.TriageRequest;
import com.swasthya.triage.dto.TriageResponse;
import com.swasthya.triage.entity.TriageResult;
import com.swasthya.triage.service.TriageService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/triage")
@CrossOrigin(origins = "*")
public class TriageController {

    @Autowired
    private TriageService triageService;

    @PostMapping("/assess")
    public ResponseEntity<TriageResponse> assessTriage(@RequestBody TriageRequest request) {
        TriageResponse response = triageService.assessTriage(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("/all")
    public ResponseEntity<List<TriageResult>> getAllTriageResults() {
        return ResponseEntity.ok(triageService.getAllTriageResults());
    }

    @GetMapping("/latest/{patientId}")
    public ResponseEntity<TriageResult> getLatestResult(@PathVariable Long patientId) {
        TriageResult result = triageService.getLatestResult(patientId);
        if (result == null) {
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.ok(result);
    }

    @GetMapping("/history/{patientId}")
    public ResponseEntity<List<TriageResult>> getPatientHistory(@PathVariable Long patientId) {
        List<TriageResult> history = triageService.getPatientHistory(patientId);
        return ResponseEntity.ok(history != null ? history : List.of());
    }
}
