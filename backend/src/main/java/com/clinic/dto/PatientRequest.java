package com.clinic.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record PatientRequest(
    @NotBlank(message = "Patient name is required") String name,
    @NotBlank(message = "Gender is required") String gender,
    @NotNull(message = "Age is required")
    @Min(value = 0, message = "Age must be >= 0")
    @Max(value = 150, message = "Age must be <= 150")
    Integer age,
    @NotBlank(message = "Phone number is required") String phone
) {}
