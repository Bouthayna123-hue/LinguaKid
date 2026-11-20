import { Injectable } from '@angular/core';
import { AdminQuestion } from './admin-models';
import { MOCK_QUIZ_ITEMS } from './mock-questions';

@Injectable({ providedIn: 'root' })
export class QuestionsService {
  private readonly storageKey = 'linguakids-questions';
  readonly questions: AdminQuestion[];

  constructor() {
    const persisted = this.readPersisted();
    this.questions = persisted ?? this.createInitialQuestions();
    if (!persisted) this.persist();
  }

  getAll(): AdminQuestion[] {
    return this.questions;
  }

  getByTheme(themeId: string): AdminQuestion[] {
    return this.questions.filter(question => question.themeId === themeId);
  }

  add(question: AdminQuestion): AdminQuestion {
    const id = question.id || this.nextId();
    const created = { ...question, id, options: [...question.options] };
    this.questions.push(created);
    this.persist();
    return created;
  }

  update(question: AdminQuestion): void {
    const index = this.questions.findIndex(existing => existing.id === question.id);
    if (index >= 0) {
      this.questions[index] = { ...question, options: [...question.options] };
      this.persist();
    }
  }

  delete(id: number): void {
    const index = this.questions.findIndex(question => question.id === id);
    if (index >= 0) {
      this.questions.splice(index, 1);
      this.persist();
    }
  }

  persist(): void {
    localStorage.setItem(this.storageKey, JSON.stringify(this.questions));
  }

  private nextId(): number {
    return Math.max(0, ...this.questions.map(question => question.id)) + 1;
  }

  private readPersisted(): AdminQuestion[] | null {
    const stored = localStorage.getItem(this.storageKey);
    if (!stored) return null;
    try {
      const questions = JSON.parse(stored) as AdminQuestion[];
      return Array.isArray(questions) ? questions : null;
    } catch {
      return null;
    }
  }

  private createInitialQuestions(): AdminQuestion[] {
    const result: AdminQuestion[] = [];
    let id = 1;
    Object.entries(MOCK_QUIZ_ITEMS).forEach(([themeId, items]) => {
      items.forEach((item, itemIndex) => {
        const otherItems = items.filter(candidate => candidate.id !== item.id);
        const wrongOne = otherItems[itemIndex % otherItems.length]?.frenchWord ?? '—';
        const wrongTwo = otherItems[(itemIndex + 1) % otherItems.length]?.frenchWord ?? '—';
        const options = [item.frenchWord, wrongOne, wrongTwo].filter((option, index, all) => all.indexOf(option) === index);
        while (options.length < 3) options.push(`Option ${options.length + 1}`);
        result.push({
          id: id++, themeId, image: item.emoji,
          frenchWord: item.frenchWord, arabicWord: item.arabicWord, englishWord: item.englishWord,
          questionLanguage: 'fr', targetLanguage: 'fr', options, correctAnswer: item.frenchWord
        });
      });
    });
    return result;
  }
}
