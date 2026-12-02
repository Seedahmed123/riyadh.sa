/** @format */

import {
  Component,
  inject,
  signal,
  computed,
  effect,
  OnDestroy,
  ChangeDetectionStrategy,
} from "@angular/core";
import { AppDatePipe } from "../../../shared/pipes/app-date.pipe";
import { Router } from "@angular/router";
import { TranslatePipe } from "@ngx-translate/core";
import { Subject } from "rxjs";
import { takeUntil } from "rxjs/operators";
import { ProjectsService } from "../../../core/services/projects.service";
import { LoaderService } from "../../../core/services/loader.service";
import { Project } from "../../../core/models/project.model";
import { BreadcrumbComponent } from "../../../shared/components/breadcrumb/breadcrumb.component";
import { NewsCardComponent } from "../../../shared/components/news-card/news-card.component";
import { LangService } from "../../../core/services/lang.service";
import {
  HugeiconsIconComponent,
  Search01Icon,
  Building02Icon,
  ArrowLeft01Icon,
  ArrowRight01Icon,
} from "../../../shared/icons";

@Component({
  selector: "app-moment-projects",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    TranslatePipe,
    AppDatePipe,
    BreadcrumbComponent,
    NewsCardComponent,
    HugeiconsIconComponent,
  ],
  styles: [
    `
      :host {
        display: block;
      }

      .projects-section {
        padding-block: var(--spacing-7xl, 64px);
        min-height: 60vh;
      }

      /* ── Controls row ──────────────────────────────────────────────────────── */
      .controls-row {
        display: flex;
        align-items: center;
        gap: var(--spacing-xl, 16px);
        flex-wrap: wrap;
        margin-bottom: var(--spacing-4xl, 32px);
      }

      .section-title {
        font-family: var(--IBMPlexSansAR-B);
        font-size: var(--Display-xsF, 24px);
        font-weight: 500;
        color: var(--colors-title-Default, #161616);
        margin: 0;
      }

      /* Filter chips */
      .filter-row {
        display: flex;
        gap: 8px;
        flex-wrap: wrap;
      }
      .chip {
        padding: 6px 16px;
        border-radius: 9999px;
        border: 1px solid var(--colors-gray-300, #d1d5db);
        background: var(--colors-white, #fff);
        color: var(--colors-gray-600, #4b5563);
        font-family: var(--IBMPlexSansAR-M);
        font-size: var(--Text-smF, 13px);
        cursor: pointer;
        transition: all 0.18s;
        white-space: nowrap;
      }
      .chip:hover {
        border-color: var(--colors-brand-600, #1b8354);
        color: var(--colors-brand-600, #1b8354);
      }
      .chip.active {
        background: var(--colors-brand-600, #1b8354);
        border-color: var(--colors-brand-600, #1b8354);
        color: #fff;
        font-family: var(--IBMPlexSansAR-SB);
      }

      /* Search */
      .search-wrap {
        position: relative;
        flex: 1;
        min-width: 200px;
        max-width: 360px;
        margin-inline-start: auto;
      }
      .search-ic {
        position: absolute;
        inset-inline-start: 10px;
        top: 50%;
        transform: translateY(-50%);
        color: var(--colors-gray-400);
        pointer-events: none;
        display: flex;
        align-items: center;
        line-height: 0;
      }
      .search-inp {
        width: 100%;
        padding: 9px 11px 9px 38px;
        background: var(--colors-white, #fff);
        border: 1px solid var(--colors-gray-200, #e5e7eb);
        border-radius: var(--radius-md, 8px);
        color: var(--colors-gray-700);
        font-family: var(--IBMPlexSansAR-R);
        font-size: var(--Text-smF, 13px);
        outline: none;
        transition:
          border-color 0.18s,
          box-shadow 0.18s;
        box-sizing: border-box;
      }
      .search-inp::placeholder {
        color: var(--colors-gray-400);
      }
      .search-inp:focus {
        border-color: var(--colors-brand-600, #1b8354);
        box-shadow: 0 0 0 3px rgba(27, 131, 84, 0.12);
      }
      [dir="rtl"] .search-inp {
        padding: 9px 38px 9px 11px;
      }

      /* Skeleton — same as home page */
      .news-card-skeleton {
        background: var(--colors-white, #fff);
        border-radius: 16px;
        overflow: hidden;
        border: 1px solid var(--colors-gray-200, #e5e7eb);
        padding: var(--spacing-xl, 16px);
        display: flex;
        flex-direction: column;
        gap: var(--spacing-3xl, 24px);
      }
      .skeleton-img {
        height: 180px;
        border-radius: 8px;
        background: linear-gradient(
          90deg,
          var(--colors-gray-100) 25%,
          var(--colors-gray-50) 50%,
          var(--colors-gray-100) 75%
        );
        background-size: 400% 100%;
        animation: shimmer 1.4s ease infinite;
      }
      .skeleton-body {
        display: flex;
        flex-direction: column;
        gap: var(--spacing-lg, 12px);
      }
      .skeleton-line {
        height: 13px;
        border-radius: 4px;
        background: linear-gradient(
          90deg,
          var(--colors-gray-100) 25%,
          var(--colors-gray-50) 50%,
          var(--colors-gray-100) 75%
        );
        background-size: 400% 100%;
        animation: shimmer 1.4s ease infinite;
      }
      .skeleton-line.w80 {
        width: 80%;
      }
      .skeleton-line.w60 {
        width: 60%;
      }
      .skeleton-line.w40 {
        width: 40%;
      }
      @keyframes shimmer {
        0% {
          background-position: 100% 0;
        }
        100% {
          background-position: -100% 0;
        }
      }

      /* Empty state */
      .empty-state {
        grid-column: 1 / -1;
        text-align: center;
        padding: 80px 24px;
        color: var(--colors-gray-400);
        font-family: var(--IBMPlexSansAR-R);
      }
      .empty-state i {
        font-size: 48px;
        display: block;
        margin-bottom: 14px;
        color: var(--colors-gray-300);
      }
      .empty-state p {
        font-size: var(--Text-lgF, 18px);
        margin: 0;
        text-align: center;
        padding-top: 12px;
      }

      /* ── Pagination ─────────────────────────────────────────────────────── */
      .dga-pagination {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 2px;
        margin-top: var(--spacing-5xl, 40px);
        padding-bottom: var(--spacing-xl, 16px);
      }
      .dga-pagination__btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-width: 36px;
        height: 36px;
        padding: 0 8px;
        border: none;
        background: transparent;
        color: #161616;
        font-family: var(--IBMPlexSansAR-R);
        font-size: 16px;
        cursor: pointer;
        transition: color 0.15s ease;
        position: relative;
      }
      .dga-pagination__btn:hover:not(:disabled):not(
          .dga-pagination__btn--active
        ) {
        background-color: #f4f5f7;
      }
      .dga-pagination__btn:disabled {
        opacity: 0.4;
        cursor: not-allowed;
      }

      .dga-pagination__btn:focus {
        outline: 2px solid var(--colors-gray-950);
        border-radius: 4px;
      }
      .dga-pagination__btn--active {
        font-family: var(--IBMPlexSansAR-R);
        font-weight: 400;
        border-radius: 6px;
      }
      .dga-pagination__btn--active::after {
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
        font-family: var(--IBMPlexSansAR-M);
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
        font-family: var(--IBMPlexSansAR-R);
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
        font-weight: 500;
      }

      .dga-pagination__ellipsis {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-width: 36px;
        height: 36px;
        padding: 0 4px;
        color: var(--colors-gray-400);
        font-size: var(--Text-smF, 14px);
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
    `,
  ],
  template: `
    <app-breadcrumb
      [items]="[
        { label: ('navbar.home' | translate), route: ['/', lang] },

        { label: ('navbar.projects' | translate) },
      ]"
      [pageTitle]="'navbar.projects' | translate"
    />

    <section class="projects-section">
      <div class="RCRCcontainer">
        <!-- Controls -->
        <div class="controls-row">
          <!-- <div class="filter-row">
            <button
              class="chip"
              [class.active]="!selectedType()"
              (click)="filterByType('')"
            >
              {{ "common.all" | translate }}
            </button>
            <button
              class="chip"
              [class.active]="selectedType() === 'metro'"
              (click)="filterByType('metro')"
            >
              {{ "moment.metro" | translate }}
            </button>
            <button
              class="chip"
              [class.active]="selectedType() === 'buses'"
              (click)="filterByType('buses')"
            >
              {{ "moment.buses" | translate }}
            </button>
          </div> -->

          <!-- <div class="search-wrap">
            <hugeicons-icon
              [icon]="Search01Icon"
              [size]="20"
              class="search-ic"
            />
            <input
              class="search-inp"
              type="search"
              autocomplete="off"
              [placeholder]="'project.searchPlaceholder' | translate"
              [value]="searchQuery()"
              (input)="searchQuery.set($any($event.target).value)"
            />
          </div> -->
        </div>

        <!-- Grid -->
        <div class="News-List">
          @if (loading()) {
            @for (i of skeletons; track i) {
              <div class="News-Item">
                <div class="news-card-skeleton">
                  <div class="skeleton-img"></div>
                  <div class="skeleton-body">
                    <div class="skeleton-line w40"></div>
                    <div class="skeleton-line w80"></div>
                    <div class="skeleton-line w60"></div>
                  </div>
                </div>
              </div>
            }
          } @else if (filteredProjects().length === 0) {
            <div class="empty-state">
              <hugeicons-icon [icon]="Building02Icon" [size]="48" />
              <p>{{ "search.noResults" | translate }}</p>
            </div>
          } @else {
            @for (p of pagedProjects(); track p.link || p.nid) {
              <div class="News-Item">
                <app-news-card
                  class="projects-card"
                  [title]="p.title"
                  [description]="''"
                  [imageUrl]="
                    p.images?.[1] ||
                    p.field_image ||
                    'assets/images/default-img.png'
                  "
                  [date]="p.created ? (p.created | appDate: 'both') : ''"
                  [tag]="p.progress !== undefined ? p.progress + '%' : ''"
                  [actionRoute]="['/', lang, 'moment', 'projects', p.link || p.nid]"
                />
              </div>
            }
          }
        </div>
        <!-- /News-List -->

        <!-- Numbered pagination — page count known (full list fetched). -->
        @if (!loading() && totalPages() > 1) {
          <nav class="dga-pagination" aria-label="pagination">
            <button
              class="dga-pagination__btn"
              [disabled]="currentPage() === 0"
              (click)="prevPage()"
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
                class="dga-pagination__btn"
                [class.dga-pagination__btn--active]="p === currentPage() + 1"
                [attr.aria-current]="p === currentPage() + 1 ? 'page' : null"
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
                        [class.active]="p === currentPage() + 1"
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
                class="dga-pagination__btn"
                [class.dga-pagination__btn--active]="
                  currentPage() + 1 === totalPages()
                "
                (click)="goToPage(totalPages())"
              >
                {{ totalPages() }}
              </button>
            }

            <button
              class="dga-pagination__btn"
              [disabled]="currentPage() + 1 >= totalPages()"
              (click)="nextPage()"
              aria-label="Next page"
            >
              <hugeicons-icon
                [icon]="lang === 'en' ? ArrowRight01Icon : ArrowLeft01Icon"
                [size]="16"
              />
            </button>
          </nav>
        }
      </div>
      <!-- /RCRCcontainer -->
    </section>
  `,
})
export class MomentProjectsComponent implements OnDestroy {
  readonly Search01Icon = Search01Icon;
  readonly Building02Icon = Building02Icon;
  readonly ArrowLeft01Icon = ArrowLeft01Icon;
  readonly ArrowRight01Icon = ArrowRight01Icon;

