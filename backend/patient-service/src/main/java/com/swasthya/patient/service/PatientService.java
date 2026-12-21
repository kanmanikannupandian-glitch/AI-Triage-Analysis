package com.swasthya.patient.service;

import com.swasthya.patient.entity.Patient;
import java.util.List;

public interface PatientService {
    List<Patient> getAllPatients();
    Patient getPatientById(Long id);
    Patient getPatientByUserId(Long userId);
    Patient createPatient(Patient patient);
    Patient updatePatient(Long id, Patient updated);
    Patient updateStatus(Long id, String status);
    void deletePatient(Long id);
}
