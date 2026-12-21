package com.swasthya.prescription.service;

import com.swasthya.prescription.entity.Prescription;
import java.util.List;

public interface PrescriptionService {
    Prescription createPrescription(Prescription prescription);
    Prescription getPrescriptionById(Long id);
    List<Prescription> getPrescriptionsByPatient(Long patientId);
    List<Prescription> getPrescriptionsByDoctor(Long doctorId);
}
