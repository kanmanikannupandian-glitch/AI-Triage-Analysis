package com.swasthya.triage.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/ai")
@CrossOrigin(origins = "*")
public class AiChatController {

    @PostMapping("/chat")
    public ResponseEntity<Map<String, String>> handleAiChat(@RequestBody Map<String, String> request) {
        String userMessage = request.getOrDefault("message", "").toLowerCase();
        String reply;

        if (userMessage.contains("emergency") || userMessage.contains("108") || userMessage.contains("urgent") || userMessage.contains("critical")) {
            reply = "Call 108 immediately or click 'Request Emergency Tele-Connect' on your dashboard.";
        } else if (userMessage.contains("medicine") || userMessage.contains("prescription") || userMessage.contains("record") || userMessage.contains("rx")) {
            reply = "Go to 'Prescriptions' in the sidebar to download your e-Prescription signed by your doctor.";
        } else if (userMessage.contains("rural") || userMessage.contains("health center") || userMessage.contains("asha") || userMessage.contains("village")) {
            reply = "Anandpur District Health Center is active. Nearby ASHA worker ID: ASHA-104.";
        } else if (userMessage.contains("book") || userMessage.contains("appointment") || userMessage.contains("doctor")) {
            reply = "To book a teleconsultation, go to 'Doctor Network' or 'My Appointments' in the sidebar, select a verified doctor, and choose an available slot.";
        } else if (userMessage.contains("symptom") || userMessage.contains("triage") || userMessage.contains("fever") || userMessage.contains("chest")) {
            reply = "You can submit your current vitals and symptoms under 'Submit Symptoms'. The Spring Boot clinical engine will analyze your risk level (Red/Yellow/Green) instantly.";
        } else if (userMessage.contains("bp") || userMessage.contains("blood pressure")) {
            reply = "Normal Blood Pressure is around 120/80 mmHg. A systolic reading over 140 mmHg triggers a Yellow Priority warning, while over 160 mmHg indicates a Red Emergency.";
        } else {
            reply = "I am your SwasthyaAI Health Assistant. I can guide you through platform features, symptom submissions, doctor appointments, or help explain your vitals!";
        }

        Map<String, String> response = new HashMap<>();
        response.put("reply", reply);
        response.put("timestamp", LocalDateTime.now().toString());
        return ResponseEntity.ok(response);
    }
}
