import { Component } from '@angular/core';
import { AuthService } from '../../../services/auth.service';
import { HttpErrorResponse } from '@angular/common/http';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { SuccessMessageComponent } from "src/app/shared/success-message/success-message.component";

@Component({
  selector: 'app-user-setting',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule, SuccessMessageComponent],
  templateUrl: './user-setting.component.html',
  styleUrl: './user-setting.component.scss'
})
export class UserSettingComponent {
  passwordForm: FormGroup;
  loadingPassword = false;
  passwordMessage: string | null = null;
  passwordErrors: string[] = [];
  user: any = null;
  apiUrl = 'http://localhost:8000';
  deleteForm: FormGroup;
  loadingDelete = false;
  deleteMessage: string | null = null;
  deleteErrors: string[] = [];

  constructor(private authService: AuthService, private fb: FormBuilder) {
    this.passwordForm = this.fb.group({
      current_password: ['', Validators.required],
      new_password: ['', [Validators.required, Validators.minLength(8)]],
      new_password_confirmation: ['', Validators.required]
    }, { validators: this.passwordsMatch });

    this.deleteForm = this.fb.group({
      current_password: ['', Validators.required]
    });

    this.authService.getUser().subscribe({
      next: (res) => this.user = res,
      error: () => this.user = null
    });
  }

  getUserPicUrl(pic: string): string {
    if (!pic) return 'assets/default-user.png';
    if (pic.startsWith('http')) return pic;
    return `${this.apiUrl}/storage/${pic}`;
  }

  passwordsMatch(group: FormGroup) {
    const newPassword = group.get('new_password')?.value;
    const confirmPassword = group.get('new_password_confirmation')?.value;
    return newPassword === confirmPassword ? null : { notMatching: true };
  }

  onChangePassword() {
    this.passwordMessage = null;
    this.passwordErrors = [];
    if (this.passwordForm.invalid) return;
    this.loadingPassword = true;
    this.authService.updatePassword(this.passwordForm.value).subscribe({
      next: (res) => {
        this.passwordMessage = res.message;
        this.loadingPassword = false;
        this.passwordForm.reset();
      },
      error: (err: HttpErrorResponse) => {
        this.loadingPassword = false;
        if (err.status === 400 && err.error.errors) {
          this.passwordErrors = Object.values(err.error.errors).flat() as string[];
        } else if (err.error.message) {
          this.passwordErrors = [err.error.message];
        } else {
          this.passwordErrors = ['Something went wrong.'];
        }
      }
    });
  }

  onDeleteAccount() {
    this.deleteMessage = null;
    this.deleteErrors = [];
    if (this.deleteForm.invalid) return;
    this.loadingDelete = true;
    this.authService.deleteAccount(this.deleteForm.value).subscribe({
      next: (res) => {
        this.deleteMessage = res.message;
        this.loadingDelete = false;
        this.deleteForm.reset();
        // Remove session token and redirect to home after short delay
        setTimeout(() => {
          localStorage.removeItem('token');
          localStorage.removeItem('userData');
          localStorage.removeItem('isLoggedIn');
          window.location.href = '/';
        }, 2000); // Show success message for 2 seconds before redirect
      },
      error: (err: HttpErrorResponse) => {
        this.loadingDelete = false;
        if (err.status === 400 && err.error.errors) {
          this.deleteErrors = Object.values(err.error.errors).flat() as string[];
        } else if (err.error.message) {
          this.deleteErrors = [err.error.message];
        } else {
          this.deleteErrors = ['Account deletion failed.'];
        }
      }
    });
  }
}
