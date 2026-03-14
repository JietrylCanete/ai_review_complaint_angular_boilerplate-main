import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '@environments/environment';

@Injectable({ providedIn: 'root' })
export class AIService {
    constructor(private http: HttpClient) {}

    generateResponse(message: string, category: string) {
        return this.http.post<{ response: string }>(
            `${environment.apiUrl}/ai/generate`,
            { message, category }
        );
    }
}