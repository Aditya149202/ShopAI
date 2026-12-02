import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import {
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  User,
} from '../models/user.model';
import { environment } from '../../../environments/environment';

const TOKEN_STORAGE_KEY = 'shopai_access_token';
const USER_STORAGE_KEY = 'shopai_user';

function isUser(value: unknown): value is User {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate['id'] === 'number' &&
    typeof candidate['name'] === 'string' &&
    typeof candidate['email'] === 'string' &&
    typeof candidate['created_at'] === 'string'
  );
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly tokenSubject = new BehaviorSubject<string | null>(
    localStorage.getItem(TOKEN_STORAGE_KEY),
  );
  private readonly userSubject = new BehaviorSubject<User | null>(
    this.readStoredUser(),
  );

  readonly token$ = this.tokenSubject.asObservable();
  readonly user$ = this.userSubject.asObservable();

  constructor(private readonly http: HttpClient) {}

  get token(): string | null {
    return this.tokenSubject.value;
  }

  get currentUser(): User | null {
    return this.userSubject.value;
  }

  register(request: RegisterRequest): Observable<User> {
    return this.http.post<User>(
      `${environment.apiUrl}/auth/register`,
      request,
    );
  }

  login(request: LoginRequest): Observable<LoginResponse> {
    return this.http
      .post<LoginResponse>(`${environment.apiUrl}/auth/login`, request)
      .pipe(
        tap((response) => {
          localStorage.setItem(TOKEN_STORAGE_KEY, response.access_token);
          localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(response.user));
          this.tokenSubject.next(response.access_token);
          this.userSubject.next(response.user);
        }),
      );
  }

  logout(): void {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
    this.tokenSubject.next(null);
    this.userSubject.next(null);
  }

  private readStoredUser(): User | null {
    const storedUser = localStorage.getItem(USER_STORAGE_KEY);
    if (!storedUser) {
      return null;
    }

    try {
      const user: unknown = JSON.parse(storedUser);
      if (isUser(user)) {
        return user;
      }
    } catch (error: unknown) {
      if (!(error instanceof SyntaxError)) {
        throw error;
      }
    }

    localStorage.removeItem(USER_STORAGE_KEY);
    return null;
  }
}
