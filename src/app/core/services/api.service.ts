import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { PromoSlide } from '../models/promo-slider.model';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);
  readonly baseUrl = environment.apiUrl;

  /**
   * Param values may be a string OR a string[] — for repeated array params
   * like `tags[]=1&tags[]=2`, pass an array and each value will be appended.
   */
  get<T>(path: string, params?: Record<string, string | string[]>): Observable<T> {
    let httpParams = new HttpParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (Array.isArray(value)) {
          const nonEmpty = value.filter(v => v !== '');
          for (const v of nonEmpty) {
            httpParams = httpParams.append(key, v);
          }
        } else if (value !== '') {
          httpParams = httpParams.set(key, value);
        }
      });
    }
    return this.http.get<T>(this.getFullUrl(path), { params: httpParams, withCredentials: true });
  }

  getList<T>(path: string, params?: Record<string, string | string[]>): Observable<T[]> {
    return this.get<unknown>(path, params).pipe(
      map((res) => ApiService.extractItems<T>(res))
    );
  }

  /** Like getList but also surfaces the total-item count when the endpoint
   *  returns metadata fields such as `totalCount`, `total`, or `found_rows`. */
  getListWithTotal<T>(path: string, params?: Record<string, string | string[]>): Observable<{ items: T[]; total: number }> {
    return this.get<unknown>(path, params).pipe(
      map((res) => ({
        items: ApiService.extractItems<T>(res),
        total: ApiService.extractTotal(res),
      }))
    );
  }

  /** Pull a total-item count from various envelope shapes the API may return. */
  static extractTotal(res: unknown): number {
    if (!res || typeof res !== 'object' || Array.isArray(res)) return 0;
    const obj = res as Record<string, unknown>;
    const readNum = (v: unknown): number => {
      if (typeof v === 'number' && v > 0) return v;
      if (typeof v === 'string') { const n = parseInt(v, 10); if (n > 0) return n; }
      return 0;
    };
    // 1. Top-level total keys. `found_rows` is the count matching the request's
    //    own filters (e.g. grid_name), so it's preferred over a grand counter.
    for (const key of ['totalCount', 'total_count', 'total', 'count', 'found_rows']) {
      const n = readNum(obj[key]); if (n) return n;
    }
    // 2. Inside a result envelope (the filtered view count).
    const result = obj['result'];
    if (result && typeof result === 'object' && !Array.isArray(result)) {
      const r = result as Record<string, unknown>;
      for (const key of ['totalCount', 'total_count', 'total', 'count', 'found_rows']) {
        const n = readNum(r[key]); if (n) return n;
      }
    }
    // 3. counters envelope as a fallback — { counters: { total } }. Used only
    //    when no filtered count is present (it may be a grand total across all
    //    categories, which would over-count a filtered list).
    const counters = (obj['counters'] ??
      (result as Record<string, unknown> | undefined)?.['counters']) as
      | Record<string, unknown>
      | undefined;
    if (counters && typeof counters === 'object') {
      const n = readNum(counters['total']); if (n) return n;
    }
    return 0;
  }

  /**
   * Per-category total from a CountedEvents `counters.categories` map, e.g.
   * `{ counters: { total: 63, categories: { "2563": 63 } } }`. Returns 0 when
   * the category isn't present so callers can fall back to the overall total.
   */
  static categoryTotal(res: unknown, categoryId: string): number {
    if (!res || typeof res !== 'object' || !categoryId) return 0;
    const obj = res as Record<string, unknown>;
    const counters = (obj['counters'] ??
      (obj['result'] as Record<string, unknown> | undefined)?.['counters']) as
      | Record<string, unknown>
      | undefined;
    const cats = counters?.['categories'] as Record<string, unknown> | undefined;
    const v = cats?.[categoryId];
    return typeof v === 'number' ? v : Number(v) || 0;
  }

  /**
   * Pull an item array out of the various envelope shapes the Drupal endpoints
   * use across this app:
   *   - plain array:                       [a, b, c]
   *   - standard envelope:                 { result: { items: [...] } }
   *   - flat result array:                 { result: [a, b, c] }
   *   - numeric-keyed object (rare):       { "0": a, "1": b, "totalCount": N }
   * Filters out non-object junk (numbers, booleans) so metadata fields can't
   * sneak in as phantom list items.
   */
  static extractItems<T>(res: unknown): T[] {
    if (Array.isArray(res)) return res as T[];
    if (!res || typeof res !== 'object') return [];

    const obj = res as Record<string, unknown>;

    // Standard envelope: { result: ... }
    const result = obj['result'];
    if (result !== undefined) {
      // result.items array
      if (typeof result === 'object' && result !== null) {
        const items = (result as Record<string, unknown>)['items'];
        if (Array.isArray(items)) return items as T[];
      }
      // result is itself the array
      if (Array.isArray(result)) return result as T[];
      // result is a numeric-keyed map
      if (typeof result === 'object' && result !== null) {
        const numeric = ApiService.numericKeyValues(result as Record<string, unknown>);
        if (numeric.length) return numeric as T[];
      }
    }

    // Top-level numeric-keyed map: { "0": a, "1": b, ... } — extract them
    // in numeric order so values like "totalCount" don't leak in and item[0]
    // doesn't get clobbered by metadata key insertion order.
    const numericTop = ApiService.numericKeyValues(obj);
    if (numericTop.length) return numericTop as T[];

    // Last resort: every object-valued property (skips numbers/strings/bools)
    return Object.values(obj).filter(v => v !== null && typeof v === 'object') as T[];
  }

  private static numericKeyValues(o: Record<string, unknown>): unknown[] {
    return Object.entries(o)
      .filter(([k]) => /^\d+$/.test(k))
      .sort(([a], [b]) => Number(a) - Number(b))
      .map(([, v]) => v);
  }

  static imageUrl(raw: Record<string, any>): string {
    return raw?.['image']?.[0]?.url ?? raw?.['image_preview']?.url ?? '';
  }

  static toMs(seconds: number): string {
    return seconds ? String(seconds * 1000) : '';
  }

  static normCategory(raw: Record<string, any>[] | unknown): string {
    if (!Array.isArray(raw) || !raw[0]) return '';
    const item = raw[0] as Record<string, unknown>;
    return String(item['target_id'] ?? item['tid'] ?? '');
  }

  getPromoSlider(name: string): Observable<PromoSlide[]> {
    return this.get<any>('/api/PromoSlider', { name, '_format': 'json' }).pipe(
      map((res) => res?.result?.item?.slider ?? [])
    );
  }

  post<T>(path: string, body: unknown): Observable<T> {
    return this.http.post<T>(this.getFullUrl(path), body, { withCredentials: true });
  }

  put<T>(path: string, body: unknown): Observable<T> {
    return this.http.put<T>(this.getFullUrl(path), body, { withCredentials: true });
  }

  delete<T>(path: string): Observable<T> {
    return this.http.delete<T>(this.getFullUrl(path), { withCredentials: true });
  }

  getFullUrl(path: string): string {
    const cleanBase = this.baseUrl.replace(/\/$/, '');
    const cleanPath = path.startsWith('/') ? path : `/${path}`;
    return `${cleanBase}${cleanPath}`;
  }
}
