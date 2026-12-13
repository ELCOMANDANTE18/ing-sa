import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import type { Observable } from 'rxjs';
import { map, tap } from 'rxjs';

import { environment } from '../../environments/environment';

import { clearApiCache } from './api-cache';

const TOKEN_KEY = 'kanban-token';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);

  get token(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  login(username: string, password: string): Observable<void> {
    return this.http
      .post<{ id_token: string }>(`${environment.apiUrl}/api/authenticate`, { username, password, rememberMe: true })
      .pipe(
        tap(({ id_token }) => localStorage.setItem(TOKEN_KEY, id_token)),
        map(() => undefined),
      );
  }

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    void clearApiCache();
  }
}
