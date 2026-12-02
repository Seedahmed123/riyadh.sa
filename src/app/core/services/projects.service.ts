import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiService } from './api.service';
import { Project, ProjectCategory } from '../models/project.model';

@Injectable({ providedIn: 'root' })
export class ProjectsService {
  private api = inject(ApiService);

  getProjects(type?: string): Observable<Project[]> {
    const params: Record<string, string> = { '_format': 'json' };
    if (type) params['type'] = type;
    return this.api.getList<any>('/api/MomentProjects', params).pipe(
      map(items => items.map(raw => this.normalize(raw)))
    );
  }

  getProjectById(id: string, lang?: string): Observable<Project> {
    const params: Record<string, string> = { '_format': 'json', 'id': id };
    if (lang) params['langcode'] = lang;
    return this.api.getList<any>('/api/MomentProjects', params).pipe(
      map(items => this.normalize(items[0] ?? {}))
    );
  }

  getProjectCategories(): Observable<ProjectCategory[]> {
    return this.api.getList<any>('/api/ProjectsCategories?_format=json').pipe(
      map(items => items.map((raw: any) => ({
        tid: String(raw.target_id ?? raw.tid ?? raw.id ?? ''),
        name: raw.taxonomy_term_name ?? raw.name ?? '',
      } as ProjectCategory)))
    );
  }

  getCityServices(page?: number): Observable<any[]> {
    const params: Record<string, string> = { '_format': 'json' };
    if (page !== undefined) params['page'] = String(page);
    return this.api.getList<any>('/api/DirectoryServicesCategories', params).pipe(
      map(items => items.map((raw: any) => ({
        title: raw.taxonomy_term_name ?? raw.name ?? raw.title ?? '',
        description: raw.description ?? '',
        field_icon: raw.icon_name ? `/assets/img/icons/${raw.icon_name}.svg` : '',
        url: raw.url ?? '',
        nid: String(raw.target_id ?? raw.id ?? ''),
      })))
    );
  }

  private normalize(raw: any): Project {
    // ── Images ─────────────────────────────────────────────────────────────────
    const images: string[] = [];
    if (Array.isArray(raw.image)) {
      raw.image.forEach((img: any) => {
        const url = img?.url ?? img?.uri ?? '';
        if (url) images.push(url);
      });
    }
    const firstImage =
      images[0] ??
      raw.image_preview?.url ??
      raw.field_image ??
      '';

    // ── Geo ────────────────────────────────────────────────────────────────────
    // geofield uses "lon" (not "lng"); fall back to geopoints.value for polygon
    const geoRaw  = raw.geofield ?? raw.geo ?? {};
    const geoVal  = raw.geopoints?.value ?? {};
    const lat = parseFloat(geoRaw.lat  ?? geoVal.lat  ?? geoVal.lat_min  ?? raw.lat  ?? '') || undefined;
    const lng = parseFloat(geoRaw.lon  ?? geoRaw.lng  ?? geoVal.lon  ?? geoVal.lon_min  ?? raw.lng  ?? '') || undefined;
    const geo = geoRaw.address ? geoRaw : geoVal;

    // ── Category ───────────────────────────────────────────────────────────────
    const catArr = Array.isArray(raw.category)
      ? raw.category
      : Array.isArray(raw.categories) ? raw.categories : [];
    const catItem  = catArr[0] as any;
    const category: string =
      catItem?.taxonomy_term_name ?? catItem?.name ?? catItem?.label ?? '';

    // ── Website ────────────────────────────────────────────────────────────────
    let website: { uri: string; title?: string } | undefined;
    if (raw.website?.uri) {
      website = { uri: raw.website.uri, title: raw.website.title ?? '' };
    }

    // ── Sub-projects / stations ────────────────────────────────────────────────
    const subProjectsRaw: any[] = raw.projects ?? raw.stations ?? raw.sub_projects ?? [];
    const subProjects: Project[] = subProjectsRaw.map(sub => this.normalize(sub));

    return {
      nid:    String(raw.id ?? raw.nid ?? ''),
      title:  raw.title ?? '',
      link:   raw.link ?? raw.path?.alias ?? '',
      body:   raw.body ?? raw.body_value ?? '',
      field_image:        firstImage,
      images,
      type:               raw.type ?? '',
      status:             raw.status ?? '',
      progress:           raw.progress ?? raw.percent ?? undefined,
      lat,
      lng,
      address:            geo.address ?? geo.formatted_address ?? '',
      company:            raw.company ?? raw.developer ?? '',
      architect:          raw.architect ?? '',
      construction_dates: raw.construction_dates ?? raw.dates ?? '',
      phone:              raw.phone ?? '',
      website,
      category,
      created:            raw.created ? Number(raw.created) : undefined,
      color:              raw.color ?? raw.project_color ?? '',
      subProjects,
    };
  }
}
