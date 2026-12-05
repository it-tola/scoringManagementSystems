import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Router } from '@angular/router';
import Swal from 'sweetalert2';
import { AuthServiceService } from 'src/app/core/services/auth.service';
import { SigninAdminPageService } from 'src/app/core/services/signin-admin.service';

@Component({
  selector: 'app-login-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
})
export class LoginPageComponent {
  readonly loginForm = this.formBuilder.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });
  passwordVisible = false;
  isSubmitting = false;

  constructor(
    private readonly formBuilder: FormBuilder,
    private readonly signinAdminPage: SigninAdminPageService,
    private readonly authService: AuthServiceService,
    private readonly router: Router,
  ) {}

  get emailControl() {
    return this.loginForm.get('email');
  }

  get passwordControl() {
    return this.loginForm.get('password');
  }

  togglePassword(): void {
    this.passwordVisible = !this.passwordVisible;
  }

  submitLogin(): void {
    if (this.loginForm.invalid || this.isSubmitting) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;
    this.signinAdminPage
      .signinAdminPage(this.loginForm.getRawValue())
      .subscribe({
        next: (response) => {
          const user = response?.data;
          const accessToken =
            user?.token || user?.accessToken || user?.verificationToken;

          if (!accessToken) {
            this.showLoginError(
              'The server did not return an access token. Please try again.',
            );
            this.isSubmitting = false;
            return;
          }

          this.authService.setToken(accessToken, {
            userId: user.id,
            fullName: user.fullName,
            email: user.email,
            role: user.role || '',
            token: accessToken,
          });

          Swal.fire({
            icon: 'success',
            title: 'Welcome back',
            text: 'You are signed in to your academic workspace.',
            confirmButtonText: 'Continue',
            confirmButtonColor: '#23776b',
            timer: 2200,
            timerProgressBar: true,
          customClass: { popup: 'auth-dialog' },
          }).then(() => this.router.navigate(['/']));
          this.isSubmitting = false;
        },
        error: (error) => {
          const message =
            error?.error?.message ||
            'Check your email and password, then try again.';
          this.showLoginError(message);
          this.isSubmitting = false;
        },
      });
  }

  private showLoginError(message: string): void {
    Swal.fire({
      icon: 'error',
      title: 'Unable to sign in',
      text: message,
      confirmButtonText: 'Try again',
      confirmButtonColor: '#23776b',
      customClass: { popup: 'auth-dialog' },
    });
  }
}
