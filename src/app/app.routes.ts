import { Routes } from '@angular/router';
import { RootLayoutComponent } from './root/root-layout.component';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: ':lang',
    component: RootLayoutComponent,
    children: [
      // ── Home page ───────────────────────────────────────────────────────
      // The page that opens at /ar and /en. Two home pages exist side by side:
      //   new design : ./features/home-v2/home-v2.component → HomeV2Component
      //   previous   : ./features/home/home.component       → HomeComponent
      // To go back to the previous home page, point this route at HomeComponent
      // (swap the two lines of the import below). Nothing else has to change.
      {
        path: '',
        loadComponent: () =>
          import('./features/home-v2/home-v2.component').then(m => m.HomeV2Component),
      },
      // All news, with pages: a list page with its breadcrumb. "View all" of the home
      // page's news section and "News" in the Riyadh City menu open it.
      {
        path: 'news',
        loadComponent: () =>
          import('./features/news-list/news-list.component').then(m => m.NewsListComponent),
      },
      {
        path: 'login',
        loadComponent: () =>
          import('./features/auth/login/login.component').then(m => m.LoginComponent),
      },
      {
        path: 'register',
        loadComponent: () =>
          import('./features/auth/register/register.component').then(m => m.RegisterComponent),
      },
      {
        path: 'restore',
        loadComponent: () =>
          import('./features/auth/restore/restore.component').then(m => m.RestoreComponent),
      },
      {
        path: 'ResetPasswordRequestForm',
        loadComponent: () =>
          import('./features/auth/restore/restore-password.component').then(
            m => m.RestorePasswordComponent
          ),
      },
      {
        path: 'restoresuccess',
        loadComponent: () =>
          import('./features/auth/restore/restore-success.component').then(
            m => m.RestoreSuccessComponent
          ),
      },
      {
        path: 'profile',
        canActivate: [authGuard],
        loadComponent: () =>
          import('./features/profile/view/profile-view.component').then(
            m => m.ProfileViewComponent
          ),
      },
      {
        path: 'profile/edit',
        canActivate: [authGuard],
        loadComponent: () =>
          import('./features/profile/edit/profile-edit.component').then(
            m => m.ProfileEditComponent
          ),
      },
      {
        path: 'culture',
        loadChildren: () =>
          import('./features/culture/culture.routes').then(m => m.CULTURE_ROUTES),
      },
      {
        path: 'talk',
        loadChildren: () =>
          import('./features/talk/talk.routes').then(m => m.TALK_ROUTES),
      },
      {
        path: 'tourism',
        loadChildren: () =>
          import('./features/tourism/tourism.routes').then(m => m.TOURISM_ROUTES),
      },
      {
        path: 'events',
        loadChildren: () =>
          import('./features/events/events.routes').then(m => m.EVENTS_ROUTES),
      },
      {
        path: 'city',
        loadChildren: () =>
          import('./features/city/city.routes').then(m => m.CITY_ROUTES),
      },
      {
        path: 'contacts',
        loadComponent: () =>
          import('./features/city/contacts/contacts.component').then(
            m => m.ContactsComponent
          ),
      },
      {
        path: 'moment',
        loadChildren: () =>
          import('./features/moment/moment.routes').then(m => m.MOMENT_ROUTES),
      },
      {
        path: 'article/:id',
        loadComponent: () =>
          import('./features/article/article.component').then(m => m.ArticleComponent),
      },
      {
        path: 'post/:id',
        loadComponent: () =>
          import('./features/post/post.component').then(m => m.PostComponent),
      },
      {
        path: 'search',
        loadComponent: () =>
          import('./features/search/search.component').then(m => m.SearchComponent),
      },
      {
        path: 'pages/:id',
        loadComponent: () =>
          import('./features/pages/footer-page.component').then(m => m.FooterPageComponent),
      },
      {
        path: 'useful-contacts',
        loadComponent: () =>
          import('./features/pages/useful-contacts.component').then(m => m.UsefulContactsComponent),
      },
      {
        path: 'sitemap',
        loadComponent: () =>
          import('./features/pages/sitemap.component').then(m => m.SitemapComponent),
      },
      {
        path: 'add/art',
        canActivate: [authGuard],
        loadComponent: () =>
          import('./features/culture/gallery/add-gallery.component').then(
            m => m.AddGalleryComponent
          ),
      },
      {
        path: 'add/post',
        canActivate: [authGuard],
        loadComponent: () =>
          import('./features/talk/index/add-post.component').then(m => m.AddPostComponent),
      },
      {
        path: 'extAuth/:socialName',
        loadComponent: () =>
          import('./features/auth/extauth/extauth.component').then(m => m.ExtAuthComponent),
      },
      {
        path: 'notFound',
        loadComponent: () =>
          import('./features/not-found/not-found.component').then(m => m.NotFoundComponent),
      },
      {
        path: ':section/article/:id',
        loadComponent: () =>
          import('./features/article/article.component').then(m => m.ArticleComponent),
      },
      { path: '**', redirectTo: 'notFound' },
    ],
  },
  { path: '', redirectTo: '/ar', pathMatch: 'full' },
  { path: '**', redirectTo: '/ar/notFound' },
];
