/** @format */

import { Component, inject, signal, computed, OnDestroy } from "@angular/core";
import { AppDatePipe } from "../../../shared/pipes/app-date.pipe";
import { ActivatedRoute } from "@angular/router";
import { TranslatePipe, TranslateService } from "@ngx-translate/core";
import { Subject } from "rxjs";
import { takeUntil } from "rxjs/operators";
import { EventsService } from "../../../core/services/events.service";
import { LoaderService } from "../../../core/services/loader.service";
import { EventItem } from "../../../core/models/event.model";
import { NewsCardComponent } from "../../../shared/components/news-card/news-card.component";
import { BreadcrumbComponent } from "../../../shared/components/breadcrumb/breadcrumb.component";
import { LangService } from "../../../core/services/lang.service";
import {
  HugeiconsIconComponent,
  ArrowRight01Icon,
  ArrowLeft01Icon,
} from "../../../shared/icons";

/**
 * Renders an event-card grid for either:
 *   - /events/all              (no shortname → fetch all)
 *   - /events/c/:shortname     (resolve shortname → target_id → category param)
 *
 * Both modes use numbered pagination. The CountedEvents endpoint returns a
 * `counters` total (overall, and per-category) so the exact page count is known
 * up front and clicking a page replaces the list with that page's items.
 */
