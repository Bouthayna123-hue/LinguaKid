import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthResponse, LoginCredentials, RegisterParent, UserRole } from '../models/auth.model';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly apiUrl = `${environment.apiUrl}/auth`;
  private readonly roleKey = 'kidsgames-role';
  private readonly nameKey = 'kidsgames-name';

  constructor(private http: HttpClient) {}

  login(credentials: LoginCredentials): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, credentials).pipe(tap(result => this.save(result)));
  }

  registerParent(parent: RegisterParent): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/register`, parent).pipe(tap(result => this.save(result)));
  }

  logout(): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/logout`, {}).pipe(tap(() => this.clear()));
  }

  getRole(): UserRole | null {
    const role = sessionStorage.getItem(this.roleKey);
    return role === 'Admin' || role === 'Parent' ? role : null;
  }

  getName(): string { return sessionStorage.getItem(this.nameKey) ?? 'Parent'; }
  isAdmin(): boolean { return this.getRole() === 'Admin'; }
  isParent(): boolean { return this.getRole() === 'Parent'; }

  clear(): void {
    sessionStorage.removeItem(this.roleKey);
    sessionStorage.removeItem(this.nameKey);
    sessionStorage.removeItem('kidsgames-selected-child');
  }

  private save(result: AuthResponse): void {
    sessionStorage.setItem(this.roleKey, result.role);
    sessionStorage.setItem(this.nameKey, result.name);
    sessionStorage.removeItem('kidsgames-selected-child');
  }
}
