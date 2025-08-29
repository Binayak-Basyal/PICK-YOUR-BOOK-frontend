import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-password-reset',
  standalone: true,
  imports: [RouterModule, CommonModule, FormsModule],
  templateUrl: './password-reset.component.html',
  styleUrls: ['./password-reset.component.scss']
})
export class PasswordResetComponent {
  email = '';
  otp = '';
  sending = false;
  verifying = false;
  message = '';
  error = '';
  codeSent = false;

  constructor(private authService: AuthService, private router: Router) {}

  sendCode() {
    this.message = '';
    this.error = '';
    if (!this.email) {
      this.error = 'Please enter your email.';
      return;
    }
    this.sending = true;
    this.authService.sendOtp(this.email).subscribe({
      next: (res: any) => {
        this.sending = false;
        this.codeSent = true;
        this.message = res?.message || 'OTP sent successfully.';
      },
      error: (err) => {
        this.sending = false;
        this.error = err?.error?.error || err?.error?.message || 'Failed to send OTP.';
      }
    });
  }

  verifyCode() {
    this.message = '';
    this.error = '';
    if (!this.email || !this.otp) {
      this.error = 'Please enter email and OTP.';
      return;
    }
    this.verifying = true;
    this.authService.verifyOtp(this.email, this.otp).subscribe({
      next: (res: any) => {
        this.verifying = false;
        // Redirect to reset form with email as query param
        this.router.navigate(['/auth/password-reset-form'], { queryParams: { email: this.email } });
      },
      error: (err) => {
        this.verifying = false;
        this.error = err?.error?.message || 'Invalid or expired OTP.';
      }
    });
  }
}
