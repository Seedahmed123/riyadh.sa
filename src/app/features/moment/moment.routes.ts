import { Routes } from '@angular/router';

export const MOMENT_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./index/moment-index.component').then((m) => m.MomentIndexComponent),
  },
  {
    path: 'projects',
    loadComponent: () =>
      import('./projects/moment-projects.component').then((m) => m.MomentProjectsComponent),
  },
  {
    path: 'projects/:id',
    loadComponent: () =>
      import('./projects/project-detail.component').then((m) => m.ProjectDetailComponent),
  },
  {
    // Sub-project (station) detail — its data is nested inside the parent
    // project response (:id), looked up by :subId.
    path: 'projects/:id/:subId',
    loadComponent: () =>
      import('./projects/project-detail.component').then((m) => m.ProjectDetailComponent),
  },
  {
    path: 'panoramic',
    loadComponent: () =>
      import('./panoramas/moment-panoramas.component').then((m) => m.MomentPanoramasComponent),
  },
  {
    path: 'services',
    loadComponent: () =>
      import('./services/moment-services.component').then((m) => m.MomentServicesComponent),
  },
  {
    path: 'services/:id',
    loadComponent: () =>
      import('./services/moment-service-detail.component').then((m) => m.MomentServiceDetailComponent),
  },
];
