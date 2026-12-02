import { Routes } from '@angular/router';

export const CITY_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./index/city-index.component').then((m) => m.CityIndexComponent),
  },
  {
    path: 'l/:name',
    data: { section: 'city' },
    loadComponent: () =>
      import('../section-list/section-list.component').then((m) => m.SectionListComponent),
  },
  {
    path: 'timeline',
    loadComponent: () =>
      import('./timeline/timeline.component').then((m) => m.TimelineComponent),
  },
  {
    path: 'infographics',
    loadComponent: () =>
      import('./infographics/infographics.component').then((m) => m.InfographicsComponent),
  },
];
