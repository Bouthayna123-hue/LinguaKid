import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Component, inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { catchError, forkJoin, of } from 'rxjs';
import { LevelService } from '../../core/services/level.service';
import { WordService } from '../../core/services/word.service';
import { StatsService } from '../../core/services/stats.service';
import { AdminOverviewStats, AdminParent } from '../../core/models/admin-stats.model';

@Component({ standalone: true, imports: [CommonModule, RouterLink], templateUrl: './admin-dashboard.component.html', styleUrl: './admin-dashboard.component.scss' })
export class AdminDashboardComponent {
  private readonly levelsApi = inject(LevelService);
  private readonly wordsApi = inject(WordService);
  private readonly statsApi = inject(StatsService);
  categories = 0;
  levels = 0;
  words = 0;
  overview: AdminOverviewStats | null = null;
  contentLoading = true;
  statsLoading = true;
  contentError = '';
  statsError = '';
  parents: AdminParent[] = [];
  parentsLoading = true;
  parentsError = '';

  constructor() {
    forkJoin({
      categories: this.levelsApi.getCategories().pipe(catchError(error => { this.noteApiError(error); return of(null); })),
      levels: this.levelsApi.getLevels().pipe(catchError(error => { this.noteApiError(error); return of(null); })),
      words: this.wordsApi.getWords().pipe(catchError(error => { this.noteApiError(error); return of(null); }))
    }).subscribe({
      next: result => {
        if (result.categories) this.categories = result.categories.length;
        if (result.levels) this.levels = result.levels.length;
        if (result.words) this.words = result.words.length;
        if (!result.categories || !result.levels || !result.words)
          this.contentError ||= 'Some content counts could not be loaded. Check that the API is running, then refresh this page.';
        this.contentLoading = false;
      },
    });

    this.statsApi.getAdminOverview().subscribe({
      next: overview => { this.overview = overview; this.statsLoading = false; },
      error: error => { this.statsLoading = false; this.statsError = error instanceof HttpErrorResponse && error.status === 401 ? 'Your admin session expired. Sign in again to load admin data.' : 'Activity statistics could not be loaded. Check that the API is running.'; }
    });

    this.statsApi.getAdminParents().subscribe({
      next: parents => { this.parents = parents; this.parentsLoading = false; },
      error: error => { this.parentsLoading = false; this.parentsError = error instanceof HttpErrorResponse && error.status === 401 ? 'Your admin session expired. Sign in again to view parent accounts.' : 'Parent accounts could not be loaded. Check that the API is running.'; }
    });
  }

  private noteApiError(error: unknown): void {
    if (error instanceof HttpErrorResponse && error.status === 401)
      this.contentError = 'Your admin session expired. Sign in again to load admin data.';
  }
}
