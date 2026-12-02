import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { environment } from '../../../environments/environment';
import { LangService } from '../services/lang.service';

export const langInterceptor: HttpInterceptorFn = (req, next) => {
  // Skip static files (translation JSON, assets, etc.)
  const isStaticFile = req.url.includes('/sites/default/files/') || req.url.includes('/assets/');
  if (isStaticFile) return next(req);

  const isApiRequest =
    req.url.startsWith(environment.apiUrl) ||
    req.url.startsWith('/api/') ||
    req.url.includes('api.riyadh.sa');

  if (!isApiRequest) return next(req);

  const langService = inject(LangService);
  const lang = langService.lang() || environment.defaultLanguage || 'ar';

  const newReq = req.clone({
    params: req.params.set('langcode', lang),
  });

  return next(newReq);
};
