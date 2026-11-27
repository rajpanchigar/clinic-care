package com.clinic.service;

import com.clinic.dto.AuthAndReportDtos.DoctorBreakdown;
import com.clinic.dto.AuthAndReportDtos.ReportSummaryResponse;
import com.clinic.entity.Appointment;
import com.clinic.entity.AppointmentStatus;
import com.clinic.repository.AppointmentRepository;
import com.clinic.repository.ConsultationRepository;
import com.clinic.repository.PatientRepository;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ReportService {

    private final PatientRepository patientRepository;
    private final AppointmentRepository appointmentRepository;
    private final ConsultationRepository consultationRepository;

    public ReportService(
        PatientRepository patientRepository,
        AppointmentRepository appointmentRepository,
        ConsultationRepository consultationRepository
    ) {
        this.patientRepository = patientRepository;
        this.appointmentRepository = appointmentRepository;
        this.consultationRepository = consultationRepository;
    }

    @Transactional(readOnly = true)
    public ReportSummaryResponse getSummary() {
        LocalDate today = LocalDate.now();
        LocalDateTime start = today.atStartOfDay();
        LocalDateTime end = today.plusDays(1).atStartOfDay().minusNanos(1);

        List<Appointment> todayAppointments =
            appointmentRepository.findByAppointmentTimeBetweenOrderByAppointmentTimeAsc(start, end);

        long todayCompleted = todayAppointments.stream()
            .filter(a -> a.getStatus() == AppointmentStatus.COMPLETED)
            .count();
        long todayPending = todayAppointments.size() - todayCompleted;

        Map<String, List<Appointment>> byDoctor = todayAppointments.stream()
            .collect(Collectors.groupingBy(Appointment::getDoctorName));

        List<DoctorBreakdown> doctorBreakdown = byDoctor.entrySet().stream()
            .map(entry -> new DoctorBreakdown(
                entry.getKey(),
                entry.getValue().size(),
                entry.getValue().stream().filter(a -> a.getStatus() == AppointmentStatus.COMPLETED).count()
            ))
            .sorted(Comparator.comparing(DoctorBreakdown::doctorName))
            .toList();

        return new ReportSummaryResponse(
            patientRepository.count(),
            todayAppointments.size(),
            todayPending,
            todayCompleted,
            consultationRepository.count(),
            doctorBreakdown
        );
    }
}
