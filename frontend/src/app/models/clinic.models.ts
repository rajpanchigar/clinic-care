export interface Patient {
  id: number;
  name: string;
  gender: string;
  age: number;
  phone: string;
  createdAt?: string;
}

export interface PatientRequest {
  name: string;
  gender: string;
  age: number;
  phone: string;
}

export type AppointmentStatus = 'BOOKED' | 'COMPLETED';

export interface Appointment {
  id: number;
  patientId: number;
  patientName: string;
  patientGender: string;
  patientAge: number;
  patientPhone: string;
  doctorName: string;
  appointmentTime: string;
  status: AppointmentStatus;
}

export interface AppointmentRequest {
  patientId: number;
  doctorName: string;
  appointmentTime: string;
}

export interface Consultation {
  id: number;
  appointmentId: number;
  patientId: number;
  patientName: string;
  patientPhone: string;
  doctorName: string;
  appointmentTime: string;
  bloodPressure: string;
  temperature: string;
  notes: string;
  completedAt: string;
}

export interface ConsultationRequest {
  appointmentId: number;
  bloodPressure: string;
  temperature: string;
  notes: string;
}

export interface LoginResponse {
  authenticated: boolean;
  username: string;
  displayName: string;
  role: string;
}

export interface DoctorBreakdown {
  doctorName: string;
  totalAppointments: number;
  completedAppointments: number;
}

export interface ReportSummary {
  totalPatients: number;
  todayAppointments: number;
  todayPending: number;
  todayCompleted: number;
  totalCompletedConsultations: number;
  doctorBreakdown: DoctorBreakdown[];
}
