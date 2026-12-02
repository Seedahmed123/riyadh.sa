import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiService } from './api.service';
import { DirectoryItem, DirectoryCategory, DirectoryTag } from '../models/directory.model';

@Injectable({ providedIn: 'root' })
export class DirectoryService {
  private api = inject(ApiService);

  getServices(): Observable<DirectoryItem[]> {
    return this.api
      .getList<any>('/api/DirectoryServices', { '_format': 'json' })
      .pipe(map(items => items.map((raw: any) => this.normalizeItem(raw))));
  }

  getCategories(): Observable<DirectoryCategory[]> {
    return this.api
      .getList<any>('/api/DirectoryServicesCategories', { '_format': 'json' })
      .pipe(
        map(items =>
          items.map((raw: any) => ({
            tid:      String(raw.target_id ?? ''),
            name:     raw.taxonomy_term_name ?? '',
            parentId: String(raw.parent?.[0] ?? ''),
          } as DirectoryCategory))
        )
      );
  }

  private normalizeItem(raw: any): DirectoryItem {
    return {
      id:        String(raw.id ?? raw.nid ?? ''),
      link:      raw.link ?? raw.path?.alias ?? '',
      title:     raw.title ?? '',
      address:   raw.geofield?.address ?? '',
      lat:       raw.geofield?.lat ?? 0,
      lon:       raw.geofield?.lon ?? 0,
      phone:     (raw.phone ?? '').trim(),
      website:   raw.website ?? null,
      image:     ApiService.imageUrl(raw),
      tags:      Array.isArray(raw.tags)
        ? raw.tags.map((t: any) => ({
            tid:  String(t.target_id ?? ''),
            name: t.taxonomy_term_name ?? '',
          } as DirectoryTag))
        : [],
      workHours: raw.work_hours ?? '',
    };
  }
}
