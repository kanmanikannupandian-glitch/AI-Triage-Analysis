package com.swasthya.doctor.service;

import com.swasthya.doctor.entity.Doctor;
import com.swasthya.doctor.repository.DoctorRepository;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class DoctorServiceImpl implements DoctorService {

    @Autowired
    private DoctorRepository doctorRepository;

    @PostConstruct
    public void seedInitialDoctors() {
        if (doctorRepository.count() == 0) {
            Doctor doc1 = new Doctor(2L, "Dr. Anita Verma", "dr.anita@civilhospital.org", "General Medicine", "MBBS, MD (Internal Medicine)", "12 Years", "District Civil Hospital, Anand", "MCI-2021-98420", "/doctor1.jpg");
            doc1.setStatus("VERIFIED");
            Doctor doc2 = new Doctor(3L, "Dr. Rajesh Kumar Patel", "dr.rajesh@communityhealth.org", "Pediatrics & Child Care", "MBBS, DCH (Child Specialist)", "15 Years", "Community Health Center", "MCI-2018-44120", "/doctor2.jpg");
            doc2.setStatus("VERIFIED");
            Doctor doc3 = new Doctor(4L, "Dr. Meera Sharma", "dr.meera@telehealth.org", "Gynecology & Obstetrics", "MBBS, MS (Gynecology)", "9 Years", "Maternal Tele-Care Hub", "MCI-2022-11098", "/doctor1.jpg");
            doc3.setStatus("VERIFIED");

            Doctor doc4 = new Doctor(5L, "Dr. Test Doctor", "doctor-test@gmail.com", "Pulmonology", "MBBS, MD (Pulmonology)", "8 Years", "Central Respiratory Center", "MCI-2024-55102", "/doctor2.jpg");
            doc4.setStatus("APPROVED");

            doctorRepository.saveAll(List.of(doc1, doc2, doc3, doc4));
        }
    }

    @Override
    public List<Doctor> getVerifiedDoctors() {
        return doctorRepository.findByStatusIn(List.of("VERIFIED", "APPROVED"));
    }

    @Override
    public List<Doctor> getAllDoctors() {
        return doctorRepository.findAll();
    }

    @Override
    public List<Doctor> getPendingApplications() {
        return doctorRepository.findByStatus("PENDING");
    }

    @Override
    public Doctor getDoctorById(Long id) {
        return doctorRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Doctor not found with ID: " + id));
    }

    @Override
    public Doctor applyDoctor(Doctor doctor) {
        doctor.setStatus("PENDING");
        return doctorRepository.save(doctor);
    }

    @Override
    public Doctor verifyDoctor(Long id, String status) {
        Doctor doctor = getDoctorById(id);
        doctor.setStatus(status);
        return doctorRepository.save(doctor);
    }

    @Override
    public Doctor updateDoctor(Long id, Doctor updated) {
        Doctor doctor = getDoctorById(id);
        if (updated.getImage() != null && !updated.getImage().isBlank()) {
            doctor.setImage(updated.getImage());
        }
        if (updated.getName() != null && !updated.getName().isBlank()) {
            doctor.setName(updated.getName());
        }
        if (updated.getSpecialty() != null && !updated.getSpecialty().isBlank()) {
            doctor.setSpecialty(updated.getSpecialty());
        }
        if (updated.getDegree() != null && !updated.getDegree().isBlank()) {
            doctor.setDegree(updated.getDegree());
        }
        if (updated.getHospital() != null && !updated.getHospital().isBlank()) {
            doctor.setHospital(updated.getHospital());
        }
        if (updated.getExperience() != null && !updated.getExperience().isBlank()) {
            doctor.setExperience(updated.getExperience());
        }
        if (updated.getMciNumber() != null && !updated.getMciNumber().isBlank()) {
            doctor.setMciNumber(updated.getMciNumber());
        }
        return doctorRepository.save(doctor);
    }
}