@Component({
  selector: "app-events-category",
  standalone: true,
  imports: [
    TranslatePipe,
    AppDatePipe,
    NewsCardComponent,
    BreadcrumbComponent,
    HugeiconsIconComponent,
  ],
  styles: [
    `
      /* ── Pagination bar ────────────────────────────────────── */
      .pagination-row {
        display: flex;
        justify-content: center;
        padding: 40px 0 16px;
      }
      .pagination {
        display: inline-flex;
        align-items: center;
        gap: 2px;
      }
      .pg-btn {
        min-width: 36px;
        height: 36px;
        padding: 0 8px;
        border: none;
        background: transparent;
        color: #161616;
        font-family: var(--IBMPlexSansAR-R);
        font-size: 16px;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        transition: color 0.15s ease;
        position: relative;
      }
      .pg-btn:hover:not(:disabled):not(.active) {
        background-color: #f4f5f7;
      }
      .pg-btn:focus {
        outline: 2px solid var(--colors-gray-950);
        border-radius: 4px;
      }
      .pg-btn.active {
        font-family: var(--IBMPlexSansAR-R);
        font-weight: 400;
        border-radius: 6px;
      }
      .pg-btn.active::after {
        content: "";
        position: absolute;
        bottom: 2px;
        left: 50%;
        transform: translateX(-50%);
        width: 20px;
        height: 3px;
        background: var(--colors-brand-600, #1b8354);
        border-radius: 2px;
      }
      .pg-btn:disabled {
        opacity: 0.4;
        cursor: not-allowed;
      }
      .pg-ellipsis-wrap {
        position: relative;
        display: inline-flex;
      }
      .pg-ellipsis-btn {
        min-width: 36px;
        height: 36px;
        padding: 0 8px;
        border: 1.5px solid var(--colors-gray-300, #d1d5db);
        border-radius: 6px;
        background: transparent;
        color: var(--colors-gray-600, #4b5563);
        font-family: var(--IBMPlexSansAR-M, sans-serif);
        font-size: 14px;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        transition:
          border-color 0.15s,
          color 0.15s;
      }
      .pg-ellipsis-btn:hover,
      .pg-ellipsis-btn.open {
        border-color: var(--colors-brand-600, #1b8354);
        color: var(--colors-brand-600, #1b8354);
      }
      .pg-dropdown {
        position: absolute;
        top: calc(100% + 4px);
        left: 50%;
        transform: translateX(-50%);
        background: var(--colors-white, #fff);
        border: 1px solid var(--colors-gray-200, #e5e7eb);
        border-radius: 8px;
        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
        padding: 4px 0;
        z-index: 100;
        min-width: 60px;
        display: flex;
        flex-direction: column;
      }
      .pg-dropdown-item {
        padding: 6px 16px;
        background: transparent;
        border: none;
        font-family: var(--IBMPlexSansAR-M, sans-serif);
        font-size: 14px;
        color: var(--colors-gray-700, #374151);
        cursor: pointer;
        text-align: center;
        transition: background 0.12s;
      }
      .pg-dropdown-item:hover {
        background: var(--colors-brand-50, #ecfdf5);
        color: var(--colors-brand-700, #166c46);
      }
      .pg-dropdown-item.active {
        color: var(--colors-brand-600, #1b8354);
        font-family: var(--IBMPlexSansAR-SB);
        font-weight: 400;
      }

      .pg-dropdown-item:focus,
      .pg-ellipsis-btn:focus {
        border: 1px solid var(--colors-white) !important;
        text-decoration: none;
        outline: 2px solid var(--colors-gray-950) !important;
        border-radius: 4px;
      }

      /* Loading skeleton */
      .skeleton-card {
        background: var(--colors-white, #fff);
        border: 1px solid var(--colors-gray-200, #e5e7eb);
        border-radius: 16px;
        padding: var(--spacing-xl, 16px);
        display: flex;
        flex-direction: column;
        gap: var(--spacing-3xl, 24px);
        height: 100%;
      }
      .sk-img {
        height: 180px;
        border-radius: 8px;
        background: linear-gradient(
          90deg,
          var(--colors-gray-100) 25%,
          var(--colors-gray-50) 50%,
          var(--colors-gray-100) 75%
        );
        background-size: 400% 100%;
        animation: sk-shimmer 1.4s ease infinite;
      }
      .sk-body {
        display: flex;
        flex-direction: column;
        gap: var(--spacing-lg, 12px);
      }
      .sk-line {
        height: 13px;
        border-radius: 4px;
        background: linear-gradient(
          90deg,
          var(--colors-gray-100) 25%,
          var(--colors-gray-50) 50%,
          var(--colors-gray-100) 75%
        );
        background-size: 400% 100%;
        animation: sk-shimmer 1.4s ease infinite;
      }
      .sk-line.w40 {
        width: 40%;
      }
      .sk-line.w80 {
        width: 80%;
      }
      .sk-line.w60 {
        width: 60%;
      }
      @keyframes sk-shimmer {
        0% {
          background-position: 100% 0;
        }
        100% {
          background-position: -100% 0;
        }
      }

      .pg-static-ellipsis {
        min-width: 36px;
        height: 36px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        color: var(--colors-gray-400, #9ca3af);
        font-size: 14px;
        user-select: none;
      }

      .news-list-fade {
        opacity: 0.55;
        pointer-events: none;
        transition: opacity 0.15s ease;
      }
    `,
  ],
  template: `
    <app-breadcrumb [items]="breadcrumbs()" [pageTitle]="pageTitle()" />

    <section class="InnerContent">
      <div class="RCRCcontainer" style="flex-direction:column">
        <!-- <div class="Title-Home">
          <h2 class="Home-sectionTitle">{{ pageTitle() }}</h2>
        </div> -->

        <div class="News-List">
          @if (loading()) {
            @for (i of skeletons; track i) {
              <div class="News-Item">
                <div class="skeleton-card">
                  <div class="sk-img"></div>
                  <div class="sk-body">
                    <div class="sk-line w40"></div>
                    <div class="sk-line w80"></div>
                    <div class="sk-line w60"></div>
                  </div>
                </div>
              </div>
            }
          } @else if (events().length === 0) {
            <p
              style="grid-column:1/-1;text-align:center;color:var(--colors-gray-500);padding:40px 0"
            >
              {{ "search.noResults" | translate }}
            </p>
          } @else {
            @for (event of events(); track event.nid) {
              <div class="News-Item">
                <app-news-card
                  [title]="event.title"
                  [imageUrl]="
                    event.field_image || 'assets/images/default-img.png'
                  "
                  [date]="(event.field_date | appDate: 'both') ?? ''"
                  [tag]="event.category ?? ''"
                  actionLabel="talk.readMore"
                  [actionRoute]="['/', lang, 'events', event.link ?? event.nid]"
                  [linkState]="listCrumb() ? { crumb: listCrumb() } : null"
                />
              </div>
            }
          }
        </div>

        <!-- Numbered pagination — shown when there's more than one page -->
        @if (
          !loading() && events().length > 0 && (maxKnownPage() > 1 || hasMore())
        ) {
          <div class="pagination-row">
            <nav class="pagination" aria-label="pagination">
              <button
                type="button"
                class="pg-btn pg-arrow"
                [disabled]="paging() || currentPage() === 1"
                (click)="goToPage(currentPage() - 1)"
                aria-label="Previous page"
              >
                <hugeicons-icon
                  [icon]="lang === 'en' ? ArrowLeft01Icon : ArrowRight01Icon"
                  [size]="16"
                />
              </button>

              @for (p of windowPages(); track p; let fi = $index) {
                @if (fi === 1 && showStaticEllipsis()) {
                  <span class="pg-static-ellipsis">…</span>
                }
                <button
                  type="button"
                  class="pg-btn"
                  [class.active]="p === currentPage()"
                  [attr.aria-current]="p === currentPage() ? 'page' : null"
                  [disabled]="paging()"
                  (click)="goToPage(p)"
                >
                  {{ p }}
                </button>
              }

              @if (dropdownPages().length > 0) {
                <div class="pg-ellipsis-wrap">
                  <button
                    type="button"
                    class="pg-ellipsis-btn"
                    [class.open]="dropdownOpen()"
                    (click)="toggleDropdown()"
                    aria-label="More pages"
                  >
                    …
                  </button>
                  @if (dropdownOpen()) {
                    <div class="pg-dropdown">
                      @for (p of dropdownPages(); track p) {
                        <button
                          type="button"
                          class="pg-dropdown-item"
                          [class.active]="p === currentPage()"
                          (click)="goToPage(p); closeDropdown()"
                        >
                          {{ p }}
                        </button>
                      }
                    </div>
                  }
                </div>
              }

              @if (showLastPage()) {
                <button
                  type="button"
                  class="pg-btn"
                  [class.active]="maxKnownPage() === currentPage()"
                  [disabled]="paging()"
                  (click)="goToPage(maxKnownPage())"
                >
                  {{ maxKnownPage() }}
                </button>
              }

              <button
                type="button"
                class="pg-btn pg-arrow"
                [disabled]="
                  paging() || (!hasMore() && currentPage() >= maxKnownPage())
                "
                (click)="goToPage(currentPage() + 1)"
                aria-label="Next page"
              >
                <hugeicons-icon
                  [icon]="lang === 'en' ? ArrowRight01Icon : ArrowLeft01Icon"
                  [size]="16"
                />
              </button>
            </nav>
          </div>
        }
      </div>
    </section>
  `,
})
export class EventsCategoryComponent implements OnDestroy {
  readonly ArrowRight01Icon = ArrowRight01Icon;
  readonly ArrowLeft01Icon = ArrowLeft01Icon;

