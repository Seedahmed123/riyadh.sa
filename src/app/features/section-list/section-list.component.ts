/** @format */

import { Component, inject, signal, computed } from "@angular/core";
import { ActivatedRoute } from "@angular/router";
import { TranslatePipe, TranslateService } from "@ngx-translate/core";
import { ApiService } from "../../core/services/api.service";
import { LoaderService } from "../../core/services/loader.service";
import { NewsItem } from "../../core/models/news.model";
import { NewsCardComponent } from "../../shared/components/news-card/news-card.component";
import { BreadcrumbComponent } from "../../shared/components/breadcrumb/breadcrumb.component";
import { LangService } from "../../core/services/lang.service";
import { NavbarApiService } from "../../core/services/navbar-api.service";
import {
  HugeiconsIconComponent,
  ArrowRight01Icon,
  ArrowLeft01Icon,
} from "../../shared/icons";

/** Mirrors the old project's ListPageApiHandlers */
const API_HANDLERS: Record<string, string> = {
  city: "AboutRiyadhArticles",
  tourism: "TourismArticles",
  culture: "ArtCultureArticles",
};

/** Translation key for each section's title */
const SECTION_TITLE_KEY: Record<string, string> = {
  city: "city.title",
  tourism: "tourism.title",
  culture: "culture.title",
};

