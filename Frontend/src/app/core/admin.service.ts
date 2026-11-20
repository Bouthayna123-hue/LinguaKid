import { Injectable } from '@angular/core';
import { MOCK_THEMES } from './mock-data';
import { MOCK_QUIZ_ITEMS } from './mock-questions';
import { AdminQuestion, AdminTheme } from './admin-models';
import { UserService } from './user.service';
import { QuestionsService } from './questions.service';
import { inject } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class AdminService {
  private readonly userService = inject(UserService);
  private readonly questionsService = inject(QuestionsService);
  readonly users = this.userService.users;

  themes: AdminTheme[] = MOCK_THEMES.map(theme => ({
    id: theme.id,
    name: theme.name,
    icon: theme.icon,
    description: theme.description,
    questionCount: MOCK_QUIZ_ITEMS[theme.id]?.length ?? 10,
    status: 'Active'
  }));

  readonly questions: AdminQuestion[] = this.questionsService.questions;

  constructor() {
    this.recalculateThemeQuestionCounts();
  }

  getQuestionCount(themeId: string): number {
    return this.questions.filter(question => question.themeId === themeId).length;
  }

  recalculateThemeQuestionCounts(): void {
    this.themes.forEach(theme => {
      theme.questionCount = this.getQuestionCount(theme.id);
    });
  }
}
