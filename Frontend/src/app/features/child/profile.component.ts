import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { MOCK_THEMES } from '../../core/mock-data';
import { UserService } from '../../core/user.service';

@Component({ standalone: true, imports: [CommonModule, FormsModule, RouterLink], templateUrl: './profile.component.html', styleUrl: './profile.component.scss' })
export class ProfileComponent {
  private readonly router = inject(Router);
  private readonly users = inject(UserService);
  readonly user = this.users.getCurrentUser();
  readonly child = {
    firstName: this.user?.firstName ?? this.user?.name ?? 'Learner',
    age: this.user?.age ?? 6,
    avatar: this.user?.avatar ?? '🧒'
  };
  readonly stats = this.user ? this.users.getStatistics(this.user) : { totalScore: 0, totalQuizzes: 0, totalCorrect: 0, totalIncorrect: 0, totalStars: 0, overallSuccess: 0 };
  readonly themes = MOCK_THEMES.map(theme => {
    const entries = this.user?.quizHistory.filter(entry => entry.themeId === theme.id) ?? [];
    const progress = this.user?.quizProgress?.[theme.id];
    return {
      ...theme,
      completed: entries.length,
      bestScore: entries.length ? Math.max(...entries.map(entry => entry.score)) : 0,
      answered: progress?.completed ? 10 : progress?.answers.length ?? 0,
      correct: progress?.answers.filter(answer => answer.isCorrect).length ?? 0,
      incorrect: progress?.answers.filter(answer => !answer.isCorrect).length ?? 0
    };
  });
  readonly history = (this.user?.quizHistory ?? []).map(entry => ({
    theme: entry.themeName,
    icon: MOCK_THEMES.find(theme => theme.id === entry.themeId)?.icon ?? '⭐',
    score: entry.score,
    stars: entry.stars,
    date: new Date(entry.completedAt).toLocaleDateString()
  }));
  editing = false;

  get successPercentage(): number { return this.stats.overallSuccess; }
  saveProfile(): void {
    if (this.user) {
      this.user.firstName = this.child.firstName;
      this.user.name = [this.child.firstName, this.user.lastName ?? ''].filter(Boolean).join(' ');
      this.user.age = this.child.age;
      this.users.persist();
    }
    this.editing = false;
  }
  goHome(): void { void this.router.navigate(['/home']); }
}
