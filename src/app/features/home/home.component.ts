/** @format */

import { Component, inject, signal, computed, OnDestroy } from "@angular/core";
import { AppDatePipe } from "../../shared/pipes/app-date.pipe";
import { ActivatedRoute, Router } from "@angular/router";
import { TranslatePipe } from "@ngx-translate/core";
import { NewsService } from "../../core/services/news.service";
import { ApiService } from "../../core/services/api.service";
import { LoaderService } from "../../core/services/loader.service";
import { MetaService } from "../../core/services/meta.service";
import { PromoSlide } from "../../core/models/promo-slider.model";
import { NewsItem } from "../../core/models/news.model";
import { NewsCardComponent } from "../../shared/components/news-card/news-card.component";
import { LangService } from "../../core/services/lang.service";
import {
  HugeiconsIconComponent,
  ArrowLeft02Icon,
  ArrowLeft01Icon,
  ArrowRight01Icon,
} from "../../shared/icons";
import { LastUpdatedComponent } from "../../shared/components/last-updated/last-updated.component";

const PAGE_SIZE = 12;

@Component({
  selector: "app-home",
  standalone: true,
  imports: [
    TranslatePipe,
    AppDatePipe,
    NewsCardComponent,
    LastUpdatedComponent,
    HugeiconsIconComponent,
  ],
  styles: [
    `
      /* ── Hero Carousel ─────────────────────────────────────── */
      .rcrc-hero {
        position: relative;
        overflow: hidden;
        user-select: none;
      }
      .hero-inner {
        position: relative;
        width: 100%;
        height: 550px;
      }
      @media (max-width: 768px) {
        .hero-inner {
          height: 480px;
        }
      }
      @media (max-width: 480px) {
        .hero-inner {
          height: 380px;
        }
      }

      .hero-slide {
        position: absolute;
        inset: 0;
        opacity: 0;
        pointer-events: none;
        transition: opacity 0.8s ease;
      }
      .hero-slide.active {
        opacity: 1;
        pointer-events: auto;
      }

      .hero-bg {
        position: absolute;
        inset: 0;
        background-size: cover;
        background-position: center;
      }
      .hero-overlay {
        position: absolute;
        inset: 0;
        background: rgba(9, 42, 30, 80%);
      }
      .hero-pattern {
        position: absolute;
        inset: 0;
        background-image:
          radial-gradient(
            circle at 20% 80%,
            rgba(214, 186, 149, 0.08) 0%,
            transparent 50%
          ),
          radial-gradient(
            circle at 80% 20%,
            rgba(255, 255, 255, 0.05) 0%,
            transparent 50%
          );
      }
      .hero-caption {
        position: absolute;
        inset: 0;
        display: flex;
        align-items: center;
      }
      .hero-caption-inner {
        max-width: var(--dga-container-max, 1280px);
        margin-inline: auto;

        width: 100%;
      }
      /* Hero gutters — none on extra-large (max-width centers), padding below */
      @media (max-width: 1280px) {
        .hero-caption-inner {
          padding-inline: var(--spacing-8xl, 80px);
        }
      }
      @media (max-width: 992px) {
        .hero-caption-inner {
          padding-inline: var(--spacing-3xl, 24px);
        }
      }
      @media (max-width: 768px) {
        .hero-caption-inner {
          padding-inline: var(--spacing-2xl, 20px);
        }
      }
      @media (max-width: 600px) {
        .hero-caption-inner {
          padding-inline: var(--spacing-xl, 16px);
        }
      }
      .hero-content {
        max-width: 600px;
      }
      .hero-badge {
        display: inline-flex;
        align-items: center;
        padding: 4px 14px;
        background: rgba(214, 186, 149, 0.25);
        border: 1px solid rgba(214, 186, 149, 0.4);
        border-radius: var(--radius-full, 9999px);
        color: #d6ba95;
        font-family: var(--IBMPlexSansAR-M);
        font-size: var(--Text-xsF, 12px);
        font-weight: 600;
        margin-bottom: var(--spacing-xl, 16px);
      }
      .hero-title {
        font-family: var(--IBMPlexSansAR-B);
        font-size: clamp(26px, 4.5vw, 48px);
        font-weight: 700;
        line-height: 1.3;
        color: var(--colors-white, #fff);
        margin: 0 0 var(--spacing-xl, 16px);
        display: -webkit-box;
        -webkit-line-clamp: 3;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }
      .hero-brief {
        font-family: var(--IBMPlexSansAR-R);
        font-size: clamp(14px, 2vw, 18px);
        line-height: 1.7;
        color: var(--colors-white, #fff);
        margin: 0 0 var(--spacing-4xl, 32px);
        max-width: 520px;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }
      .hero-actions {
        display: flex;
        gap: var(--spacing-xl, 16px);
        flex-wrap: wrap;
      }

      .hero-actions .RCRC_primaryBTN {
        background-color: #f9fafb !important;
      }

      .hero-actions .RCRC_primaryBTN:hover {
        background-color: #f3f4f6 !important;
      }

      .hero-actions .RCRC_primaryBTN:active {
        background-color: #red !important;
      }

      .hero-actions .RCRC_primaryBTN:focus {
        background-color: #f3f4f6 !important;
        opacity: 1;
        border: 1px solid var(--colors-white) !important;
        text-decoration: none;
        outline: 2px solid var(--colors-gray-950) !important;
      }

      .hero-actions .RCRC_primaryBTN span {
        color: #161616 !important;
      }

      .hero-btn-primary {
        display: inline-flex;
        align-items: center;
        gap: var(--spacing-md, 8px);
        padding: var(--spacing-lg, 12px) var(--spacing-3xl, 24px);
        background: var(--colors-brand-600, #1b8354);
        color: var(--colors-white, #fff);
        border: none;
        border-radius: var(--radius-md, 8px);
        font-family: var(--IBMPlexSansAR-M);
        font-size: var(--Text-mdF, 16px);
        font-weight: 500;
        text-decoration: none;
        transition: background 0.2s ease;
      }
      .hero-btn-primary:hover {
        background: var(--colors-brand-700, #166a45);
        color: #fff;
      }
      .hero-btn-ghost {
        display: inline-flex;
        align-items: center;
        gap: var(--spacing-md, 8px);
        padding: var(--spacing-lg, 12px) var(--spacing-3xl, 24px);
        background: transparent;
        color: var(--colors-white, #fff);
        border: 1px solid rgba(255, 255, 255, 0.4);
        border-radius: var(--radius-md, 8px);
        font-family: var(--IBMPlexSansAR-M);
        font-size: var(--Text-mdF, 16px);
        text-decoration: none;
        transition: all 0.2s ease;
      }
      .hero-btn-ghost:hover {
        background: rgba(255, 255, 255, 0.2);
        color: #fff;
      }

      /* Indicators */
      .hero-indicators {
        position: absolute;
        bottom: 24px;
        inset-inline-start: 0;
        inset-inline-end: 0;
        display: flex;
        justify-content: center;
        align-items: center;
        gap: 20px;
        z-index: 10;
      }
      .hero-dot {
        width: 10px;
        height: 10px;
        border: none;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.45);
        cursor: pointer;
        padding: 0;
        opacity: 1;
        transition: all 0.3s ease;
      }
      .hero-dot.active {
        background: #fff;
        width: 10px;
        transform: scale(1.3);
      }

      /* Controls */
      .hero-ctrl {
        position: absolute;
        top: 50%;
        transform: translateY(-50%);
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 40px;
        min-width: 40px;
        height: 40px;
        min-height: 40px;
        padding: 0;
        border-radius: var(--spacing-xs, 4px);
        border: 1px solid rgba(255, 255, 255, 0.35);
        background: transparent;
        color: var(--colors-white, #fff);
        font-size: var(--Text-mdF, 16px);
        cursor: pointer;
        z-index: 10;
        transition: all 0.2s ease;
      }
      .hero-ctrl:hover {
        background-color: rgba(255, 255, 255, 0.2);
        border-color: rgba(255, 255, 255, 0.5);
        color: var(--colors-white, #fff);
      }
      .hero-ctrl:active {
        background-color: rgba(255, 255, 255, 0.3);
        border-color: rgba(255, 255, 255, 0.6);
      }
      .hero-ctrl-prev {
        inset-inline-start: var(--spacing-4xl, 32px);
      }
      .hero-ctrl-next {
        inset-inline-end: var(--spacing-4xl, 32px);
      }
      @media (max-width: 576px) {
        .hero-ctrl {
          display: none;
        }
      }

      /* ── News Grid Section ─────────────────────────────────── */
      .news-section {
        padding-block: var(--spacing-7xl, 64px);
      }
      /* Section title row */
      .section-title-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--spacing-xl, 16px);
        margin-bottom: var(--spacing-4xl, 32px);
      }
      .section-title {
        font-family: var(--IBMPlexSansAR-B);
        font-size: var(--Display-xsF, 24px);
        font-weight: 700;
        color: var(--colors-title-Default, #161616);
        margin: 0;
      }
      .section-link {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: var(--spacing-md, 8px) var(--spacing-xl, 16px);
        background: transparent;
        color: var(--colors-brand-600, #1b8354);
        border: 1px solid var(--colors-brand-600);
        border-radius: var(--radius-md, 8px);
        font-family: var(--IBMPlexSansAR-M);
        font-size: var(--Text-smF, 14px);
        font-weight: 500;
        text-decoration: none;
        white-space: nowrap;
        transition: all 0.2s ease;
      }
      .section-link:hover {
        background: var(--colors-brand-600);
        color: #fff;
      }

      .last-updated-row {
        max-width: var(--dga-container-max, 1280px);
        margin-inline: auto;
      }

      /* Skeleton */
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
      .skeleton-line.w60 {
        width: 60%;
      }
      .skeleton-line.w80 {
        width: 80%;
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
      .dga-pagination__btn--active {
        font-family: var(--IBMPlexSansAR-R);
        font-weight: 400;
        border-radius: 6px;
      }
      .dga-pagination__btn:focus {
        outline: 2px solid var(--colors-gray-950);
        border-radius: 4px;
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
        font-family: var(--IBMPlexSansAR-M);
        font-size: 14px;
        color: var(--colors-gray-700, #374151);
        cursor: pointer;
        text-align: center;
        transition: background 0.12s;
        border-radius: 4px;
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
    `,
  ],
  template: `
    <!-- ── Hero Carousel (promoSlider API) ─────────────────── -->
    <div class="rcrc-hero">
      <div class="hero-inner">
        @if (heroLoading()) {
          <div class="hero-slide active">
            <div
              class="hero-bg"
              style="background:var(--gradient-brand,linear-gradient(135deg,#1b8354,#25935f))"
            ></div>
          </div>
        } @else {
          @for (
            slide of heroSlides();
            track slide.image.target_id;
            let i = $index
          ) {
            <div class="hero-slide" [class.active]="heroIndex() === i">
              <div
                class="hero-bg"
                [style.backgroundImage]="'url(' + slide.image.url + ')'"
              ></div>
              <div class="hero-overlay"></div>
              <div class="hero-pattern"></div>
              <div class="hero-caption">
                <div class="hero-caption-inner RCRCcontainer">
                  <div class="hero-content">
                    <h2 class="hero-title">{{ slide.image.title }}</h2>
                    @if (slide.image.alt) {
                      <p class="hero-brief">{{ slide.image.alt }}</p>
                    }
                    @if (slide.link) {
                      <div class="hero-actions">
                        <button
                          type="button"
                          class="RCRC_primaryBTN"
                          (pointerdown)="pressDown($event)"
                          (pointerup)="pressUp($event)"
                          (pointerleave)="pressUp($event)"
                          (click)="navigateTo(slide.link)"
                        >
                          <span>{{ "home.readMore" | translate }}</span>
                        </button>
                      </div>
                    }
                  </div>
                </div>
              </div>
            </div>
          }
        }

        <!-- Indicators -->
        @if (!heroLoading() && heroSlides().length > 1) {
          <div class="hero-indicators">
            @for (
              slide of heroSlides();
              track slide.image.target_id;
              let i = $index
            ) {
              <button
                class="hero-dot"
                [class.active]="heroIndex() === i"
                (click)="heroGoTo(i)"
                [attr.aria-label]="'الشريحة ' + (i + 1)"
              ></button>
            }
          </div>
          <!-- <button
            class="hero-ctrl hero-ctrl-prev"
            (click)="heroPrev()"
            aria-label="السابق"
          >
            <i class="hgi-stroke hgi-arrow-right-01"></i>
          </button>
          <button
            class="hero-ctrl hero-ctrl-next"
            (click)="heroNext()"
            aria-label="التالي"
          >
            <i class="hgi-stroke hgi-arrow-left-01"></i>
          </button> -->
        }
      </div>
    </div>

    <!-- ── News Grid (12 per page) ─────────────────────────── -->
    <section id="news-section" class="news-section">
      <div class="RCRCcontainer">
        <div class="section-title-row">
          <h2 class="section-title">{{ "home.news" | translate }}</h2>
          <!-- <a [routerLink]="['../talk']" class="section-link">
            {{ "common.viewAll" | translate }}
            <i class="hgi-stroke hgi-arrow-left-02" style="font-size:14px"></i>
          </a> -->
        </div>

        <!-- News List -->
        <div class="News-List">
          @if (newsLoading()) {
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
          } @else {
            @for (item of newsItems(); track item.nid) {
              <div class="News-Item">
                <app-news-card
                  [title]="item.title"
                  [description]="item.body_summary ?? ''"
                  [imageUrl]="
                    item.field_image || 'assets/images/default-img.png'
                  "
                  [date]="(item.created | appDate: 'both') ?? ''"
                  [tag]="''"
                  [actionRoute]="['/', lang, 'article', item.link || item.nid]"
                />
              </div>
            }
          }
        </div>

        <!-- Pagination -->
        @if (
          !newsLoading() && (currentPage() > 0 || hasMore() || totalPages() > 1)
        ) {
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
              [disabled]="!hasMore() && currentPage() + 1 >= totalPages()"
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
    </section>

    <div class="last-updated-row">
      <app-last-updated />
    </div>
  `,
})
export class HomeComponent implements OnDestroy {
  readonly ArrowLeft02Icon = ArrowLeft02Icon;
  readonly ArrowLeft01Icon = ArrowLeft01Icon;
  readonly ArrowRight01Icon = ArrowRight01Icon;

