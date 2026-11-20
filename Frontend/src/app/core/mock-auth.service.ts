import { inject, Injectable } from '@angular/core';
import { UserService } from './user.service';

export interface AuthResult { success: boolean; message: string; role?: 'Child' | 'Admin'; }

@Injectable({ providedIn: 'root' })
export class MockAuthService {
  private readonly users = inject(UserService);

  login(email: string, password: string): AuthResult {
    const normalized = email.trim().toLowerCase();
    if (!normalized) return { success: false, message: 'Please enter your email.' };

    const registeredUser = this.users.findByEmail(normalized);
    if (!registeredUser) return { success: false, message: 'Account not found. Please create an account to continue.' };
    if (registeredUser.status === 'Inactive') return { success: false, message: 'This account is inactive.' };
    if (registeredUser.password !== password) return { success: false, message: 'Incorrect email or password.' };

    sessionStorage.setItem('linguakids-role', registeredUser.role);
    sessionStorage.setItem('linguakids-user-id', String(registeredUser.id));
    sessionStorage.setItem('linguakids-user', registeredUser.email);
    return { success: true, role: registeredUser.role, message: registeredUser.role === 'Admin' ? 'Welcome back, Administrator!' : 'Welcome back! Your adventure is ready.' };
  }

  register(firstName: string, lastName: string, username: string, email: string, password: string, age?: number): AuthResult {
    const registration = this.users.register(firstName, lastName, username, email, password, age);
    if (!registration.success || !registration.user) return registration;

    sessionStorage.setItem('linguakids-role', 'Child');
    sessionStorage.setItem('linguakids-user-id', String(registration.user.id));
    sessionStorage.setItem('linguakids-user', registration.user.email);
    return { success: true, role: 'Child', message: registration.message };
  }

  getRole(): 'Child' | 'Admin' | null {
    const role = sessionStorage.getItem('linguakids-role');
    return role === 'Admin' || role === 'Child' ? role : null;
  }

  isAdmin(): boolean { return this.getRole() === 'Admin'; }

  logout(): void {
    sessionStorage.removeItem('linguakids-role');
    sessionStorage.removeItem('linguakids-user');
    sessionStorage.removeItem('linguakids-user-id');
  }
}
