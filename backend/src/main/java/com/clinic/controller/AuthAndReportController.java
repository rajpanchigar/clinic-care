package com.clinic.controller;

import com.clinic.dto.AuthAndReportDtos.LoginRequest;
import com.clinic.dto.AuthAndReportDtos.LoginResponse;
import com.clinic.dto.AuthAndReportDtos.ReportSummaryResponse;
import com.clinic.service.ReportService;
import jakarta.validation.Valid;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class AuthAndReportController {

    private static final Map<String, String[]> DEMO_USERS = Map.of(
        "doctor", new String[]{"clinic123", "Dr. Meera Nair", "Doctor"},
        "reception", new String[]{"clinic123", "Front Desk", "Receptionist"}
    );

    private final ReportService reportService;

    public AuthAndReportController(ReportService reportService) {
        this.reportService = reportService;
    }

    @PostMapping("/auth/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest request) {
        String key = request.username().trim().toLowerCase();
        String[] user = DEMO_USERS.get(key);
        if (user == null || !user[0].equals(request.password())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(Map.of("message", "Invalid credentials. Try doctor / clinic123 or reception / clinic123."));
        }
        return ResponseEntity.ok(new LoginResponse(true, key, user[1], user[2]));
    }

    @GetMapping("/reports/summary")
    public ReportSummaryResponse getReportSummary() {
        return reportService.getSummary();
    }
}