  private projectsService = inject(ProjectsService);
  private loaderService = inject(LoaderService);
  private router = inject(Router);

  private langService = inject(LangService);
  get lang(): string {
    return this.langService.lang();
  }

  loading = signal(true);
  allProjects = signal<Project[]>([]); // full list, sliced per page client-side
  selectedType = signal("");
  searchQuery = signal("");
  currentPage = signal(0); // 0-based

  readonly PAGE_SIZE = 12;
  readonly skeletons = Array.from({ length: 12 }, (_, i) => i + 1);
  private destroy$ = new Subject<void>();

  filteredProjects = computed(() => {
    const q = this.searchQuery().trim().toLowerCase();
    const list = this.allProjects();
    return q ? list.filter((p) => p.title.toLowerCase().includes(q)) : list;
  });

  /** Exact page count — the whole list is fetched up front. */
  totalPages = computed(() =>
    Math.max(1, Math.ceil(this.filteredProjects().length / this.PAGE_SIZE)),
  );

  /** Only the current page's slice is rendered. */
  pagedProjects = computed(() => {
    const start = this.currentPage() * this.PAGE_SIZE;
    return this.filteredProjects().slice(start, start + this.PAGE_SIZE);
  });

  /* ── Pagination windows — bounded by totalPages (the exact page count). ── */
  windowPages = computed<number[]>(() => {
    const cur = this.currentPage() + 1;
    const max = this.totalPages();
    if (cur <= 5) {
      return Array.from({ length: Math.min(5, max) }, (_, i) => i + 1);
    }
    const win: number[] = [1];
    const winEnd = Math.min(cur + 1, max);
    for (let p = cur - 1; p <= winEnd; p++) win.push(p);
    return win;
  });

