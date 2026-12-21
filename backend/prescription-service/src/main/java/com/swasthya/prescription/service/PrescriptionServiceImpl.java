package com.swasthya.prescription.service;

import com.swasthya.prescription.entity.Prescription;
import com.swasthya.prescription.repository.PrescriptionRepository;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class PrescriptionServiceImpl implements PrescriptionService {

    @Autowired
    private PrescriptionRepository prescriptionRepository;

    @PostConstruct
    public void seedInitialPrescriptions() {
        if (prescriptionRepository.count() == 0) {
            Prescription rx1 = new Prescription(
                    1L,
                    1L,
                    1L,
                    "Sunita Devi",
                    "Dr. Anita Verma",
                    "[{\"name\":\"Paracetamol 500mg\",\"dosage\":\"1-0-1\",\"duration\":\"3 Days\",\"instruction\":\"After food\"},{\"name\":\"Cetirizine 10mg\",\"dosage\":\"0-0-1\",\"duration\":\"5 Days\",\"instruction\":\"At bedtime\"}]",
                    "Take medicines regularly. Drink plenty of warm water. Rest adequately."
            );
            prescriptionRepository.save(rx1);
        }
    }

    @Override
    public Prescription createPrescription(Prescription prescription) {
        return prescriptionRepository.save(prescription);
    }

    @Override
    public Prescription getPrescriptionById(Long id) {
        return prescriptionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Prescription not found with ID: " + id));
    }

    @Override
    public List<Prescription> getPrescriptionsByPatient(Long patientId) {
        return prescriptionRepository.findByPatientIdOrderByIssuedAtDesc(patientId);
    }

    @Override
    public List<Prescription> getPrescriptionsByDoctor(Long doctorId) {
        return prescriptionRepository.findByDoctorIdOrderByIssuedAtDesc(doctorId);
    }
}
