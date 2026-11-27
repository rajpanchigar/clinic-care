import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import {
  Appointment,
  AppointmentRequest,
  Consultation,
  ConsultationRequest,
  LoginResponse,
  Patient,
  PatientRequest,
  ReportSummary
} from '../models/clinic.models';

@Injectable({ providedIn: 'root' })
export class ClinicApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = 'http://localhost:8080/api';

  // Patients
  getPatients(query?: string): Observable<Patient[]> {
    let params = new HttpParams();
    if (query && query.trim()) {
      params = params.set('query', query.trim());
    }
    return this.http.get<Patient[]>(`${this.baseUrl}/patients`, { params });
  }

  registerPatient(payload: PatientRequest): Observable<Patient> {
    return this.http.post<Patient>(`${this.baseUrl}/patients`, payload);
  }

  // Appointments
  getAppointments(scope: 'today' | 'all' = 'today'): Observable<Appointment[]> {
    const params = new HttpParams().set('scope', scope);
    return this.http.get<Appointment[]>(`${this.baseUrl}/appointments`, { params });
  }

  bookAppointment(payload: AppointmentRequest): Observable<Appointment> {
    return this.http.post<Appointment>(`${this.baseUrl}/appointments`, payload);
  }

  // Consultations
  completeConsultation(payload: ConsultationRequest): Observable<Consultation> {
    return this.http.post<Consultation>(`${this.baseUrl}/consultations`, payload);
  }

  getConsultations(patientId?: number | null): Observable<Consultation[]> {
    if (patientId) {
      return this.http.get<Consultation[]>(`${this.baseUrl}/consultations/patient/${patientId}`);
    }
    return this.http.get<Consultation[]>(`${this.baseUrl}/consultations`);
  }

  // Optional: Basic Login & Sample Reports
  login(username: string, password: string): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.baseUrl}/auth/login`, { username, password });
  }

  getReportSummary(): Observable<ReportSummary> {
    return this.http.get<ReportSummary>(`${this.baseUrl}/reports/summary`);
  }
}