  showStaticEllipsis = computed(() => this.currentPage() + 1 > 5);

  dropdownPages = computed<number[]>(() => {
    const cur = this.currentPage() + 1;
    const max = this.totalPages();
    const start = cur <= 5 ? 6 : cur + 2;
    const end = Math.min(start + 9, max - 1);
    if (start > end) return [];
    return Array.from({ length: end - start + 1 }, (_, i) => i + start);
  });

  showLastPage = computed(() => {
    const max = this.totalPages();
    const cur = this.currentPage() + 1;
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

  constructor() {
    // Re-fetch the full list on language or type change; `type` is read here so
    // it's an effect dependency (passed to the fetch, never read inside it — so
    // the per-page signals below can't re-trigger this effect).
    effect((onCleanup) => {
      this.langService.lang();
      const type = this.selectedType() || undefined;
      this.searchQuery.set("");
      this.currentPage.set(0);
      this.allProjects.set([]);
      const sub = this.loadProjects(type);
      onCleanup(() => sub.unsubscribe());
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadProjects(type?: string) {
    this.loading.set(true);
    this.loaderService.show();
    return this.projectsService
      .getProjects(type)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (projects) => {
          // Keep the whole list — pagination slices it client-side.
          this.allProjects.set(projects);
          this.currentPage.set(0);
          this.loading.set(false);
          this.loaderService.hide();
        },
        error: () => {
          this.loading.set(false);
          this.loaderService.hide();
        },
      });
  }

  /** Switch category — the effect re-runs (selectedType is its dependency). */
  filterByType(type: string): void {
    if (this.selectedType() === type) return;
    this.selectedType.set(type);
  }

  /* ── Client-side page navigation (no re-fetch — the list is already here) ── */
  goToPage(page1Based: number): void {
    this.setPage(page1Based - 1);
  }
  prevPage(): void {
    this.setPage(this.currentPage() - 1);
  }
  nextPage(): void {
    this.setPage(this.currentPage() + 1);
  }
  private setPage(idx0: number): void {
    const clamped = Math.min(Math.max(idx0, 0), this.totalPages() - 1);
    if (clamped === this.currentPage()) return;
    this.currentPage.set(clamped);
    this.closeDropdown();
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }
}
