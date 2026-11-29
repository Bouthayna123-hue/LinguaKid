import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Category } from '../../core/models/level.model';
import { SaveWord, Word } from '../../core/models/word.model';
import { LevelService } from '../../core/services/level.service';
import { WordService } from '../../core/services/word.service';

@Component({ standalone: true, imports: [CommonModule, FormsModule], templateUrl: './questions-management.component.html', styleUrl: './questions-management.component.scss' })
export class QuestionsManagementComponent {
  private readonly categoriesApi = inject(LevelService);
  private readonly wordsApi = inject(WordService);
  categories: Category[] = [];
  words: Word[] = [];
  draft: SaveWord = this.emptyDraft();
  editingId: number | null = null;
  loading = true;
  saving = false;
  message = '';

  constructor() {
    this.categoriesApi.getCategories().subscribe({
      next: items => { this.categories = items; this.draft.categoryId ||= items[0]?.id ?? 0; },
      error: () => { this.message = 'Could not load categories.'; }
    });
    this.load();
  }

  get categoryGroups(): { category: Category; words: Word[] }[] {
    return this.categories.map(category => ({
      category,
      words: this.words.filter(word => word.categoryId === category.id)
    }));
  }

  get levelQuestionCount(): number { return this.words.filter(word => word.categoryId == null).length; }

  load(): void {
    this.loading = true;
    this.wordsApi.getWords().subscribe({
      next: words => { this.words = words; this.loading = false; },
      error: () => { this.message = 'Could not load vocabulary from the API.'; this.loading = false; }
    });
  }

  categoryName(id: number | undefined): string { return this.categories.find(category => category.id === id)?.name ?? 'Uncategorized'; }

  edit(word: Word): void {
    this.editingId = word.id;
    this.draft = { categoryId: word.categoryId ?? this.categories[0]?.id ?? 0, textFr: word.textFr, textEn: word.textEn, imageUrl: word.imageUrl, difficulty: word.difficulty ?? 1 };
  }

  cancel(): void { this.editingId = null; this.draft = this.emptyDraft(); this.draft.categoryId = this.categories[0]?.id ?? 0; }

  save(): void {
    if (!this.draft.textFr.trim() || !this.draft.textEn.trim() || !this.draft.categoryId || this.saving) return;
    this.saving = true;
    const request = this.editingId === null ? this.wordsApi.create(this.draft) : this.wordsApi.update(this.editingId, this.draft);
    request.subscribe({
      next: () => { this.message = this.editingId === null ? 'Vocabulary word added.' : 'Vocabulary word updated.'; this.cancel(); this.saving = false; this.load(); },
      error: () => { this.message = 'Could not save the word. It may be used by an existing level or answer.'; this.saving = false; }
    });
  }

  remove(word: Word): void {
    if (!window.confirm(`Remove “${word.textEn}”?`)) return;
    this.wordsApi.delete(word.id).subscribe({
      next: () => { this.message = 'Vocabulary word removed.'; this.load(); },
      error: () => { this.message = 'This word is already used by a level or saved answer and cannot be removed.'; }
    });
  }

  private emptyDraft(): SaveWord { return { categoryId: 0, textFr: '', textEn: '', imageUrl: '', difficulty: 1 }; }
}
