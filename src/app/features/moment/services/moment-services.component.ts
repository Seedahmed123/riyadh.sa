/** @format */

import {
  Component,
  inject,
  signal,
  computed,
  effect,
  AfterViewChecked,
  ViewChild,
  ElementRef,
} from "@angular/core";
import { TranslatePipe, TranslateService } from "@ngx-translate/core";
import { DirectoryService } from "../../../core/services/directory.service";
import { LoaderService } from "../../../core/services/loader.service";
import {
  DirectoryItem,
  DirectoryCategory,
} from "../../../core/models/directory.model";
import { BreadcrumbComponent } from "../../../shared/components/breadcrumb/breadcrumb.component";
import { NewsCardComponent } from "../../../shared/components/news-card/news-card.component";
import { LangService } from "../../../core/services/lang.service";
/* import {
  HugeiconsIconComponent,
  ArrowLeft01Icon,
  ArrowRight01Icon,
} from "../../../shared/icons"; */

const PAGE_SIZE = 12;

@Component({
  selector: "app-moment-services",
  standalone: true,
  imports: [
    TranslatePipe,
    BreadcrumbComponent,
    NewsCardComponent,
    /* HugeiconsIconComponent, */
  ],
  styles: [
    `
      .section-page {
        background: var(--colors-white, #fff);
        min-height: 60vh;
      }

      /* ── Tab bar wrapper (holds bar + fade overlays) ── */
      .tabs-scroll-wrap {
        position: relative;
        margin-bottom: var(--spacing-4xl, 32px);
      }

      /* Gradient fade overlays — pointer-events: none so clicks pass through */
      .tabs-fade {
        position: absolute;
        top: 0;
        bottom: 0;
        width: 56px;
        pointer-events: none;
        z-index: 2;
        transition: opacity 0.2s;
      }
      /* Forward = LEFT (more content ahead in RTL) */
      .tabs-fade-forward {
        left: 0;
        background: linear-gradient(
          to right,
          var(--colors-gray-100, #f3f4f6) 30%,
          transparent 100%
        );
        border-radius: var(--radius-xl, 12px) 0 0 var(--radius-xl, 12px);
      }
      /* Back = RIGHT (content already scrolled past in RTL) */
      .tabs-fade-back {
        right: 0;
        background: linear-gradient(
          to left,
          var(--colors-gray-100, #f3f4f6) 30%,
          transparent 100%
        );
        border-radius: 0 var(--radius-xl, 12px) var(--radius-xl, 12px) 0;
      }

      /* ── Tab bar ── */
      .tabs-bar {
        display: flex;
        align-items: center;
        gap: 2px;
        background: var(--colors-gray-100, #f3f4f6);
        border-radius: var(--radius-xl, 12px);
        padding: 4px;
        overflow-x: auto;
        scrollbar-width: none;
      }
      .tabs-bar::-webkit-scrollbar {
        display: none;
      }

      .tab-btn {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 8px 16px;
        border-radius: var(--radius-lg, 10px);
        border: none;
        background: transparent;
        color: var(--colors-gray-500, #6b7280);
        font-family: var(--IBMPlexSansAR-M);
        font-size: var(--Text-smF, 14px);
        cursor: pointer;
        transition:
          background 0.15s,
          box-shadow 0.15s,
          color 0.15s;
        white-space: nowrap;
        flex-shrink: 0;
      }
      .tab-btn:hover {
        color: var(--colors-gray-800, #1f2937);
      }
      .tab-btn.tab-active {
        background: var(--colors-white, #fff);
        color: var(--colors-gray-900, #111827);
        box-shadow:
          0 1px 3px rgba(0, 0, 0, 0.12),
          0 1px 2px rgba(0, 0, 0, 0.08);
      }

      .tab-badge {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-width: 20px;
        height: 20px;
        padding: 0 6px;
        border-radius: var(--radius-full, 9999px);
        background: var(--colors-brand-600, #1b8354);
        color: #fff;
        font-size: 11px;
        font-family: var(--IBMPlexSansAR-M);
        line-height: 1;
      }
      .tab-btn:not(.tab-active) .tab-badge {
        background: var(--colors-gray-300, #d1d5db);
        color: var(--colors-gray-700, #374151);
      }

      /* ── Grid ── */
      .directory-grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: var(--spacing-3xl, 24px);
      }
      @media (max-width: 991px) {
        .directory-grid {
          grid-template-columns: repeat(2, 1fr);
        }
      }
      @media (max-width: 576px) {
        .directory-grid {
          grid-template-columns: 1fr;
        }
      }

      /* ── Skeleton ── */
      .skel {
        border-radius: var(--radius-md);
        background: linear-gradient(
          90deg,
          var(--colors-gray-100) 25%,
          var(--colors-gray-50) 50%,
          var(--colors-gray-100) 75%
        );
        background-size: 400% 100%;
        animation: sk 1.4s ease infinite;
      }
      @keyframes sk {
        0% {
          background-position: 100% 0;
        }
        100% {
          background-position: -100% 0;
        }
      }
      .skel-card {
        border: 1px solid var(--colors-gray-200);
        border-radius: 16px;
        overflow: hidden;
      }

      /* ── Pagination ── */
      /*
      .pagination-row {
        display: flex;
        justify-content: center;
        padding: 32px 0 16px;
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
        color: var(--colors-gray-600, #4b5563);
        font-family: var(--IBMPlexSansAR-M, sans-serif);
        font-size: 16px;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        transition: color 0.15s ease;
        position: relative;
      }
      .pg-btn:hover:not(:disabled):not(.active) {
        color: var(--colors-brand-600, #1b8354);
      }
      .pg-btn.active {
        font-family: var(--IBMPlexSansAR-SB, sans-serif);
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
        font-weight: 600;
      }
      */

      /* ── Load More ─────────────────────────────────────────────────── */
      .load-more-wrap {
        display: flex;
        justify-content: center;
        padding: 32px 0 16px;
      }
    `,
  ],
  template: `
    <div class="section-page">
      <app-breadcrumb
        [items]="breadcrumbs()"
        [pageTitle]="'moment.services' | translate"
      />

      <section class="InnerContent">
        <div class="RCRCcontainer" style="flex-direction:column">
          <!-- <div class="Title-Home">
            <h2 class="Home-sectionTitle">{{ 'moment.services' | translate }}</h2>
          </div> -->

          <!-- ── Grid: deferred until the API resolves ── -->
          @defer (when !loading()) {
            <!-- ── Tab bar (always shown once data is loaded) ── -->
            <!-- <div class="tabs-scroll-wrap">
              @if (canScrollForward()) {
                <div
                  class="tabs-fade tabs-fade-forward"
                  aria-hidden="true"
                ></div>
              }
              @if (canScrollBack()) {
                <div class="tabs-fade tabs-fade-back" aria-hidden="true"></div>
              }
              <div class="tabs-bar" #tabsBar (scroll)="checkScroll()">
                <button
                  class="tab-btn"
                  [class.tab-active]="!selectedCat()"
                  (click)="selectCat('')"
                >
                  {{ "common.all" | translate }}
                  <span class="tab-badge">{{ allItems().length }}</span>
                </button>
                @for (cat of topCategories(); track cat.tid) {
                  <button
                    class="tab-btn"
                    [class.tab-active]="selectedCat() === cat.tid"
                    (click)="selectCat(cat.tid)"
                  >
                    {{ cat.name }}
                    <span class="tab-badge">{{
                      categoryCounts()[cat.tid]
                    }}</span>
                  </button>
                }
              </div>
            </div> -->

            @if (pagedFiltered().length === 0) {
              <p
                style="text-align:center;color:var(--colors-gray-500);padding:40px 0"
              >
                {{ "search.noResults" | translate }}
              </p>
            } @else {
              <div class="directory-grid">
                @for (item of pagedFiltered(); track item.id) {
                  <app-news-card
                    [title]="item.title"
                    [imageUrl]="item.image || 'assets/images/default-img.png'"
                    [tag]="item.tags[0]?.name || ''"
                    [actionRoute]="['/', lang, 'moment', 'services', item.link || item.id]"
                    actionLabel="common.viewDetails"
                  />
                }
              </div>

              <!-- Load More -->
              @if (!allLoaded()) {
                <div class="load-more-wrap">
                  <button class="RCRC_primaryBTN" (click)="loadMore()">
                    {{ "common.loadMore" | translate }}
                  </button>
                </div>
              }

              <!-- Pagination -->
              <!--
              @if (totalPages() > 1) {
                <div class="pagination-row">
                  <nav class="pagination" aria-label="pagination">
                    <button
                      type="button"
                      class="pg-btn"
                      [disabled]="currentPage() === 1"
                      (click)="goToPage(currentPage() - 1)"
                    >
                      <hugeicons-icon
                        [icon]="
                          lang === 'en' ? ArrowLeft01Icon : ArrowRight01Icon
                        "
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
                                (click)="goToPage(p)"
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
                        [class.active]="currentPage() === totalPages()"
                        (click)="goToPage(totalPages())"
                      >
                        {{ totalPages() }}
                      </button>
                    }

                    <button
                      type="button"
                      class="pg-btn"
                      [disabled]="currentPage() >= totalPages()"
                      (click)="goToPage(currentPage() + 1)"
                    >
                      <hugeicons-icon
                        [icon]="
                          lang === 'en' ? ArrowRight01Icon : ArrowLeft01Icon
                        "
                        [size]="16"
                      />
                    </button>
                  </nav>
                </div>
              }
              -->
            }
          } @placeholder {
            <!-- Skeleton shown while the initial API call is in-flight -->
            <div class="directory-grid">
              @for (i of skeletons; track i) {
                <div class="skel-card">
                  <div class="skel" style="height:180px;border-radius:0"></div>
                  <div
                    style="padding:16px;display:flex;flex-direction:column;gap:10px"
                  >
                    <div
                      class="skel"
                      style="height:16px;width:75%;border-radius:6px"
                    ></div>
                    <div
                      class="skel"
                      style="height:14px;width:50%;border-radius:6px"
                    ></div>
                    <div
                      class="skel"
                      style="height:20px;width:40%;border-radius:9999px"
                    ></div>
                    <div
                      class="skel"
                      style="height:12px;width:85%;border-radius:4px"
                    ></div>
                  </div>
                </div>
              }
            </div>
          }
        </div>
      </section>
    </div>
  `,
})
export class MomentServicesComponent implements AfterViewChecked {
  private dirService = inject(DirectoryService);
  private loaderService = inject(LoaderService);
  private translateService = inject(TranslateService);

