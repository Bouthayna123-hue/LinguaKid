import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { SaveWord, Word } from '../models/word.model';

@Injectable({ providedIn: 'root' })
export class WordService {
  private readonly apiUrl = `${environment.apiUrl}/words`;
  constructor(private http: HttpClient) {}

  getWords(categoryId?: number): Observable<Word[]> {
    const url = categoryId === undefined ? this.apiUrl : `${this.apiUrl}?categoryId=${categoryId}`;
    return this.http.get<Word[]>(url);
  }

  create(word: SaveWord): Observable<Word> {
    return this.http.post<Word>(this.apiUrl, word);
  }

  update(id: number, word: SaveWord): Observable<Word> {
    return this.http.put<Word>(`${this.apiUrl}/${id}`, word);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
