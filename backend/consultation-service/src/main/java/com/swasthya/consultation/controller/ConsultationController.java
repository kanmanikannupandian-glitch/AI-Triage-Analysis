package com.swasthya.consultation.controller;

import com.swasthya.consultation.entity.Consultation;
import com.swasthya.consultation.service.ConsultationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/consultations")
@CrossOrigin(origins = "*")
public class ConsultationController {

    @Autowired
    private ConsultationService consultationService;

    @PostMapping
    public ResponseEntity<Consultation> createOrGetConsultation(@RequestBody Map<String, Object> body) {
        Long appointmentId = body.get("appointmentId") != null ? Long.valueOf(body.get("appointmentId").toString()) : null;
        Long patientId = body.get("patientId") != null ? Long.valueOf(body.get("patientId").toString()) : null;
        Long doctorId = body.get("doctorId") != null ? Long.valueOf(body.get("doctorId").toString()) : null;
        String patientName = (String) body.get("patientName");
        String doctorName = (String) body.get("doctorName");

        Consultation consultation = consultationService.createOrGetConsultation(appointmentId, patientId, doctorId, patientName, doctorName);
        return ResponseEntity.ok(consultation);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Consultation> getConsultationById(@PathVariable Long id) {
        return ResponseEntity.ok(consultationService.getConsultationById(id));
    }

    @GetMapping("/patient/{patientId}")
    public ResponseEntity<List<Consultation>> getConsultationsByPatient(@PathVariable Long patientId) {
        return ResponseEntity.ok(consultationService.getConsultationsByPatient(patientId));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Consultation> updateNotes(@PathVariable Long id, @RequestBody Map<String, String> body) {
        String notes = body.get("consultationNotes");
        String status = body.getOrDefault("status", "COMPLETED");
        return ResponseEntity.ok(consultationService.updateConsultationNotes(id, notes, status));
    }
}
