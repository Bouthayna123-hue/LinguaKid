import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Category } from '../../core/models/level.model';
import { LevelService } from '../../core/services/level.service';

@Component({ standalone: true, imports: [CommonModule, FormsModule], templateUrl: './themes-management.component.html', styleUrl: './themes-management.component.scss' })
export class ThemesManagementComponent {
  private readonly api = inject(LevelService);
  categories: Category[] = [];
  name = '';
  editingId: number | null = null;
  loading = true;
  saving = false;
  message = '';

  constructor() { this.load(); }

  load(): void {
    this.loading = true;
    this.api.getCategories().subscribe({
      next: items => { this.categories = items; this.loading = false; },
      error: () => { this.message = 'Could not load categories from the API.'; this.loading = false; }
    });
  }

  edit(category: Category): void { this.editingId = category.id; this.name = category.name; }
  cancel(): void { this.editingId = null; this.name = ''; }

  save(): void {
    const trimmed = this.name.trim();
    if (!trimmed || this.saving) return;
    this.saving = true;
    const request = this.editingId === null
      ? this.api.createCategory({ name: trimmed })
      : this.api.updateCategory(this.editingId, { name: trimmed });
    request.subscribe({
      next: () => { this.message = this.editingId === null ? 'Category added.' : 'Category updated.'; this.cancel(); this.saving = false; this.load(); },
      error: error => { this.message = error.status === 409 ? 'That category already exists or is in use.' : 'Could not save the category.'; this.saving = false; }
    });
  }

  remove(category: Category): void {
    if (!window.confirm(`Remove category “${category.name}”?`)) return;
    this.api.deleteCategory(category.id).subscribe({
      next: () => { this.message = 'Category removed.'; this.load(); },
      error: () => { this.message = 'A category used by a level or vocabulary word cannot be removed.'; }
    });
  }
}
