import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Child, CreateChild } from '../models/child.model';

@Injectable({ providedIn: 'root' })
export class ChildService {
  private readonly apiUrl = `${environment.apiUrl}/children`;
  private readonly selectedKey = 'kidsgames-selected-child';

  constructor(private http: HttpClient) {}

  getChild(childId: number): Observable<Child> {
    return this.http.get<Child>(`${this.apiUrl}/${childId}`);
  }

  getChildren(): Observable<Child[]> {
    return this.http.get<Child[]>(this.apiUrl);
  }

  createChild(child: CreateChild): Observable<Child> {
    return this.http.post<Child>(this.apiUrl, child);
  }

  selectChild(childId: number): void { sessionStorage.setItem(this.selectedKey, String(childId)); }
  clearSelection(): void { sessionStorage.removeItem(this.selectedKey); }
  getSelectedChildId(): number | null {
    const id = Number(sessionStorage.getItem(this.selectedKey));
    return Number.isInteger(id) && id > 0 ? id : null;
  }
}
