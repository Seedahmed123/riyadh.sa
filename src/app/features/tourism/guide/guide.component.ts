/** @format */

import { Component, inject, signal, computed, effect } from "@angular/core";
import { TranslatePipe } from "@ngx-translate/core";
import { GuidesService } from "../../../core/services/guides.service";
import { LoaderService } from "../../../core/services/loader.service";
import { Guide } from "../../../core/models/guide.model";
import { BreadcrumbComponent } from "../../../shared/components/breadcrumb/breadcrumb.component";
import { NewsCardComponent } from "../../../shared/components/news-card/news-card.component";
import { LangService } from "../../../core/services/lang.service";
import {
  HugeiconsIconComponent,
  MapPinIcon,
  MapPinpoint01Icon,
  Route02Icon,
  EyeIcon,
  StarIcon,
  FavouriteIcon,
  ArrowLeft01Icon,
  ArrowRight01Icon,
  Loading02Icon,
} from "../../../shared/icons";

@Component({
  selector: "app-guide",
  standalone: true,
  imports: [
    TranslatePipe,
    BreadcrumbComponent,
    HugeiconsIconComponent,
    NewsCardComponent,
  ],
  styles: [
    `
      :host {
        display: block;
      }

      /* ── Guide card grid ────────────────────────────────────────────────── */
      .guide-grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: var(--spacing-3xl, 24px);
        margin-bottom: var(--spacing-5xl, 40px);
      }
      @media (max-width: 991px) {
        .guide-grid {
          grid-template-columns: repeat(2, 1fr);
        }
      }
      @media (max-width: 576px) {
        .guide-grid {
          grid-template-columns: 1fr;
        }
      }

      /* ── Loading skeleton ───────────────────────────────────────────────── */
      .guide-grid-sk {
        margin-bottom: var(--spacing-5xl, 40px);
      }
      .sk-card {
        border-radius: var(--radius-2xl, 16px);
        border: 1px solid var(--colors-gray-100);
        overflow: hidden;
      }
      .skel {
        background: linear-gradient(
          90deg,
          var(--colors-gray-100) 25%,
          var(--colors-gray-50) 50%,
          var(--colors-gray-100) 75%
        );
        background-size: 400% 100%;
        animation: skel-shimmer 1.4s ease infinite;
      }
      @keyframes skel-shimmer {
        0% {
          background-position: 100% 0;
        }
        100% {
          background-position: -100% 0;
        }
      }
      /* ── Numbered pagination ────────────────────────────────────────────── */
      .pagination-row {
        display: flex;
        justify-content: center;
        padding: 0 0 var(--spacing-5xl, 40px);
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
      .pg-dropdown-item:focus,
      .pg-ellipsis-btn:focus {
        border: 1px solid var(--colors-white) !important;
        text-decoration: none;
        outline: 2px solid var(--colors-gray-950) !important;
        border-radius: 4px;
      }

      /* ── Empty ──────────────────────────────────────────────────────────── */
      .empty-state {
        grid-column: 1 / -1;
        text-align: center;
        padding: 60px 20px;
        color: var(--colors-gray-400);
      }
      .empty-state i {
        font-size: 48px;
        display: block;
        margin-bottom: 12px;
        color: var(--colors-gray-300);
      }
    `,
  ],
  template: `
    <app-breadcrumb
      [items]="[
        { label: ('navbar.home' | translate), route: ['/', lang] },
        { label: ('tourism.title' | translate), route: ['/', lang, 'tourism'] },
        { label: ('tourism.guide' | translate) },
      ]"
      [pageTitle]="'tourism.guide' | translate"
    />

    <section class="InnerContent">
      <div class="RCRCcontainer" style="flex-direction:column">
        <!-- <div class="Title-Home">
          <h2 class="Home-sectionTitle">{{ 'tourism.guide' | translate }}</h2>
        </div> -->

        <!-- Loading skeleton -->
        @if (loading() && guides().length === 0) {
          <div class="guide-grid guide-grid-sk">
            @for (n of skeletons; track n) {
              <div class="sk-card">
                <div class="skel" style="height:220px"></div>
                <div class="sk-body">
                  <div
                    class="skel"
                    style="height:18px;width:70%;border-radius:6px"
                  ></div>
                  <div
                    class="skel"
                    style="height:13px;width:100%;border-radius:4px"
                  ></div>
                  <div
                    class="skel"
                    style="height:13px;width:85%;border-radius:4px"
                  ></div>
                  <div
                    class="skel"
                    style="height:13px;width:60%;border-radius:4px"
                  ></div>
                </div>
              </div>
            }
          </div>

          <!-- Empty state -->
        } @else if (!loading() && guides().length === 0) {
          <div class="guide-grid">
            <div class="empty-state">
              <hugeicons-icon [icon]="MapPinIcon" [size]="48" />
              <p>{{ "common.error" | translate }}</p>
            </div>
          </div>

          <!-- Card grid -->
        } @else {
          <div class="guide-grid">
            @for (guide of guides(); track guide.nid) {
              <app-news-card
                [title]="guide.title"
                [imageUrl]="
                  guide.field_image || 'assets/images/default-img.png'
                "
                [actionRoute]="['/', lang, 'tourism', 'guide', guide.link || guide.nid]"
                actionLabel="guide.explore"
              />
            }
          </div>

          <!-- Numbered pagination — shown when there's more than one page -->
          @if (guides().length > 0 && (maxKnownPage() > 1 || hasMore())) {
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
        }
      </div>
    </section>

    <style>
      @keyframes spin {
        to {
          transform: rotate(360deg);
        }
      }
    </style>
  `,
})
export class GuideComponent {
  readonly MapPinIcon = MapPinIcon;
  readonly MapPinpoint01Icon = MapPinpoint01Icon;
  readonly Route02Icon = Route02Icon;
  readonly EyeIcon = EyeIcon;
  readonly StarIcon = StarIcon;
  readonly FavouriteIcon = FavouriteIcon;
  readonly ArrowLeft01Icon = ArrowLeft01Icon;
  readonly ArrowRight01Icon = ArrowRight01Icon;
  readonly Loading02Icon = Loading02Icon;

