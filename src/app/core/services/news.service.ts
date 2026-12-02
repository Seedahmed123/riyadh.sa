import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiService } from './api.service';
import { NewsItem, NewsCategory, ArticleComment } from '../models/news.model';

/** Maps a top-level section to its dedicated articles API endpoint.
 *  Mirrors the old project's ArticleApiHandlers map. */
export const SECTION_ARTICLE_API: Record<string, string> = {
  city:    'AboutRiyadhArticles',
  tourism: 'TourismArticles',
  culture: 'ArtCultureArticles',
};

@Injectable({ providedIn: 'root' })
export class NewsService {
  private api = inject(ApiService);

  getNews(params?: {
    category?: string;
    page?: number;
    items?: number;
    lang?: string;
    displayOnMainPage?: boolean;
    sortOrder?: string;
    sortBy?: string;
  }): Observable<NewsItem[]> {
    return this.getNewsWithTotal(params).pipe(map(r => r.items));
  }

  getNewsWithTotal(params?: {
    category?: string;
    page?: number;
    items?: number;
    lang?: string;
    displayOnMainPage?: boolean;
    sortOrder?: string;
    sortBy?: string;
  }): Observable<{ items: NewsItem[]; total: number }> {
    const queryParams: Record<string, string> = { '_format': 'json' };
    if (params?.category) queryParams['category'] = params.category;
    if (params?.page !== undefined) queryParams['page'] = String(params.page);
    if (params?.items !== undefined) queryParams['items_per_page'] = String(params.items);
    if (params?.lang) queryParams['langcode'] = params.lang;
    if (params?.displayOnMainPage) queryParams['display_on_main_page'] = '1';
    if (params?.sortOrder) queryParams['sort_order'] = params.sortOrder;
    if (params?.sortBy) queryParams['sort_by'] = params.sortBy;
    return this.api.getListWithTotal<any>('/api/NewsBlock', queryParams).pipe(
      map(({ items, total }) => ({ items: items.map(raw => this.normalize(raw)), total }))
    );
  }

  getNewsCategories(): Observable<NewsCategory[]> {
    return this.api.getList<any>('/api/NewsCategories?_format=json').pipe(
      map(items => items.map((raw: any) => ({
        tid: String(raw.target_id ?? raw.tid ?? raw.id ?? ''),
        name: raw.taxonomy_term_name ?? raw.name ?? raw.title ?? '',
      } as NewsCategory)))
    );
  }

  getNewsById(id: string, lang?: string): Observable<NewsItem> {
    const params: Record<string, string> = { '_format': 'json', 'id': id };
    if (lang) params['langcode'] = lang;
    return this.api.getList<any>('/api/NewsBlock', params).pipe(
      map(items => this.normalize(items[0] ?? {}))
    );
  }

  /** Fetch a single article from the section-specific articles API.
   *  e.g. section='city', id='13520', lang='en'
   *  → /api/AboutRiyadhArticles?_format=json&id=13520&langcode=en
   *  Falls back to the generic NewsBlock endpoint when no section mapping exists. */
  getArticleBySection(section: string, id: string, lang: string): Observable<NewsItem> {
    const apiName = SECTION_ARTICLE_API[section] ?? 'NewsBlock';
    return this.api.getList<any>(`/api/${apiName}`, {
      '_format': 'json',
      id,
      langcode: lang,
    }).pipe(
      map(items => this.normalize(items[0] ?? {}))
    );
  }

  /** Fetch a list of articles from the section-specific endpoint, used for related items. */
  getRelatedBySection(section: string, lang: string, items: number = 6): Observable<NewsItem[]> {
    const apiName = SECTION_ARTICLE_API[section];
    if (!apiName) {
      return this.getNews({ items, lang });
    }
    return this.api.getList<any>(`/api/${apiName}`, {
      '_format': 'json',
      langcode: lang,
      items_per_page: String(items),
    }).pipe(
      map(list => list.map(raw => this.normalize(raw)))
    );
  }

