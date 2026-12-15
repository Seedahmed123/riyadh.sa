import { Injectable } from '@angular/core';
import { PreloadingStrategy, Route } from '@angular/router';
import { EMPTY, Observable, defer, mergeMap, shareReplay } from 'rxjs';

/**
 * Fetches the other pages' code in the background — but only once the page the
 * visitor opened has finished loading and the browser is idle.
 *
 * With Angular's PreloadAllModules every page's code (about 80 files) was
 * requested the moment the application started, competing with the first
 * page's own data and pictures. This keeps the benefit (the next page opens at
 * once) without that cost, and skips the background fetch altogether on a slow
 * or data-saving connection, where pages are then fetched when opened.
 */
@Injectable({ providedIn: 'root' })
export class IdlePreloadingStrategy implements PreloadingStrategy {
  /** One shared "the page is loaded and idle" moment for all routes. */
  private readonly idle$ = defer(
    () =>
      new Observable<void>((subscriber) => {
        let timer: ReturnType<typeof setTimeout> | undefined;
        const done = () => {
          subscriber.next();
          subscriber.complete();
        };
        const wait = () => {
          timer = setTimeout(() => {
            const ric = (window as any).requestIdleCallback as
              | ((cb: () => void, opts?: { timeout: number }) => number)
              | undefined;
            if (ric) ric(done, { timeout: 5000 });
            else done();
          }, 3000);
        };
        if (document.readyState === 'complete') wait();
        else window.addEventListener('load', wait, { once: true });
        return () => {
          if (timer) clearTimeout(timer);
          window.removeEventListener('load', wait);
        };
      }),
  ).pipe(shareReplay(1));

  preload(_route: Route, load: () => Observable<unknown>): Observable<unknown> {
    if (!this.connectionAllows()) return EMPTY;
    return this.idle$.pipe(mergeMap(() => load()));
  }

  private connectionAllows(): boolean {
    const connection = (navigator as any).connection as
      | { saveData?: boolean; effectiveType?: string }
      | undefined;
    if (!connection) return true;
    if (connection.saveData) return false;
    return !/(^|-)(2g|3g)$/.test(connection.effectiveType ?? '');
  }
}
