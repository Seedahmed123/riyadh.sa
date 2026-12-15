/** @format */

import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';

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

const API_BASE = 'https://api.riyadh.sa/api/Search';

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
const CONTENT_TYPES = ['news', 'about_city_article', 'business_article', 'tourism_article', 'guide'];
export const ITEMS_PER_PAGE = 12;

@Injectable({ providedIn: 'root' })
export class SearchService {
  private http = inject(HttpClient);

  search(keys: string, lang: string, page = 1): Observable<SearchResponse> {
    let params = new HttpParams()
      .set('_format', 'json')
      .set('keys', keys)
      .set('page', String(page))
      .set('items_per_page', String(ITEMS_PER_PAGE))
      .set('langcode', lang);

    CONTENT_TYPES.forEach((type, i) => {
      params = params.set(`f[${i}]`, `type:${type}`);
    });

    return this.http.get<any>(API_BASE, { params }).pipe(
      map(raw => {
        // Actual API shape: { result: { found_rows: N, items: [...] } }
        const resultObj = raw?.result;
        const items: any[] = Array.isArray(resultObj)
          ? resultObj
          : Array.isArray(resultObj?.items)
            ? resultObj.items
            : Array.isArray(raw) ? raw : [];

        const total: number = resultObj?.found_rows
          ?? resultObj?.total
          ?? raw?.total
          ?? items.length;

        const results: SearchResult[] = items.map(item => ({
          nid:   String(item.id ?? item.nid ?? ''),
          link:  item.link ?? '',
          title: item.title ?? '',
          // body is raw HTML — strip tags for the excerpt
          body:  stripHtml(item.body ?? item.field_body ?? ''),
          // type lives in grid_name[0].format (e.g. "about-riyadh") or a direct `type` field
          type:  item.type ?? item.content_type ?? item.grid_name?.[0]?.format ?? '',
          url:   item.url ?? item.path ?? '',
          // image is an array of objects; grab the first url
          field_image: Array.isArray(item.image)
                         ? (item.image[0]?.preview?.medium ?? item.image[0]?.url ?? '')
                         : (item.field_image ?? item.image ?? ''),
          field_tags: (Array.isArray(item.tags) ? item.tags : Array.isArray(item.field_tags) ? item.field_tags : [])
                        .map((t: any) => typeof t === 'string' ? t : (t?.taxonomy_term_name ?? t?.name ?? ''))
                        .filter((t: string) => !!t),
          categories: (Array.isArray(item.category) ? item.category : [])
                        .map((c: any) => typeof c === 'string' ? c : (c?.taxonomy_term_name ?? c?.name ?? ''))
                        .filter((c: string) => !!c),
          created: item.created ?? item.date ?? item.start_date ?? '',
          langcode: item.langcode ?? lang,
        }));

        return { results, total };
      }),
      catchError(() => of({ results: [], total: 0 }))
    );
  }
}
