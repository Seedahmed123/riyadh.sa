import { Component, inject, signal, computed, effect } from '@angular/core';
import { Router } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { Observable, of } from 'rxjs';
import { catchError, map, switchMap } from 'rxjs/operators';
import { ApiService } from '../../../core/services/api.service';
import { LoaderService } from '../../../core/services/loader.service';
import { NewsService } from '../../../core/services/news.service';
import { NewsItem } from '../../../core/models/news.model';
import { LangService } from '../../../core/services/lang.service';
import { BreadcrumbComponent } from '../../../shared/components/breadcrumb/breadcrumb.component';
import { NewsCardComponent } from '../../../shared/components/news-card/news-card.component';
import {
  HugeiconsIconComponent,
  /* ArrowLeft01Icon, */
  /* ArrowRight01Icon, */
  ImageNotFound01Icon,
} from '../../../shared/icons';

const PAGE_SIZE = 12;

@Component({
  selector: 'app-book',
  standalone: true,
  imports: [TranslatePipe, BreadcrumbComponent, NewsCardComponent, HugeiconsIconComponent],
  styles: [`
    :host { display: block; }

    /* ── Grid ── */
    .book-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: var(--spacing-3xl, 24px);
      margin-bottom: var(--spacing-5xl, 40px);
    }
    @media (max-width: 991px) { .book-grid { grid-template-columns: repeat(2, 1fr); } }
    @media (max-width: 576px)  { .book-grid { grid-template-columns: 1fr; } }

    /* ── Skeleton ── */
    .skel {
      border-radius: 8px;
      background: linear-gradient(90deg, var(--colors-gray-100) 25%, var(--colors-gray-50) 50%, var(--colors-gray-100) 75%);
      background-size: 400% 100%;
      animation: sk 1.4s ease infinite;
    }
    @keyframes sk { 0% { background-position:100% 0; } 100% { background-position:-100% 0; } }
    .sk-card { border:1px solid var(--colors-gray-200); border-radius:16px; overflow:hidden; }

    /* ── Pagination ── */
    /*
    .pagination-row { display:flex; justify-content:center; padding:32px 0 16px; }
    .pagination { display:inline-flex; align-items:center; gap:2px; }
    .pg-btn {
      min-width:36px; height:36px; padding:0 8px; border:none; background:transparent;
      color:var(--colors-gray-600,#4b5563); font-family:var(--IBMPlexSansAR-M,sans-serif);
      font-size:14px; cursor:pointer; display:inline-flex; align-items:center;
      justify-content:center; transition:color .15s ease; position:relative;
    }
    .pg-btn:hover:not(:disabled):not(.active) { color:var(--colors-brand-600,#1b8354); }
    .pg-btn.active {
      color:var(--colors-brand-600,#1b8354); font-family:var(--IBMPlexSansAR-SB,sans-serif);
      font-weight:600; border:1.5px solid var(--colors-brand-600,#1b8354); border-radius:6px;
    }
    .pg-btn.active::after {
      content:''; position:absolute; bottom:2px; left:50%; transform:translateX(-50%);
      width:20px; height:3px; background:var(--colors-brand-600,#1b8354); border-radius:2px;
    }
    .pg-btn:disabled { opacity:.4; cursor:not-allowed; }
    .pg-static-ellipsis {
      min-width:36px; height:36px; display:inline-flex; align-items:center;
      justify-content:center; color:var(--colors-gray-400,#9ca3af); font-size:14px; user-select:none;
    }
    .pg-ellipsis-wrap { position:relative; display:inline-flex; }
    .pg-ellipsis-btn {
      min-width:36px; height:36px; padding:0 8px;
      border:1.5px solid var(--colors-gray-300,#d1d5db); border-radius:6px;
      background:transparent; color:var(--colors-gray-600,#4b5563);
      font-family:var(--IBMPlexSansAR-M,sans-serif); font-size:14px; cursor:pointer;
      display:inline-flex; align-items:center; justify-content:center;
      transition:border-color .15s, color .15s;
    }
    .pg-ellipsis-btn:hover, .pg-ellipsis-btn.open {
      border-color:var(--colors-brand-600,#1b8354); color:var(--colors-brand-600,#1b8354);
    }
    .pg-dropdown {
      position:absolute; top:calc(100% + 4px); left:50%; transform:translateX(-50%);
      background:var(--colors-white,#fff); border:1px solid var(--colors-gray-200,#e5e7eb);
      border-radius:8px; box-shadow:0 4px 16px rgba(0,0,0,.1); padding:4px 0;
      z-index:100; min-width:60px; display:flex; flex-direction:column;
    }
    .pg-dropdown-item {
      padding:6px 16px; background:transparent; border:none;
      font-family:var(--IBMPlexSansAR-M,sans-serif); font-size:14px;
      color:var(--colors-gray-700,#374151); cursor:pointer; text-align:center; transition:background .12s;
    }
    .pg-dropdown-item:hover { background:var(--colors-brand-50,#ecfdf5); color:var(--colors-brand-700,#166c46); }
    .pg-dropdown-item.active { color:var(--colors-brand-600,#1b8354); font-weight:600; }
    */

    /* ── Load More ─────────────────────────────────────────────────── */
    .load-more-wrap {
      display: flex;
      justify-content: center;
      padding: 32px 0 16px;
    }
  `],
  template: `
    <app-breadcrumb
      [items]="[
        { label: ('navbar.home' | translate), route: ['/', lang] },
        { label: ('culture.title' | translate), route: ['/', lang, 'culture'] },
        { label: ('culture.book' | translate) },
      ]"
      [pageTitle]="'culture.book' | translate"
    />

    <section class="InnerContent">
      <div class="RCRCcontainer" style="flex-direction:column">

        <!-- Loading skeleton -->
        @if (loading()) {
          <div class="book-grid">
            @for (n of skeletons; track n) {
              <div class="sk-card">
                <div class="skel" style="height:200px"></div>
                <div style="padding:16px;display:flex;flex-direction:column;gap:10px">
                  <div class="skel" style="height:16px;width:65%"></div>
                  <div class="skel" style="height:13px;width:90%"></div>
                  <div class="skel" style="height:36px;margin-top:8px"></div>
                </div>
              </div>
            }
          </div>

        <!-- Empty -->
        } @else if (items().length === 0) {
          <div style="text-align:center;padding:60px 0;color:var(--colors-gray-400)">
            <hugeicons-icon [icon]="EmptyIcon" [size]="48" />
            <p style="margin-top:12px;font-family:var(--IBMPlexSansAR-R)">{{ 'culture.book.none' | translate }}</p>
          </div>

        <!-- Grid -->
        } @else {
          <div class="book-grid">
            @for (item of pagedItems(); track item.nid) {
              <app-news-card
                class="culture-card"
                [title]="item.title"
                [imageUrl]="item.field_image || 'assets/images/default-img.png'"
                [tag]="item.category ?? ''"
                [actionRoute]="['/', lang, 'culture', 'article', item.link || item.nid]"
                actionLabel="talk.readMore"
              />
            }
          </div>

          <!-- Load More -->
          @if (!allLoaded()) {
            <div class="load-more-wrap">
              <button class="RCRC_primaryBTN" (click)="loadMore()">
                {{ 'common.loadMore' | translate }}
              </button>
            </div>
          }

          <!-- Pagination -->
          <!--
          @if (totalPages() > 1) {
            <div class="pagination-row">
              <nav class="pagination" aria-label="pagination">
                <button type="button" class="pg-btn" [disabled]="currentPage() === 1"
                  (click)="goToPage(currentPage() - 1)">
                  <hugeicons-icon [icon]="lang === 'en' ? ArrowLeft01Icon : ArrowRight01Icon" [size]="16" />
                </button>

                @for (p of windowPages(); track p; let fi = $index) {
                  @if (fi === 1 && showStaticEllipsis()) {
                    <span class="pg-static-ellipsis">…</span>
                  }
                  <button type="button" class="pg-btn" [class.active]="p === currentPage()"
                    (click)="goToPage(p)">{{ p }}</button>
                }

                @if (dropdownPages().length > 0) {
                  <div class="pg-ellipsis-wrap">
                    <button type="button" class="pg-ellipsis-btn"
                      [class.open]="dropdownOpen()" (click)="dropdownOpen.set(!dropdownOpen())">…</button>
                    @if (dropdownOpen()) {
                      <div class="pg-dropdown">
                        @for (p of dropdownPages(); track p) {
                          <button type="button" class="pg-dropdown-item"
                            [class.active]="p === currentPage()"
                            (click)="goToPage(p)">{{ p }}</button>
                        }
                      </div>
                    }
                  </div>
                }

                @if (showLastPage()) {
                  <button type="button" class="pg-btn"
                    [class.active]="currentPage() === totalPages()"
                    (click)="goToPage(totalPages())">{{ totalPages() }}</button>
                }

                <button type="button" class="pg-btn" [disabled]="currentPage() >= totalPages()"
                  (click)="goToPage(currentPage() + 1)">
                  <hugeicons-icon [icon]="lang === 'en' ? ArrowRight01Icon : ArrowLeft01Icon" [size]="16" />
                </button>
              </nav>
            </div>
          }
          -->
        }
      </div>
    </section>
  `,
})
export class BookComponent {
  /* readonly ArrowLeft01Icon  = ArrowLeft01Icon; */
  /* readonly ArrowRight01Icon = ArrowRight01Icon; */
  readonly EmptyIcon        = ImageNotFound01Icon;

