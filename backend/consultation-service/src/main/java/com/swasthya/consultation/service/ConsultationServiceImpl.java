package com.swasthya.consultation.service;

import com.swasthya.consultation.entity.Consultation;
import com.swasthya.consultation.repository.ConsultationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ConsultationServiceImpl implements ConsultationService {

    @Autowired
    private ConsultationRepository consultationRepository;

    @Override
    public Consultation createOrGetConsultation(Long appointmentId, Long patientId, Long doctorId, String patientName, String doctorName) {
        return consultationRepository.findByAppointmentId(appointmentId)
                .orElseGet(() -> {
                    Consultation newConsult = new Consultation(
                            appointmentId,
                            patientId,
                            doctorId,
                            patientName,
                            doctorName,
                            "Vitals Recorded",
                            "Consultation in progress."
                    );
                    return consultationRepository.save(newConsult);
                });
    }

    @Override
    public Consultation getConsultationById(Long id) {
        return consultationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Consultation not found with ID: " + id));
    }

    @Override
    public Consultation updateConsultationNotes(Long id, String notes, String status) {
        Consultation consult = getConsultationById(id);
        if (notes != null) consult.setConsultationNotes(notes);
        if (status != null) consult.setStatus(status);
        return consultationRepository.save(consult);
    }

    @Override
    public List<Consultation> getConsultationsByPatient(Long patientId) {
        return consultationRepository.findByPatientIdOrderByCreatedAtDesc(patientId);
    }
}
