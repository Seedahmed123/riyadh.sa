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

  /** `page` starts at 1 (the API's pages start at 0). */
  search(keys: string, lang: string, page = 1): Observable<SearchResponse> {
    const params = new HttpParams()
      .set('q', keys)
      .set('langcode', lang)
      .set('types', Object.keys(TYPE_KEYS).join(','))
      .set('page', String(Math.max(0, page - 1)))
      .set('per_page', String(ITEMS_PER_PAGE));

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
            body:  stripHtml(item.summary ?? ''),
            type:  TYPE_KEYS[item.type],
            url:   '',
            field_image: item.image ?? '',
            field_tags: [],
            categories: [],
            created: item.created ?? '',
            langcode: item.langcode || lang,
          }));

        const total: number = Number(body.total ?? results.length) || 0;
        return { results, total };
      }),
      catchError(() => of({ results: [], total: 0 }))
    );
  }
}
