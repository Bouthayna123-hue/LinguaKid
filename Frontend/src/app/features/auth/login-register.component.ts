import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({ standalone: true, imports: [CommonModule, ReactiveFormsModule, RouterLink], templateUrl: './login-register.component.html', styleUrl: './login-register.component.scss' })
export class LoginRegisterComponent {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);
  isRegistering = false;
  showPassword = false;
  busy = false;
  message = '';
  messageType: 'success' | 'error' = 'success';

  readonly form = this.fb.group({
    name: [''],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
    confirmPassword: ['']
  });

  toggleMode(): void {
    this.isRegistering = !this.isRegistering;
    this.message = '';
    this.form.reset();
    const name = this.form.controls.name;
    const confirm = this.form.controls.confirmPassword;
    if (this.isRegistering) {
      name.addValidators(Validators.required);
      confirm.addValidators(Validators.required);
    } else {
      name.removeValidators(Validators.required);
      confirm.removeValidators(Validators.required);
    }
    name.updateValueAndValidity();
    confirm.updateValueAndValidity();
  }

  submit(): void {
    this.form.markAllAsTouched();
    const value = this.form.getRawValue();
    if (this.busy || this.form.invalid || (this.isRegistering && value.password !== value.confirmPassword)) {
      this.messageType = 'error';
      this.message = 'Check the highlighted fields and make sure the passwords match.';
      return;
    }
    this.busy = true;
    this.message = '';
    const request = this.isRegistering
      ? this.auth.registerParent({ name: value.name?.trim() ?? '', email: value.email ?? '', password: value.password ?? '' })
      : this.auth.login({ email: value.email ?? '', password: value.password ?? '' });
    request.subscribe({
      next: result => {
        this.busy = false;
        this.messageType = 'success';
        this.message = this.isRegistering ? 'Parent account created. Add your children next.' : 'Welcome back!';
        window.setTimeout(() => void this.router.navigate([result.role === 'Admin' ? '/admin' : '/parent']), 350);
      },
      error: error => {
        this.busy = false;
        this.messageType = 'error';
        this.message = typeof error.error === 'string' ? error.error : 'Could not connect or sign in. Check the API and your details.';
      }
    });
  }

  fieldError(field: 'name' | 'email' | 'password' | 'confirmPassword'): string {
    const control = this.form.controls[field];
    if (!control.touched) return '';
    if (control.hasError('required')) return 'This field is required.';
    if (control.hasError('email')) return 'Please enter a valid email.';
    if (control.hasError('minlength')) return 'Use at least 8 characters.';
    if (field === 'confirmPassword' && control.value !== this.form.controls.password.value) return 'Passwords do not match.';
    return '';
  }
}
