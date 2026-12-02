import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiService } from './api.service';
import { Author } from '../models/author.model';

@Injectable({ providedIn: 'root' })
export class AuthorsService {
  private api = inject(ApiService);

  getAuthors(page?: number, lang = 'ar'): Observable<Author[]> {
    const params: Record<string, string> = {
      '_format': 'json',
      'items_per_page': '5',
      'langcode': lang,
    };
    if (page !== undefined) params['page'] = String(page);
    return this.api.getList<any>('/api/Authors', params).pipe(
      map(items => items.map(raw => this.normalize(raw)))
    );
  }

  getAuthorById(id: string, lang = 'ar'): Observable<Author> {
    return this.api.getList<any>('/api/Authors', { '_format': 'json', 'id': id, 'langcode': lang }).pipe(
      map(items => {
        // Find the exact match by id in case the API returns multiple rows
        const match = items.find((raw: any) =>
          String(raw.id ?? raw.uid ?? raw.target_id ?? '') === id
        );
        return this.normalize(match ?? items[0] ?? {});
      })
    );
  }

  private normalize(raw: any): Author {
    const picture = raw.user_picture?.url ?? raw.image?.[0]?.url ?? ApiService.imageUrl(raw);
    return {
      uid:           String(raw.id ?? raw.uid ?? raw.target_id ?? ''),
      link:          raw.link ?? raw.path?.alias ?? '',
      name:          raw.user_full_name ?? raw.name ?? '',
      full_name:     raw.user_full_name ?? raw.full_name ?? raw.name ?? '',
      field_image:   picture,
      field_bio:     raw.body?.replace(/<[^>]*>/g, '').trim() ?? raw.field_bio ?? raw.bio ?? '',
      field_bio_html: raw.body ?? '',
      twitter:       raw.twitter_account ?? '',
      posts_count:   raw.posts_count,
    };
  }
}
