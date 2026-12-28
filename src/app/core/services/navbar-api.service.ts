import { inject, Injectable } from '@angular/core';
import { Observable, forkJoin, of } from 'rxjs';
import { map, catchError, shareReplay } from 'rxjs/operators';
import { ApiService } from './api.service';

export interface NavSubItem {
  label: string;
  route: string;
  queryParams?: Record<string, string>;
}

export interface NavSections {
  talk: NavSubItem[];
  tourism: NavSubItem[];
  culture: NavSubItem[];
  events: NavSubItem[];
  city: NavSubItem[];
}


@Injectable({ providedIn: 'root' })
export class NavbarApiService {
  private api = inject(ApiService);

  // Cache per language so the 5 API calls only fire once per lang switch
  private cache = new Map<string, Observable<NavSections>>();

  getNavSections(lang: string): Observable<NavSections> {
    if (!this.cache.has(lang)) {
      const req$ = forkJoin({
        talk:    of([]),
        tourism: this.fetchSection('TourismSidebar', 'tourism', lang),
        culture: this.fetchSection('ArtCultureSidebar', 'culture', lang),
        events:  this.fetchEvents(lang),
        city:    this.fetchSection('AboutRiyadhSidebar', 'city', lang),
      }).pipe(shareReplay(1));
      this.cache.set(lang, req$);
    }
    return this.cache.get(lang)!;
  }

  /** The art & culture menu's "Book of the Month" entry: by its link, its book icon or its name. */
  private isBookOfTheMonth(raw: any): boolean {
    const link = String(raw?.link ?? '');
    const icon = String(raw?.icon ?? '');
    const name = this.decodeEntities(String(raw?.name ?? raw?.translatable_name ?? ''))
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();
    return (
      /(^|\/)book\/?$/i.test(link) ||
      /^book/i.test(icon) ||
      name === 'كتاب الشهر' ||
      name === 'book of the month'
    );
  }

  /** Decode common HTML entities returned by the API (e.g. &amp; → &) */
  private decodeEntities(str: string): string {
    return str
      .replace(/&amp;/g,  '&')
      .replace(/&lt;/g,   '<')
      .replace(/&gt;/g,   '>')
      .replace(/&quot;/g, '"')
      .replace(/&#039;/g, "'")
      .replace(/&apos;/g, "'");
  }

  /** Generic sidebar API (tourism, culture, city/about-riyadh) */
  private fetchSection(apiName: string, section: string, lang: string): Observable<NavSubItem[]> {
    return this.api.getList<any>(`/api/${apiName}`, { '_format': 'json', langcode: lang }).pipe(
      map(items =>
        items
          .filter((raw: any) => raw.name ?? raw.translatable_name)
          .map((raw: any) => ({
            label: this.decodeEntities(raw.name ?? raw.translatable_name ?? ''),
            route: this.resolveRoute(raw, section),
          } as NavSubItem))
      ),
      catchError(() => of([]))
    );
  }

  /** Events categories → events/{shortname} per category (max 5) */
  private fetchEvents(lang: string): Observable<NavSubItem[]> {
    return this.api.getList<any>('/api/EventsCategories', { '_format': 'json', langcode: lang }).pipe(
      map(items => {
        const sub: NavSubItem[] = [];
        items.slice(0, 5).forEach((raw: any) => {
          const name = raw.taxonomy_term_name ?? raw.name;
          if (raw.shortname && name) {
            // 'c/' prefix avoids colliding with the events/:id detail route.
            sub.push({ label: this.decodeEntities(name), route: `events/c/${raw.shortname}` });
          }
        });
        return sub;
      }),
      catchError(() => of([]))
    );
  }

  /**
   * Build a relative route from sidebar item.
   * - If grid_name present: /{section}/l/{grid_name}  (old-app pattern)
   * - Otherwise: use link field, strip optional /ar/ or /en/ prefix
   *   and drop any "item/" segment (it isn't part of the app route and
   *   would otherwise leak into the breadcrumb trail).
   */
  private resolveRoute(raw: any, section: string): string {
    // "Book of the Month" always opens its own page, which shows the book that is PUBLISHED now.
    // In the CMS this entry's link used to be changed by hand every month to point at one article
    // (/culture/article/14866): whatever is stored there is not followed any more.
    if (section === 'culture' && this.isBookOfTheMonth(raw)) {
      return 'culture/book';
    }
    if (raw.grid_name) {
      return `${section}/l/${raw.grid_name}`;
    }
    const link: string = raw.link ?? '';
    const clean = link
      .replace(/^\/(ar|en)\//, '')
      .replace(/^\//, '')
      .replace(/(^|\/)item\//, '$1');
    return clean || section;
  }
}
