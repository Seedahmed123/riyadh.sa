import { Routes } from '@angular/router';

/**
 * Events module route layout
 * --------------------------
 *   /events                  → hub (6 cards: All Events + 5 categories)
 *   /events/all              → list of all events (EventsCategoryComponent without shortname)
 *   /events/c/:shortname     → list filtered by category shortname
 *   /events/:id              → single event detail (numeric id)
 *
 * The literal `all` and `c/...` paths are declared before `:id` so the
 * router matches them first and `:id` only catches the detail URLs.
 */
export const EVENTS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./index/events-index.component').then((m) => m.EventsIndexComponent),
  },
  {
    path: 'all',
    loadComponent: () =>
      import('./category/events-category.component').then((m) => m.EventsCategoryComponent),
  },
  {
    path: 'c/:shortname',
    loadComponent: () =>
      import('./category/events-category.component').then((m) => m.EventsCategoryComponent),
  },
  {
    path: ':id',
    loadComponent: () =>
      import('./detail/event-detail.component').then((m) => m.EventDetailComponent),
  },
];
