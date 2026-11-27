package com.clinic.dto;

import com.clinic.entity.Appointment;
import com.clinic.entity.AppointmentStatus;
import java.time.LocalDateTime;

public record AppointmentResponse(
    Long id,
    Long patientId,
    String patientName,
    String patientGender,
    Integer patientAge,
    String patientPhone,
    String doctorName,
    LocalDateTime appointmentTime,
    AppointmentStatus status
) {
    public static AppointmentResponse from(Appointment appointment) {
        return new AppointmentResponse(
            appointment.getId(),
            appointment.getPatient().getId(),
            appointment.getPatient().getName(),
            appointment.getPatient().getGender(),
            appointment.getPatient().getAge(),
            appointment.getPatient().getPhone(),
            appointment.getDoctorName(),
            appointment.getAppointmentTime(),
            appointment.getStatus()
        );
    }
}
