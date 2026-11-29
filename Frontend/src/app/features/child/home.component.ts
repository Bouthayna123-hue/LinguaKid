import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ActivatedRoute } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { forkJoin } from 'rxjs';
import { AuthService } from '../../core/services/auth.service';
import { Child } from '../../core/models/child.model';
import { Level } from '../../core/models/level.model';
import { ChildStats } from '../../core/models/stats.model';
import { ChildService } from '../../core/services/child.service';
import { PathService } from '../../core/services/path.service';
import { SessionService } from '../../core/services/session.service';
import { StatsService } from '../../core/services/stats.service';
import { AdventureMapComponent } from './adventure-map/adventure-map.component';

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink, AdventureMapComponent],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss'
})
export class HomeComponent {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly auth = inject(AuthService);
  private readonly children = inject(ChildService);
  private readonly statsApi = inject(StatsService);
  private readonly path = inject(PathService);
  private readonly sessions = inject(SessionService);

  readonly childId = this.resolveChildId();
  child: Child | null = null;
  stats: ChildStats | null = null;
  levels: Level[] = [];
  loading = true;
  starting = false;
  error = '';
  profileOpen = false;

  constructor() {
    if (!this.childId) void this.router.navigate(['/parent']);
    else this.load();
  }

  get currentLevel(): Level | undefined {
    return this.levels.find(level => level.unlocked && !level.completed) ?? this.levels.find(level => level.unlocked);
  }

  load(): void {
    this.loading = true;
    this.error = '';
    forkJoin({
      child: this.children.getChild(this.childId!),
      stats: this.statsApi.getStats(this.childId!),
      levels: this.path.getChildPath(this.childId!)
    }).subscribe({
      next: ({ child, stats, levels }) => {
        this.child = child;
        this.stats = stats;
        this.levels = levels;
        this.loading = false;
      },
      error: (error: HttpErrorResponse) => {
        this.loading = false;
        if (error.status === 401) {
          this.auth.clear();
          void this.router.navigate(['/login']);
        } else if (error.status === 404) {
          this.children.clearSelection();
          void this.router.navigate(['/parent']);
        } else {
          this.error = error.status
            ? `The child map request failed (HTTP ${error.status}). Check the API and try again.`
            : 'The API could not be reached. Make sure it is running at the configured address.';
        }
      }
    });
  }

  private resolveChildId(): number | null {
    const fromUrl = Number(this.route.snapshot.queryParamMap.get('childId'));
    if (Number.isInteger(fromUrl) && fromUrl > 0) {
      this.children.selectChild(fromUrl);
      return fromUrl;
    }
    return this.children.getSelectedChildId();
  }

  onLevelSelected(level: Level): void {
    if (!level.unlocked || this.starting) return;
    this.starting = true;
    this.sessions.startSession({
      childId: this.childId!,
      levelId: level.id,
      gameType: level.gameType,
      language: 'fr'
    }).subscribe({
      next: (session: { id: number }) => {
        this.starting = false;
        void this.router.navigate(['/quiz', `level-${level.id}`], {
          state: {
            themeId: `level-${level.id}`,
            levelId: level.id,
            levelTitle: level.title,
            gameType: level.gameType,
            sessionId: session.id,
            passScore: level.passScore,
            wordCount: level.wordCount
          }
        });
      },
      error: () => {
        this.starting = false;
        this.error = 'This level could not be started.';
      }
    });
  }

  continuePath(): void {
    if (this.currentLevel) this.onLevelSelected(this.currentLevel);
  }

  logout(): void {
    this.auth.logout().subscribe({
      next: () => void this.router.navigate(['/login']),
      error: () => { this.auth.clear(); void this.router.navigate(['/login']); }
    });
  }
}
