import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { MockAuthService } from '../../core/mock-auth.service';

@Component({ standalone: true, imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive], templateUrl: './admin-layout.component.html', styleUrl: './admin-layout.component.scss' })
export class AdminLayoutComponent {
  private readonly auth = inject(MockAuthService);
  private readonly router = inject(Router);
  menuOpen = false;
  logout(): void { this.auth.logout(); void this.router.navigate(['/login']); }
}
