package com.clinic.config;

import com.clinic.entity.Appointment;
import com.clinic.entity.AppointmentStatus;
import com.clinic.entity.Consultation;
import com.clinic.entity.Patient;
import com.clinic.repository.AppointmentRepository;
import com.clinic.repository.ConsultationRepository;
import com.clinic.repository.PatientRepository;
import java.time.LocalDate;
import java.time.LocalDateTime;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class DataInitializer {

    @Bean
    CommandLineRunner seedClinicData(
        PatientRepository patientRepository,
        AppointmentRepository appointmentRepository,
        ConsultationRepository consultationRepository
    ) {
        return args -> {
            if (patientRepository.count() > 0) {
                return;
            }

            Patient p1 = createPatient("Aarav Sharma", "Male", 34, "9876543210");
            Patient p2 = createPatient("Priya Patel", "Female", 29, "9823456789");
            Patient p3 = createPatient("Rohan Verma", "Male", 46, "9898123456");
            Patient p4 = createPatient("Sneha Iyer", "Female", 52, "9765432109");

            p1 = patientRepository.save(p1);
            p2 = patientRepository.save(p2);
            p3 = patientRepository.save(p3);
            p4 = patientRepository.save(p4);

            LocalDate today = LocalDate.now();

            Appointment a1 = createAppointment(p1, "Dr. Meera Nair", today.atTime(9, 30), AppointmentStatus.COMPLETED);
            Appointment a2 = createAppointment(p2, "Dr. Meera Nair", today.atTime(11, 0), AppointmentStatus.BOOKED);
            Appointment a3 = createAppointment(p3, "Dr. Arjun Kapoor", today.atTime(14, 15), AppointmentStatus.BOOKED);
            Appointment a4 = createAppointment(p4, "Dr. Kavita Rao", today.atTime(16, 0), AppointmentStatus.BOOKED);

            a1 = appointmentRepository.save(a1);
            appointmentRepository.save(a2);
            appointmentRepository.save(a3);
            appointmentRepository.save(a4);

            Consultation c1 = new Consultation();
            c1.setAppointment(a1);
            c1.setBloodPressure("118/78 mmHg");
            c1.setTemperature("98.4 °F");
            c1.setNotes("Mild seasonal allergy symptoms. Advised steam inhalation and cetirizine 10mg once daily for 5 days.");
            c1.setCompletedAt(LocalDateTime.now().minusHours(1));
            consultationRepository.save(c1);
        };
    }

    private Patient createPatient(String name, String gender, int age, String phone) {
        Patient patient = new Patient();
        patient.setName(name);
        patient.setGender(gender);
        patient.setAge(age);
        patient.setPhone(phone);
        return patient;
    }

    private Appointment createAppointment(Patient patient, String doctor, LocalDateTime time, AppointmentStatus status) {
        Appointment appointment = new Appointment();
        appointment.setPatient(patient);
        appointment.setDoctorName(doctor);
        appointment.setAppointmentTime(time);
        appointment.setStatus(status);
        return appointment;
    }
}