  private route = inject(ActivatedRoute);
  private eventsService = inject(EventsService);
  private loaderService = inject(LoaderService);
  private translate = inject(TranslateService);

  private langService = inject(LangService);
  get lang(): string {
    return this.langService.lang();
  }

  /** Items per page — 12 lays out as 3-col × 4-row on desktop. */
  private static readonly PAGE_SIZE = 12;

  // ── List state
  events = signal<EventItem[]>([]);
  loading = signal(true); // initial / route-change load
  paging = signal(false); // user clicked a page button
  pageTitle = signal("");
  breadcrumbs = signal<{ label: string; route?: string[] }[]>([]);
  /** This page's crumb (label + route) — passed to event cards so the event
   *  detail can show it as the parent step. */
  listCrumb = signal<{ label: string; route: string[] } | null>(null);

  // ── Pagination state
  currentPage = signal(1); // 1-based for display
  maxKnownPage = signal(1); // highest page number we've fetched so far
  hasMore = signal(false);

  // ── Mode state
  private isCategoryMode = false;
  private shortname: string | null = null;
  /** Cached after the first shortname → target_id resolution on a category page */
  private categoryTargetId: string | null = null;

  /* ── Pagination computed signals ─────────────────────────────────────────
     maxKnownPage is the true last page (derived from the counters total), so
     every window is bounded by it — no phantom pages beyond the real count. */
  windowPages = computed<number[]>(() => {
    const cur = this.currentPage();
    const max = this.maxKnownPage();

    if (cur <= 5) {
      const count = Math.min(5, max);
      return Array.from({ length: count }, (_, i) => i + 1);
    }
    const win: number[] = [1];
    const winEnd = Math.min(cur + 1, max);
    for (let p = cur - 1; p <= winEnd; p++) win.push(p);
    return win;
  });

