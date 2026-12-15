import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { TranslateLoader } from '@ngx-translate/core';
import { Observable, forkJoin, of, shareReplay } from 'rxjs';
import { catchError, map, timeout } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class RemoteTranslateLoader implements TranslateLoader {
  private http = inject(HttpClient);

  /**
   * Single shared fetch — cached for the lifetime of the app.
   * The address follows environment.apiUrl, so the API address is set in ONE place
   * (src/environments/environment*.ts) and this file is never edited for a deployment.
   */
  private remote$ = this.http
    .get<Record<string, Record<string, string>>>(
      `${environment.apiUrl.replace(/\/+$/, '')}/media/sites/default/files/translation.json`
    )
    .pipe(
      // The application waits for its texts before it draws. The texts bundled with
      // the build are enough to start: do not wait long for the ones the CMS adds.
      timeout(4000),
      catchError(() => of({} as Record<string, Record<string, string>>)),
      shareReplay(1)
    );

  getTranslation(lang: string): Observable<Record<string, unknown>> {
    return forkJoin({
      remote: this.remote$,
      local: this.http
        .get<Record<string, unknown>>(`assets/i18n/${lang}.json`)
        .pipe(catchError(() => of({} as Record<string, unknown>))),
    }).pipe(
      map(({ remote, local }) => {
        const flat = remote[lang] ?? {};
        const nested = this.flatToNested(flat);
        // Local provides app-specific keys (login, register, header…)
        // Remote provides CMS-managed content (tabbar, nav, stamps…)
        // Strategy: local as base, remote overlays on top (type-safe)
        return this.deepMerge(local, nested);
      })
    );
  }

  /**
   * Convert flat keys with bracket / dot notation to a nested object.
   *   "tabbar[0]"                 → { tabbar: { "0": "…" } }
   *   "digital_stamp.how_to_verify" → { digital_stamp: { how_to_verify: "…" } }
   */
  private flatToNested(flat: Record<string, string>): Record<string, unknown> {
    const result: Record<string, unknown> = {};
    for (const [rawKey, value] of Object.entries(flat)) {
      // Normalise bracket notation → dot notation
      const key = rawKey.replace(/\[(\w+)\]/g, '.$1');
      const parts = key.split('.');
      let node = result as Record<string, unknown>;
      for (let i = 0; i < parts.length - 1; i++) {
        const part = parts[i];
        if (!node[part] || typeof node[part] !== 'object' || Array.isArray(node[part])) {
          node[part] = {} as Record<string, unknown>;
        }
        node = node[part] as Record<string, unknown>;
      }
      node[parts[parts.length - 1]] = value;
    }
    return result;
  }

  /**
   * Deep-merge `override` into `base`.
   * - Both objects  → recurse
   * - Type mismatch → keep `base` (prevents remote from replacing a string with an object)
   * - Same type     → override wins (remote content takes precedence over fixed local strings)
   */
  private deepMerge(
    base: Record<string, unknown>,
    override: Record<string, unknown>
  ): Record<string, unknown> {
    const result: Record<string, unknown> = { ...base };
    for (const [key, overVal] of Object.entries(override)) {
      const baseVal = result[key];
      const bothObjects =
        overVal !== null &&
        typeof overVal === 'object' &&
        !Array.isArray(overVal) &&
        baseVal !== null &&
        typeof baseVal === 'object' &&
        !Array.isArray(baseVal);

      if (bothObjects) {
        result[key] = this.deepMerge(
          baseVal as Record<string, unknown>,
          overVal as Record<string, unknown>
        );
      } else if (baseVal !== undefined && typeof baseVal !== typeof overVal) {
        // Type mismatch — keep base to avoid breaking the template
        result[key] = baseVal;
      } else {
        result[key] = overVal;
      }
    }
    return result;
  }
}
