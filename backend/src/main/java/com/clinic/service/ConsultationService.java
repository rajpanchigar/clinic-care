package com.clinic.service;

import com.clinic.dto.ConsultationRequest;
import com.clinic.dto.ConsultationResponse;
import com.clinic.entity.Appointment;
import com.clinic.entity.AppointmentStatus;
import com.clinic.entity.Consultation;
import com.clinic.exception.ConflictException;
import com.clinic.exception.ResourceNotFoundException;
import com.clinic.repository.AppointmentRepository;
import com.clinic.repository.ConsultationRepository;
import com.clinic.repository.PatientRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ConsultationService {

    private final ConsultationRepository consultationRepository;
    private final AppointmentRepository appointmentRepository;
    private final PatientRepository patientRepository;

    public ConsultationService(
        ConsultationRepository consultationRepository,
        AppointmentRepository appointmentRepository,
        PatientRepository patientRepository
    ) {
        this.consultationRepository = consultationRepository;
        this.appointmentRepository = appointmentRepository;
        this.patientRepository = patientRepository;
    }

    @Transactional
    public ConsultationResponse completeConsultation(ConsultationRequest request) {
        Appointment appointment = appointmentRepository.findById(request.appointmentId())
            .orElseThrow(() -> new ResourceNotFoundException("Appointment not found with ID: " + request.appointmentId()));

        if (appointment.getStatus() == AppointmentStatus.COMPLETED
            || consultationRepository.findByAppointmentId(appointment.getId()).isPresent()) {
            throw new ConflictException("Consultation is already completed for appointment ID: " + appointment.getId());
        }

        Consultation consultation = new Consultation();
        consultation.setAppointment(appointment);
        consultation.setBloodPressure(request.bloodPressure().trim());
        consultation.setTemperature(request.temperature().trim());
        consultation.setNotes(request.notes().trim());

        Consultation saved = consultationRepository.save(consultation);
        appointment.setStatus(AppointmentStatus.COMPLETED);
        appointmentRepository.save(appointment);

        return ConsultationResponse.from(saved);
    }

    @Transactional(readOnly = true)
    public List<ConsultationResponse> listByPatientOrAll(Long patientId) {
        if (patientId == null) {
            return consultationRepository.findAllByOrderByCompletedAtDesc()
                .stream()
                .map(ConsultationResponse::from)
                .toList();
        }
        if (!patientRepository.existsById(patientId)) {
            throw new ResourceNotFoundException("Patient not found with ID: " + patientId);
        }
        return consultationRepository.findByAppointmentPatientIdOrderByCompletedAtDesc(patientId)
            .stream()
            .map(ConsultationResponse::from)
            .toList();
    }
}
