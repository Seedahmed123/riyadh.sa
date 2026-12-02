import { inject, Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { map, switchMap, catchError } from 'rxjs/operators';
import { ApiService } from './api.service';
import { EventItem, EventCategory } from '../models/event.model';

@Injectable({ providedIn: 'root' })
export class EventsService {
  private api = inject(ApiService);

  getEvents(params?: {
    category?: string;
    date?: string;
    page?: number;
    items?: number;
    lang?: string;
  }): Observable<EventItem[]> {
    return this.getEventsWithTotal(params).pipe(map(r => r.items));
  }

  getEventsWithTotal(params?: {
    category?: string;
    date?: string;
    page?: number;
    items?: number;
    lang?: string;
  }): Observable<{ items: EventItem[]; total: number }> {
    const queryParams: Record<string, string> = { '_format': 'json' };
    if (params?.category) queryParams['category'] = params.category;
    if (params?.date)     queryParams['date']     = params.date;
    if (params?.page !== undefined)  queryParams['page']           = String(params.page);
    if (params?.items !== undefined) queryParams['items_per_page'] = String(params.items);
    if (params?.lang)     queryParams['langcode'] = params.lang;
    return this.api.getListWithTotal<any>('/api/CountedEvents', queryParams).pipe(
      map(({ items, total }) => ({ items: items.map(raw => this.normalize(raw)), total }))
    );
  }

  getEventById(id: string, lang?: string): Observable<EventItem> {
    // The Drupal endpoint expects `id`, not `nid` — passing `nid` is silently
    // ignored and returns the unfiltered list, so every event detail page
    // renders the same first event. (Legacy AngularJS app uses `id` too.)
    const params: Record<string, string> = { '_format': 'json', 'id': id };
    if (lang) params['langcode'] = lang;
    return this.api.getList<any>('/api/CountedEvents', params).pipe(
      map(items => this.normalize(items[0] ?? {}))
    );
  }

  getEventCategories(): Observable<EventCategory[]> {
    return this.api.getList<any>('/api/EventsCategories?_format=json').pipe(
      map(items => {
        const mapped = items.map((raw: any) => ({
          tid: String(raw.target_id ?? raw.tid ?? raw.id ?? ''),
          name: raw.taxonomy_term_name ?? raw.name ?? '',
        } as EventCategory));
        return Array.from(new Map(mapped.map(c => [c.tid, c])).values());
      })
    );
  }

  getEventsByCategory(categoryName: string): Observable<EventItem[]> {
    return this.api.getList<any>('/api/CountedEvents', {
      '_format': 'json',
      'category': categoryName,
    }).pipe(map(items => items.map(raw => this.normalize(raw))));
  }

  /**
   * Resolve a category shortname to its target_id, then fetch page 0 of the
   * events for that category. The resolved `targetId` is returned so the
   * caller can cache it and paginate via {@link getEventsByCategoryId}
   * without re-resolving on every page click.
   */
  getEventsByShortname(
    shortname: string,
    page: number = 0,
    items: number = 12,
    lang?: string,
  ): Observable<{ events: EventItem[]; categoryName: string; targetId: string; total: number }> {
    return this.api.getList<any>('/api/EventsCategories', { '_format': 'json' }).pipe(
      switchMap((cats: any[]) => {
        const cat = cats.find((c: any) => c?.shortname === shortname);
        if (!cat) {
          // Unknown shortname — fall back to all events so the page isn't empty.
          return this.getEventsWithTotal({ page, items, lang }).pipe(
            map(({ items: events, total }) => ({ events, categoryName: shortname, targetId: '', total }))
          );
        }
        const targetId = String(cat.target_id ?? cat.tid ?? '');
        const categoryName: string = cat.taxonomy_term_name ?? cat.name ?? shortname;
        return this.getEventsByCategoryId(targetId, { page, items, lang }).pipe(
          map(({ items: events, total }) => ({ events, categoryName, targetId, total })),
          catchError(() => of({ events: [] as EventItem[], categoryName, targetId, total: 0 }))
        );
      })
    );
  }

  /**
   * Paginated fetch by an already-resolved category target_id. Used by the
   * list page after the shortname has been resolved once on first load —
   * subsequent page clicks skip the EventsCategories round-trip.
   */
  getEventsByCategoryId(
    targetId: string,
    params: { page?: number; items?: number; lang?: string } = {},
  ): Observable<{ items: EventItem[]; total: number }> {
    const queryParams: Record<string, string> = {
      '_format': 'json',
      'category[]': targetId,
    };
    if (params.page !== undefined)  queryParams['page']           = String(params.page);
    if (params.items !== undefined) queryParams['items_per_page'] = String(params.items);
    if (params.lang)                queryParams['langcode']       = params.lang;
    return this.api.get<any>('/api/CountedEvents', queryParams).pipe(
      map(res => ({
        items: ApiService.extractItems<any>(res).map(raw => this.normalize(raw)),
        // Per-category count from `counters.categories[targetId]`; fall back to
        // the overall `counters.total` so pagination still has a page count.
        total: ApiService.categoryTotal(res, targetId) || ApiService.extractTotal(res),
      })),
      catchError(() => of({ items: [] as EventItem[], total: 0 })),
    );
  }

  getEventsByRange(rangeDate: string): Observable<EventItem[]> {
    return this.api.getList<any>('/api/CountedEvents', {
      '_format': 'json',
      'date': rangeDate,
    }).pipe(map(items => items.map(raw => this.normalize(raw))));
  }

  /**
   * Fetch a related-events list — uses the article's tags plus `exclude_id`
   * so the API itself does the filtering (matches the legacy contract).
   * Falls back to the generic recent-events list when the event has no tags.
   */
  getRelatedEvents(
    currentId: string,
    tagIds: string[],
    lang: string,
    items: number = 4,
  ): Observable<EventItem[]> {
    if (!tagIds || tagIds.length === 0) {
      // No tags — fall back to recent events with the current one excluded
      return this.getEvents({ items: items + 1, lang }).pipe(
        map(list => list.filter(e => e.nid !== currentId).slice(0, items))
      );
    }
    const params: Record<string, string | string[]> = {
      '_format': 'json',
      'items_per_page': String(items),
      'page': '0',
      'exclude_id': currentId,
      'tags[]': tagIds,
    };
    if (lang) params['langcode'] = lang;
    return this.api.getList<any>('/api/CountedEvents', params).pipe(
      map(list => list.map(raw => this.normalize(raw)).slice(0, items)),
      catchError(() => of([] as EventItem[])),
    );
  }

  private normalize(raw: any): EventItem {
    // Geo coordinates may live under `geofield` or `geo`
    const geo = raw?.geofield ?? raw?.geo ?? {};
    const lat = parseFloat(String(geo.lat ?? geo.latitude ?? '')) || undefined;
    const lng = parseFloat(String(geo.lng ?? geo.longitude ?? geo.lon ?? '')) || undefined;

    // All gallery images (the detail header uses index 0; carousel may use the rest)
    const images: string[] = Array.isArray(raw?.image)
      ? raw.image.map((img: any) => img?.url ?? img?.uri ?? '').filter((u: string) => !!u)
      : [];

    // Normalize author — can be string, an object with user_full_name, or missing
    let author = '';
    if (typeof raw?.author === 'string') {
      author = raw.author;
    } else if (raw?.author && typeof raw.author === 'object') {
      author = raw.author.user_full_name ?? raw.author.name ?? '';
    }

    // Tags — array of taxonomy term objects or plain strings
    const tagsArr = Array.isArray(raw?.tags) ? raw.tags : [];
    const tags: string[] = tagsArr
      .map((t: any) => (typeof t === 'string' ? t : (t?.taxonomy_term_name ?? t?.name ?? '')))
      .filter((t: string) => !!t);
    // Keep tag target_ids so related-by-tags can pass them as `tags[]=`
    const tag_ids: string[] = tagsArr
      .map((t: any) => String(t?.target_id ?? t?.tid ?? ''))
      .filter((s: string) => s !== '');

    return {
      nid:           String(raw.id ?? raw.nid ?? ''),
      link:          raw.link ?? raw.path?.alias ?? '',
      title:         raw.title ?? '',
      body:          raw.body ?? '',
      body_summary:  raw.body_summary ?? '',
      field_image:   ApiService.imageUrl(raw) || images[0] || '',
      images,
      field_date:    ApiService.toMs(raw.start_date ?? raw.created),
      field_date_end: raw.end_date ? ApiService.toMs(raw.end_date) : undefined,
      location:      raw.address ?? raw.location ?? '',
      category:      ApiService.normCategory(raw.category),
      author,
      organizer: raw.organizer ?? raw.field_organizer ?? raw.organization ?? '',
      tags,
      tag_ids,
      video:         raw.video ?? raw.youtube ?? '',
      lat,
      lng,
      price:         (() => { const p = raw.price ?? raw.cost; if (!p) return ''; if (typeof p === 'object') return String(p.value ?? p.processed ?? p.amount ?? ''); return String(p); })(),
      views_count:   typeof raw?.views === 'object' ? Number(raw.views.count_views) || 0 : Number(raw?.views_count) || 0,
      likes:         typeof raw?.likes === 'object' ? Number(raw.likes.likes) || 0 : Number(raw?.likes) || 0,
      created:       ApiService.toMs(raw.created),
    };
  }
}
