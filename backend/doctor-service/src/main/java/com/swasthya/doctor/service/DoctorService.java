package com.swasthya.doctor.service;

import com.swasthya.doctor.entity.Doctor;
import java.util.List;

public interface DoctorService {
    List<Doctor> getVerifiedDoctors();
    List<Doctor> getAllDoctors();
    List<Doctor> getPendingApplications();
    Doctor getDoctorById(Long id);
    Doctor applyDoctor(Doctor doctor);
    Doctor verifyDoctor(Long id, String status);
    Doctor updateDoctor(Long id, Doctor doctorData);
}
