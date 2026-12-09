import { HttpInterceptorFn } from '@angular/common/http';
import { environment } from '../../../environments/environment';

/**
 * Preview from the CMS: the page is opened as  …?preview=<token>.
 * The token is read once, when the app starts (the router may drop the query later),
 * and passed on with every call to the API. The API then answers with the editor's
 * unsaved item for that one item; without a token nothing here does anything.
 */
function readPreviewToken(): string {
  try {
    const token = new URLSearchParams(window.location.search).get('preview') ?? '';
    return /^[0-9a-f]{32}$/.test(token) ? token : '';
  } catch {
    return '';
  }
}

export const PREVIEW_TOKEN = readPreviewToken();

export const previewInterceptor: HttpInterceptorFn = (req, next) => {
  if (!PREVIEW_TOKEN) return next(req);

  const isApiRequest =
    req.url.startsWith(environment.apiUrl) || req.url.startsWith('/api/');
  if (!isApiRequest) return next(req);

  return next(req.clone({ params: req.params.set('preview', PREVIEW_TOKEN) }));
};