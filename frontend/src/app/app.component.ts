import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { LoginResponse, ReportSummary } from './models/clinic.models';
import { ClinicApiService } from './services/clinic-api.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  private readonly api = inject(ClinicApiService);

  // Optional Basic Login state (default signed in for frictionless 3-screen demo)
  currentUser = signal<LoginResponse>({
    authenticated: true,
    username: 'doctor',
    displayName: 'Dr. Meera Nair',
    role: 'Doctor'
  });
  showLoginModal = signal(false);
  loginUsername = 'doctor';
  loginPassword = '';
  loginError = signal('');
  loggingIn = signal(false);

  // Optional Sample Report drawer
  showReports = signal(false);
  reportSummary = signal<ReportSummary | null>(null);
  loadingReport = signal(false);

  toggleReports(): void {
    const next = !this.showReports();
    this.showReports.set(next);
    if (next) {
      this.refreshReport();
    }
  }

  refreshReport(): void {
    this.loadingReport.set(true);
    this.api.getReportSummary().subscribe({
      next: (data) => {
        this.reportSummary.set(data);
        this.loadingReport.set(false);
      },
      error: () => this.loadingReport.set(false)
    });
  }

  openLogin(): void {
    this.loginError.set('');
    this.showLoginModal.set(true);
  }

  submitLogin(): void {
    this.loginError.set('');
    this.loggingIn.set(true);
    this.api.login(this.loginUsername, this.loginPassword).subscribe({
      next: (user) => {
        this.currentUser.set(user);
        this.loggingIn.set(false);
        this.loginPassword = '';
        this.showLoginModal.set(false);
      },
      error: (err) => {
        this.loggingIn.set(false);
        this.loginError.set(err?.error?.message || 'Login failed.');
      }
    });
  }
}
