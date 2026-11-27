import { Routes } from '@angular/router';
import { AppointmentsComponent } from './pages/appointments/appointments.component';
import { ConsultationsComponent } from './pages/consultations/consultations.component';
import { PatientsComponent } from './pages/patients/patients.component';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'patients' },
  { path: 'patients', component: PatientsComponent, title: 'Patients — ClinicCare' },
  { path: 'appointments', component: AppointmentsComponent, title: 'Appointments — ClinicCare' },
  { path: 'consultations', component: ConsultationsComponent, title: 'Consultations — ClinicCare' },
  { path: '**', redirectTo: 'patients' }
];
