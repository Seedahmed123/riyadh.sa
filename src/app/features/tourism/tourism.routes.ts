import { Routes } from '@angular/router';

export const TOURISM_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./index/tourism-index.component').then((m) => m.TourismIndexComponent),
  },
  {
    path: 'guide',
    loadComponent: () =>
      import('./guide/guide.component').then((m) => m.GuideComponent),
  },
  {
    path: 'guide/:id',
    loadComponent: () =>
      import('./guide/guide-detail.component').then((m) => m.GuideDetailComponent),
  },
  {
    path: 'l/:name',
    data: { section: 'tourism' },
    loadComponent: () =>
      import('../section-list/section-list.component').then((m) => m.SectionListComponent),
  },
];
