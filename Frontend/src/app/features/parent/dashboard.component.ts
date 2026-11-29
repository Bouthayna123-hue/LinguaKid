import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { forkJoin, of, switchMap } from 'rxjs';
import { AuthService } from '../../core/services/auth.service';
import { ChildService } from '../../core/services/child.service';
import { StatsService } from '../../core/services/stats.service';
import { Child, CreateChild } from '../../core/models/child.model';
import { ChildStats } from '../../core/models/stats.model';

type ChildCard = { child: Child; stats: ChildStats | null };

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class ParentDashboardComponent {
  private readonly auth = inject(AuthService);
  private readonly childrenApi = inject(ChildService);
  private readonly statsApi = inject(StatsService);
  private readonly router = inject(Router);
  cards: ChildCard[] = [];
  loading = true;
  modalOpen = false;
  saving = false;
  message = '';
  get parentName(): string { return this.auth.getName(); }
  draft: CreateChild = { name: '', avatar: '🧒', gradeLevel: 1 };

  constructor() { this.load(); }

  load(): void {
    this.loading = true;
    this.childrenApi.getChildren().pipe(
      switchMap(children => children.length
        ? forkJoin(children.map(child => this.statsApi.getStats(child.id).pipe(
            switchMap(stats => of({ child, stats })),
          )))
        : of([] as ChildCard[]))
    ).subscribe({
      next: cards => { this.cards = cards; this.loading = false; },
      error: () => { this.message = 'Could not load your children. Check the API connection.'; this.loading = false; }
    });
  }

  addChild(): void {
    if (!this.draft.name.trim() || this.saving) return;
    this.saving = true;
    this.childrenApi.createChild({ ...this.draft, name: this.draft.name.trim() }).subscribe({
      next: () => { this.saving = false; this.modalOpen = false; this.draft = { name: '', avatar: '🧒', gradeLevel: 1 }; this.message = 'Child profile created.'; this.load(); },
      error: error => { this.saving = false; this.message = typeof error.error === 'string' ? error.error : 'Could not create this child profile.'; }
    });
  }

  review(child: Child): void { this.childrenApi.selectChild(child.id); void this.router.navigate(['/profile']); }
  play(child: Child): void {
    this.childrenApi.selectChild(child.id);
    void this.router.navigate(['/home'], { queryParams: { childId: child.id } });
  }

  logout(): void {
    this.auth.logout().subscribe({
      next: () => void this.router.navigate(['/login']),
      error: () => { this.auth.clear(); void this.router.navigate(['/login']); }
    });
  }
}
