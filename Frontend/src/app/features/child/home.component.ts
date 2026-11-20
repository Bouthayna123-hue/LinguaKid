import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { MOCK_THEMES } from '../../core/mock-data';
import { UserService } from '../../core/user.service';
import { Theme } from '../../core/models';
import { MockAuthService } from '../../core/mock-auth.service';

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss'
})
export class HomeComponent {
  private readonly router = inject(Router);
  private readonly auth = inject(MockAuthService);
  private readonly users = inject(UserService);
  readonly child: {
    firstName: string;
    avatar: string;
    totalPoints: number;
    gamesPlayed: number;
    correctAnswers: number;
  };
  readonly themes = MOCK_THEMES;
  selectedTheme = '';
  profileOpen = false;

  getThemeProgress(themeId: string) {
    const user = this.users.getCurrentUser();
    return user ? this.users.getThemeProgress(user.id, themeId) : null;
  }

  constructor() {
    const user = this.users.getCurrentUser();
    const stats = user ? this.users.getStatistics(user) : { totalScore: 0, totalQuizzes: 0, totalCorrect: 0 };
    this.child = {
      firstName: user?.firstName ?? user?.name ?? 'Learner',
      avatar: user?.avatar ?? '🧒',
      totalPoints: stats.totalScore,
      gamesPlayed: stats.totalQuizzes,
      correctAnswers: stats.totalCorrect
    };
  }

  chooseTheme(theme: Theme): void {
    this.selectedTheme = theme.id;
    this.router.navigate(['/quiz', theme.id], { state: { themeId: theme.id } });
  }

  startPlaying(): void {
    document.getElementById('themes')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  logout(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
