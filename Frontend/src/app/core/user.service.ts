import { Injectable } from '@angular/core';
import { AdminUser, QuizHistoryEntry, ThemeAnswerRecord, ThemeQuizProgress } from './admin-models';

@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly storageKey = 'linguakids-users';
  readonly users: AdminUser[];

  constructor() {
    const persisted = this.readPersistedUsers();
    this.users = persisted ?? [
      { id: 1, name: 'Adam', firstName: 'Adam', lastName: '', username: 'adam', email: 'adam@linguakids.com', password: '123456', age: 6, avatar: '🧒', role: 'Child', registeredAt: '2026-11-10', status: 'Active', quizHistory: [] },
      { id: 2, name: 'Sara', firstName: 'Sara', lastName: '', username: 'sara', email: 'sara@linguakids.com', password: '123456', age: 6, avatar: '👧', role: 'Child', registeredAt: '2026-11-12', status: 'Active', quizHistory: [] },
      { id: 3, name: 'Youssef', firstName: 'Youssef', lastName: '', username: 'youssef', email: 'youssef@linguakids.com', password: '123456', age: 7, avatar: '👦', role: 'Child', registeredAt: '2026-11-15', status: 'Inactive', quizHistory: [] },
      { id: 4, name: 'Admin', firstName: 'Admin', lastName: '', username: 'admin', email: 'admin@linguakids.com', password: '123456', role: 'Admin', registeredAt: '2026-10-01', status: 'Active', quizHistory: [] }
    ];

    this.users.forEach(user => {
      if (!user.password) user.password = '123456';
      if (!user.firstName) user.firstName = user.name;
      if (!user.username) user.username = user.name.toLowerCase();
      if (!user.avatar) user.avatar = '🧒';
      if (!Array.isArray(user.quizHistory)) user.quizHistory = [];
      if (!user.quizProgress) user.quizProgress = {};
    });
    this.persist();
  }

  findByEmail(email: string): AdminUser | undefined {
    const normalized = email.trim().toLowerCase();
    return this.users.find(user => user.email.toLowerCase() === normalized);
  }

  getById(id: number): AdminUser | undefined { return this.users.find(user => user.id === id); }

  getCurrentUser(): AdminUser | null {
    const id = Number(sessionStorage.getItem('linguakids-user-id'));
    return id ? this.getById(id) ?? null : null;
  }

  register(firstName: string, lastName: string, username: string, email: string, password: string, age?: number): { success: boolean; message: string; user?: AdminUser } {
    const normalized = email.trim().toLowerCase();
    if (this.findByEmail(normalized)) return { success: false, message: 'An account with this email already exists.' };

    const id = Math.max(0, ...this.users.map(user => user.id)) + 1;
    const name = [firstName.trim(), lastName.trim()].filter(Boolean).join(' ');
    const user: AdminUser = {
      id, name, firstName: firstName.trim(), lastName: lastName.trim(),
      username: username.trim() || firstName.trim().toLowerCase(), email: normalized,
      password, age, avatar: '🧒', role: 'Child', registeredAt: new Date().toISOString().slice(0, 10),
      status: 'Active', quizHistory: [], quizProgress: {}
    };
    this.users.push(user);
    this.persist();
    return { success: true, message: `Welcome to LinguaKids, ${firstName.trim()}!`, user };
  }

  getThemeProgress(userId: number, themeId: string): ThemeQuizProgress | null {
    const user = this.getById(userId);
    if (!user) return null;
    return user.quizProgress?.[themeId] ?? null;
  }

  saveThemeProgress(userId: number, progress: ThemeQuizProgress): void {
    const user = this.getById(userId);
    if (!user) return;
    if (!user.quizProgress) user.quizProgress = {};
    user.quizProgress[progress.themeId] = progress;
    this.persist();
  }

  clearThemeProgress(userId: number, themeId: string): void {
    const user = this.getById(userId);
    if (!user?.quizProgress) return;
    delete user.quizProgress[themeId];
    this.persist();
  }

  saveThemeAnswer(userId: number, themeId: string, questionId: string, selectedAnswer: string, correctAnswer: string, isCorrect: boolean): ThemeQuizProgress {
    const user = this.getById(userId);
    if (!user) throw new Error('No authenticated user');
    if (!user.quizProgress) user.quizProgress = {};

    const existing = user.quizProgress[themeId];
    const progress: ThemeQuizProgress = existing ?? {
      sessionId: `session-${Date.now()}-${userId}-${themeId}`,
      userId,
      themeId,
      questionIds: [],
      answers: [],
      score: 0,
      startedAt: Date.now(),
      updatedAt: Date.now(),
      completed: false
    };

    const alreadyAnswered = progress.answers.some(answer => answer.questionId === questionId);
    if (!alreadyAnswered) {
      progress.answers.push({ questionId, selectedAnswer, correctAnswer, isCorrect, answeredAt: Date.now() });
      if (!progress.questionIds.includes(questionId)) progress.questionIds.push(questionId);
      if (isCorrect) progress.score += 10;
    }
    progress.updatedAt = Date.now();
    progress.completed = progress.answers.length >= 10;
    user.quizProgress[themeId] = progress;
    this.persist();
    return progress;
  }

  addQuizResult(userId: number, result: QuizHistoryEntry): void {
    const user = this.getById(userId);
    if (!user) return;
    const duplicate = user.quizHistory.some(entry => entry.quizId === result.quizId);
    if (!duplicate) user.quizHistory.unshift(result);
    this.persist();
  }

  getStatistics(user: AdminUser) {
    const history = user.quizHistory ?? [];
    const totalScore = history.reduce((sum, entry) => sum + entry.score, 0);
    const totalQuizzes = history.length;
    const totalCorrect = history.reduce((sum, entry) => sum + entry.correctAnswers, 0);
    const totalIncorrect = history.reduce((sum, entry) => sum + entry.incorrectAnswers, 0);
    const totalStars = history.reduce((sum, entry) => sum + entry.stars, 0);
    const overallSuccess = totalQuizzes ? Math.round(history.reduce((sum, entry) => sum + entry.percentage, 0) / totalQuizzes) : 0;
    return { totalScore, totalQuizzes, totalCorrect, totalIncorrect, totalStars, overallSuccess };
  }

  persist(): void { localStorage.setItem(this.storageKey, JSON.stringify(this.users)); }

  private readPersistedUsers(): AdminUser[] | null {
    const stored = localStorage.getItem(this.storageKey);
    if (!stored) return null;
    try { const users = JSON.parse(stored) as AdminUser[]; return Array.isArray(users) ? users : null; } catch { return null; }
  }
}
