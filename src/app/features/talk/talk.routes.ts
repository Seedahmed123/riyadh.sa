import { Routes } from '@angular/router';

export const TALK_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./index/talk-index.component').then((m) => m.TalkIndexComponent),
  },
  {
    path: 'authors',
    loadComponent: () =>
      import('./authors/authors.component').then((m) => m.AuthorsComponent),
  },
  {
    path: 'authors/:id',
    loadComponent: () =>
      import('./author-detail/author-detail.component').then((m) => m.AuthorDetailComponent),
  },
];
