package com.clinic.controller;

import com.clinic.dto.ConsultationRequest;
import com.clinic.dto.ConsultationResponse;
import com.clinic.service.ConsultationService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/consultations")
public class ConsultationController {

    private final ConsultationService consultationService;

    public ConsultationController(ConsultationService consultationService) {
        this.consultationService = consultationService;
    }

    @PostMapping
    public ResponseEntity<ConsultationResponse> completeConsultation(@Valid @RequestBody ConsultationRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(consultationService.completeConsultation(request));
    }

    @GetMapping
    public List<ConsultationResponse> getConsultations(@RequestParam(required = false) Long patientId) {
        return consultationService.listByPatientOrAll(patientId);
    }

    @GetMapping("/patient/{patientId}")
    public List<ConsultationResponse> getPatientConsultations(@PathVariable Long patientId) {
        return consultationService.listByPatientOrAll(patientId);
    }
}
