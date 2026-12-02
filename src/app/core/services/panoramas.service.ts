import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiService } from './api.service';
import { Panorama, PanoramaCategory } from '../models/panorama.model';

@Injectable({ providedIn: 'root' })
export class PanoramasService {
  private api = inject(ApiService);

  getPanoramas(params?: { category?: string; page?: number }): Observable<Panorama[]> {
    const queryParams: Record<string, string> = { '_format': 'json' };
    if (params?.category) queryParams['category'] = params.category;
    if (params?.page !== undefined) queryParams['page'] = String(params.page);
    return this.api.getList<any>('/api/Panoramas', queryParams).pipe(
      map(items => items.map(raw => this.normalize(raw)))
    );
  }

  getPanoramaById(id: string): Observable<Panorama> {
    return this.api.getList<any>('/api/Panoramas', { '_format': 'json', 'nid': id }).pipe(
      map(items => this.normalize(items[0] ?? {}))
    );
  }

  getPanoramaCategories(): Observable<PanoramaCategory[]> {
    return this.api.getList<any>('/api/PanoramaCategories?_format=json').pipe(
      map(items => {
        const mapped = items.map((raw: any) => ({
          tid: String(raw.target_id ?? raw.tid ?? raw.id ?? ''),
          name: raw.taxonomy_term_name ?? raw.name ?? '',
        } as PanoramaCategory));
        return Array.from(new Map(mapped.map(c => [c.tid, c])).values());
      })
    );
  }

  private normalize(raw: any): Panorama {
    return {
      nid: String(raw.id ?? raw.nid ?? ''),
      link: raw.link ?? raw.path?.alias ?? '',
      title: raw.title ?? '',
      field_image: ApiService.imageUrl(raw),
      field_panorama_src: raw.panorama_image?.url ?? raw.panorama?.url ?? raw.field_panorama_src ?? '',
      category: ApiService.normCategory(raw.category),
      body: raw.body ?? '',
    };
  }
}
