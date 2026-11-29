import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { QuizResult } from '../../core/quiz-models';

@Component({ standalone: true, imports: [CommonModule, RouterLink], templateUrl: './results.component.html', styleUrl: './results.component.scss' })
export class ResultsComponent implements OnInit {
  private readonly router = inject(Router);
  result: QuizResult | null = null;
  reviewOpen = false;

  ngOnInit(): void {
    this.result = this.router.getCurrentNavigation()?.extras.state?.['result']
      ?? window.history.state?.['result'] as QuizResult | undefined
      ?? null;
    if (!this.result?.levelId) void this.router.navigate(['/home']);
  }

  get stars(): number[] { return [0, 1, 2]; }

  get celebrationMessage(): string {
    if (!this.result) return '';
    if (this.result.percentage >= 80) return 'Amazing job! You are a little language champion!';
    if (this.result.percentage >= 50) return 'Bravo! You are making progress!';
    return 'Good effort! Every try helps you learn!';
  }

  playAgain(): void { void this.router.navigate(['/home']); }
  chooseAnotherTheme(): void { void this.router.navigate(['/home']); }
}
