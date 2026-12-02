import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';

export const csrfInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const token = auth.csrfToken();
  if (token && ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
    req = req.clone({ setHeaders: { 'X-CSRF-Token': token } });
  }
  return next(req);
};
