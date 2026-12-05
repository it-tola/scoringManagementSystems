import { inject } from '@angular/core';
import {
  HttpErrorResponse,
  HttpHandlerFn,
  HttpInterceptorFn,
  HttpRequest,
} from '@angular/common/http';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable, throwError } from 'rxjs';
import { catchError, filter, finalize, switchMap, take } from 'rxjs/operators';
import Swal from 'sweetalert2';
import { AuthServiceService } from '../services/auth.service';

const PUBLIC_AUTH_PATHS = [
  '/auth/signin',
  '/auth/signup',
  '/auth/signup/verify',
  '/auth/refresh-token',
];

let isRefreshing = false;
const refreshTokenSubject = new BehaviorSubject<string | null>(null);

function isPublicAuthRequest(url: string): boolean {
  return PUBLIC_AUTH_PATHS.some((path) => url.includes(path));
}

function addAuthHeader(req: HttpRequest<unknown>, token: string | null): HttpRequest<unknown> {
  if (!token || isPublicAuthRequest(req.url)) {
    return req.clone({ withCredentials: true });
  }
  return req.clone({
    withCredentials: true,
    setHeaders: {
      Authorization: `Bearer ${token}`,
    },
  });
}

function handle401Error(
  req: HttpRequest<unknown>,
  next: HttpHandlerFn,
  authService: AuthServiceService,
  router: Router
): Observable<any> {
  if (!isRefreshing) {
    isRefreshing = true;
    refreshTokenSubject.next(null);

    return authService.refreshAccessToken().pipe(
      switchMap((newToken) => {
        refreshTokenSubject.next(newToken);
        return next(addAuthHeader(req, newToken));
      }),
      catchError((refreshErr) => {
        authService.clearToken();
        router.navigate(['/login']);
        return throwError(() => refreshErr);
      }),
      finalize(() => {
        isRefreshing = false;
      })
    );
  }

  return refreshTokenSubject.pipe(
    filter((token): token is string => token !== null),
    take(1),
    switchMap((token) => next(addAuthHeader(req, token)))
  );
}

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthServiceService);
  const router = inject(Router);

  const authReq = addAuthHeader(req, authService.getToken());

  return next(authReq).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401 && !isPublicAuthRequest(req.url) && !req.headers.has('X-Refresh-Retried')) {
        const retriedReq = authReq.clone({
          headers: authReq.headers.set('X-Refresh-Retried', 'true'),
        });
        return handle401Error(retriedReq, next, authService, router);
      }

      if (error.status === 403) {
        Swal.fire({
          icon: 'error',
          title: 'Insufficient Permissions',
          text: error.error?.message || 'You do not have permission to perform this action.',
          confirmButtonColor: '#ef4444',
        });
      }

      return throwError(() => error);
    })
  );
};
