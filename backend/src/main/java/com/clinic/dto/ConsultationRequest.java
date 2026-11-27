package com.clinic.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record ConsultationRequest(
    @NotNull(message = "Appointment ID is required") Long appointmentId,
    @NotBlank(message = "Blood pressure is required") String bloodPressure,
    @NotBlank(message = "Temperature is required") String temperature,
    @NotBlank(message = "Short clinical notes are required") String notes
) {}
