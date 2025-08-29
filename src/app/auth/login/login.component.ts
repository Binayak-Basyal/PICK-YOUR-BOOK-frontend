import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [RouterModule, CommonModule, ReactiveFormsModule, HttpClientModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent {
  loginForm: FormGroup;
  errorMessage: string = '';
  isSubmitting: boolean = false;
  showPassword: boolean = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(8)]],
      remember: [false]
    });
  }

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  onSubmit(): void {
    this.errorMessage = ''; // Clear previous errors
    
    if (this.loginForm.valid) {
      this.isSubmitting = true;

      const credentials = {
        email: this.loginForm.value.email.trim(),
        password: this.loginForm.value.password,
        remember: this.loginForm.value.remember
      };

      this.authService.login(credentials).subscribe({
        next: (response) => {
          console.log('Login successful:', response);
          this.isSubmitting = false;

          if (response && response.token) {
            // Store the token in localStorage
            localStorage.setItem('token', response.token);
            
            // Store user data if available in response
            if (response.user) {
              localStorage.setItem('userData', JSON.stringify(response.user));
              this.navigateBasedOnRole(response.user);
            } else {
              // Fetch user data using the token
              this.fetchUserData();
            }
          } else {
            this.errorMessage = 'Login failed. No authentication token received.';
            this.isSubmitting = false;
          }
        },
        error: (error) => {
          console.error('Login error:', error);
          this.isSubmitting = false;
          
          // Handle different types of errors
          if (error.status === 401) {
            this.errorMessage = 'Invalid email or password. Please try again.';
          } else if (error.status === 403) {
            this.errorMessage = error.error?.message || 'Account access denied.';
          } else if (error.error && error.error.errors) {
            // Handle validation errors
            const validationErrors = error.error.errors;
            let errorMessages: string[] = [];
            
            Object.keys(validationErrors).forEach(key => {
              const messages = validationErrors[key];
              if (Array.isArray(messages)) {
                errorMessages = errorMessages.concat(messages);
              } else {
                errorMessages.push(messages);
              }
            });
            
            this.errorMessage = errorMessages.join('. ');
          } else if (error.error && error.error.message) {
            this.errorMessage = error.error.message;
          } else {
            this.errorMessage = 'Login failed. Please check your connection and try again.';
          }
        }
      });
    } else {
      // Mark all fields as touched to show validation errors
      this.loginForm.markAllAsTouched();
      this.errorMessage = 'Please fill all required fields correctly.';
    }
  }

  private fetchUserData(): void {
    this.authService.getUser().subscribe({
      next: (userData) => {
        localStorage.setItem('userData', JSON.stringify(userData));
        this.navigateBasedOnRole(userData);
      },
      error: (err) => {
        console.error('Error fetching user data:', err);
        // Remove token if user data fetch fails
        localStorage.removeItem('token');
        this.errorMessage = 'Failed to fetch user information. Please try logging in again.';
        this.isSubmitting = false;
      }
    });
  }

  private navigateBasedOnRole(user: any): void {
    try {
      // Check if there's a redirect URL stored
      const redirectUrl = localStorage.getItem('redirectUrl');
      
      if (redirectUrl) {
        // Clear the stored URL
        localStorage.removeItem('redirectUrl');
        this.router.navigateByUrl(redirectUrl);
      } else {
        // Default navigation based on role
        if (user && user.is_admin) {
          this.router.navigate(['/feature']);
        } else {
          this.router.navigate(['/user-feature']);
        }
      }
    } catch (error) {
      console.error('Navigation error:', error);
      this.router.navigate(['/dashboard']);
    }
  }

  onKeydown(event: KeyboardEvent): void {
    // Only prevent spaces in email field
    if (event.target && (event.target as HTMLInputElement).name === 'email') {
      if (event.key === ' ' || event.code === 'Space') {
        event.preventDefault();
      }
    }
  }

  // Helper method to get form control easily in template
  getFormControl(name: string) {
    return this.loginForm.get(name);
  }
}