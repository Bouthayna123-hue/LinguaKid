import { Injectable, inject } from '@angular/core';
import { MOCK_THEMES } from './mock-data';
import { AdminQuestion } from './admin-models';
import { QuestionsService } from './questions.service';
import { UserService } from './user.service';
import { QuizLanguage, QuizOption, QuizQuestion, QuizResult } from './quiz-models';

@Injectable({ providedIn: 'root' })
export class QuizService {
  private readonly questionsService = inject(QuestionsService);
  private readonly users = inject(UserService);
  private readonly storageKey = 'linguakids-last-result';

  generateQuiz(themeId: string): QuizQuestion[] {
    const pool = this.questionsService.getByTheme(themeId);
    if (pool.length === 0) return [];

    const shuffled = this.shuffle([...pool]).slice(0, 10);
    const languages: QuizLanguage[] = ['fr', 'ar', 'en'];

    return shuffled.map((item, index) => {
      const language = languages[index % 3];
      return this.createQuestion(themeId, item, language, pool);
    });
  }

  private createQuestion(themeId: string, item: AdminQuestion, language: QuizLanguage, pool: AdminQuestion[]): QuizQuestion {
    const sourceLanguage: QuizLanguage = language === 'fr' ? 'en' : language === 'ar' ? 'en' : 'ar';
    const sourceWord = this.wordFor(item, sourceLanguage);
    const questionText = language === 'fr'
      ? `Comment dit-on ${sourceWord} en français ?`
      : language === 'ar'
        ? `كيف نقول ${sourceWord} بالعربية؟`
        : `How do we say ${sourceWord} in English?`;

    const translatedOptions = item.options.map((option, index) => {
      const matching = pool.find(candidate =>
        candidate.frenchWord === option || candidate.arabicWord === option || candidate.englishWord === option
      );
      let text = option;
      if (matching) text = this.wordFor(matching, language);
      else if (option === item.correctAnswer) text = this.wordFor(item, language);
      return { id: `${item.id}-option-${index}`, text };
    });

    const correctIndex = item.options.findIndex(option => option === item.correctAnswer);
    const options = this.shuffle(translatedOptions);
    const correctOptionId = translatedOptions[correctIndex >= 0 ? correctIndex : 0]?.id;

    return {
      id: String(item.id),
      themeId,
      emoji: item.image,
      frenchWord: item.frenchWord,
      arabicWord: item.arabicWord,
      englishWord: item.englishWord,
      questionLanguage: language,
      questionText,
      correctAnswerId: correctOptionId ?? '',
      options
    };
  }

  private wordFor(item: AdminQuestion, language: QuizLanguage): string {
    return language === 'fr' ? item.frenchWord : language === 'ar' ? item.arabicWord : item.englishWord;
  }

  calculateStars(correctAnswers: number): number {
    if (correctAnswers === 0) return 0;
    if (correctAnswers <= 4) return 1;
    if (correctAnswers <= 7) return 2;
    return 3;
  }

  saveResult(result: QuizResult): void {
    const userId = this.users.getCurrentUser()?.id;
    sessionStorage.setItem(`${this.storageKey}-${userId ?? 'guest'}`, JSON.stringify(result));
  }

  getTheme(themeId: string) {
    return MOCK_THEMES.find(theme => theme.id === themeId);
  }

  private shuffle<T>(items: T[]): T[] {
    const result = [...items];
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }
}
