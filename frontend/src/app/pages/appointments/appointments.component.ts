import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Appointment, Patient } from '../../models/clinic.models';
import { ClinicApiService } from '../../services/clinic-api.service';

@Component({
  selector: 'app-appointments',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-grid">
      <!-- Left: Book Appointment Form -->
      <section class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">Book Appointment</h2>
            <p class="card-subtitle">Schedule a patient visit with a doctor</p>
          </div>
        </div>

        @if (successMsg()) {
          <div class="alert alert-success">{{ successMsg() }}</div>
        }
        @if (errorMsg()) {
          <div class="alert alert-error">{{ errorMsg() }}</div>
        }

        <form (ngSubmit)="onBook()" #apptForm="ngForm">
          <div class="form-group">
            <label for="aPatient">Patient *</label>
            <select id="aPatient" name="patientId" [(ngModel)]="patientId" required>
              <option [ngValue]="null" disabled>-- Select a registered patient --</option>
              @for (p of patients(); track p.id) {
                <option [ngValue]="p.id">{{ p.name }} ({{ p.phone }})</option>
              }
            </select>
          </div>

          <div class="form-group">
            <label for="aDoctor">Doctor *</label>
            <select id="aDoctor" name="doctorName" [(ngModel)]="doctorName" required>
              @for (doc of doctors; track doc) {
                <option [value]="doc">{{ doc }}</option>
              }
            </select>
          </div>

          <div class="form-group">
            <label for="aTime">Date & Time *</label>
            <input
              id="aTime"
              name="appointmentTime"
              type="datetime-local"
              [(ngModel)]="appointmentTime"
              required
            />
          </div>

          <button
            type="submit"
            class="btn btn-primary btn-full"
            [disabled]="submitting() || !apptForm.valid || !patientId"
          >
            {{ submitting() ? 'Booking...' : '+ Book Appointment' }}
          </button>
        </form>
      </section>

      <!-- Right: Appointments List -->
      <section class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">
              {{ scope() === 'today' ? "Today's Appointments" : 'All Appointments' }}
              ({{ appointments().length }})
            </h2>
            <p class="card-subtitle">View schedule and launch doctor consultations</p>
          </div>

          <div class="scope-toggle">
            <button
              type="button"
              class="btn btn-sm"
              [class.btn-primary]="scope() === 'today'"
              [class.btn-secondary]="scope() !== 'today'"
              (click)="setScope('today')"
            >
              Today
            </button>
            <button
              type="button"
              class="btn btn-sm"
              [class.btn-primary]="scope() === 'all'"
              [class.btn-secondary]="scope() !== 'all'"
              (click)="setScope('all')"
            >
              All Dates
            </button>
          </div>
        </div>

        @if (loading()) {
          <div class="empty-state">Loading appointments...</div>
        } @else if (appointments().length === 0) {
          <div class="empty-state">
            No appointments scheduled {{ scope() === 'today' ? 'for today' : 'yet' }}.
          </div>
        } @else {
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Time</th>
                  <th>Patient</th>
                  <th>Doctor</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                @for (a of appointments(); track a.id) {
                  <tr>
                    <td>
                      <strong>{{ a.appointmentTime | date:'shortTime' }}</strong>
                      <div class="sub-text">{{ a.appointmentTime | date:'mediumDate' }}</div>
                    </td>
                    <td>
                      <strong>{{ a.patientName }}</strong>
                      <div class="sub-text">{{ a.patientGender }}, {{ a.patientAge }}y · {{ a.patientPhone }}</div>
                    </td>
                    <td>{{ a.doctorName }}</td>
                    <td>
                      <span
                        class="badge"
                        [class.badge-booked]="a.status === 'BOOKED'"
                        [class.badge-completed]="a.status === 'COMPLETED'"
                      >
                        {{ a.status }}
                      </span>
                    </td>
                    <td>
                      @if (a.status === 'BOOKED') {
                        <button
                          type="button"
                          class="btn btn-primary btn-sm"
                          (click)="startConsultation(a.id)"
                        >
                          Consult
                        </button>
                      } @else {
                        <button
                          type="button"
                          class="btn btn-secondary btn-sm"
                          (click)="viewPatientConsultations(a.patientId)"
                        >
                          View Notes
                        </button>
                      }
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
      </section>
    </div>
  `,
  styles: [`
    .scope-toggle {
      display: flex;
      gap: 6px;
    }
    .sub-text {
      font-size: 0.78rem;
      color: var(--text-muted);
    }
  `]
})
export class AppointmentsComponent implements OnInit {
  private readonly api = inject(ClinicApiService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  doctors = ['Dr. Meera Nair', 'Dr. Arjun Kapoor', 'Dr. Kavita Rao'];

  patients = signal<Patient[]>([]);
  appointments = signal<Appointment[]>([]);
  scope = signal<'today' | 'all'>('today');
  loading = signal(false);
  submitting = signal(false);
  successMsg = signal('');
  errorMsg = signal('');

  patientId: number | null = null;
  doctorName = this.doctors[0];
  appointmentTime = this.defaultLocalDateTime();

  ngOnInit(): void {
    const queryPatientId = this.route.snapshot.queryParamMap.get('patientId');
    if (queryPatientId) {
      this.patientId = Number(queryPatientId);
    }
    this.loadPatients();
    this.loadAppointments();
  }

  private defaultLocalDateTime(): string {
    const now = new Date();
    now.setMinutes(now.getMinutes() < 30 ? 30 : 60, 0, 0);
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}:${pad(now.getMinutes())}`;
  }

  loadPatients(): void {
    this.api.getPatients().subscribe({
      next: (data) => {
        this.patients.set(data);
        if (!this.patientId && data.length > 0) {
          this.patientId = data[0].id;
        }
      }
    });
  }

  loadAppointments(): void {
    this.loading.set(true);
    this.api.getAppointments(this.scope()).subscribe({
      next: (data) => {
        this.appointments.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.errorMsg.set('Unable to load appointments.');
        this.loading.set(false);
      }
    });
  }

  setScope(nextScope: 'today' | 'all'): void {
    this.scope.set(nextScope);
    this.loadAppointments();
  }

  onBook(): void {
    if (!this.patientId) return;
    this.successMsg.set('');
    this.errorMsg.set('');
    this.submitting.set(true);

    this.api.bookAppointment({
      patientId: this.patientId,
      doctorName: this.doctorName,
      appointmentTime: this.appointmentTime
    }).subscribe({
      next: (created) => {
        this.submitting.set(false);
        this.successMsg.set(`Appointment #${created.id} booked for ${created.patientName} with ${created.doctorName}.`);
        this.loadAppointments();
      },
      error: (err) => {
        this.submitting.set(false);
        this.errorMsg.set(err?.error?.message || 'Failed to book appointment.');
      }
    });
  }

  startConsultation(appointmentId: number): void {
    this.router.navigate(['/consultations'], { queryParams: { appointmentId } });
  }

  viewPatientConsultations(patientId: number): void {
    this.router.navigate(['/consultations'], { queryParams: { patientId } });
  }
}
