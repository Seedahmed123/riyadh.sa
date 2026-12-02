/** @format */

import { Component, inject, signal, computed, effect } from "@angular/core";
import { TranslatePipe, TranslateService } from "@ngx-translate/core";
import { PanoramasService } from "../../../core/services/panoramas.service";
import { LoaderService } from "../../../core/services/loader.service";
import { Panorama } from "../../../core/models/panorama.model";
import { BreadcrumbComponent } from "../../../shared/components/breadcrumb/breadcrumb.component";
import { NewsCardComponent } from "../../../shared/components/news-card/news-card.component";
import { PanoramaViewerComponent } from "../../../shared/components/panorama-viewer/panorama-viewer.component";
import { LangService } from "../../../core/services/lang.service";
/* import { HugeiconsIconComponent, ArrowLeft01Icon, ArrowRight01Icon } from "../../../shared/icons"; */

const PAGE_SIZE = 12;

@Component({
  selector: "app-moment-panoramas",
  standalone: true,
  imports: [
    TranslatePipe,
    BreadcrumbComponent,
    PanoramaViewerComponent,
    NewsCardComponent,
    /* HugeiconsIconComponent, */
  ],
  styles: [
    `
      .section-page {
        background: var(--colors-white, #fff);
        min-height: 60vh;
      }

      .panorama-grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: var(--spacing-3xl, 24px);
      }
      @media (max-width: 991px) {
        .panorama-grid {
          grid-template-columns: repeat(2, 1fr);
        }
      }
      @media (max-width: 576px) {
        .panorama-grid {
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
      /* ── Pagination ─────────────────────────────────────────────── */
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
        min-width: 36px; height: 36px; padding: 0 8px;
        border: none; background: transparent;
        color: var(--colors-gray-600, #4b5563);
        font-family: var(--IBMPlexSansAR-M, sans-serif); font-size: 14px;
        cursor: pointer; display: inline-flex; align-items: center;
        justify-content: center; transition: color .15s ease; position: relative;
      }
      .pg-btn:hover:not(:disabled):not(.active) { color: var(--colors-brand-600, #1b8354); }
      .pg-btn.active {
        color: var(--colors-brand-600, #1b8354);
        font-family: var(--IBMPlexSansAR-SB, sans-serif); font-weight: 600;
        border: 1.5px solid var(--colors-brand-600, #1b8354); border-radius: 6px;
      }
      .pg-btn.active::after {
        content: ''; position: absolute; bottom: 2px; left: 50%;
        transform: translateX(-50%); width: 20px; height: 3px;
        background: var(--colors-brand-600, #1b8354); border-radius: 2px;
      }
      .pg-btn:disabled { opacity: .4; cursor: not-allowed; }
      .pg-static-ellipsis {
        min-width: 36px; height: 36px; display: inline-flex;
        align-items: center; justify-content: center;
        color: var(--colors-gray-400, #9ca3af); font-size: 14px; user-select: none;
      }
      .pg-ellipsis-wrap { position: relative; display: inline-flex; }
      .pg-ellipsis-btn {
        min-width: 36px; height: 36px; padding: 0 8px;
        border: 1.5px solid var(--colors-gray-300, #d1d5db); border-radius: 6px;
        background: transparent; color: var(--colors-gray-600, #4b5563);
        font-family: var(--IBMPlexSansAR-M, sans-serif); font-size: 14px;
        cursor: pointer; display: inline-flex; align-items: center;
        justify-content: center; transition: border-color .15s, color .15s;
      }
      .pg-ellipsis-btn:hover, .pg-ellipsis-btn.open {
        border-color: var(--colors-brand-600, #1b8354); color: var(--colors-brand-600, #1b8354);
      }
      .pg-dropdown {
        position: absolute; top: calc(100% + 4px); left: 50%;
        transform: translateX(-50%); background: var(--colors-white, #fff);
        border: 1px solid var(--colors-gray-200, #e5e7eb); border-radius: 8px;
        box-shadow: 0 4px 16px rgba(0,0,0,.1); padding: 4px 0;
        z-index: 100; min-width: 60px; display: flex; flex-direction: column;
      }
      .pg-dropdown-item {
        padding: 6px 16px; background: transparent; border: none;
        font-family: var(--IBMPlexSansAR-M, sans-serif); font-size: 14px;
        color: var(--colors-gray-700, #374151); cursor: pointer;
        text-align: center; transition: background .12s;
      }
      .pg-dropdown-item:hover { background: var(--colors-brand-50, #ecfdf5); color: var(--colors-brand-700, #166c46); }
      .pg-dropdown-item.active { color: var(--colors-brand-600, #1b8354); font-weight: 600; }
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
        [pageTitle]="'panoramas.title' | translate"
      />

      <section class="InnerContent">
        <div class="RCRCcontainer" style="flex-direction:column">
          <!-- <div class="Title-Home">
            <h2 class="Home-sectionTitle">{{ 'panoramas.title' | translate }}</h2>
          </div> -->

          <!-- ── Grid: deferred until the API resolves ── -->
          @defer (when !loading()) {
            @if (pagedPanoramas().length === 0) {
              <p
                style="text-align:center;color:var(--colors-gray-500);padding:40px 0"
              >
                {{ "search.noResults" | translate }}
              </p>
            } @else {
              <div class="panorama-grid">
                @for (pano of pagedPanoramas(); track pano.nid) {
                  <app-news-card
                    [title]="pano.title"
                    [imageUrl]="pano.field_image || 'assets/images/default-img.png'"
                    [actionRoute]="[]"
                    actionLabel="panoramas.view360"
                    (actionClick)="openViewer(pano)"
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

              <!-- PAGINATION COMMENTED OUT
              @if (totalPages() > 1) {
                <div class="pagination-row">
                  <nav class="pagination" aria-label="pagination">
                    Prev:
                    <button type="button" class="pg-btn"
                      [disabled]="currentPage() === 1"
                      (click)="goToPage(currentPage() - 1)">
                    </button>
                    Window pages / dropdown / last page / next go here.
                  </nav>
                </div>
              }
              END PAGINATION -->
            }
          } @placeholder {
            <!-- Skeleton shown while the initial API call is in-flight -->
            <div class="panorama-grid">
              @for (i of skeletons; track i) {
                <div class="skel-card">
                  <div class="skel" style="height:200px;border-radius:0"></div>
                  <div
                    style="padding:16px;display:flex;flex-direction:column;gap:10px"
                  >
                    <div class="skel" style="height:18px;width:65%"></div>
                    <div class="skel" style="height:36px;margin-top:8px"></div>
                  </div>
                </div>
              }
            </div>
          }
        </div>
      </section>
    </div>

    <!-- 360° viewer modal -->
    @if (activePanorama()) {
      <app-panorama-viewer
        [src]="activePanorama()!.field_panorama_src"
        [title]="activePanorama()!.title"
        (closed)="closeViewer()"
      />
    }
  `,
})
export class MomentPanoramasComponent {
  private panoramasService = inject(PanoramasService);
  private loaderService = inject(LoaderService);
  private translateService = inject(TranslateService);

  /* readonly ArrowLeft01Icon  = ArrowLeft01Icon; */
  /* readonly ArrowRight01Icon = ArrowRight01Icon; */

  allPanoramas = signal<Panorama[]>([]);
  loading      = signal(true);
  activePanorama = signal<Panorama | null>(null);

  // ── Load More ──────────────────────────────────────────────────
  visibleCount = signal(12);

  pagedPanoramas = computed(() => {
    return this.allPanoramas().slice(0, this.visibleCount());
  });

  allLoaded = computed(() => this.visibleCount() >= this.allPanoramas().length);

  loadMore(): void {
    this.visibleCount.update(v => v + 12);
  }

  // ── Pagination (commented out) ──────────────────────────────────
  /*
  currentPage  = signal(1);
  dropdownOpen = signal(false);

  totalPages = computed(() =>
    Math.max(1, Math.ceil(this.allPanoramas().length / PAGE_SIZE))
  );

  pagedPanoramas = computed(() => {
    const start = (this.currentPage() - 1) * PAGE_SIZE;
    return this.allPanoramas().slice(start, start + PAGE_SIZE);
  });

  windowPages = computed<number[]>(() => {
    const cur   = this.currentPage();
    const total = this.totalPages();
    if (cur <= 5) return Array.from({ length: Math.min(5, total) }, (_, i) => i + 1);
    const win: number[] = [1];
    const end = Math.min(cur + 1, total);
    for (let p = cur - 1; p <= end; p++) win.push(p);
    return win;
  });

  showStaticEllipsis = computed(() => this.currentPage() > 5);

  dropdownPages = computed<number[]>(() => {
    const cur   = this.currentPage();
    const total = this.totalPages();
    const start = cur <= 5 ? 6 : cur + 2;
    const end   = Math.min(start + 9, total - 1);
    if (start > end) return [];
    return Array.from({ length: end - start + 1 }, (_, i) => i + start);
  });

  showLastPage = computed(() => {
    const total = this.totalPages();
    const cur   = this.currentPage();
    const lastInWindow = cur <= 5 ? 5 : Math.min(cur + 1, total);
    return total > lastInWindow;
  });

  togglePanoDropdown(): void { this.dropdownOpen.set(!this.dropdownOpen()); }

  goToPage(page: number): void {
    const total = this.totalPages();
    if (page < 1 || page > total) return;
    this.currentPage.set(page);
    this.dropdownOpen.set(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  */

  readonly skeletons = Array.from({ length: PAGE_SIZE }, (_, i) => i + 1);
  private langService = inject(LangService);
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
    { label: this.translateService.instant("panoramas.title") },
  ]);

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
        { label: this.translateService.instant("panoramas.title") },
      ]);
      this.loading.set(true);
      this.visibleCount.set(12);
      this.loaderService.show();
      const sub = this.panoramasService.getPanoramas().subscribe({
        next: (items) => {
          this.allPanoramas.set(items);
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

  openViewer(pano: Panorama): void {
    if (!pano.field_panorama_src) return;
    this.activePanorama.set(pano);
    document.body.style.overflow = "hidden";
  }

  closeViewer(): void {
    this.activePanorama.set(null);
    document.body.style.overflow = "";
  }

}
