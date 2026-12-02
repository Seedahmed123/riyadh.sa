import { Injectable, signal } from '@angular/core';

/**
 * Single source of truth for the active UI language.
 * Updated by RootLayoutComponent when the :lang route param changes.
 * All page components read from here instead of reading
 * document.documentElement.lang (which is evaluated only once at construction).
 */
@Injectable({ providedIn: 'root' })
export class LangService {
  private readonly _lang = signal<string>(
    document.documentElement.lang?.split('-')[0] || 'ar'
  );

  /** Read-only signal – inject and call lang() in templates / effects */
  readonly lang = this._lang.asReadonly();

  setLang(lang: string): void {
    this._lang.set(lang);
  }
}
