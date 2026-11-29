import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LevelQuestionDraft, LevelSummary, SaveLevel } from '../../core/models/level.model';
import { LevelService } from '../../core/services/level.service';

@Component({ standalone: true, imports: [CommonModule, FormsModule], templateUrl: './path-management.component.html', styleUrl: './path-management.component.scss' })
export class PathManagementComponent {
  private readonly levelsApi = inject(LevelService);
  levels: LevelSummary[] = [];
  gameTypes = ['PictureToWord', 'SayIt', 'Memory'];
  gradeLevels = [1, 2, 3];
  selectedGrade = 1;
  loading = true;
  saving = false;
  message = '';
  editingId: number | null = null;
  draft: SaveLevel = this.emptyDraft();

  constructor() { this.reload(); }

  reload(): void {
    this.loading = true;
    if (this.editingId !== null) this.cancelEdit();
    this.levelsApi.getLevels(this.selectedGrade).subscribe({
      next: levels => { this.levels = levels; this.loading = false; },
      error: () => { this.loading = false; this.message = 'Could not load the path. Check that the API and database are running.'; }
    });
  }

  selectGrade(grade: number): void { this.selectedGrade = grade; this.draft.gradeLevel = grade; this.reload(); }

  addQuestion(): void { this.draft.questions.push(this.emptyQuestion()); }
  removeQuestion(index: number): void {
    if (this.draft.questions.length <= 1) return;
    this.draft.questions.splice(index, 1);
    this.draft.passScore = Math.min(this.draft.passScore, this.draft.questions.length);
  }

  edit(level: LevelSummary): void {
    this.saving = true;
    this.message = `Loading questions for ${level.title}…`;
    this.levelsApi.getLevelWords(level.id).subscribe({
      next: questions => {
        this.editingId = level.id;
        this.draft = {
          title: level.title,
          gradeLevel: level.gradeLevel,
          gameType: level.gameType,
          passScore: level.passScore,
          order: level.order,
          questions: questions.map(question => ({ textFr: question.textFr, textEn: question.textEn, imageUrl: question.imageUrl, difficulty: question.difficulty ?? 1 }))
        };
        if (this.draft.questions.length === 0) this.draft.questions = [this.emptyQuestion()];
        this.saving = false;
        this.message = '';
      },
      error: () => { this.saving = false; this.message = 'Could not load this level’s questions.'; }
    });
  }

  cancelEdit(): void { this.editingId = null; this.draft = this.emptyDraft(); this.message = ''; }

  saveLevel(): void {
    if (!this.draft.title.trim() || !this.draft.questions.length || this.saving) return;
    this.saving = true;
    const isEditing = this.editingId !== null;
    const request = isEditing
      ? this.levelsApi.updateLevel(this.editingId!, this.draft)
      : this.levelsApi.createLevel(this.draft);
    request.subscribe({
      next: () => {
        this.message = isEditing ? 'Level and its questions were updated.' : 'Level and its questions were added to the path.';
        this.cancelEdit();
        this.saving = false;
        this.reload();
      },
      error: error => {
        this.saving = false;
        this.message = typeof error.error === 'string' ? error.error : 'Could not save this level. Check its questions and pass score.';
      }
    });
  }

  move(index: number, direction: -1 | 1): void {
    const target = index + direction;
    if (target < 0 || target >= this.levels.length) return;
    const next = [...this.levels];
    const [item] = next.splice(index, 1);
    next.splice(target, 0, item);
    this.persistOrder(next);
  }

  remove(level: LevelSummary): void {
    if (!window.confirm(`Remove “${level.title}” and its unused questions from the path?`)) return;
    this.levelsApi.deleteLevel(level.id).subscribe({
      next: () => { this.message = 'Level removed.'; this.reload(); },
      error: () => { this.message = 'This level could not be removed.'; }
    });
  }

  private persistOrder(levels: LevelSummary[]): void {
    this.levels = levels;
    this.levelsApi.reorder(this.selectedGrade, levels.map((level, index) => ({ id: level.id, order: index + 1 }))).subscribe({
      next: saved => { this.levels = saved; this.message = 'Path order saved.'; },
      error: () => { this.message = 'The new order could not be saved.'; this.reload(); }
    });
  }

  private emptyQuestion(): LevelQuestionDraft { return { textFr: '', textEn: '', imageUrl: '', difficulty: 1 }; }
  private emptyDraft(): SaveLevel { return { title: '', gradeLevel: this.selectedGrade, gameType: 'PictureToWord', passScore: 1, questions: [this.emptyQuestion()] }; }
}
