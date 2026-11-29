import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Category, LevelSummary, SaveCategory, SaveLevel } from '../models/level.model';
import { Word } from '../models/word.model';

@Injectable({ providedIn: 'root' })
export class LevelService {
  private readonly apiUrl = `${environment.apiUrl}/levels`;

  constructor(private http: HttpClient) {}

  getLevels(gradeLevel?: number): Observable<LevelSummary[]> {
    const params = gradeLevel === undefined ? undefined : { gradeLevel };
    return this.http.get<LevelSummary[]>(this.apiUrl, { params });
  }

  getLevel(levelId: number): Observable<LevelSummary> {
    return this.http.get<LevelSummary>(`${this.apiUrl}/${levelId}`);
  }

  getLevelWords(levelId: number): Observable<Word[]> {
    return this.http.get<Word[]>(`${this.apiUrl}/${levelId}/words`);
  }

  getCategories(): Observable<Category[]> {
    return this.http.get<Category[]>(`${environment.apiUrl}/categories`);
  }

  createCategory(category: SaveCategory): Observable<Category> {
    return this.http.post<Category>(`${environment.apiUrl}/categories`, category);
  }

  updateCategory(id: number, category: SaveCategory): Observable<Category> {
    return this.http.put<Category>(`${environment.apiUrl}/categories/${id}`, category);
  }

  deleteCategory(id: number): Observable<void> {
    return this.http.delete<void>(`${environment.apiUrl}/categories/${id}`);
  }

  createLevel(level: SaveLevel): Observable<LevelSummary> {
    return this.http.post<LevelSummary>(this.apiUrl, level);
  }

  updateLevel(levelId: number, level: SaveLevel): Observable<LevelSummary> {
    return this.http.put<LevelSummary>(`${this.apiUrl}/${levelId}`, level);
  }

  deleteLevel(levelId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${levelId}`);
  }

  reorder(gradeLevel: number, items: { id: number; order: number }[]): Observable<LevelSummary[]> {
    return this.http.put<LevelSummary[]>(`${this.apiUrl}/reorder?gradeLevel=${gradeLevel}`, items);
  }
}
