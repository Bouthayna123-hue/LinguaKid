import { inject, Injectable } from '@angular/core';
import { UserService } from './user.service';
import { QuizResult } from './quiz-models';

@Injectable({ providedIn: 'root' })
export class ResultsService {
  private readonly users = inject(UserService);
  private readonly storageKey = 'linguakids-last-result';

  getLastResult(): QuizResult | null {
    const userId = this.users.getCurrentUser()?.id;
    const stored = sessionStorage.getItem(`${this.storageKey}-${userId ?? 'guest'}`);
    if (!stored) return null;

    try {
      const result = JSON.parse(stored) as Partial<QuizResult>;
      if (
        typeof result.themeId !== 'string' ||
        typeof result.themeName !== 'string' ||
        typeof result.score !== 'number' ||
        typeof result.correctAnswers !== 'number' ||
        typeof result.incorrectAnswers !== 'number' ||
        typeof result.percentage !== 'number' ||
        typeof result.stars !== 'number' ||
        !Array.isArray(result.answers)
      ) {
        this.clearResult();
        return null;
      }
      return result as QuizResult;
    } catch {
      this.clearResult();
      return null;
    }
  }

  clearResult(): void {
    const userId = this.users.getCurrentUser()?.id;
    sessionStorage.removeItem(`${this.storageKey}-${userId ?? 'guest'}`);
  }
}
