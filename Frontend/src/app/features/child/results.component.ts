import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { QuizResult } from '../../core/quiz-models';
import { ResultsService } from '../../core/results.service';
import { UserService } from '../../core/user.service';

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './results.component.html',
  styleUrl: './results.component.scss'
})
export class ResultsComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly resultsService = inject(ResultsService);
  private readonly users = inject(UserService);

  result: QuizResult | null = null;
  reviewOpen = false;

  ngOnInit(): void {
    const navigationResult = this.router.getCurrentNavigation()?.extras.state?.['result']
      ?? window.history.state?.['result'] as QuizResult | undefined;
    this.result = navigationResult ?? this.resultsService.getLastResult();
    const currentUserId = this.users.getCurrentUser()?.id;
    if (this.result && this.result.userId !== undefined && this.result.userId !== currentUserId) this.result = null;

    if (!this.result) {
      void this.router.navigate(['/home']);
    }
  }

  get stars(): number[] {
    return [0, 1, 2];
  }

  get celebrationMessage(): string {
    if (!this.result) return '';
    if (this.result.percentage >= 80) return 'Amazing Job! You are a little language champion!';
    if (this.result.percentage >= 50) return 'Bravo! Tu as bien réussi!';
    return 'Good effort! Every try helps you learn!';
  }

  playAgain(): void {
    if (this.result) {
      this.resultsService.clearResult();
      void this.router.navigate(['/quiz', this.result.themeId]);
    }
  }

  chooseAnotherTheme(): void {
    this.resultsService.clearResult();
    void this.router.navigate(['/home']);
  }
}
