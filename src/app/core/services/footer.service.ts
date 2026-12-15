import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiService } from './api.service';

export interface FooterPage {
  nid: string;
  /** The page's readable link (used in its address instead of the number). */
  link: string;
  title: string;
  body: string;
  body_summary: string;
}

export interface ContactItem {
  id: string;
  title: string;
  image: string;
  phone: string;
  fax: string;
  email: string;
  website: { uri: string; title: string } | null;
  address: string;
}

@Injectable({ providedIn: 'root' })
export class FooterService {
  private api = inject(ApiService);

  getFooterPages(lang = 'ar'): Observable<FooterPage[]> {
    return this.api.getList<any>('/api/FooterPages', { '_format': 'json', langcode: lang }).pipe(
      map(items => items.map((raw: any) => this.mapPage(raw)))
    );
  }

  getFooterPageById(id: string, lang = 'ar'): Observable<FooterPage | null> {
    return this.getFooterPages(lang).pipe(
      // The address holds the page's link, or its number in an older address.
      map(pages => pages.find(p => p.nid === id || (!!p.link && p.link === id)) ?? null)
    );
  }

  private mapPage(raw: any): FooterPage {
    return {
      nid: String(raw.id ?? raw.nid ?? ''),
      link: raw.link ?? '',
      title: raw.title ?? '',
      body: raw.body ?? '',
      body_summary: raw.body_summary ?? '',
    };
  }

  getContacts(page = 0, lang = 'ar'): Observable<ContactItem[]> {
    return this.api.getList<any>('/api/Contacts', {
      '_format': 'json',
      'page': String(page),
      'items_per_page': '24',
      'langcode': lang,
    }).pipe(
      map(items => items.map((raw: any) => ({
        id: String(raw.id ?? raw.nid ?? ''),
        title: raw.title ?? '',
        image: raw.image_preview?.preview?.medium ?? raw.image_preview?.url ?? '',
        phone: raw.phone ?? '',
        fax: raw.fax ?? '',
        email: raw.email ?? '',
        website: raw.website?.uri
          ? { uri: raw.website.uri, title: raw.website.title ?? '' }
          : null,
        address: raw.geofield?.address ?? '',
      } as ContactItem)))
    );
  }

  sendContactForm(data: {
    name: string;
    mail: string;
    subject: string;
    message: string;
  }): Observable<any> {
    return this.api.post<any>('/api/ContactUs?_format=json', data);
  }
}
