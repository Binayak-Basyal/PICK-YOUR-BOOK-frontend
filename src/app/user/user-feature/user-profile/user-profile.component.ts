import { Component, OnInit } from '@angular/core';
import { AuthService } from 'src/app/services/auth.service';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common'; // Add this
import { ReactiveFormsModule } from '@angular/forms';
import { SuccessMessageComponent } from "src/app/shared/success-message/success-message.component"; // Add this

@Component({
  selector: 'app-user-profile',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, SuccessMessageComponent], // Add these modules
  templateUrl: './user-profile.component.html',
  styleUrl: './user-profile.component.scss'
})
export class UserProfileComponent implements OnInit {
  profileForm!: FormGroup;
  user: any;
  imagePreview: string | ArrayBuffer | null = null;
  loading = false;
  isLoading = false;
  isSubmitting = false; // <-- Add this
  errorMsg = '';
  successMsg = '';
  router: any;

  constructor(private authService: AuthService, private fb: FormBuilder) {}

  ngOnInit() {
    this.authService.getUser().subscribe({
      next: user => {
        this.user = user;
        this.profileForm = this.fb.group({
          full_name: [
            user.full_name,
            [
              Validators.required,
              Validators.maxLength(255),
              Validators.minLength(2),
              Validators.pattern(/^[A-Za-z\s]+$/) // Only letters and spaces
            ]
          ],
          contact: [
            user.contact,
            [
              Validators.maxLength(10),
              Validators.pattern(/^\d{10,}$/) // Optional: only digits, min 10
            ]
          ],
          address: [
            user.address,
            [
              Validators.required,
              Validators.maxLength(255)
            ]
          ],
          user_pic: [null]
        });
        this.imagePreview = user.user_pic ? `http://localhost:8000/storage/${user.user_pic}` : null;
      },
      error: err => this.errorMsg = 'Failed to load user data'
    });
  }

  onFileSelected(event: any) { // <-- Add this method
    const file = event.target.files[0];
    if (file) {
      this.profileForm.patchValue({ user_pic: file });
      const reader = new FileReader();
      reader.onload = () => this.imagePreview = reader.result;
      reader.readAsDataURL(file);
    }
  }

  onSubmit() {
    if (!this.profileForm) return;
    this.isSubmitting = true; // <-- Set submitting state
    const formData = new FormData();
    Object.entries(this.profileForm.value).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        // Only append File objects for user_pic, otherwise append as string
        if (key === 'user_pic' && value instanceof File) {
          formData.append(key, value);
        } else {
          formData.append(key, value as string);
        }
      }
    });

    this.authService.updateProfile(formData).subscribe({
      next: res => {
        this.successMsg = 'Profile updated successfully!';
        this.user = res.user;
        this.isSubmitting = false;
        if (res.user.user_pic) {
          this.imagePreview = `http://localhost:8000/storage/${res.user.user_pic}`;
        }
      },
      error: err => {
        this.errorMsg = err.error?.error || 'Update failed';
        this.isSubmitting = false;
      }
    });
  }
}