  private apiService    = inject(ApiService);
  private loaderService = inject(LoaderService);
  private langService   = inject(LangService);
  private router        = inject(Router);

  get lang(): string { return this.langService.lang(); }

  items   = signal<NewsItem[]>([]);
  loading = signal(true);

  readonly skeletons = Array.from({ length: PAGE_SIZE }, (_, i) => i + 1);

  // ── Load More ──────────────────────────────────────────────────
  visibleCount = signal(12);

  pagedItems = computed(() => this.items().slice(0, this.visibleCount()));

  allLoaded = computed(() => this.visibleCount() >= this.items().length);

  loadMore(): void {
    this.visibleCount.update(v => v + 12);
  }

  // ── Pagination (commented out) ──────────────────────────────────
  /*
  currentPage  = signal(1);
  dropdownOpen = signal(false);

  totalPages = computed(() => Math.max(1, Math.ceil(this.items().length / PAGE_SIZE)));

  pagedItems = computed(() => {
    const start = (this.currentPage() - 1) * PAGE_SIZE;
    return this.items().slice(start, start + PAGE_SIZE);
  });

  windowPages = computed<number[]>(() => {
    const cur = this.currentPage();
    const max = this.totalPages();
    if (cur <= 5) return Array.from({ length: Math.min(5, max) }, (_, i) => i + 1);
    const win: number[] = [1];
    for (let p = cur - 1; p <= Math.min(cur + 1, max); p++) win.push(p);
    return win;
  });

  showStaticEllipsis = computed(() => this.currentPage() > 5);

  dropdownPages = computed<number[]>(() => {
    const cur = this.currentPage();
    const max = this.totalPages();
    const start = cur <= 5 ? 6 : cur + 2;
    const end   = Math.min(start + 9, max - 1);
    if (start > end) return [];
    return Array.from({ length: end - start + 1 }, (_, i) => i + start);
  });

  showLastPage = computed(() => {
    const max = this.totalPages();
    const cur = this.currentPage();
    return max > (cur <= 5 ? 5 : Math.min(cur + 1, max));
  });

  goToPage(page: number): void {
    if (page < 1 || page > this.totalPages()) return;
    this.currentPage.set(page);
    this.dropdownOpen.set(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  */