  @ViewChild("tabsBar") private tabsBarRef!: ElementRef<HTMLDivElement>;

  allItems = signal<DirectoryItem[]>([]);
  selectedCat = signal<string>("");
  loading = signal(true);

  /** Scroll-indicator signals — populated once the @defer block renders */
  canScrollForward = signal(false); // left fade  (more content ahead, RTL)
  canScrollBack = signal(false); // right fade (content already scrolled past, RTL)

  // ── Load More ──────────────────────────────────────────────────
  visibleCount = signal(12);

  pagedFiltered = computed(() => this.filtered().slice(0, this.visibleCount()));

  allLoaded = computed(() => this.visibleCount() >= this.filtered().length);

  loadMore(): void {
    this.visibleCount.update((v) => v + 12);
  }

  // ── Pagination (commented out) ──────────────────────────────────
  /*
  currentPage = signal(1);
  dropdownOpen = signal(false);

  totalPages = computed(() =>
    Math.max(1, Math.ceil(this.filtered().length / PAGE_SIZE)),
  );

  pagedFiltered = computed(() => {
    const start = (this.currentPage() - 1) * PAGE_SIZE;
    return this.filtered().slice(start, start + PAGE_SIZE);
  });

  windowPages = computed<number[]>(() => {
    const cur = this.currentPage();
    const max = this.totalPages();
    if (cur <= 5)
      return Array.from({ length: Math.min(5, max) }, (_, i) => i + 1);
    const win: number[] = [1];
    for (let p = cur - 1; p <= Math.min(cur + 1, max); p++) win.push(p);
    return win;
  });

  showStaticEllipsis = computed(() => this.currentPage() > 5);

  dropdownPages = computed<number[]>(() => {
    const cur = this.currentPage();
    const max = this.totalPages();
    const start = cur <= 5 ? 6 : cur + 2;
    const end = Math.min(start + 9, max - 1);
    if (start > end) return [];
    return Array.from({ length: end - start + 1 }, (_, i) => i + start);
  });

  showLastPage = computed(() => {
    const max = this.totalPages();
    const cur = this.currentPage();
    const lastInWindow = cur <= 5 ? 5 : Math.min(cur + 1, max);
    return max > lastInWindow;
  });

  goToPage(page: number): void {
    const max = this.totalPages();
    if (page < 1 || page > max) return;
    this.currentPage.set(page);
    this.dropdownOpen.set(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  toggleDropdown(): void {
    this.dropdownOpen.set(!this.dropdownOpen());
  }
  */

