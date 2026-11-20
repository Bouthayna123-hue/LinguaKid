import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MockAuthService } from '../../core/mock-auth.service';

@Component({
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './login-register.component.html',
  styleUrl: './login-register.component.scss'
})
export class LoginRegisterComponent {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly auth = inject(MockAuthService);
  isRegistering = false;
  showPassword = false;
  message = '';
  messageType: 'success' | 'error' = 'success';

  readonly form = this.fb.group({
    name: [''],
    lastName: [''],
    username: [''],
    age: [''],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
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
    if (this.form.invalid || (this.isRegistering && value.password !== value.confirmPassword)) {
      this.messageType = 'error';
      this.message = 'Please check the highlighted fields and try again.';
      return;
    }
    const age = value.age ? Number(value.age) : undefined;
    const result = this.isRegistering
      ? this.auth.register(value.name ?? '', value.lastName ?? '', value.username ?? '', value.email ?? '', value.password ?? '', age)
      : this.auth.login(value.email ?? '', value.password ?? '');
    this.messageType = result.success ? 'success' : 'error';
    this.message = result.message;
    if (result.success) {
      setTimeout(() => this.router.navigate([result.role === 'Admin' ? '/admin' : '/home']), 450);
    }
  }

  fieldError(field: 'name' | 'email' | 'password' | 'confirmPassword'): string {
    const control = this.form.controls[field];
    if (!control.touched) return '';
    if (control.hasError('required')) return 'This field is required.';
    if (control.hasError('email')) return 'Please enter a valid email.';
    if (control.hasError('minlength')) return 'Use at least 6 characters.';
    if (field === 'confirmPassword' && control.value !== this.form.controls.password.value) return 'Passwords do not match.';
    return '';
  }
}
