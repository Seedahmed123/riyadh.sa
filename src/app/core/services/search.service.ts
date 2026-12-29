/** @format */

import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

export interface SearchResult {
  nid: string;
  /** The item's readable link (used in its address instead of the number). */
  link: string;
  title: string;
  body: string;
  type: string;
  url: string;
  field_image: string;
  field_tags: string[];
  categories: string[];
  created: string | number;
  langcode: string;
}

export interface SearchResponse {
  results: SearchResult[];
  total: number;
  /** The number of results per type key (news, event…), without the type filter. Empty when the API sends none. */
  facets: Record<string, number>;
  /** The words the API searched for (normalized) — what the page highlights. */
  words: string[];
}

/** How the results are ordered. */
export type SearchSort = 'relevance' | 'newest' | 'oldest';

/** What narrows a search, besides the words. */
export interface SearchOptions {
  /** One type key (news, event…); '' or undefined = every type. */
  type?: string;
  sort?: SearchSort;
  /** Only items dated on or after this moment (Unix seconds). */
  from?: number;
  /** Only items dated on or before this moment (Unix seconds). */
  to?: number;
  /** Also ask for the number of results per type (the search page does, with its first page). */
  facets?: boolean;
}

// The site's own search (this application's API), not the previous site's.
const SEARCH_URL = `${environment.apiUrl}/api/search`;

/**
 * The content types the search looks in (as the API names them) and the key the search page
 * and the header use for each — its label, icon and the address of its pages.
 */
const TYPE_KEYS: Record<string, string> = {
  News: 'news',
  Event: 'event',
  AboutCityArticle: 'about_city_article',
  TourismArticle: 'tourism_article',
  ArtCultureArticle: 'art_culture_article',
  Guide: 'guide',
  Project: 'project',
  Post: 'post',
};

/** The API's name of each type key (the reverse of TYPE_KEYS). */
const TYPE_NAMES: Record<string, string> = Object.fromEntries(
  Object.entries(TYPE_KEYS).map(([name, key]) => [key, name]),
);

/** The type keys the search covers, in the order the page lists them. */
export const SEARCH_TYPE_KEYS: string[] = Object.values(TYPE_KEYS);

/** Remove HTML tags and decode basic entities for use as plain-text excerpts. */
function stripHtml(html: string): string {
  return html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/\s{2,}/g, ' ')
    .trim();
}
export const ITEMS_PER_PAGE = 12;

@Injectable({ providedIn: 'root' })
export class SearchService {
  private http = inject(HttpClient);

  /**
   * `page` starts at 1 (the API's pages start at 0).
   *
   * The API looks for every word of `keys` in the title AND the written content of the pages.
   * The type, the dates and the order are applied by the API, so the total and "load more"
   * are those of the filtered list.
   */
  search(keys: string, lang: string, page = 1, options: SearchOptions = {}): Observable<SearchResponse> {
    const sort = options.sort ?? 'relevance';
    let params = new HttpParams()
      .set('q', keys)
      .set('langcode', lang)
      .set('types', Object.keys(TYPE_KEYS).join(','))
      .set('sort', sort === 'relevance' ? 'relevance' : 'date')
      .set('order', sort === 'oldest' ? 'asc' : 'desc')
      .set('page', String(Math.max(0, page - 1)))
      .set('per_page', String(ITEMS_PER_PAGE));
    const apiType = TYPE_NAMES[options.type ?? ''];
    if (apiType) params = params.set('type', apiType);
    if (options.from) params = params.set('from', String(options.from));
    if (options.to) params = params.set('to', String(options.to));
    if (options.facets) params = params.set('facets', 'true');

    return this.http.get<any>(SEARCH_URL, { params, withCredentials: true }).pipe(
      map(raw => {
        // API shape: { total, page, per_page, count, results: [...] }
        const body = raw?.result ?? raw ?? {};
        const items: any[] = Array.isArray(body.results)
          ? body.results
          : Array.isArray(body.items) ? body.items : [];

        const results: SearchResult[] = items
          .filter(item => TYPE_KEYS[item?.type] !== undefined)
          .map(item => ({
            nid:   item.id ? String(item.id) : '',
            link:  item.link ?? '',
            title: item.title ?? '',
            // the piece of the page's text where the words were found; its summary otherwise
            body:  stripHtml(item.snippet || item.summary || ''),
            type:  TYPE_KEYS[item.type],
            url:   '',
            field_image: item.image ?? '',
            field_tags: [],
            categories: [],
            created: item.created ?? '',
            langcode: item.langcode || lang,
          }));

        const total: number = Number(body.total ?? results.length) || 0;
        const facets: Record<string, number> = {};
        for (const [name, count] of Object.entries(body.facets ?? {})) {
          const key = TYPE_KEYS[name];
          if (key) facets[key] = Number(count) || 0;
        }
        const words: string[] = Array.isArray(body.words) ? body.words.map(String) : [];
        return { results, total, facets, words };
      }),
      catchError(() => of({ results: [], total: 0, facets: {}, words: [] }))
    );
  }
}
