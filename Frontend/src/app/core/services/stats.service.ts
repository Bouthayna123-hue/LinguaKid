import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ChildStats } from '../models/stats.model';
import { AdminOverviewStats, AdminParent } from '../models/admin-stats.model';

@Injectable({ providedIn: 'root' })
export class StatsService {
  constructor(private http: HttpClient) {}

  getStats(childId: number): Observable<ChildStats> {
    return this.http.get<ChildStats>(`${environment.apiUrl}/children/${childId}/stats`);
  }

  getAdminOverview(): Observable<AdminOverviewStats> {
    return this.http.get<AdminOverviewStats>(`${environment.apiUrl}/admin/stats`);
  }

  getAdminParents(): Observable<AdminParent[]> {
    return this.http.get<AdminParent[]>(`${environment.apiUrl}/admin/parents`);
  }
}
