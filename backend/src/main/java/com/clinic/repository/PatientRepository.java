package com.clinic.repository;

import com.clinic.entity.Patient;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PatientRepository extends JpaRepository<Patient, Long> {
    List<Patient> findAllByOrderByIdDesc();
    List<Patient> findByNameContainingIgnoreCaseOrPhoneContainingIgnoreCaseOrderByIdDesc(String name, String phone);
}
