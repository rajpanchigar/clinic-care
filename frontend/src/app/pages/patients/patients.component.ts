import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Patient, PatientRequest } from '../../models/clinic.models';
import { ClinicApiService } from '../../services/clinic-api.service';

@Component({
  selector: 'app-patients',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-grid">
      <!-- Left: Register Patient Form -->
      <section class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">Register Patient</h2>
            <p class="card-subtitle">Add a new patient record to the clinic</p>
          </div>
        </div>

        @if (successMsg()) {
          <div class="alert alert-success">{{ successMsg() }}</div>
        }
        @if (errorMsg()) {
          <div class="alert alert-error">{{ errorMsg() }}</div>
        }

        <form (ngSubmit)="onRegister()" #patientForm="ngForm">
          <div class="form-group">
            <label for="pName">Full Name *</label>
            <input
              id="pName"
              name="name"
              type="text"
              [(ngModel)]="form.name"
              required
              placeholder="e.g. Aarav Sharma"
            />
          </div>

          <div class="form-row">
            <div class="form-group">
              <label for="pGender">Gender *</label>
              <select id="pGender" name="gender" [(ngModel)]="form.gender" required>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div class="form-group">
              <label for="pAge">Age *</label>
              <input
                id="pAge"
                name="age"
                type="number"
                min="0"
                max="150"
                [(ngModel)]="form.age"
                required
                placeholder="Years"
              />
            </div>
          </div>

          <div class="form-group">
            <label for="pPhone">Phone Number *</label>
            <input
              id="pPhone"
              name="phone"
              type="tel"
              [(ngModel)]="form.phone"
              required
              placeholder="e.g. 9876543210"
            />
          </div>

          <button
            type="submit"
            class="btn btn-primary btn-full"
            [disabled]="submitting() || !patientForm.valid"
          >
            {{ submitting() ? 'Registering...' : '+ Register Patient' }}
          </button>
        </form>
      </section>

      <!-- Right: Patient List & Search -->
      <section class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">Patients Directory ({{ patients().length }})</h2>
            <p class="card-subtitle">Search by name or phone number, or jump to booking</p>
          </div>
        </div>

        <div class="search-bar">
          <input
            type="text"
            [(ngModel)]="searchQuery"
            (ngModelChange)="onSearchChange()"
            placeholder="Search by patient name or phone..."
            aria-label="Search patients"
          />
          @if (searchQuery) {
            <button type="button" class="btn btn-secondary" (click)="clearSearch()">Clear</button>
          }
        </div>

        @if (loading()) {
          <div class="empty-state">Loading patients...</div>
        } @else if (patients().length === 0) {
          <div class="empty-state">
            No patients found{{ searchQuery ? ' matching "' + searchQuery + '"' : '' }}.
          </div>
        } @else {
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Patient Name</th>
                  <th>Gender</th>
                  <th>Age</th>
                  <th>Phone</th>
                  <th>Quick Actions</th>
                </tr>
              </thead>
              <tbody>
                @for (p of patients(); track p.id) {
                  <tr>
                    <td><span class="badge badge-neutral">#{{ p.id }}</span></td>
                    <td><strong>{{ p.name }}</strong></td>
                    <td>{{ p.gender }}</td>
                    <td>{{ p.age }} yrs</td>
                    <td>{{ p.phone }}</td>
                    <td class="actions-cell">
                      <button
                        type="button"
                        class="btn btn-secondary btn-sm"
                        (click)="goToBook(p.id)"
                      >
                        Book Appt
                      </button>
                      <button
                        type="button"
                        class="btn btn-secondary btn-sm"
                        (click)="goToHistory(p.id)"
                      >
                        Consultations
                      </button>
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
    .search-bar {
      display: flex;
      gap: 10px;
      margin-bottom: 16px;
    }
    .search-bar input {
      flex: 1;
    }
  `]
})
export class PatientsComponent implements OnInit {
  private readonly api = inject(ClinicApiService);
  private readonly router = inject(Router);

  patients = signal<Patient[]>([]);
  loading = signal(false);
  submitting = signal(false);
  successMsg = signal('');
  errorMsg = signal('');

  searchQuery = '';
  form: PatientRequest = {
    name: '',
    gender: 'Male',
    age: 30,
    phone: ''
  };

  ngOnInit(): void {
    this.loadPatients();
  }

  loadPatients(): void {
    this.loading.set(true);
    this.api.getPatients(this.searchQuery).subscribe({
      next: (data) => {
        this.patients.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.errorMsg.set('Unable to load patients. Check if the backend is running.');
        this.loading.set(false);
      }
    });
  }

  onSearchChange(): void {
    this.loadPatients();
  }

  clearSearch(): void {
    this.searchQuery = '';
    this.loadPatients();
  }

  onRegister(): void {
    this.successMsg.set('');
    this.errorMsg.set('');
    this.submitting.set(true);

    this.api.registerPatient(this.form).subscribe({
      next: (created) => {
        this.submitting.set(false);
        this.successMsg.set(`Registered ${created.name} (#${created.id}) successfully.`);
        this.form = { name: '', gender: 'Male', age: 30, phone: '' };
        this.loadPatients();
      },
      error: (err) => {
        this.submitting.set(false);
        this.errorMsg.set(err?.error?.message || 'Failed to register patient.');
      }
    });
  }

  goToBook(patientId: number): void {
    this.router.navigate(['/appointments'], { queryParams: { patientId } });
  }

  goToHistory(patientId: number): void {
    this.router.navigate(['/consultations'], { queryParams: { patientId } });
  }
}
