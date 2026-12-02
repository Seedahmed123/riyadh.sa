import { computed, inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, tap, catchError, finalize } from 'rxjs';
import { Router } from '@angular/router';
import { ApiService } from './api.service';
import { User } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private api = inject(ApiService);
  private http = inject(HttpClient);
  private router = inject(Router);

  currentUser = signal<User | null>(null);
  isAuthenticated = computed(() => !!this.currentUser());
  csrfToken = signal<string>('');

  login(username: string, password: string): Observable<User> {
    return this.http
      .post<User>(
        this.api.getFullUrl('/user/login?_format=json'),
        { name: username, pass: password },
        { withCredentials: true }
      )
      .pipe(
        tap((user) => {
          this.currentUser.set(user);
          this.saveUserToStorage(user);
          if (user.csrf_token) {
            this.csrfToken.set(user.csrf_token);
          }
        })
      );
  }

  register(
    mail: string,
    name: string,
    password: string,
    captcha: string,
    lang: string
  ): Observable<any> {
    return this.api.post<any>('/api/UserRegister?_format=json', {
      mail,
      name,
      password,
      captcha,
      lang,
    });
  }

  /** Clears auth state on this device — independent of any HTTP response. */
  private clearLocalAuth(): void {
    this.currentUser.set(null);
    this.csrfToken.set('');
    localStorage.removeItem('currentUser');
  }

  /** Wipe local auth without calling the server. Use as a "force logout"
   *  when the API is unreachable or the user just wants out. */
  forceLogout(): void {
    this.clearLocalAuth();
  }

  logout(): Observable<any> {
    return this.http
      .get<any>(this.api.getFullUrl('/api/UserLogout?_format=json'), {
        withCredentials: true,
      })
      .pipe(
        // Swallow errors — even if the server is unreachable we still want
        // the user logged out locally.
        catchError(() => of(null)),
        // Always clear local auth state, success or failure.
        finalize(() => this.clearLocalAuth())
      );
  }

  /** Drupal's /api/user returns the *anonymous* user (uid "0") when no
   *  session exists, instead of 401-ing. Treat that as logged-out. */
  private static isRealUser(user: User | null | undefined): boolean {
    if (!user) return false;
    const uid = String(user.uid ?? '').trim();
    if (!uid || uid === '0') return false;
    // Roles array, when present, should include something other than 'anonymous'
    if (Array.isArray(user.roles) && user.roles.length > 0) {
      const onlyAnon = user.roles.every(
        (r) => String(r).toLowerCase() === 'anonymous'
      );
      if (onlyAnon) return false;
    }
    return true;
  }

  getCurrentUser(): Observable<User> {
    return this.http
      .get<User>(this.api.getFullUrl('/api/user?_format=json'), {
        withCredentials: true,
      })
      .pipe(
        tap((user) => {
          if (AuthService.isRealUser(user)) {
            this.currentUser.set(user);
            this.saveUserToStorage(user);
            if (user.csrf_token) {
              this.csrfToken.set(user.csrf_token);
            }
          } else {
            // Anonymous response — make sure we don't keep stale data either.
            this.clearLocalAuth();
          }
        })
      );
  }

  resetPassword(mail: string): Observable<any> {
    return this.api.post<any>('/api/ResetPassword?_format=json', { mail });
  }

  resetPasswordConfirm(
    time: string,
    key: string,
    newPassword: string
  ): Observable<any> {
    return this.api.post<any>('/api/ResetPasswordResponse?_format=json', {
      time,
      key,
      new_password: newPassword,
    });
  }

  fetchCsrfToken(): Observable<string> {
    return this.http
      .get<string>(this.api.getFullUrl('/session/token?_format=json'), {
        withCredentials: true,
        responseType: 'text' as 'json',
      })
      .pipe(
        tap((token) => {
          this.csrfToken.set(token);
        })
      );
  }

  loadUserFromStorage(): void {
    const stored = localStorage.getItem('currentUser');
    if (!stored) return;
    try {
      const user: User = JSON.parse(stored);
      if (!AuthService.isRealUser(user)) {
        // Anonymous payload was previously cached — drop it so we don't
        // keep showing a phantom "logged in" state.
        localStorage.removeItem('currentUser');
        return;
      }
      this.currentUser.set(user);
      if (user.csrf_token) {
        this.csrfToken.set(user.csrf_token);
      }
    } catch {
      localStorage.removeItem('currentUser');
    }
  }

  saveUserToStorage(user: User): void {
    localStorage.setItem('currentUser', JSON.stringify(user));
  }
}
