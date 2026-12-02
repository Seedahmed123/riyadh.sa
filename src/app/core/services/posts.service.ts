import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiService } from './api.service';
import { Post, PostComment, PostCategory } from '../models/post.model';

@Injectable({ providedIn: 'root' })
export class PostsService {
  private api = inject(ApiService);

  getPosts(params?: { category?: string; page?: number; items?: number; lang?: string }): Observable<Post[]> {
    return this.getPostsWithTotal(params).pipe(map(r => r.items));
  }

  /** Like getPosts but also surfaces the total count (from the API's
   *  `counters`/`found_rows`) so the listing can show numbered pagination.
   *
   *  NOTE: `/api/Posts` returns an empty `items` array for almost any
   *  `items_per_page` / `page` value (confirmed against the live API —
   *  only a couple of "lucky" values happen to echo all items back).
   *  Until the backend pager is fixed, `page` and `items` are intentionally
   *  NOT forwarded — the endpoint is called unpaginated and returns its
   *  full (currently small) result set every time. */
  getPostsWithTotal(
    params?: { category?: string; page?: number; items?: number; lang?: string },
  ): Observable<{ items: Post[]; total: number }> {
    const queryParams: Record<string, string> = { '_format': 'json' };
    if (params?.category) queryParams['category'] = params.category;
    if (params?.lang) queryParams['langcode'] = params.lang;
    return this.api.getListWithTotal<any>('/api/Posts', queryParams).pipe(
      map(({ items, total }) => ({ items: items.map(raw => this.normalize(raw)), total }))
    );
  }

  getPostById(id: string, lang?: string): Observable<Post> {
    const params: Record<string, string> = { '_format': 'json', 'id': id };
    if (lang) params['langcode'] = lang;
    return this.api.getList<any>('/api/Posts', params).pipe(
      map(items => this.normalize(items[0] ?? {}))
    );
  }

  getPostCategories(): Observable<PostCategory[]> {
    return this.api.getList<any>('/api/PostsCategories?_format=json').pipe(
      map(items => {
        const mapped = items.map((raw: any) => ({
          tid: String(raw.target_id ?? raw.tid ?? raw.id ?? ''),
          name: raw.taxonomy_term_name ?? raw.name ?? '',
        } as PostCategory));
        return Array.from(new Map(mapped.map(c => [c.tid, c])).values());
      })
    );
  }

  createPost(data: Partial<Post>): Observable<any> {
    return this.api.post<any>('/api/Posts?_format=json', data);
  }

  getComments(nid: string): Observable<PostComment[]> {
    return this.api.getList<any>('/api/Comments', { '_format': 'json', 'nid': nid }).pipe(
      map(items => items.map((raw: any) => ({
        cid: String(raw.cid ?? raw.id ?? ''),
        subject: raw.subject?.[0]?.value ?? raw.subject?.value ?? raw.subject ?? '',
        comment_body: raw.comment_body?.[0]?.value ?? raw.comment_body?.value ?? raw.comment_body ?? raw.body?.[0]?.value ?? raw.body?.value ?? raw.body ?? '',
        name: PostsService.toAuthorString(raw.author_name ?? raw.name ?? raw.author),
        created: ApiService.toMs(raw.created),
      } as PostComment)))
    );
  }

  static toAuthorString(value: any): string {
    if (!value) return '';
    if (typeof value === 'string') return value;
    if (Array.isArray(value)) return PostsService.toAuthorString(value[0]);
    if (typeof value === 'object') {
      return value.user_full_name ?? value.name ?? value.value ?? value.title ?? value.label ?? '';
    }
    return String(value);
  }

  addComment(nid: string, subject: string, body: string): Observable<any> {
    return this.api.post<any>('/api/Comment?_format=json', { nid, subject, body });
  }

  deleteComment(cid: string): Observable<any> {
    return this.api.delete<any>(`/api/Comment/${cid}?_format=json`);
  }

  private normalize(raw: any): Post {
    const catArr = Array.isArray(raw.category) ? raw.category : [];
    const catItem = catArr[0] as any;
    const tags: string[] = (raw.tags ?? [])
      .map((t: any) => t?.taxonomy_term_name ?? t?.name ?? '')
      .filter(Boolean);

    return {
      nid:          String(raw.id ?? raw.nid ?? ''),
      link:         raw.link ?? raw.path?.alias ?? '',
      title:        raw.title ?? '',
      body:         raw.body ?? '',
      body_summary: raw.body_summary ?? '',
      field_image:  ApiService.imageUrl(raw),
      author:       raw.author?.user_full_name ?? (typeof raw.author === 'string' ? raw.author : ''),
      author_uid:   String(raw.author?.target_id ?? ''),
      author_image: raw.author?.user_picture?.url ?? '',
      created:      ApiService.toMs(raw.created),
      category:     String(catItem?.target_id ?? catItem?.tid ?? ''),
      categoryName: catItem?.taxonomy_term_name ?? catItem?.name ?? '',
      tags,
      likes:         raw.likes?.likes        ?? undefined,
      views:         raw.views?.count_views  ?? undefined,
      comments_count: raw.comments_count,
    };
  }
}
