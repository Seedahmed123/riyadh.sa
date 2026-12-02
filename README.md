# New Riyadh — Angular 20 Portal

Official web portal for the Riyadh city platform, built with Angular 20. The application is a fully bilingual (Arabic/English), RTL-aware, server-backed SPA that covers city news, events, culture, tourism, development projects, panoramic media, and a community talk section.

---

## Table of Contents

1. [Tech Stack](#tech-stack)
2. [Project Structure](#project-structure)
3. [Architecture Overview](#architecture-overview)
4. [Routing & URL Design](#routing--url-design)
5. [Core Layer](#core-layer)
   - [Services](#services)
   - [Interceptors](#interceptors)
   - [Guards](#guards)
   - [Data Models](#data-models)
6. [Feature Modules](#feature-modules)
7. [Shared Layer](#shared-layer)
   - [Components](#shared-components)
   - [Pipes](#pipes)
   - [Icons](#icons)
8. [Internationalisation (i18n)](#internationalisation-i18n)
9. [Styling System](#styling-system)
10. [Environments & Build Configurations](#environments--build-configurations)
11. [Development Setup](#development-setup)
12. [Build & Deployment](#build--deployment)
13. [Conventions & Patterns](#conventions--patterns)

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Angular 20 (standalone components, Signals) |
| Language | TypeScript 5.8, ES2022 target |
| HTTP | Angular `HttpClient` + functional interceptors |
| Routing | Angular Router — lazy-loaded feature routes |
| State | Angular Signals (`signal`, `computed`, `effect`) |
| i18n | `@ngx-translate/core` 16 + remote CMS translations |
| Icons | `@hugeicons/angular` 1.0.7 + `@hugeicons/core-free-icons` 4.1.1 |
| Maps | `@angular/google-maps` 20 |
| Panoramas | `@photo-sphere-viewer/core` 5.14 |
| CSS | Custom design tokens (DGA), Bootstrap 5 (RTL variant), component-scoped styles |
| Build | Angular CLI 20 (`@angular-devkit/build-angular:application`) |
| Change Detection | `ChangeDetectionStrategy.OnPush` on all feature components |

---

## Project Structure

```
new-riyadh-ng/
├── angular.json                  # CLI workspace config
├── proxy.conf.json               # Dev proxy: /api → https://api.riyadh.sa
├── tsconfig.json                 # Base TS config
├── tsconfig.app.json             # App-specific TS config
└── src/
    ├── index.html                # Shell — Bootstrap CSS link toggled for RTL/LTR
    ├── main.ts                   # bootstrapApplication(AppComponent, appConfig)
    ├── styles.css                # Global styles, font imports, icon stroke defaults
    ├── environments/
    │   ├── environment.model.ts  # AppEnvironment interface
    │   ├── environment.ts        # Development (default)
    │   ├── environment.staging.ts
    │   └── environment.prod.ts
    └── app/
        ├── app.component.ts      # Root component — bootstraps router-outlet
        ├── app.config.ts         # provideRouter, provideHttpClient, TranslateModule
        ├── app.routes.ts         # Top-level routes (/:lang wrapper)
        ├── root/
        │   └── root-layout.component.ts   # Layout shell — navbar + footer + :lang logic
        ├── core/                 # Singleton infrastructure (never re-imported)
        │   ├── guards/
        │   ├── interceptors/
        │   ├── loaders/
        │   ├── models/
        │   └── services/
        ├── features/             # Lazy-loaded page features
        │   ├── article/
        │   ├── auth/
        │   ├── city/
        │   ├── culture/
        │   ├── events/
        │   ├── home/
        │   ├── moment/
        │   ├── not-found/
        │   ├── pages/
        │   ├── post/
        │   ├── profile/
        │   ├── search/
        │   ├── section-list/
        │   ├── talk/
        │   └── tourism/
        └── shared/               # Reusable components, pipes, icons barrel
            ├── components/
            ├── icons/
            └── pipes/
```

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                        Browser                              │
│                                                             │
│  /:lang  (ar | en)   ← URL-driven language switch          │
│       │                                                     │
│  RootLayoutComponent                                        │
│  ┌──────────┐  ┌──────────────────────┐  ┌─────────────┐  │
│  │  Navbar  │  │   <router-outlet>    │  │   Footer    │  │
│  └──────────┘  │  (lazy feature page) │  └─────────────┘  │
│                └──────────────────────┘                     │
└─────────────────────────────────────────────────────────────┘
           │ HTTP (Angular HttpClient)
           │  ├─ langInterceptor   (appends ?langcode=)
           │  ├─ csrfInterceptor   (X-CSRF-Token header)
           │  └─ authInterceptor   (withCredentials for API host)
           ▼
    https://api.riyadh.sa   (Drupal backend)
```

**Key architectural decisions:**

- **Everything is standalone.** No `NgModule`. Every component, pipe, and directive uses `standalone: true` and imports its own dependencies directly.
- **Signals over subjects.** App-wide state (auth, language, loader visibility) lives in `signal()`s inside singleton services, not `BehaviorSubject`s. Templates use signal calls directly (`lang()`, `currentUser()`).
- **`OnPush` everywhere.** All feature and shared components use `ChangeDetectionStrategy.OnPush`, limiting re-renders to explicit signal/input changes.
- **Lazy loading by default.** Every feature module and most individual pages are loaded via `loadComponent()` / `loadChildren()` — the initial bundle only contains the shell and core services.
- **Language in the URL.** The first URL segment is always the language code (`/ar/...` or `/en/...`). `RootLayoutComponent` reads the `:lang` param, updates `<html lang dir>`, swaps the Bootstrap stylesheet, loads translations, and writes to `LangService`.

---

## Routing & URL Design

All routes live under a `/:lang` prefix handled by `RootLayoutComponent`.

```
/:lang                              → Home
/:lang/login                        → Login
/:lang/register                     → Register
/:lang/restore                      → Password restore request
/:lang/ResetPasswordRequestForm     → Password reset form (token link)
/:lang/restoresuccess               → Post-reset confirmation
/:lang/profile                      → Profile view            [authGuard]
/:lang/profile/edit                 → Profile edit            [authGuard]

/:lang/city                         → City hub
/:lang/city/timeline                → Historical timeline
/:lang/city/infographics            → Infographics viewer
/:lang/city/l/:name                 → Section article list
/:lang/contacts                     → City contacts

/:lang/culture                      → Culture hub
/:lang/culture/gallery              → Gallery listing
/:lang/culture/gallery/:id          → Gallery detail
/:lang/culture/book                 → Digital book
/:lang/culture/l/:name              → Section article list

/:lang/events                       → Events hub (6 categories)
/:lang/events/all                   → All events list
/:lang/events/c/:shortname          → Events filtered by category
/:lang/events/:id                   → Event detail

/:lang/moment                       → Moment hub
/:lang/moment/projects              → Development projects list
/:lang/moment/projects/:id          → Project detail
/:lang/moment/panoramic             → Panoramic viewer
/:lang/moment/services              → Services list
/:lang/moment/services/:id          → Service detail

/:lang/talk                         → Talk / community posts
/:lang/talk/authors                 → Authors listing
/:lang/talk/authors/:id             → Author detail

/:lang/tourism                      → Tourism hub
/:lang/tourism/guide                → Tourism guide listing
/:lang/tourism/guide/:id            → Guide place detail
/:lang/tourism/l/:name              → Section article list

/:lang/article/:id                  → Article detail (generic)
/:lang/:section/article/:id         → Article under a section context
/:lang/post/:id                     → Community post detail
/:lang/search                       → Global search results
/:lang/pages/:id                    → CMS footer pages
/:lang/useful-contacts              → Useful contacts directory
/:lang/sitemap                      → Site map
/:lang/add/art                      → Add gallery artwork    [authGuard]
/:lang/add/post                     → Add community post     [authGuard]
/:lang/extAuth/:socialName          → OAuth/SSO callback
/:lang/notFound                     → 404 page
```

---

## Core Layer

### Services

All services are `providedIn: 'root'` (application-wide singletons).

#### `ApiService`
Central HTTP gateway for all backend calls.

```typescript
// GET with typed response
api.get<T>(path, params?)            // returns Observable<T>
api.getList<T>(path, params?)        // returns Observable<T[]> — unwraps various Drupal envelopes:
                                     //   plain array, { result: { items: [] } },
                                     //   { result: [] }, or numeric-keyed objects
api.post<T>(path, body)
api.put<T>(path, body)
api.delete<T>(path)
api.getFullUrl(path)                 // baseUrl + path
ApiService.imageUrl(raw)             // extracts image URL from raw Drupal field
ApiService.toMs(seconds)             // converts Unix seconds to ms string
ApiService.normCategory(raw)         // normalises Drupal category/taxonomy reference
api.getPromoSlider(name)             // fetches promo slider by name
```

The envelope-unwrapping logic in `extractItems()` handles the four different response shapes used across Drupal endpoints, so feature services never need to know which shape they'll get.

#### `AuthService`
Manages session state via Angular Signals.

```typescript
currentUser   // signal<User | null>
isAuthenticated // computed<boolean>
csrfToken     // signal<string>

login(username, password)           // POST /user/login
register(mail, name, password, ...)
logout()                            // GET /api/UserLogout — clears local state on success OR failure
getCurrentUser()                    // GET /api/user — restores server session on app init
forceLogout()                       // clears local state without HTTP call
fetchCsrfToken()                    // GET /session/token
loadUserFromStorage() / saveUserToStorage()  // localStorage persistence
resetPassword(mail)
resetPasswordConfirm(time, key, newPassword)
```

Anonymous Drupal users (uid `"0"`) are treated as logged-out regardless of the API response.

#### `LangService`
Single source of truth for the active UI language.

```typescript
lang          // readonly signal<string>  ('ar' | 'en')
setLang(lang) // called by RootLayoutComponent after translations load
```

All pipes and components that format locale-sensitive data inject `LangService` instead of reading `document.documentElement.lang` (which is only evaluated once at construction time).

#### `MetaService`
Manages page `<title>` and Open Graph meta tags.

```typescript
setTitle(title)
setDescription(description)
setKeywords(keywords)
setOgImage(url)
updateMetaTags({ title?, description?, keywords?, image? })
```

#### `LoaderService`
Controls the global full-screen loader and a secondary "short" loader.

```typescript
visible             // signal<boolean>
shortLoaderVisible  // signal<boolean>
show() / hide()     // hide() has a 500 ms debounce
showShort() / hideShort()
```

#### `SpeechService`
Browser Web Speech API wrapper for text-to-speech.

```typescript
speaking  // signal<boolean>
speak(text, lang?)   // 'ar' → 'ar-SA', 'en' → 'en-US'; cancels any in-progress speech
stop()
```

#### Domain Services
Each domain service injects `ApiService` and exposes typed observables.

| Service | Endpoint area |
|---|---|
| `NewsService` | `/api/News*` |
| `EventsService` | `/api/Events*` |
| `GalleryService` | `/api/Gallery*` |
| `GuidesService` | `/api/Guides*` — also handles favourites |
| `ProjectsService` | `/api/Projects*` |
| `PanoramasService` | `/api/Panoramic*` |
| `PostsService` | `/api/Posts*` — community talk |
| `AuthorsService` | `/api/Authors*` |
| `SearchService` | `/api/Search*` |
| `SidebarService` | `/api/Sidebar*` |
| `FooterService` | `/api/Footer*` |
| `DirectoryService` | `/api/Directory*` |
| `WeatherService` | `/api/Weather*` |
| `NavbarApiService` | `/api/Navbar*` |

---

### Interceptors

All three interceptors are functional (`HttpInterceptorFn`) and registered in `appConfig`.

| Interceptor | Behaviour |
|---|---|
| `langInterceptor` | Appends `?langcode=<active-lang>` to every API request. Skips `/assets/` and `/sites/default/files/`. |
| `csrfInterceptor` | Adds `X-CSRF-Token: <token>` header to all mutating requests (POST, PUT, PATCH, DELETE) when a token is available in `AuthService.csrfToken`. |
| `authInterceptor` | Ensures `withCredentials: true` for requests to the configured API host, so session cookies are sent cross-origin. |

---

### Guards

| Guard | Rule |
|---|---|
| `authGuard` | Functional guard. Redirects to `/:lang/login` when `AuthService.isAuthenticated()` is false. |

---

### Data Models

All models are plain TypeScript interfaces in `src/app/core/models/`.

| Model | Purpose |
|---|---|
| `User` | Authenticated user (uid, name, mail, roles, csrf_token, …) |
| `NewsItem` | News article fields |
| `EventModel` | Event (title, dates, category, location, …) |
| `GalleryModel` / `GalleryItem` | Gallery album and individual media items |
| `GuideModel` | Tourism guide place (location, rating, services, …) |
| `ProjectModel` | Development project (status, dates, location, …) |
| `PanoramaModel` | 360° panorama scene |
| `PostModel` | Community talk post |
| `AuthorModel` | Talk author profile |
| `SidebarModel` | CMS-driven sidebar widget data |
| `WeatherModel` | Current weather data |
| `PromoSlide` | Promo slider item |
| `DirectoryModel` | Useful contacts directory entry |
| `AppEnvironment` | Environment configuration shape |

---

## Feature Modules

Each feature is a directory under `src/app/features/` with its own route file and lazy-loaded standalone components.

### `home`
Landing page. Promo slider, weather widget, latest news, section hubs, quick links.

### `auth`
| Component | Route | Purpose |
|---|---|---|
| `LoginComponent` | `/login` | Username/password login form |
| `RegisterComponent` | `/register` | New account registration with captcha |
| `RestoreComponent` | `/restore` | Password restore email form |
| `RestorePasswordComponent` | `/ResetPasswordRequestForm` | Token-based new password form |
| `RestoreSuccessComponent` | `/restoresuccess` | Post-reset confirmation |
| `ExtAuthComponent` | `/extAuth/:socialName` | OAuth/social SSO callback handler |

### `city`
City section covering urban development facts and historical data.

| Component | Route | Purpose |
|---|---|---|
| `CityIndexComponent` | `/city` | City hub with section cards |
| `TimelineComponent` | `/city/timeline` | Interactive historical timeline with image galleries, map panels, and a collapsible events panel |
| `InfographicsComponent` | `/city/infographics` | SVG infographic viewer (per-language variants) |
| `ContactsComponent` | `/contacts` | City department contacts |
| `SectionListComponent` | `/city/l/:name` | Generic CMS-driven article list for a named section |

### `culture`
| Component | Route | Purpose |
|---|---|---|
| `CultureIndexComponent` | `/culture` | Culture hub |
| `GalleryComponent` | `/culture/gallery` | Community photo gallery with tag filtering |
| `GalleryDetailComponent` | `/culture/gallery/:id` | Single gallery — photo lightbox, map, likes |
| `BookComponent` | `/culture/book` | Digital book viewer |
| `AddGalleryComponent` | `/add/art` | Submit new artwork (auth required) |

### `events`
| Component | Route | Purpose |
|---|---|---|
| `EventsIndexComponent` | `/events` | Events hub with 6 category cards |
| `EventsCategoryComponent` | `/events/all`, `/events/c/:shortname` | Paginated events list, optional category filter |
| `EventDetailComponent` | `/events/:id` | Single event — map, dates, description, sharing |

### `moment`
Development projects, city services, and panoramic media.

| Component | Route | Purpose |
|---|---|---|
| `MomentIndexComponent` | `/moment` | Moment section hub |
| `MomentProjectsComponent` | `/moment/projects` | Projects list with text search and category filter |
| `ProjectDetailComponent` | `/moment/projects/:id` | Project detail — progress, map, media, contacts |
| `MomentPanoramasComponent` | `/moment/panoramic` | Panoramic 360° viewer (Photo Sphere Viewer) |
| `MomentServicesComponent` | `/moment/services` | City services listing with location/hours |
| `MomentServiceDetailComponent` | `/moment/services/:id` | Service detail — map, contact info, hours |

### `tourism`
| Component | Route | Purpose |
|---|---|---|
| `TourismIndexComponent` | `/tourism` | Tourism hub |
| `GuideComponent` | `/tourism/guide` | Tourism places list — map pin, category, distance, rating |
| `GuideDetailComponent` | `/tourism/guide/:id` | Place detail — star rating, map, services, reviews |

### `talk`
Community discussion section.

| Component | Route | Purpose |
|---|---|---|
| `TalkIndexComponent` | `/talk` | Community posts feed with category tabs |
| `AuthorsComponent` | `/talk/authors` | Author listing |
| `AuthorDetailComponent` | `/talk/authors/:id` | Author profile and posts |
| `AddPostComponent` | `/add/post` | Submit new post (auth required) |

### `article` / `post`
Generic detail pages reused across sections for CMS articles and community posts.

### `profile`
| Component | Route | Purpose |
|---|---|---|
| `ProfileViewComponent` | `/profile` | View own profile (auth required) |
| `ProfileEditComponent` | `/profile/edit` | Edit profile details (auth required) |

### `search`
`SearchComponent` — full-text global search across all content types.

### `pages`
| Component | Route | Purpose |
|---|---|---|
| `FooterPageComponent` | `/pages/:id` | CMS-managed static pages (privacy, terms, …) |
| `UsefulContactsComponent` | `/useful-contacts` | Curated contacts directory |
| `SitemapComponent` | `/sitemap` | Full site map |

### `section-list`
`SectionListComponent` — generic paginated article list, used by city, culture, and tourism under `/l/:name` routes.

### `not-found`
`NotFoundComponent` — 404 page, rendered for all unknown routes.

---

## Shared Layer

### Shared Components

Located in `src/app/shared/components/`. All are standalone with `OnPush`.

| Component | Selector | Purpose |
|---|---|---|
| `NavbarComponent` | `app-navbar` | Top navigation bar — section colour theming, language switcher, auth menu, mobile drawer |
| `FooterComponent` | `app-footer` | Footer — links, social icons, CMS-managed columns |
| `CardComponent` | `app-card` | Reusable content card (image, title, meta, badge) |
| `NewsCardComponent` | `app-news-card` | News-specific card variant |
| `BreadcrumbComponent` | `app-breadcrumb` | Route-driven breadcrumb trail |
| `SidebarComponent` | `app-sidebar` | CMS-driven sidebar widget container |
| `SectionHubComponent` | `app-section-hub` | Section landing hub with coloured icon cards |
| `LoaderComponent` | `app-loader` | Full-screen loading overlay (driven by `LoaderService`) |
| `FeedbackBarComponent` | `app-feedback-bar` | Toast/feedback notification bar |
| `DigitalStampComponent` | `app-digital-stamp` | "How to verify" digital stamp widget |
| `PanoramaViewerComponent` | `app-panorama-viewer` | Wraps `@photo-sphere-viewer/core` for 360° scenes |

---

### Pipes

Located in `src/app/shared/pipes/`. All are standalone.

#### `AppDatePipe` — `appDate`
Formats dates according to the active language:

- **Arabic** → Hijri calendar (Umm al-Qura), Arabic-Indic numerals via `Intl.DateTimeFormat` with `ca-islamic-umalqura-nu-arab` locale extension.
- **English** → Gregorian calendar, `en-GB` locale.

Accepts `number` (Unix seconds or ms), `string` (ISO-8601 or parseable), `Date`, or `null/undefined`.

| Format argument | Arabic example | English example |
|---|---|---|
| `'short'` (default) | `١٥ رجب ١٤٤٦` | `15 Apr 2025` |
| `'long'` | `١٥ ربيع الثاني ١٤٤٦ هـ` | `15 April 2025` |
| `'full'` | `الثلاثاء، ١٥ ربيع الثاني ١٤٤٦ هـ` | `Tuesday, 15 April 2025` |

```html
{{ timestamp | appDate }}
{{ timestamp | appDate:'short' }}
{{ dateString | appDate:'full' }}
```

Unix seconds detection: values `< 1e10` are treated as seconds and multiplied by 1000; values `≥ 1e10` are treated as milliseconds.

#### `SafeHtmlPipe` — `safeHtml`
Bypasses Angular's DomSanitizer for trusted CMS HTML content.

```html
<div [innerHTML]="htmlContent | safeHtml"></div>
```

#### `IslamicDatePipe` — `islamicYears` *(deprecated)*
Legacy alias that re-exports `AppDatePipe`. Use `appDate` in all new code.

---

### Icons

**Barrel file:** `src/app/shared/icons/index.ts`

Re-exports `HugeiconsIconComponent` from `@hugeicons/angular` and every icon object used in the app from `@hugeicons/core-free-icons`. This is the **only** import path components should use for icons.

```typescript
// In any component:
import { HugeiconsIconComponent, Search01Icon, ArrowLeft01Icon } from '../../shared/icons';

@Component({
  imports: [HugeiconsIconComponent],
  template: `<hugeicons-icon [icon]="Search01Icon" [size]="20" />`
})
export class MyComponent {
  readonly Search01Icon = Search01Icon;
}
```

**Global stroke defaults** in `src/styles.css` ensure all icons render correctly without needing `[strokeWidth]` on every tag:

```css
hugeicons-icon svg {
  display: block;
  stroke: currentColor;
  stroke-width: 1.5;
  stroke-linecap: round;
  stroke-linejoin: round;
}
```

Icons are grouped in the barrel by category: Navigation, Actions, UI/Status, Content & Media, Social, Location & Maps, Time & Calendar, People & Auth, Real Estate & City, and Miscellaneous.

---

## Internationalisation (i18n)

### Language in URL
The first URL segment (`ar` | `en`) is the language. Navigating to `/` redirects to `/ar`.

### Translation Loading — `RemoteTranslateLoader`
Translation strings come from two sources, deep-merged at runtime:

1. **Local** — `src/assets/i18n/{lang}.json` — app-specific keys (auth forms, UI labels, component strings).
2. **Remote** — `https://api.riyadh.sa/sites/default/files/translation.json` — CMS-managed content (navbar labels, section names, stamps, tabbar, …).

Remote wins when both sources define the same key. On remote fetch failure the app falls back gracefully to local strings only.

The loader normalises Drupal's bracket notation (`tabbar[0]`) and dot notation (`digital_stamp.how_to_verify`) into a proper nested object before merging.

### RTL / LTR
Bootstrap has two stylesheets: `bootstrap.css` (LTR) and `bootstrap.rtl.css` (RTL). `RootLayoutComponent` swaps them dynamically by updating the `href` of the `#bootstrap-css` `<link>` tag in `index.html`. The `<html dir>` attribute is also updated immediately so layout does not flash.

### Date Formatting
`AppDatePipe` uses the `Intl.DateTimeFormat` API with the `ar-SA-u-ca-islamic-umalqura-nu-arab` locale for Arabic dates (Hijri calendar, Arabic-Indic numerals) and `en-GB` for English dates.

---

## Styling System

### Global Styles (`src/styles.css`)
- Imports all global CSS files from `src/assets/css/`
- Defines CSS custom properties for the design token system
- Sets up font-face declarations for IBM Plex Sans Arabic and Riyadh City typefaces
- Provides `hugeicons-icon svg { stroke: currentColor; … }` for icon rendering

### Asset CSS Files
| File | Purpose |
|---|---|
| `dga-tokens.css` | Design system colour, spacing, radius, and typography tokens |
| `dga-base.css` | Base/reset styles derived from the DGA design system |
| `RCRC-Main.css` | Main app layout styles |
| `RCRC-Home.css` | Home page specific styles |
| `rcrc-components.css` | Shared component styles (cards, buttons, badges, …) |
| `layouts.css` | Grid and layout utilities |
| `app.css` | App-level utility overrides |
| `main.css` | Additional global styles |
| `bootstrap.css` / `bootstrap.rtl.css` | Bootstrap 5 (swapped dynamically for RTL/LTR) |
| `splide.min.css` | Splide carousel styles |

### Component Styles
Every component defines its styles inline using the `styles` array (or `` styles: [`...`] ``). Angular's view encapsulation scopes these styles to the component automatically. The `anyComponentStyle` budget is set to **2 kB warning / 4 kB error**.

---

## Environments & Build Configurations

### Environment Interface

```typescript
interface AppEnvironment {
  production: boolean;
  staging: boolean;
  apiUrl: string;
  googleMapsApiKey: string;
  facebookAppId: string;
  defaultLanguage: string;       // 'ar'
  supportedLanguages: string[];  // ['ar', 'en']
}
```

### Configurations

| Config | `production` | `staging` | `apiUrl` | Source maps | Optimisation |
|---|---|---|---|---|---|
| `development` | `false` | `false` | `https://api.riyadh.sa` | yes | no |
| `staging` | `false` | `true` | `https://staging-api.riyadh.sa` | yes | yes |
| `production` | `true` | `false` | `https://api.riyadh.sa` | no | yes |

### Bundle Budgets (production & staging)
- Initial bundle: **500 kB** warning / **1 MB** error
- Any component style: **2 kB** warning / **4 kB** error

---

## Development Setup

### Prerequisites
- Node.js 20+
- npm 10+
- Angular CLI 20 (`npm install -g @angular/cli`)

### Install

```bash
cd new-riyadh-ng
npm install
```

### Run Dev Server

```bash
# Default (development config, proxies /api → https://api.riyadh.sa)
npm start
# or
ng serve --proxy-config proxy.conf.json

# Specific configurations
npm run start:dev       # ng serve --configuration development
npm run start:staging   # ng serve --configuration staging
npm run start:prod      # ng serve --configuration production
```

The dev server starts at `http://localhost:4200`. Navigating to `/` redirects to `/ar`.

### API Proxy
`proxy.conf.json` proxies all `/api/*` requests to `https://api.riyadh.sa` during development, avoiding CORS issues.

```json
{
  "/api": {
    "target": "https://api.riyadh.sa",
    "secure": true,
    "changeOrigin": true
  }
}
```

---

## Build & Deployment

### Build Commands

```bash
npm run build             # production build (default)
npm run build:dev         # development build
npm run build:staging     # staging build
npm run build:prod        # production build

npm run build:stats       # production build + webpack stats.json
npm run analyze           # open bundle analyser (run after build:stats)
```

Output is written to `dist/new-riyadh-ng/browser/`.

### Lint

```bash
npm run lint
```

### Bundle Analysis

```bash
npm run build:stats
npm run analyze
```

Opens `webpack-bundle-analyzer` against the generated `stats.json`.

---

## Conventions & Patterns

### Component Pattern
All components follow this structure:

```typescript
@Component({
  selector: 'app-feature',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, TranslatePipe, HugeiconsIconComponent, AppDatePipe, /* ... */],
  styles: [`/* scoped styles */`],
  template: `<!-- inline template -->`
})
export class FeatureComponent {
  // 1. Injected services
  private api = inject(ApiService);
  private langService = inject(LangService);

  // 2. Icon constants (readonly, one per icon used in template)
  readonly ArrowLeft01Icon = ArrowLeft01Icon;

  // 3. State signals
  items = signal<Item[]>([]);
  loading = signal(true);

  // 4. Computed values
  filteredItems = computed(() => /* ... */);

  // 5. Lifecycle
  ngOnInit(): void { this.load(); }

  // 6. Private methods
  private load(): void { /* ... */ }
}
```

### Icon Usage
Always import from `../../shared/icons` (never directly from `@hugeicons/angular` or `@hugeicons/core-free-icons`):

```typescript
import { HugeiconsIconComponent, Search01Icon } from '../../shared/icons';
```

Declare as a `readonly` class property, then bind in template:

```html
<hugeicons-icon [icon]="Search01Icon" [size]="20" />
```

### Date Formatting
Always use the `appDate` pipe — never `DatePipe` or manual `new Date()` formatting in templates:

```html
{{ item.date | appDate }}          <!-- long (default) -->
{{ item.date | appDate:'short' }}  <!-- abbreviated month -->
{{ item.date | appDate:'full' }}   <!-- weekday + full month -->
```

### HTTP / API Calls
Use `ApiService.getList<T>()` for list endpoints (handles all Drupal envelope shapes automatically), and `ApiService.get<T>()` for single items or custom response shapes.

### Translation
Use `TranslatePipe` (`translate`) for all user-visible strings. Keys live in `src/assets/i18n/ar.json` and `src/assets/i18n/en.json`.

```html
{{ 'common.readMore' | translate }}
```

### Language-Aware Behaviour
Inject `LangService` and call `lang()` as a signal. Never read `document.documentElement.lang` directly in component code — it's set once at construction time.

### Signals over Observables in Templates
Prefer signals for component state. Use `toSignal()` when converting observables, and keep `async` pipe usage minimal.
