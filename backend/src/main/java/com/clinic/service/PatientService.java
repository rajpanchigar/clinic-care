package com.clinic.service;

import com.clinic.dto.PatientRequest;
import com.clinic.entity.Patient;
import com.clinic.repository.PatientRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PatientService {

    private final PatientRepository patientRepository;

    public PatientService(PatientRepository patientRepository) {
        this.patientRepository = patientRepository;
    }

    @Transactional
    public Patient register(PatientRequest request) {
        Patient patient = new Patient();
        patient.setName(request.name().trim());
        patient.setGender(request.gender().trim());
        patient.setAge(request.age());
        patient.setPhone(request.phone().trim());
        return patientRepository.save(patient);
    }

    @Transactional(readOnly = true)
    public List<Patient> listOrSearch(String query) {
        if (query == null || query.isBlank()) {
            return patientRepository.findAllByOrderByIdDesc();
        }
        String trimmed = query.trim();
        return patientRepository.findByNameContainingIgnoreCaseOrPhoneContainingIgnoreCaseOrderByIdDesc(trimmed, trimmed);
    }
}
