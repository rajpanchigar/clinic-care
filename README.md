# ClinicCare — Patient Registration, Appointment & Consultation App

Full-stack clinic OPD application built with **Spring Boot 4 + Spring Data JPA + H2** (`backend/`) and **Angular 19** (`frontend/`).

## Quick Start

### 1. Start the Spring Boot Backend (port `8080`)
```powershell
cd D:\25MSIT084\backend
.\mvnw.cmd spring-boot:run
```
- API base URL: `http://localhost:8080/api`
- H2 Console: `http://localhost:8080/h2-console` (JDBC URL: `jdbc:h2:file:./data/clinicdb`, username `sa`, blank password)
- Seed data loads automatically on first startup (4 sample patients, 4 appointments for today, 1 completed consultation).

### 2. Start the Angular Frontend (port `4200`)
```powershell
cd D:\25MSIT084\frontend
npm start
```
Open `http://localhost:4200` in your browser.

---

## REST API Summary

| Feature | Method & Endpoint | Description |
| --- | --- | --- |
| Register Patient | `POST /api/patients` | Body: `{ name, gender, age, phone }` |
| List / Search Patients | `GET /api/patients?query=...` | Searches by name or phone (case-insensitive) |
| Book Appointment | `POST /api/appointments` | Body: `{ patientId, doctorName, appointmentTime }` |
| List Appointments | `GET /api/appointments?scope=today\|all` | Defaults to today's appointments |
| Complete Consultation | `POST /api/consultations` | Body: `{ appointmentId, bloodPressure, temperature, notes }`; marks appointment `COMPLETED` |
| Patient Consultations | `GET /api/consultations/patient/{patientId}` | Lists completed consultations for a patient |
| Staff Login (Optional) | `POST /api/auth/login` | Demo credentials: `doctor` / `clinic123` or `reception` / `clinic123` |
| Sample Report (Optional) | `GET /api/reports/summary` | Returns patient/appointment/consultation counts and per-doctor breakdown |