  private guidesService = inject(GuidesService);
  private loaderService = inject(LoaderService);

  private langService = inject(LangService);
  get lang(): string {
    return this.langService.lang();
  }

  /** Items per page — matches the 3-col grid (3 × 4). */
  private static readonly PAGE_SIZE = 12;

  guides = signal<Guide[]>([]);
  loading = signal(true); // initial load
  paging = signal(false); // page-button click

  // ── Pagination state
  currentPage = signal(1); // 1-based for display
  maxKnownPage = signal(1); // true last page (from counters total)
  hasMore = signal(false);
  dropdownOpen = signal(false);

  readonly skeletons = [1, 2, 3];

  /* ── Pagination computed signals — every window is bounded by maxKnownPage
     (the true last page derived from the counters total). */
  windowPages = computed<number[]>(() => {
    const cur = this.currentPage();
    const max = this.maxKnownPage();
    if (cur <= 5) {
      return Array.from({ length: Math.min(5, max) }, (_, i) => i + 1);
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

  toggleDropdown(): void {
    this.dropdownOpen.update((v) => !v);
  }
  closeDropdown(): void {
    this.dropdownOpen.set(false);
  }

  constructor() {
    effect((onCleanup) => {
      this.langService.lang(); // re-run effect on lang change
      this.currentPage.set(1);
      this.maxKnownPage.set(1);
      this.hasMore.set(false);
      this.guides.set([]);
      // `isInitial` is passed explicitly (not derived from guides()) — reading
      // guides() here would make it an effect dependency and loop on every set.
      const sub = this.loadPage(1, true);
      onCleanup(() => sub.unsubscribe());
    });
  }

  goToPage(target: number): void {
    if (target < 1 || target === this.currentPage() || this.paging()) return;
    if (target > this.maxKnownPage() && !this.hasMore()) return;
    this.loadPage(target, false);
  }

  private loadPage(pageDisplay: number, isInitial: boolean) {
    if (isInitial) {
      this.loading.set(true);
      this.loaderService.show();
    } else {
      this.paging.set(true);
    }
    return this.guidesService
      .getGuides(pageDisplay - 1, GuideComponent.PAGE_SIZE)
      .subscribe({
        next: ({ items, total }) => {
          // Past the real end — don't strand the user; drop phantom pages.
          if (!isInitial && items.length === 0 && pageDisplay > 1) {
            this.maxKnownPage.set(Math.max(1, pageDisplay - 1));
            this.hasMore.set(false);
            this.paging.set(false);
            return;
          }
          // De-duplicate by nid for display (API returns AR/EN duplicates), but
          // use the raw page length for the boundary checks below.
          const seen = new Set<string>();
          const data = items.filter((g) => !seen.has(g.nid) && seen.add(g.nid));
          this.guides.set(data);
          this.currentPage.set(pageDisplay);

          if (items.length < GuideComponent.PAGE_SIZE) {
            // Short page — last one; cap regardless of the total estimate.
            this.maxKnownPage.set(pageDisplay);
            this.hasMore.set(false);
          } else if (total > 0) {
            const lastPage = Math.max(
              1,
              Math.ceil(total / GuideComponent.PAGE_SIZE),
            );
            this.maxKnownPage.set(Math.max(pageDisplay, lastPage));
            this.hasMore.set(pageDisplay < lastPage);
          } else {
            if (pageDisplay > this.maxKnownPage())
              this.maxKnownPage.set(pageDisplay);
            this.hasMore.set(true);
          }
          if (isInitial) {
            this.loading.set(false);
            this.loaderService.hide();
          } else {
            this.paging.set(false);
            if (typeof window !== "undefined") {
              window.scrollTo({ top: 0, behavior: "smooth" });
            }
          }
        },
        error: () => {
          this.loading.set(false);
          this.paging.set(false);
          this.hasMore.set(false);
          this.loaderService.hide();
        },
      });
  }
}
