package com.clinic.dto;

import com.clinic.entity.Appointment;
import com.clinic.entity.Consultation;
import java.time.LocalDateTime;

public record ConsultationResponse(
    Long id,
    Long appointmentId,
    Long patientId,
    String patientName,
    String patientPhone,
    String doctorName,
    LocalDateTime appointmentTime,
    String bloodPressure,
    String temperature,
    String notes,
    LocalDateTime completedAt
) {
    public static ConsultationResponse from(Consultation consultation) {
        Appointment appointment = consultation.getAppointment();
        return new ConsultationResponse(
            consultation.getId(),
            appointment.getId(),
            appointment.getPatient().getId(),
            appointment.getPatient().getName(),
            appointment.getPatient().getPhone(),
            appointment.getDoctorName(),
            appointment.getAppointmentTime(),
            consultation.getBloodPressure(),
            consultation.getTemperature(),
            consultation.getNotes(),
            consultation.getCompletedAt()
        );
    }
}
