import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiService } from './api.service';
import { GalleryItem, GalleryCategory } from '../models/gallery.model';

@Injectable({ providedIn: 'root' })
export class GalleryService {
  private api = inject(ApiService);

  getGallery(params?: { category?: string; page?: number }): Observable<GalleryItem[]> {
    const queryParams: Record<string, string> = { '_format': 'json' };
    if (params?.category) queryParams['category'] = params.category;
    if (params?.page !== undefined) queryParams['page'] = String(params.page);
    return this.api.getList<any>('/api/Arts', queryParams).pipe(
      map(items => items.map(raw => this.normalize(raw)))
    );
  }

  getGalleryById(id: string): Observable<GalleryItem> {
    return this.api.getList<any>('/api/Arts', { '_format': 'json', 'id': id }).pipe(
      map(items => this.normalize(items[0] ?? {}))
    );
  }

  getGalleryCategories(): Observable<GalleryCategory[]> {
    return this.api.getList<any>('/api/artsCategories?_format=json').pipe(
      map(items => {
        const mapped = items.map((raw: any) => ({
          tid: String(raw.target_id ?? raw.tid ?? raw.id ?? ''),
          name: raw.taxonomy_term_name ?? raw.name ?? '',
        } as GalleryCategory));
        return Array.from(new Map(mapped.map(c => [c.tid, c])).values());
      })
    );
  }

  addArt(data: Partial<GalleryItem>): Observable<any> {
    return this.api.post<any>('/api/Arts?_format=json', data);
  }

  private normalize(raw: any): GalleryItem {
    // ── Images ────────────────────────────────────────────────────────────
    const images: string[] = [];
    if (Array.isArray(raw.image)) {
      raw.image.forEach((img: any) => {
        const url = img?.url ?? '';
        if (url) images.push(url);
      });
    }
    const firstImage = images[0] ?? raw.image_preview?.url ?? '';

    // ── Category ──────────────────────────────────────────────────────────
    const catArr = Array.isArray(raw.category) ? raw.category : [];
    const catItem = catArr[0] as any;
    const categoryName = catItem?.taxonomy_term_name ?? catItem?.name ?? '';
    const category = String(catItem?.target_id ?? catItem?.tid ?? '');

    // ── Tags ──────────────────────────────────────────────────────────────
    const tags: string[] = (raw.tags ?? [])
      .map((t: any) => t?.taxonomy_term_name ?? t?.name ?? '')
      .filter(Boolean);

    // ── Website ───────────────────────────────────────────────────────────
    const website = raw.website?.uri
      ? { uri: raw.website.uri, title: raw.website.title ?? '' }
      : null;

    return {
      nid:          String(raw.id ?? raw.nid ?? ''),
      link:         raw.link ?? raw.path?.alias ?? '',
      title:        raw.title ?? '',
      field_image:  firstImage,
      images,
      category,
      categoryName,
      body:         raw.body ?? '',
      body_summary: raw.body_summary ?? '',
      author:       raw.author?.user_full_name ?? (typeof raw.author === 'string' ? raw.author : ''),
      organizer:    raw.organizer ?? raw.field_organizer ?? raw.organization ?? '',
      created:      raw.created     ? Number(raw.created)     : undefined,
      start_date:   raw.start_date  ? Number(raw.start_date)  : undefined,
      finish_date:  raw.finish_date ? Number(raw.finish_date) : undefined,
      cost:         raw.cost ?? '',
      phone:        raw.phone ?? '',
      email:        raw.email ?? '',
      website,
      tags,
      views:        raw.views?.count_views ?? undefined,
      rating:       raw.rating?.rating     ?? undefined,
      likes:        raw.likes?.likes       ?? undefined,
      lat:          raw.geofield?.lat      ?? undefined,
      lng:          raw.geofield?.lon      ?? undefined,
      address:      raw.geofield?.address  ?? '',
    };
  }
}
