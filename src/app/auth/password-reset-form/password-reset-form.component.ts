import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-password-reset-form',
  standalone: true,
  imports: [RouterModule, CommonModule, ReactiveFormsModule],
  templateUrl: './password-reset-form.component.html',
  styleUrls: ['./password-reset-form.component.scss']
})
export class PasswordResetFormComponent {
  form: FormGroup;
  email = '';
  loading = false;
  error = '';
  message = '';

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private auth: AuthService
  ) {
    this.form = this.fb.group({
      password: ['', [Validators.required, Validators.minLength(8)]],
      password_confirmation: ['', [Validators.required]]
    }, { validators: this.matchPassword });
    this.email = this.route.snapshot.queryParamMap.get('email') || '';
  }

  matchPassword(group: FormGroup) {
    const p = group.get('password')?.value;
    const c = group.get('password_confirmation')?.value;
    return p === c ? null : { mismatch: true };
  }

  submit() {
    this.error = '';
    this.message = '';
    if (!this.email || this.form.invalid) return;

    this.loading = true;
    this.auth.resetPasswordByEmail({ email: this.email, ...this.form.value }).subscribe({
      next: (res: any) => {
        this.loading = false;
        this.message = res?.message || 'Password updated successfully.';
        setTimeout(() => this.router.navigate(['/auth/login']), 1500);
      },
      error: (err) => {
        this.loading = false;
        this.error = err?.error?.message || 'Failed to reset password.';
      }
    });
  }
}
