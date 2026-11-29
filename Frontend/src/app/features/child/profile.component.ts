import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { Child } from '../../core/models/child.model';
import { Level } from '../../core/models/level.model';
import { ChildStats } from '../../core/models/stats.model';
import { ChildService } from '../../core/services/child.service';
import { PathService } from '../../core/services/path.service';
import { StatsService } from '../../core/services/stats.service';

@Component({ standalone: true, imports: [CommonModule, RouterLink], templateUrl: './profile.component.html', styleUrl: './profile.component.scss' })
export class ProfileComponent {
  private readonly router = inject(Router);
  private readonly childrenApi = inject(ChildService);
  private readonly statsApi = inject(StatsService);
  private readonly pathApi = inject(PathService);
  child: Child | null = null;
  stats: ChildStats | null = null;
  levels: Level[] = [];
  loading = true;
  error = '';

  constructor() {
    const id = this.childrenApi.getSelectedChildId();
    if (!id) {
      void this.router.navigate(['/parent']);
      this.loading = false;
      return;
    }
    forkJoin({
      child: this.childrenApi.getChild(id),
      stats: this.statsApi.getStats(id),
      levels: this.pathApi.getChildPath(id)
    }).subscribe({
      next: result => { this.child = result.child; this.stats = result.stats; this.levels = result.levels; this.loading = false; },
      error: () => { this.error = 'Could not load your profile from the API.'; this.loading = false; }
    });
  }

  goHome(): void { void this.router.navigate(['/home']); }
}