  private newsService = inject(NewsService);
  private apiService = inject(ApiService);
  private loaderService = inject(LoaderService);
  private metaService = inject(MetaService);
  private langService = inject(LangService);
  private route = inject(ActivatedRoute);
  private router = inject(Router); 
  get lang(): string {
    return this.langService.lang();
  }

  heroSlides = signal<PromoSlide[]>([]);
  newsItems = signal<NewsItem[]>([]);
  heroLoading = signal(true);
  newsLoading = signal(true);
  loadingMore = signal(false); // tracks "load more" calls only — no global loader
  currentPage = signal(0);
  hasMore = signal(false);
  totalPages = signal(1);
  heroIndex = signal(0);

  readonly skeletons = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

  /* Pagination windows — bounded by totalPages (the true last page from the
     NewsBlock total). currentPage is 0-based, so add 1 for display math. */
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

  private heroTimer?: ReturnType<typeof setInterval>;

  constructor() {
    // Resolve lang from parent route param (:lang) so it reacts on language switch
    this.route.paramMap.subscribe(() => {
      this.loadHero();
      this.loadNews(0);
    });
    this.metaService.setTitle("مدينة الرياض");
  }

  ngOnDestroy(): void {
    if (this.heroTimer) clearInterval(this.heroTimer);
  }