@Component({
  selector: "app-section-list",
  standalone: true,
  imports: [
    TranslatePipe,
    NewsCardComponent,
    BreadcrumbComponent,
    HugeiconsIconComponent,
  ],
  styles: [
    `
      /* ── Pagination bar ──────────────────────────────────────── */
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
      .news-list-fade {
        opacity: 0.55;
        pointer-events: none;
        transition: opacity 0.15s ease;
      }

      /* Skeleton */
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

      /* ── Load More ─────────────────────────────────────────────────── */
      .load-more-wrap {
        display: flex;
        justify-content: center;
        padding: 32px 0 16px;
      }
    `,
  ],
  template: `
    <app-breadcrumb [items]="breadcrumbs()" [pageTitle]="pageLabel()" />

    <section class="InnerContent">
      <div class="RCRCcontainer" style="flex-direction:column">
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
          } @else if (items().length === 0) {
            <p
              style="grid-column:1/-1;text-align:center;color:var(--colors-gray-500);padding:40px 0"
            >
              {{ "search.noResults" | translate }}
            </p>
          } @else {
            @for (item of items(); track item.nid) {
              <div class="News-Item">
                <app-news-card
                  [class.tourism-card]="section() === 'tourism'"
                  [class.culture-card]="section() === 'culture'"
                  [title]="item.title"
                  [imageUrl]="
                    item.field_image || 'assets/images/default-img.png'
                  "
                  [description]="
                    section() === 'tourism' ? '' : (item.body_summary ?? '')
                  "
                  [tag]="item.category ?? ''"
                  actionLabel="talk.readMore"
                  [actionRoute]="['/', lang, section(), 'article', item.link ?? item.nid]"
                  [linkState]="listCrumb() ? { crumb: listCrumb() } : null"
                />
              </div>
            }
          }
        </div>

        <!-- Numbered pagination — page count known from the counters total. -->
        @if (
          !loading() && items().length > 0 && (maxKnownPage() > 1 || hasMore())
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
export class SectionListComponent {
  readonly ArrowRight01Icon = ArrowRight01Icon;
  readonly ArrowLeft01Icon = ArrowLeft01Icon;

  private route = inject(ActivatedRoute);
  private apiService = inject(ApiService);
  private loaderService = inject(LoaderService);
  private translateService = inject(TranslateService);
  private langService = inject(LangService);
  private navbarApi = inject(NavbarApiService);

  /** 12 = 3-col × 4-row grid. */
  private static readonly PAGE_SIZE = 12;

  items = signal<NewsItem[]>([]);
  loading = signal(true);
  paging = signal(false);
  sectionTitle = signal("city.title");
  /** The specific sub-page label shown as the large heading in the breadcrumb */
  pageLabel = signal("");
  section = signal<string>("city");
  breadcrumbs = signal<{ label: string; route?: string[] }[]>([]);
  /** This list's breadcrumb crumb (label + route) — passed to article cards so
   *  the article detail can show it as the parent step. */
  listCrumb = signal<{ label: string; route: string[] } | null>(null);

  // Pagination
  currentPage = signal(1); // 1-based for display
  maxKnownPage = signal(1);
  hasMore = signal(false);

  /* ── Pagination computed signals — windows bounded by maxKnownPage, which is
     the true last page when the API returns a counters total (and grows as the
     user clicks deeper when it doesn't). */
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

  dropdownOpen = signal(false);

  toggleDropdown(): void {
    this.dropdownOpen.update((v) => !v);
  }

  closeDropdown(): void {
    this.dropdownOpen.set(false);
  }

  // Cached resolved values for current grid (keeps subsequent page calls cheap)
  private apiHandler = "";
  private gridName = "";

  get lang(): string {
    return this.langService.lang();
  }
  readonly skeletons = [1, 2, 3, 4, 5, 6];

  constructor() {
    this.route.paramMap.subscribe((params) => {
      const lang = this.langService.lang();
      const gridName = params.get("name") ?? "";
      const section = (this.route.snapshot.data["section"] as string) ?? "";
      const apiHandler = API_HANDLERS[section] ?? `${section}Articles`;
      const titleKey = SECTION_TITLE_KEY[section] ?? "city.title";

      this.section.set(section);
      this.sectionTitle.set(titleKey);
      this.apiHandler = apiHandler;
      this.gridName = gridName;

      // Set breadcrumb immediately with gridName as fallback label,
      // then replace it once the navbar API resolves the human-readable label.
      const setBreadcrumbs = (pageLabel: string) => {
        this.pageLabel.set(pageLabel);
        this.listCrumb.set({
          label: pageLabel,
          route: ["/", lang, section, "l", gridName],
        });
        this.breadcrumbs.set([
          {
            label: this.translateService.instant("navbar.home"),
            route: ["/", lang],
          },
          {
            label: this.translateService.instant(titleKey),
            route: ["/", lang, section],
          },
          { label: pageLabel },
        ]);
      };

      setBreadcrumbs(gridName); // immediate placeholder

      // NavbarApiService is cached per lang so this is essentially free after first load
      this.navbarApi.getNavSections(lang).subscribe((navSections) => {
        const sectionItems =
          (
            navSections as unknown as Record<
              string,
              { label: string; route: string }[]
            >
          )[section] ?? [];
        const targetRoute = `${section}/l/${gridName}`;
        const matched = sectionItems.find((item) => item.route === targetRoute);
        if (matched?.label) setBreadcrumbs(matched.label);
      });

      // Reset pagination on route change
      this.currentPage.set(1);
      this.maxKnownPage.set(1);
      this.hasMore.set(false);
      this.items.set([]);
      this.loadPage(1);
    });
  }

  /** Public click handler for every numbered button + prev/next arrows. */
  goToPage(target: number): void {
    if (target < 1 || target === this.currentPage() || this.paging()) return;
    if (target > this.maxKnownPage() && !this.hasMore()) return;
    this.loadPage(target);
  }

  private loadPage(pageDisplay: number): void {
    const isInitial = pageDisplay === 1 && this.items().length === 0;
    if (isInitial) {
      this.loading.set(true);
      this.loaderService.show();
    } else {
      this.paging.set(true);
    }

    this.apiService
      .getListWithTotal<any>(`/api/${this.apiHandler}`, {
        _format: "json",
        grid_name: this.gridName,
        langcode: this.lang,
        page: String(pageDisplay - 1), // API is 0-based
        items_per_page: String(SectionListComponent.PAGE_SIZE),
      })
      .subscribe({
        next: ({ items: raw, total }) => {
          const data = raw.map((r: any) => this.normalize(r));

          // Requested page is past the real end (the total over-counted, or the
          // grid has fewer pages than estimated). Don't strand the user on an
          // empty "not found" view — drop the phantom pages and stay put.
          if (!isInitial && data.length === 0 && pageDisplay > 1) {
            this.maxKnownPage.set(Math.max(1, pageDisplay - 1));
            this.hasMore.set(false);
            this.paging.set(false);
            return;
          }

          // Numbered pagination — each page replaces the list.
          this.items.set(data);
          this.currentPage.set(pageDisplay);

          if (data.length < SectionListComponent.PAGE_SIZE) {
            // A short (or empty first) page is the last one — cap the estimate
            // even if the total suggested more pages.
            this.maxKnownPage.set(pageDisplay);
            this.hasMore.set(false);
          } else if (total > 0) {
            // Full page + known total — derive the exact last page.
            const lastPage = Math.max(
              1,
              Math.ceil(total / SectionListComponent.PAGE_SIZE),
            );
            this.maxKnownPage.set(Math.max(pageDisplay, lastPage));
            this.hasMore.set(pageDisplay < lastPage);
          } else {
            // Full page, no total — grow the list as the user clicks deeper.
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
          if (isInitial) {
            this.items.set([]);
            this.loading.set(false);
            this.loaderService.hide();
          }
          this.hasMore.set(false);
          this.paging.set(false);
        },
      });
  }

  private normalize(raw: any): NewsItem {
    const tagsArr = Array.isArray(raw.tags) ? raw.tags : [];
    return {
      nid: String(raw.id ?? raw.nid ?? ""),
      link: raw.link ?? raw.path?.alias ?? "",
      title: raw.title ?? "",
      body: raw.body ?? "",
      body_summary: raw.body_summary ?? "",
      field_image: ApiService.imageUrl(raw),
      images: Array.isArray(raw.image)
        ? raw.image.map((img: any) => img.url ?? "").filter(Boolean)
        : ApiService.imageUrl(raw)
          ? [ApiService.imageUrl(raw)]
          : [],
      tags: tagsArr
        .map((t: any) =>
          typeof t === "string" ? t : (t?.taxonomy_term_name ?? t?.name ?? ""),
        )
        .filter(Boolean),
      tag_ids: tagsArr
        .map((t: any) => String(t?.target_id ?? t?.tid ?? ""))
        .filter((s: string) => s !== ""),
      created: ApiService.toMs(raw.created),
      category: ApiService.normCategory(raw.category),
      author:
        raw.author?.user_full_name ??
        (typeof raw.author === "string" ? raw.author : ""),
    };
  }
}
