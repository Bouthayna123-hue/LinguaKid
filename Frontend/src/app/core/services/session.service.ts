import { Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Observable } from "rxjs";
import { environment } from "../../../environments/environment";

@Injectable({
  providedIn: "root",
})
export class SessionService {
  private apiUrl = `${environment.apiUrl}/sessions`;

  constructor(private http: HttpClient) {}

  startSession(data: {
    childId: number;
    levelId: number;
    gameType: string;
    language: string;
  }): Observable<any> {
    return this.http.post(this.apiUrl, data);
  }

  submitAttempt(
    sessionId: number,
    data: {
      wordId: number;
      isCorrect: boolean;
      spokenText?: string;
    },
  ): Observable<any> {
    return this.http.post(`${this.apiUrl}/${sessionId}/attempts`, data);
  }

  finishSession(sessionId: number): Observable<any> {
    return this.http.post(`${this.apiUrl}/${sessionId}/finish`, {});
  }
}