  private loadHero(): void {
    this.heroLoading.set(true);
    this.apiService.getPromoSlider("mainpage").subscribe({
      next: (slides) => {
        this.heroSlides.set(slides);
        this.heroLoading.set(false);
        if (slides.length > 1) {
          this.heroTimer = setInterval(() => this.heroNext(), 5000);
        }
      },
      error: () => this.heroLoading.set(false),
    });
  }

  private loadNews(page: number): void {
    const isLoadMore = page > 0;
    if (isLoadMore) {
      this.loadingMore.set(true); // button spinner only
    } else {
      this.newsLoading.set(true);
      this.loaderService.show(); // full-page loader only on first load
    }
    this.newsService
      .getNewsWithTotal({
        lang: this.langService.lang(),
        items: PAGE_SIZE,
        page,
        displayOnMainPage: true,
        sortOrder: "DESC",
        sortBy: "created",
      })
      .subscribe({
        next: ({ items, total }) => {
          // Requested page is past the end — don't strand the user; drop the
          // phantom pages and keep the current view.
          if (page > 0 && items.length === 0) {
            this.totalPages.set(Math.max(1, page));
            this.hasMore.set(false);
            this.loadingMore.set(false);
            return;
          }
          // Numbered pagination — each page replaces the list.
          this.newsItems.set(items);
          this.currentPage.set(page);
          if (items.length < PAGE_SIZE) {
            // Short page is the last one — cap regardless of the total estimate.
            this.totalPages.set(page + 1);
            this.hasMore.set(false);
          } else if (total > 0) {
            this.totalPages.set(
              Math.max(page + 1, Math.ceil(total / PAGE_SIZE)),
            );
            this.hasMore.set(page + 1 < this.totalPages());
          } else {
            this.totalPages.update((t) => Math.max(t, page + 2));
            this.hasMore.set(true);
          }
          if (isLoadMore) {
            this.loadingMore.set(false);
            if (typeof window !== "undefined") {
              window.scrollTo({ top: 0, behavior: "smooth" });
            }
          } else {
            this.newsLoading.set(false);
            this.loaderService.hide();
          }
        },
        error: () => {
          this.loadingMore.set(false);
          this.newsLoading.set(false);
          this.loaderService.hide();
        },
      });
  }