  getNewsByDate(date: string): Observable<NewsItem[]> {
    return this.api.getList<any>('/api/NewsDate', { '_format': 'json', 'date': date }).pipe(
      map(items => items.map(raw => this.normalize(raw)))
    );
  }

  likeItem(nid: string): Observable<any> {
    return this.api.post<any>('/api/Like/?_format=json', { nid });
  }

  incrementViews(nid: string): Observable<any> {
    return this.api.post<any>('/api/CountViews?_format=json', { nid });
  }

  getTagsCloud(): Observable<any[]> {
    return this.api.getList<any>('/api/TagsCloud?_format=json');
  }

  getComments(nid: string, lang: string): Observable<ArticleComment[]> {
    return this.api.getList<any>('/api/Comments', { '_format': 'json', nid, langcode: lang }).pipe(
      map(items => items.map((c: any) => ({
        cid: String(c.cid ?? c.id ?? ''),
        subject: c.subject ?? '',
        body: typeof c.comment_body === 'object' ? (c.comment_body?.value ?? '') : (c.comment_body ?? ''),
        created: ApiService.toMs(c.created),
        // Author can arrive as a string OR an object like { user_full_name, name, ... }.
        // Always coerce to a string so template helpers (.charAt, etc.) don't throw.
        author: NewsService.toAuthorString(c.author_name ?? c.name ?? c.author),
      } as ArticleComment)))
    );
  }

  private static toAuthorString(value: any): string {
    if (!value) return '';
    if (typeof value === 'string') return value;
    if (typeof value === 'object') {
      return (
        value.user_full_name ??
        value.name ??
        value.title ??
        value.label ??
        ''
      );
    }
    return String(value);
  }

  submitComment(nid: string, subject: string, body: string): Observable<any> {
    return this.api.post<any>('/api/Comments?_format=json', { nid, subject, comment_body: body });
  }

  private normalize(raw: any): NewsItem {
    const tagsArr = Array.isArray(raw.tags) ? raw.tags : [];
    return {
      nid: String(raw.id ?? raw.nid ?? ''),
      link: raw.link ?? '', 
      title: raw.title ?? '',
      body: raw.body ?? '',
      body_summary: raw.body_summary ?? '',
      field_image: ApiService.imageUrl(raw),
      images: Array.isArray(raw.image)
        ? raw.image.map((img: any) => img.url ?? '').filter(Boolean)
        : (ApiService.imageUrl(raw) ? [ApiService.imageUrl(raw)] : []),
      tags: tagsArr
        .map((t: any) => (typeof t === 'string' ? t : (t?.taxonomy_term_name ?? t?.name ?? '')))
        .filter(Boolean),
      // Keep tag target_ids alongside the names so related-by-tags queries can
      // pass them as `tags[]=` array params (the legacy API contract).
      tag_ids: tagsArr
        .map((t: any) => String(t?.target_id ?? t?.tid ?? ''))
        .filter((s: string) => s !== ''),
      created: ApiService.toMs(raw.created),
      category: ApiService.normCategory(raw.category),
      views_count: raw.views?.count_views,
      likes: raw.likes?.likes,
      author: NewsService.toAuthorString(raw.author),
    };
  }

  /**
   * Tag-based "related news" fetch — mirrors the legacy `getRelatedNews`
   * which sends `tags[]=` for each of the current article's tags plus
   * `exclude_id` to drop the current article server-side.
   */
  getRelatedNews(
    tagIds: string[],
    excludeId: string,
    items: number = 4,
    lang?: string,
  ): Observable<NewsItem[]> {
    const params: Record<string, string | string[]> = {
      '_format': 'json',
      'items_per_page': String(items),
      'page': '0',
      'exclude_id': excludeId,
      'tags[]': tagIds,
    };
    if (lang) params['langcode'] = lang;

    return this.api.getList<any>('/api/NewsBlock', params).pipe(
      map(list => list.map(raw => this.normalize(raw)))
    );
  }
}
