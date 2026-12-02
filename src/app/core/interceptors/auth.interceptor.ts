import { HttpInterceptorFn } from '@angular/common/http';
import { environment } from '../../../environments/environment';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const apiHost = new URL(environment.apiUrl).host;
  const reqHost = req.url.startsWith('http') ? new URL(req.url).host : null;

  if (reqHost === apiHost || req.url.includes(environment.apiUrl)) {
    req = req.clone({ withCredentials: true });
  }

  return next(req);
};
