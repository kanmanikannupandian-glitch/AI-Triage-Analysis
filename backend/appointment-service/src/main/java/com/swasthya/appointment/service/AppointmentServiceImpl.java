package com.swasthya.appointment.service;

import com.swasthya.appointment.entity.Appointment;
import com.swasthya.appointment.repository.AppointmentRepository;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AppointmentServiceImpl implements AppointmentService {

    @Autowired
    private AppointmentRepository appointmentRepository;

    @PostConstruct
    public void seedInitialAppointments() {
        if (appointmentRepository.count() == 0) {
            Appointment app1 = new Appointment(1L, 1L, "Sunita Devi", "Dr. Anita Verma", "General Medicine", "Today", "04:30 PM", "video", "Viral Fever & Cough Follow-up");
            appointmentRepository.save(app1);
        }
    }

    @Override
    public List<Appointment> getAllAppointments() {
        return appointmentRepository.findAll();
    }

    @Override
    public List<Appointment> getAppointmentsByPatient(Long patientId) {
        return appointmentRepository.findByPatientIdOrderByCreatedAtDesc(patientId);
    }

    @Override
    public List<Appointment> getAppointmentsByDoctor(Long doctorId) {
        return appointmentRepository.findByDoctorIdOrderByCreatedAtDesc(doctorId);
    }

    @Override
    public Appointment getAppointmentById(Long id) {
        return appointmentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Appointment not found with ID: " + id));
    }

    @Override
    public Appointment createAppointment(Appointment appointment) {
        if (appointment.getStatus() == null || appointment.getStatus().isBlank()) {
            appointment.setStatus("APPROVED");
        }
        return appointmentRepository.save(appointment);
    }

    @Override
    public Appointment updateStatus(Long id, String status) {
        Appointment app = getAppointmentById(id);
        app.setStatus(status);
        return appointmentRepository.save(app);
    }
}
