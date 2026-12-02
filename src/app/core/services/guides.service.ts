import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiService } from './api.service';
import { Guide, GuideWaypoint } from '../models/guide.model';

@Injectable({ providedIn: 'root' })
export class GuidesService {
  private api = inject(ApiService);

  getGuides(
    page?: number,
    items?: number,
  ): Observable<{ items: Guide[]; total: number }> {
    const params: Record<string, string> = { '_format': 'json' };
    if (page !== undefined) params['page'] = String(page);
    if (items !== undefined) params['items_per_page'] = String(items);
    return this.api.get<any>('/api/Guides', params).pipe(
      map(res => ({
        // The Guides endpoint returns a `counters.total` like CountedEvents,
        // so the exact page count is known for numbered pagination.
        items: ApiService.extractItems<any>(res).map(raw => this.normalize(raw)),
        total: ApiService.extractTotal(res),
      }))
    );
  }

  getGuideById(id: string, lang?: string): Observable<Guide> {
    const params: Record<string, string> = { '_format': 'json', 'id': id };
    if (lang) params['langcode'] = lang;
    return this.api.getList<any>('/api/Guides', params).pipe(
      map(items => this.normalize(items[0] ?? {}))
    );
  }

  private normalize(raw: any): Guide {
    // ── Images ──────────────────────────────────────────────────────────
    const images: string[] = [];
    if (Array.isArray(raw.image)) {
      raw.image.forEach((img: any) => {
        const url = img?.url ?? '';
        if (url) images.push(url);
      });
    }
    const firstImage = images[0] ?? raw.image_preview?.url ?? '';

    // ── Waypoints ────────────────────────────────────────────────────────
    const waypoints: GuideWaypoint[] = (raw.waypoints ?? []).map((wp: any) => ({
      title:   wp.title   ?? '',
      address: wp.address ?? '',
      lat:     Number(wp.lat ?? 0),
      lon:     Number(wp.lon ?? 0),
      body:    wp.body    ?? '',
      summary: wp.summary ?? '',
    }));

    return {
      nid:        String(raw.id ?? raw.nid ?? ''),
      link:       raw.link ?? raw.path?.alias ?? '',
      title:      raw.title ?? '',
      body:       raw.body  ?? '',
      field_image: firstImage,
      images,
      category:   ApiService.normCategory(raw.category),
      created:    raw.created ? Number(raw.created) : undefined,
      views:      raw.views?.count_views  ?? undefined,
      likes:      raw.likes?.likes        ?? undefined,
      rating:     raw.rating?.rating      ?? undefined,
      waypoints,
    };
  }
}