  showStaticEllipsis = computed(() => this.currentPage() > 5);

  dropdownPages = computed<number[]>(() => {
    const cur = this.currentPage();
    const max = this.maxKnownPage();

    const start = cur <= 5 ? 6 : cur + 2;
    const end = Math.min(start + 9, max - 1);
    if (start > end) return [];
    return Array.from({ length: end - start + 1 }, (_, i) => i + start);
  });

  showLastPage = computed(() => {
    const max = this.maxKnownPage();
    const cur = this.currentPage();
    const lastInWindow = cur <= 5 ? Math.min(5, max) : Math.min(cur + 1, max);
    return max > lastInWindow;
  });

  dropdownOpen = signal(false);

  toggleDropdown(): void {
    this.dropdownOpen.update((v) => !v);
  }

  closeDropdown(): void {
    this.dropdownOpen.set(false);
  }

  readonly skeletons = [1, 2, 3, 4, 5, 6];
  private destroy$ = new Subject<void>();

  constructor() {
    this.route.paramMap.pipe(takeUntil(this.destroy$)).subscribe((params) => {
      const shortname = params.get("shortname");
      // Reset everything on route change
      this.currentPage.set(1);
      this.maxKnownPage.set(1);
      this.hasMore.set(false);
      this.events.set([]);
      this.categoryTargetId = null;
      this.shortname = shortname;
      this.isCategoryMode = !!shortname;

      if (shortname) {
        this.loadCategoryPage(shortname, 1);
      } else {
        this.loadAllPage(1);
      }
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /** Public click handler — used by every numbered button and prev/next arrows. */
  goToPage(target: number): void {
    if (target < 1 || target === this.currentPage() || this.paging()) return;
    // Don't let "next" race past the known boundary
    if (target > this.maxKnownPage() && !this.hasMore()) return;

    if (this.isCategoryMode && this.shortname) {
      this.loadCategoryPage(this.shortname, target);
    } else {
      this.loadAllPage(target);
    }
  }

  // ── /events/all — all events, paginated
  private loadAllPage(pageDisplay: number): void {
    const isInitial = pageDisplay === 1 && this.events().length === 0;
    this.beginLoad(isInitial);

    if (pageDisplay === 1) {
      const title = this.translate.instant("events.all");
      this.pageTitle.set(title);
      this.setBreadcrumbs(title);
    }

    this.eventsService
      .getEventsWithTotal({
        page: pageDisplay - 1, // API is 0-based
        items: EventsCategoryComponent.PAGE_SIZE,
        lang: this.lang,
      })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: ({ items, total }) =>
          this.applyPage(items, pageDisplay, isInitial, total),
        error: () => this.failLoad(isInitial),
      });
  }

  // ── /events/c/:shortname — category-filtered, paginated
  private loadCategoryPage(shortname: string, pageDisplay: number): void {
    const isInitial = pageDisplay === 1 && this.events().length === 0;
    this.beginLoad(isInitial);

    // First page on this category — resolve shortname → target_id
    if (!this.categoryTargetId) {
      this.eventsService
        .getEventsByShortname(
          shortname,
          pageDisplay - 1,
          EventsCategoryComponent.PAGE_SIZE,
          this.lang,
        )
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: ({ events, categoryName, targetId, total }) => {
            this.categoryTargetId = targetId || null;
            const title = categoryName || shortname;
            this.pageTitle.set(title);
            this.setBreadcrumbs(title);
            this.applyPage(events, pageDisplay, isInitial, total);
          },
          error: () => this.failLoad(isInitial),
        });
      return;
    }

