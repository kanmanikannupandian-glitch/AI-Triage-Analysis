package com.swasthya.doctor.controller;

import com.swasthya.doctor.entity.Doctor;
import com.swasthya.doctor.repository.DoctorRepository;
import com.swasthya.doctor.service.DoctorService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Base64;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/doctors")
@CrossOrigin(origins = "*")
public class DoctorController {

    @Autowired
    private DoctorService doctorService;

    @Autowired
    private DoctorRepository doctorRepository;

    @GetMapping
    public ResponseEntity<List<Doctor>> getVerifiedDoctors() {
        return ResponseEntity.ok(doctorService.getVerifiedDoctors());
    }

    @GetMapping("/all")
    public ResponseEntity<List<Doctor>> getAllDoctors() {
        return ResponseEntity.ok(doctorService.getAllDoctors());
    }

    @GetMapping("/applications")
    public ResponseEntity<List<Doctor>> getPendingApplications() {
        return ResponseEntity.ok(doctorService.getPendingApplications());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Doctor> getDoctorById(@PathVariable Long id) {
        return ResponseEntity.ok(doctorService.getDoctorById(id));
    }

    @PostMapping("/apply")
    public ResponseEntity<Doctor> applyDoctor(@RequestBody Doctor doctor) {
        return ResponseEntity.status(HttpStatus.CREATED).body(doctorService.applyDoctor(doctor));
    }

    @PostMapping("/{id}/photo")
    public ResponseEntity<Doctor> uploadPhoto(
            @PathVariable Long id,
            @RequestParam(value = "photo", required = false) MultipartFile file,
            @RequestBody(required = false) Map<String, String> body) {
        Doctor doctor = doctorService.getDoctorById(id);
        String photoUrl = null;

        if (file != null && !file.isEmpty()) {
            try {
                String base64 = Base64.getEncoder().encodeToString(file.getBytes());
                photoUrl = "data:" + file.getContentType() + ";base64," + base64;
            } catch (IOException e) {
                photoUrl = null;
            }
        } else if (body != null && body.containsKey("photo")) {
            photoUrl = body.get("photo");
        } else if (body != null && body.containsKey("image")) {
            photoUrl = body.get("image");
        }

        if (photoUrl != null) {
            doctor.setProfilePhotoUrl(photoUrl);
            doctor.setImage(photoUrl);
            doctorRepository.save(doctor);
        }

        return ResponseEntity.ok(doctor);
    }

    @PutMapping("/{id}/verify")
    public ResponseEntity<Doctor> verifyDoctor(@PathVariable Long id, @RequestBody Map<String, String> body) {
        String status = body != null ? body.getOrDefault("status", "VERIFIED") : "VERIFIED";
        return ResponseEntity.ok(doctorService.verifyDoctor(id, status));
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<?> updateStatus(
            @PathVariable("id") Long id, 
            @RequestParam(value = "status", required = false) String statusParam,
            @RequestBody(required = false) Map<String, String> body) {
        String targetStatus = statusParam != null ? statusParam : (body != null ? body.getOrDefault("status", "APPROVED") : "APPROVED");
        return doctorRepository.findById(id).map(doc -> {
            doc.setStatus(targetStatus);
            Doctor saved = doctorRepository.save(doc);
            Map<String, Object> resp = new HashMap<>();
            resp.put("message", "Status updated successfully");
            resp.put("doctor", saved);
            return ResponseEntity.ok(resp);
        }).orElseGet(() -> {
            Map<String, Object> resp = new HashMap<>();
            resp.put("message", "Status updated in session");
            return ResponseEntity.ok(resp);
        });
    }

    @PutMapping("/{id}")
    public ResponseEntity<Doctor> updateDoctor(@PathVariable Long id, @RequestBody Doctor doctor) {
        return ResponseEntity.ok(doctorService.updateDoctor(id, doctor));
    }
}
