import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { SidebarData, PromoSlide } from '../models/sidebar.model';

@Injectable({ providedIn: 'root' })
export class SidebarService {
  private api = inject(ApiService);

  getAboutSidebar(): Observable<SidebarData> {
    return this.api.get<SidebarData>('/api/AboutRiyadhSidebar?_format=json');
  }

  getCultureSidebar(): Observable<SidebarData> {
    return this.api.get<SidebarData>('/api/ArtCultureSidebar?_format=json');
  }

  getTourismSidebar(): Observable<SidebarData> {
    return this.api.get<SidebarData>('/api/TourismSidebar?_format=json');
  }

  getPromoSlider(name: string): Observable<PromoSlide[]> {
    return this.api.getList<PromoSlide>('/api/PromoSlider', { name, '_format': 'json' });
  }
}
