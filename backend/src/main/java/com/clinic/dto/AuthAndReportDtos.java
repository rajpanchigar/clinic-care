package com.clinic.dto;

import jakarta.validation.constraints.NotBlank;
import java.util.List;

public final class AuthAndReportDtos {
    private AuthAndReportDtos() {}

    public record LoginRequest(
        @NotBlank(message = "Username is required") String username,
        @NotBlank(message = "Password is required") String password
    ) {}

    public record LoginResponse(
        boolean authenticated,
        String username,
        String displayName,
        String role
    ) {}

    public record DoctorBreakdown(
        String doctorName,
        long totalAppointments,
        long completedAppointments
    ) {}

    public record ReportSummaryResponse(
        long totalPatients,
        long todayAppointments,
        long todayPending,
        long todayCompleted,
        long totalCompletedConsultations,
        List<DoctorBreakdown> doctorBreakdown
    ) {}
}
