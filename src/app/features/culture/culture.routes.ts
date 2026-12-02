import { Routes } from '@angular/router';

export const CULTURE_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./index/culture-index.component').then((m) => m.CultureIndexComponent),
  },
  {
    path: 'gallery',
    loadComponent: () =>
      import('./gallery/gallery.component').then((m) => m.GalleryComponent),
  },
  {
    path: 'gallery/:id',
    loadComponent: () =>
      import('./gallery/gallery-detail.component').then((m) => m.GalleryDetailComponent),
  },
  {
    path: 'book',
    loadComponent: () =>
      import('./book/book.component').then((m) => m.BookComponent),
  },
  {
    path: 'l/:name',
    data: { section: 'culture' },
    loadComponent: () =>
      import('../section-list/section-list.component').then((m) => m.SectionListComponent),
  },
];