    // Subsequent pages — direct API call with cached target_id
    this.eventsService
      .getEventsByCategoryId(this.categoryTargetId, {
        page: pageDisplay - 1,
        items: EventsCategoryComponent.PAGE_SIZE,
        lang: this.lang,
      })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: ({ items, total }) =>
          this.applyPage(items, pageDisplay, isInitial, total),
        error: () => this.failLoad(isInitial),
      });
  }

  // ── Internal helpers
  private beginLoad(isInitial: boolean): void {
    if (isInitial) {
      this.loading.set(true);
      this.loaderService.show();
    } else {
      this.paging.set(true);
    }
  }

  private applyPage(
    data: EventItem[],
    pageDisplay: number,
    isInitial: boolean,
    total = 0,
  ): void {
    // Requested page is past the real end — don't strand the user on an empty
    // view; drop the phantom pages and stay on the current page.
    if (!isInitial && data.length === 0 && pageDisplay > 1) {
      this.maxKnownPage.set(Math.max(1, pageDisplay - 1));
      this.hasMore.set(false);
      this.paging.set(false);
      return;
    }

    // Numbered pagination — each page replaces the list (not appended).
    this.events.set(data);
    this.currentPage.set(pageDisplay);

    if (data.length < EventsCategoryComponent.PAGE_SIZE) {
      // A short page is the last one — cap even if the total suggested more.
      this.maxKnownPage.set(pageDisplay);
      this.hasMore.set(false);
    } else if (total > 0) {
      // Full page + known total — derive the exact last page.
      const lastPage = Math.max(
        1,
        Math.ceil(total / EventsCategoryComponent.PAGE_SIZE),
      );
      this.maxKnownPage.set(Math.max(pageDisplay, lastPage));
      this.hasMore.set(pageDisplay < lastPage);
    } else {
      // No total — grow the page list as the user clicks deeper.
      if (pageDisplay > this.maxKnownPage()) this.maxKnownPage.set(pageDisplay);
      this.hasMore.set(true);
    }

    if (isInitial) {
      this.loading.set(false);
      this.loaderService.hide();
    } else {
      this.paging.set(false);
    }
    if (!isInitial && typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  private failLoad(isInitial: boolean): void {
    if (isInitial) {
      this.events.set([]);
      this.loading.set(false);
      this.loaderService.hide();
    }
    this.hasMore.set(false);
    this.paging.set(false);
  }

  private setBreadcrumbs(title: string): void {
    const route =
      this.isCategoryMode && this.shortname
        ? ["/", this.lang, "events", "c", this.shortname]
        : ["/", this.lang, "events", "all"];
    this.listCrumb.set({ label: title, route });
    this.breadcrumbs.set([
      { label: this.translate.instant("navbar.home"), route: ["/", this.lang] },
      {
        label: this.translate.instant("events.title"),
        route: ["/", this.lang, "events"],
      },
      { label: title },
    ]);
  }
}