  nextPage(): void {
    this.loadNews(this.currentPage() + 1);
  }
  prevPage(): void {
    this.loadNews(this.currentPage() - 1);
  }
  goToPage(page: number): void {
    this.loadNews(page - 1); // template pages are 1-based
  }

  heroGoTo(i: number): void {
    this.heroIndex.set(i);
  }
  heroPrev(): void {
    const len = this.heroSlides().length;
    this.heroIndex.set((this.heroIndex() - 1 + len) % len);
  }
  heroNext(): void {
    const len = this.heroSlides().length;
    this.heroIndex.set((this.heroIndex() + 1) % len);
  }

  /** Navigate to a hero slide's link (mirrors the previous anchor href). */
  // navigateTo(link: string): void {
  //   if (link) window.location.href = link;
  // }

  navigateTo(link: string): void {
  if (!link) return;
  if (/^https?:\/\//i.test(link)) {
    window.location.href = link;                 
    return;
  }
  this.router.navigateByUrl(link.startsWith("/") ? link : "/" + link);
}
  /** While pressing the hero CTA, force a red background (JS, beats !important). */
  pressDown(e: Event): void {
    (e.currentTarget as HTMLElement)?.style.setProperty(
      "background-color",
      "#E5E7EB",
      "important",
    );
  }
  /** On release / leave, restore the CTA's normal background. */
  pressUp(e: Event): void {
    (e.currentTarget as HTMLElement)?.style.removeProperty("background-color");
  }
}