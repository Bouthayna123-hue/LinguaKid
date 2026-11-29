import { Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Observable } from "rxjs";
import { environment } from "../../../environments/environment";
import { Level } from "../models/level.model";

@Injectable({
  providedIn: "root",
})
export class PathService {
  private apiUrl = `${environment.apiUrl}/path`;

  constructor(private http: HttpClient) {}

  getChildPath(childId: number): Observable<Level[]> {
    return this.http.get<Level[]>(`${this.apiUrl}/${childId}`);
  }

  getCurrentLevel(childId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/${childId}/current`);
  }
}