  /** One-time flag: run the RTL detection + initial scroll check after @defer renders */
  private scrollReady = false;
  /** true = Chrome/Edge/Safari (scrollLeft negative in RTL), false = old Firefox */
  private rtlNegative = true;

  readonly skeletons = Array.from({ length: PAGE_SIZE }, (_, i) => i + 1);
  private langService = inject(LangService);
  /* readonly ArrowLeft01Icon = ArrowLeft01Icon; */
  /* readonly ArrowRight01Icon = ArrowRight01Icon; */

  get lang(): string {
    return this.langService.lang();
  }

  breadcrumbs = signal([
    {
      label: this.translateService.instant("navbar.home"),
      route: ["/", this.lang],
    },
    {
      label: this.translateService.instant("moment.title"),
      route: ["/", this.lang, "moment"],
    },
    { label: this.translateService.instant("moment.services") },
  ]);

  /** Item count per category tid */
  categoryCounts = computed<Record<string, number>>(() => {
    const counts: Record<string, number> = {};
    for (const item of this.allItems()) {
      for (const tag of item.tags) {
        counts[tag.tid] = (counts[tag.tid] ?? 0) + 1;
      }
    }
    return counts;
  });

  /** Unique top-level categories derived from service tags */
  topCategories = computed<DirectoryCategory[]>(() => {
    const seen = new Set<string>();
    const result: DirectoryCategory[] = [];
    for (const item of this.allItems()) {
      for (const tag of item.tags) {
        if (!seen.has(tag.tid)) {
          seen.add(tag.tid);
          result.push({ tid: tag.tid, name: tag.name, parentId: "" });
        }
      }
    }
    return result;
  });

