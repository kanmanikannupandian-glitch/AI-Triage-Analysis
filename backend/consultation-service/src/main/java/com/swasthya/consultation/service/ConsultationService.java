package com.swasthya.consultation.service;

import com.swasthya.consultation.entity.Consultation;
import java.util.List;

public interface ConsultationService {
    Consultation createOrGetConsultation(Long appointmentId, Long patientId, Long doctorId, String patientName, String doctorName);
    Consultation getConsultationById(Long id);
    Consultation updateConsultationNotes(Long id, String notes, String status);
    List<Consultation> getConsultationsByPatient(Long patientId);
}
