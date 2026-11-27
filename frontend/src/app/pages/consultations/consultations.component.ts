import { CommonModule } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { Appointment, Consultation, Patient } from '../../models/clinic.models';
import { ClinicApiService } from '../../services/clinic-api.service';

@Component({
  selector: 'app-consultations',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-grid">
      <!-- Left: Consultation Entry Form -->
      <section class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">Consultation Summary</h2>
            <p class="card-subtitle">Record vitals & notes to complete an appointment</p>
          </div>
        </div>

        @if (successMsg()) {
          <div class="alert alert-success">{{ successMsg() }}</div>
        }
        @if (errorMsg()) {
          <div class="alert alert-error">{{ errorMsg() }}</div>
        }

        @if (pendingAppointments().length === 0) {
          <div class="empty-state">
            All booked appointments are completed! Book a new appointment to record another consultation.
          </div>
        } @else {
          <form (ngSubmit)="onComplete()" #consultForm="ngForm">
            <div class="form-group">
              <label for="cAppt">Pending Appointment *</label>
              <select
                id="cAppt"
                name="appointmentId"
                [(ngModel)]="appointmentId"
                (ngModelChange)="onSelectedAppointmentChange($event)"
                required
              >
                <option [ngValue]="null" disabled>-- Select appointment --</option>
                @for (a of pendingAppointments(); track a.id) {
                  <option [ngValue]="a.id">
                    #{{ a.id }} · {{ a.patientName }} ({{ a.doctorName }} · {{ a.appointmentTime | date:'shortTime' }})
                  </option>
                }
              </select>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label for="cBp">Blood Pressure *</label>
                <input
                  id="cBp"
                  name="bloodPressure"
                  type="text"
                  [(ngModel)]="bloodPressure"
                  required
                  placeholder="e.g. 120/80 mmHg"
                />
              </div>

              <div class="form-group">
                <label for="cTemp">Temperature *</label>
                <input
                  id="cTemp"
                  name="temperature"
                  type="text"
                  [(ngModel)]="temperature"
                  required
                  placeholder="e.g. 98.6 °F"
                />
              </div>
            </div>

            <div class="form-group">
              <label for="cNotes">Short Clinical Notes *</label>
              <textarea
                id="cNotes"
                name="notes"
                [(ngModel)]="notes"
                required
                placeholder="Observations, diagnosis, or prescription..."
              ></textarea>
            </div>

            <button
              type="submit"
              class="btn btn-primary btn-full"
              [disabled]="submitting() || !consultForm.valid || !appointmentId"
            >
              {{ submitting() ? 'Saving...' : '✓ Mark Consultation Complete' }}
            </button>
          </form>
        }
      </section>

      <!-- Right: Completed Consultations by Patient -->
      <section class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">Completed Consultations ({{ consultations().length }})</h2>
            <p class="card-subtitle">View past consultation records for a patient</p>
          </div>
        </div>

        <div class="filter-bar">
          <label for="filterPatient">Filter by Patient:</label>
          <select
            id="filterPatient"
            [(ngModel)]="filterPatientId"
            (ngModelChange)="loadConsultations()"
          >
            <option [ngValue]="null">All Patients</option>
            @for (p of patients(); track p.id) {
              <option [ngValue]="p.id">{{ p.name }} ({{ p.phone }})</option>
            }
          </select>
        </div>

        @if (loadingHistory()) {
          <div class="empty-state">Loading consultations...</div>
        } @else if (consultations().length === 0) {
          <div class="empty-state">No completed consultations found for the selected filter.</div>
        } @else {
          <div class="consultation-list">
            @for (c of consultations(); track c.id) {
              <article class="consult-item">
                <div class="consult-top">
                  <div>
                    <strong>{{ c.patientName }}</strong>
                    <span class="meta-sep">·</span>
                    <span class="meta-text">{{ c.doctorName }}</span>
                  </div>
                  <span class="badge badge-completed">COMPLETED</span>
                </div>

                <div class="vitals-row">
                  <span class="vital-pill">BP: <strong>{{ c.bloodPressure }}</strong></span>
                  <span class="vital-pill">Temp: <strong>{{ c.temperature }}</strong></span>
                  <span class="meta-date">{{ c.completedAt | date:'medium' }}</span>
                </div>

                <p class="consult-notes">{{ c.notes }}</p>
              </article>
            }
          </div>
        }
      </section>
    </div>
  `,
  styles: [`
    .filter-bar {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 16px;
    }
    .filter-bar label {
      margin-bottom: 0;
      white-space: nowrap;
    }
    .filter-bar select {
      max-width: 320px;
    }
    .consultation-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .consult-item {
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 14px 16px;
      background: #fbfdfe;
    }
    .consult-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 10px;
      margin-bottom: 8px;
    }
    .meta-sep {
      margin: 0 6px;
      color: #94a3b8;
    }
    .meta-text {
      color: var(--text-muted);
      font-size: 0.88rem;
    }
    .vitals-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
      margin-bottom: 8px;
    }
    .vital-pill {
      background: var(--bg-subtle);
      color: var(--primary-text);
      padding: 3px 10px;
      border-radius: 6px;
      font-size: 0.82rem;
    }
    .meta-date {
      margin-left: auto;
      font-size: 0.78rem;
      color: var(--text-muted);
    }
    .consult-notes {
      margin: 0;
      font-size: 0.9rem;
      color: var(--text-main);
    }
  `]
})
export class ConsultationsComponent implements OnInit {
  private readonly api = inject(ClinicApiService);
  private readonly route = inject(ActivatedRoute);

  patients = signal<Patient[]>([]);
  allAppointments = signal<Appointment[]>([]);
  pendingAppointments = computed(() =>
    this.allAppointments().filter((a) => a.status === 'BOOKED')
  );
  consultations = signal<Consultation[]>([]);

  loadingHistory = signal(false);
  submitting = signal(false);
  successMsg = signal('');
  errorMsg = signal('');

  appointmentId: number | null = null;
  filterPatientId: number | null = null;
  bloodPressure = '';
  temperature = '';
  notes = '';

  ngOnInit(): void {
    const queryApptId = this.route.snapshot.queryParamMap.get('appointmentId');
    const queryPatientId = this.route.snapshot.queryParamMap.get('patientId');

    if (queryApptId) {
      this.appointmentId = Number(queryApptId);
    }
    if (queryPatientId) {
      this.filterPatientId = Number(queryPatientId);
    }

    this.loadPatients();
    this.loadAppointments();
    this.loadConsultations();
  }

  loadPatients(): void {
    this.api.getPatients().subscribe({
      next: (data) => this.patients.set(data)
    });
  }

  loadAppointments(): void {
    this.api.getAppointments('all').subscribe({
      next: (data) => {
        this.allAppointments.set(data);
        const pending = data.filter((a) => a.status === 'BOOKED');
        if ((!this.appointmentId || !pending.some((a) => a.id === this.appointmentId)) && pending.length > 0) {
          this.appointmentId = pending[0].id;
        }
      }
    });
  }

  onSelectedAppointmentChange(apptId: number | null): void {
    const found = this.pendingAppointments().find((a) => a.id === apptId);
    if (found && !this.filterPatientId) {
      this.filterPatientId = found.patientId;
      this.loadConsultations();
    }
  }

  loadConsultations(): void {
    this.loadingHistory.set(true);
    this.api.getConsultations(this.filterPatientId).subscribe({
      next: (data) => {
        this.consultations.set(data);
        this.loadingHistory.set(false);
      },
      error: () => {
        this.errorMsg.set('Unable to load consultations.');
        this.loadingHistory.set(false);
      }
    });
  }

  onComplete(): void {
    if (!this.appointmentId) return;
    this.successMsg.set('');
    this.errorMsg.set('');
    this.submitting.set(true);

    this.api.completeConsultation({
      appointmentId: this.appointmentId,
      bloodPressure: this.bloodPressure,
      temperature: this.temperature,
      notes: this.notes
    }).subscribe({
      next: (saved) => {
        this.submitting.set(false);
        this.successMsg.set(`Consultation completed for ${saved.patientName}.`);
        this.bloodPressure = '';
        this.temperature = '';
        this.notes = '';
        this.filterPatientId = saved.patientId;
        this.appointmentId = null;
        this.loadAppointments();
        this.loadConsultations();
      },
      error: (err) => {
        this.submitting.set(false);
        this.errorMsg.set(err?.error?.message || 'Failed to save consultation.');
      }
    });
  }
}