  /** A menu name as plain text (the API may send "&amp;" for "&"). */
  private static plain(text: string): string {
    return String(text ?? '')
      .replace(/&amp;/g, '&')
      .replace(/&quot;/g, '"')
      .replace(/&#0?39;|&apos;/g, "'")
      .trim();
  }

  constructor() {
    effect((onCleanup) => {
      const lang = this.langService.lang();
      this.loading.set(true);
      this.visibleCount.set(12);
      this.loaderService.show();

      // The Book of the Month is decided by PUBLISHING: the books are the art & culture articles
      // whose section ("Grid name") is this page's own entry of the side menu — "كتاب الشهر" /
      // "Book of the Month" — and the API returns the published ones only, newest first.
      //   • one published book  → it IS the book of the month: its article opens directly;
      //   • several published   → they are listed, newest first;
      //   • none published      → the page says so. Nothing else is listed in their place.
      // The entry is found by its link (…/book) or its book icon, so the page follows the name the
      // menu gives the section; the section is also tried under its grid name and under "book".
      const fallbackName = lang === 'ar' ? 'كتاب الشهر' : 'Book of the Month';
      const list = (gridName: string) =>
        this.apiService.getList<any>('/api/ArtCultureArticles', {
          '_format': 'json',
          langcode: lang,
          items_per_page: '100',
          grid_name: gridName,
        }).pipe(catchError(() => of([] as any[])));
      // the first of the section's possible names that has books
      const firstWithBooks = (names: string[]): Observable<any[]> =>
        names.length === 0
          ? of([] as any[])
          : list(names[0]).pipe(
              switchMap((books) => (books.length || names.length === 1 ? of(books) : firstWithBooks(names.slice(1)))),
            );

      const sub = this.apiService
        .getList<any>('/api/ArtCultureSidebar', { '_format': 'json', langcode: lang })
        .pipe(
          catchError(() => of([] as any[])),
          map((menu) => {
            const entry =
              menu.find((m: any) => /(^|\/)book\/?$/i.test(String(m?.link ?? ''))) ??
              menu.find((m: any) => /^book/i.test(String(m?.icon ?? '')));
            const names = [
              BookComponent.plain(entry?.name ?? entry?.translatable_name ?? ''),
              BookComponent.plain(entry?.grid_name ?? ''),
              fallbackName,
              'book',
            ].filter((n) => n.length > 0);
            return names.filter((n, at) => names.findIndex((x) => x.toLowerCase() === n.toLowerCase()) === at);
          }),
          switchMap((names) => firstWithBooks(names)),
        )
        .subscribe({
        next: (raw) => {
          if (raw.length === 1) {
            // the one published book is the Book of the Month: open it (Back returns to where
            // the visitor came from, not to an empty step)
            const only = raw[0];
            const address = String(only.link || only.id || only.nid || '');
            if (address) {
              this.loaderService.hide();
              this.router.navigate(['/', lang, 'culture', 'article', address], { replaceUrl: true });
              return;
            }
          }
          this.items.set(raw.map((r: any) => ({
            nid:          String(r.id ?? r.nid ?? ''),
            link:         r.link ?? '',
            title:        r.title ?? '',
            body_summary: r.body_summary ?? r.summary ?? '',
            field_image:  r.field_image ?? r.image_preview?.url ?? '',
            created:      ApiService.toMs(r.created),
            category:     r.category ?? '',
          } as NewsItem)));
          this.loading.set(false);
          this.loaderService.hide();
        },
        error: () => {
          this.loading.set(false);
          this.loaderService.hide();
        },
      });
      onCleanup(() => sub.unsubscribe());
    });
  }
}