  /** All items matching the active category filter */
  filtered = computed<DirectoryItem[]>(() => {
    const cat = this.selectedCat();
    if (!cat) return this.allItems();
    return this.allItems().filter((item) =>
      item.tags.some((t) => t.tid === cat),
    );
  });

  /**
   * Called after every change-detection cycle.
   * We use it (with a one-time flag) to detect the moment the @defer block
   * renders the #tabsBar element and set up the scroll indicators.
   */
  ngAfterViewChecked(): void {
    if (!this.scrollReady && this.tabsBarRef?.nativeElement) {
      this.scrollReady = true;
      // Detect whether this browser uses negative scrollLeft for RTL elements
      const el = this.tabsBarRef.nativeElement;
      const saved = el.scrollLeft;
      el.scrollLeft = -1;
      this.rtlNegative = el.scrollLeft < 0;
      el.scrollLeft = saved;
      // Run the first check
      this.checkScroll();
    }
  }

  checkScroll(): void {
    const el = this.tabsBarRef?.nativeElement;
    if (!el) return;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    const maxScroll = scrollWidth - clientWidth;

    if (maxScroll <= 2) {
      this.canScrollForward.set(false);
      this.canScrollBack.set(false);
      return;
    }

    if (this.rtlNegative) {
      // Chrome / Edge / Safari RTL: scrollLeft = -maxScroll at start (rightmost),
      // increases to 0 as user scrolls left (toward content end).
      this.canScrollForward.set(scrollLeft < -2); // more content to the left
      this.canScrollBack.set(scrollLeft > -(maxScroll - 2)); // already scrolled past some content
    } else {
      // Old Firefox RTL: scrollLeft = 0 at start, increases to maxScroll.
      this.canScrollForward.set(scrollLeft < maxScroll - 2);
      this.canScrollBack.set(scrollLeft > 2);
    }
  }

  constructor() {
    effect((onCleanup) => {
      const lang = this.langService.lang();
      this.breadcrumbs.set([
        {
          label: this.translateService.instant("navbar.home"),
          route: ["/", lang],
        },
        {
          label: this.translateService.instant("moment.title"),
          route: ["/", lang, "moment"],
        },
        { label: this.translateService.instant("moment.services") },
      ]);
      this.allItems.set([]);
      this.selectedCat.set("");
      this.visibleCount.set(12);
      this.loading.set(true);
      this.loaderService.show();
      const sub = this.dirService.getServices().subscribe({
        next: (items) => {
          this.allItems.set(items);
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

  selectCat(tid: string): void {
    this.selectedCat.set(tid);
    this.visibleCount.set(12); // reset visible count on filter change
  }
}
