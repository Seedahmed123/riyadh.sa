import { inject, Injectable } from '@angular/core';
import { Observable, forkJoin, of } from 'rxjs';
import { map, catchError, shareReplay, switchMap } from 'rxjs/operators';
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
      switchMap(items => {
        const entries = items.filter((raw: any) => raw.name ?? raw.translatable_name);
        const subs = entries.map((raw: any) => ({
          label: this.decodeEntities(raw.name ?? raw.translatable_name ?? ''),
          route: this.resolveRoute(raw, section),
        } as NavSubItem));

        // "Book of the Month" opens the book that is PUBLISHED now — not the one article its link
        // in the CMS was last pointed at by hand.
        const at = section === 'culture' ? entries.findIndex((raw: any) => this.isBookOfTheMonth(raw)) : -1;
        if (at < 0) return of(subs);
        return this.publishedBookRoute(subs[at].label, lang).pipe(
          map(route => {
            if (route) subs[at] = { ...subs[at], route };
            return subs;
          }),
        );
      }),
      catchError(() => of([]))
    );
  }

  /** The art & culture menu's "Book of the Month" entry: by its book icon or its name. */
  private isBookOfTheMonth(raw: any): boolean {
    const icon = String(raw?.icon ?? '');
    const name = this.decodeEntities(String(raw?.name ?? raw?.translatable_name ?? ''))
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();
    return /^book/i.test(icon) || name === 'كتاب الشهر' || name === 'book of the month';
  }

  /**
   * The address of the Book of the Month: the newest PUBLISHED art & culture article whose section
   * ("Grid name") is the Book of the Month. The API lists published articles only, newest first, so
   * publishing another book — and unpublishing the old one — changes what the menu opens.
   * The section is asked for by the entry's own name, then by its Arabic / English name and "book"
   * (whichever term the editor picked). '' when no book is published: the entry keeps its CMS link.
   */
  private publishedBookRoute(entryName: string, lang: string): Observable<string> {
    const all = [entryName.trim(), 'كتاب الشهر', 'Book of the Month', 'book'].filter(n => n.length > 0);
    const names = all.filter((n, i) => all.findIndex(x => x.toLowerCase() === n.toLowerCase()) === i);

    const first = (rest: string[]): Observable<string> => {
      if (rest.length === 0) return of('');
      return this.api
        .getList<any>('/api/ArtCultureArticles', {
          '_format': 'json',
          langcode: lang,
          items_per_page: '1',
          grid_name: rest[0],
        })
        .pipe(
          catchError(() => of([] as any[])),
          switchMap(books => {
            const book = books[0];
            const address = book ? String(book.link || book.id || book.nid || '') : '';
            return address ? of(`culture/article/${address}`) : first(rest.slice(1));
          }),
        );
    };
    return first(names);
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
