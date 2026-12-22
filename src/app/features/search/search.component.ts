/** @format */

import {
  Component,
  inject,
  signal,
  computed,
  ChangeDetectionStrategy,
} from "@angular/core";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { Router, ActivatedRoute, RouterLink } from "@angular/router";
import { TranslatePipe } from "@ngx-translate/core";
import { FormsModule } from "@angular/forms";
import {
  SearchService,
  SearchResult,
  ITEMS_PER_PAGE,
} from "../../core/services/search.service";
import { LangService } from "../../core/services/lang.service";
import {
  HugeiconsIconComponent,
  Search01Icon,
  Tag01Icon,
  ArrowLeft01Icon,
  ArrowRight01Icon,
  NewsIcon,
  Building03Icon,
  EarthIcon,
  MapPinIcon,
  Briefcase01Icon,
  File02Icon,
  Loading02Icon,
  SortByDown01Icon,
  SortByUp01Icon,
  FilterHorizontalIcon,
  ArrowDown01Icon,
} from "../../shared/icons";

type SortKey = "relevance" | "newest" | "oldest";

const TYPE_LABELS: Record<string, { ar: string; en: string }> = {
  news: { ar: "أخبار", en: "News" },
  about_city_article: { ar: "عن الرياض", en: "About City" },
  business_article: { ar: "الأعمال", en: "Business" },
  tourism_article: { ar: "السياحة", en: "Tourism" },
  guide: { ar: "دليل السياحة", en: "Guide" },
  event: { ar: "الفعاليات", en: "Events" },
  art_culture_article: { ar: "الفن والثقافة", en: "Art & Culture" },
  project: { ar: "مشاريع الرياض", en: "Riyadh Projects" },
  post: { ar: "مدونة الرياض", en: "Riyadh Blog" },
};

@Component({
  selector: "app-search",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, TranslatePipe, FormsModule, HugeiconsIconComponent],
  styles: [
    `
      :host {
        display: block;
      }

      /* ── Page wrapper ─────────────────────────────────────────────────── */
      .search-wrap {
        max-width: var(--dga-container-max, 1280px);
        margin-inline: auto;
        padding-block: var(--spacing-5xl, 40px);
        padding-inline: var(--spacing-8xl, 80px);
      }
      /* Gutters — none on extra-large (max-width centers), padding below */
      @media (max-width: 1280px) {
        .search-wrap {
          padding-inline: var(--spacing-8xl, 80px);
        }
      }
      @media (max-width: 992px) {
        .search-wrap {
          padding-inline: var(--spacing-3xl, 24px);
        }
      }
      @media (max-width: 768px) {
        .search-wrap {
          padding-inline: var(--spacing-2xl, 20px);
          padding-block: var(--spacing-3xl, 24px);
        }
      }
      @media (max-width: 600px) {
        .search-wrap {
          padding-inline: var(--spacing-xl, 16px);
        }
      }

      /* ── Search bar — reuse navbar searchDiv ─────────────────────────── */
      .search-page-form {
        margin-bottom: var(--spacing-4xl, 32px);
      }
      .search-page-form .searchDiv {
        display: flex;
        gap: var(--spacing-xl);
        width: 100%;
      }
      .search-page-form .input-BAborder {
        flex: 1;
      }

      /* ── Header row ───────────────────────────────────────────────────── */
      .results-header {
        margin-bottom: var(--spacing-xl, 16px);
        display: flex;
        justify-content: space-between;
        align-items: center;
      }

      @media (max-width: 768px) {
        .results-header {
          flex-direction: column;
          align-items: flex-start;
          gap: 12px;
        }
      }

      .results-header .left-side {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }

      .results-title {
        font-family: var(--IBMPlexSansAR-B);
        font-size: var(--Display-smF) !important;
        line-height: var(--Display-smL);
        color: #161616;
        margin: var(--spacing-none) !important;
        padding: var(--spacing-none);
      }

      .results-count {
        font-size: var(--Text-mdF);
        line-height: var(--Text-mdL);
        color: var(--colors-gray-500);
      }

      /* ── Controls bar ─────────────────────────────────────────────────── */
      .controls-bar {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: var(--spacing-lg, 12px);
        margin-bottom: var(--spacing-3xl, 24px);
      }
      .ctrl-btn {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 8px 16px;
        border: 1.5px solid var(--colors-gray-200, #e5e7eb);
        border-radius: var(--radius-lg, 10px);
        background: #fff;
        font-family: var(--IBMPlexSansAR-M);
        font-size: var(--Text-smF, 14px);
        color: var(--colors-gray-700);
        cursor: pointer;
        transition:
          border-color 0.15s,
          color 0.15s;
      }
      .ctrl-btn:hover {
        border-color: var(--colors-brand-400);
        color: var(--colors-brand-700);
      }

      /* Filter button & dropdown */
      .filter-wrap {
        position: relative;
      }
      .filter-btn {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 8px 16px;
        border: none;
        border-radius: var(--spacing-xs);
        background: #000;
        color: #fff;
        font-family: var(--IBMPlexSansAR-M);
        font-size: var(--Text-smF, 14px);
        cursor: pointer;
        transition: background 0.15s;
      }
      .filter-btn:hover {
        background-color: #1f2a37;
      }
      .filter-btn:focus {
        border: 1px solid var(--colors-white) !important;
        text-decoration: none;
        outline: 2px solid var(--colors-gray-950) !important;
        background-color: #4d5761;
      }
      .filter-dropdown {
        position: absolute;
        top: calc(100% + 6px);
        inset-inline-start: 0;
        min-width: 140px;
        background: #fff;
        border: 1px solid var(--colors-gray-200, #e5e7eb);
        border-radius: var(--radius-lg, 10px);
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
        z-index: 100;
        overflow: hidden;
      }
      .filter-option {
        display: block;
        width: 100%;
        padding: 10px 16px;
        text-align: start;
        background: transparent;
        border: none;
        font-family: var(--IBMPlexSansAR-R);
        font-size: var(--Text-smF, 14px);
        color: var(--colors-gray-700);
        cursor: pointer;
        transition: background 0.12s;
      }
      .filter-option:hover {
        background: var(--colors-gray-50, #f9fafb);
      }
      .filter-option.active {
        font-family: var(--IBMPlexSansAR-M);
        color: #000;
        background: var(--colors-gray-100, #f3f4f6);
      }

      /* Sort select */
      .sort-wrap {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-inline-start: auto;
      }
      .ctrl-label {
        font-family: var(--IBMPlexSansAR-M);
        font-size: var(--Text-smF, 14px);
        color: var(--colors-gray-500);
      }
      .sort-select {
        padding: 8px 32px 8px 12px;
        border: 1.5px solid var(--colors-gray-200);
        border-radius: var(--radius-lg, 10px);
        background: #fff
          url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' fill='none' viewBox='0 0 24 24'%3E%3Cpath stroke='%236b7280' stroke-width='2' stroke-linecap='round' stroke-linejoin='round' d='m6 9 6 6 6-6'/%3E%3C/svg%3E")
          no-repeat left 10px center;
        font-family: var(--IBMPlexSansAR-R);
        font-size: 13px;
        color: var(--colors-gray-700);
        cursor: pointer;
        appearance: none;
        -webkit-appearance: none;
        outline: none;
        transition: border-color 0.15s;
      }
      [dir="ltr"] .sort-select {
        background-position: right 10px center;
        padding: 8px 12px 8px 32px;
      }
      .sort-select:focus {
        border-color: var(--colors-brand-400);
      }

      /* ── Results list ─────────────────────────────────────────────────── */
      .results-list {
        display: flex;
        flex-direction: column;
        margin-bottom: var(--spacing-5xl, 40px);
      }

      /* ── Result row ───────────────────────────────────────────────────── */
      .result-row {
        display: block;
        text-decoration: none;
        color: inherit;
        padding: var(--spacing-3xl, 24px) 0;
        border-bottom: 1px solid var(--colors-gray-300);
        transition: background 0.15s;
      }
      .result-row:first-child {
        border-top: 1px solid var(--colors-gray-300);
      }

      .result-row:hover,
      .result-row:focus,
      .result-row:active {
        text-decoration: none;
        color: inherit;
      }

      .row-top {
        margin-bottom: 8px;
      }
      .row-title {
        font-family: var(--IBMPlexSansAR-R);
        font-size: var(--Text-mdF);
        line-height: var(--Text-mdL);
        margin: 0;
      }
      .row-title a {
        color: var(--colors-brand-600) !important;
        text-decoration: none;
      }
      .row-title a:hover,
      .row-title a:focus {
        text-decoration: underline;
        color: var(--colors-brand-400) !important;
      }

      .row-title a:active {
        color: var(--colors-brand-300) !important;
        text-decoration: underline;
      }

      .type-badge {
        padding: 0 8px;
        margin: 0 !important;
        width: fit-content;
        height: 24px;
        background-color: #f9fafb;
        border: 1px solid #e5e7eb;
        border-radius: 4px;
        color: #1f2a37 !important;
        font-size: 12px !important;
        line-height: 18px !important;
        display: flex;
        align-items: center;
        font-weight: 600;
        margin-bottom: 8px !important;
        display: inline-block;
      }

      .row-excerpt {
        font-family: var(--IBMPlexSansAR-R);
        font-size: var(--Text-smF, 14px);
        color: #1f2a37;
        line-height: 1.7;
        margin: 0 0 6px;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }

      .row-footer {
        display: flex;
        align-items: center;
        gap: 12px;
        flex-wrap: wrap;
      }
      .row-date {
        font-family: var(--IBMPlexSansAR-R);
        font-size: 12px;
        color: var(--colors-gray-400, #9ca3af);
        direction: ltr;
        unicode-bidi: embed;
      }
      .row-categories {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
      }
      .cat-pill {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 2px 8px;
        background: var(--colors-gray-50);
        border: 1px solid var(--colors-gray-200);
        border-radius: 9999px;
        font-family: var(--IBMPlexSansAR-R);
        font-size: 11px;
        color: var(--colors-gray-600);
      }

      /* ── Skeleton ─────────────────────────────────────────────────────── */
      .skel {
        border-radius: var(--radius-md);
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
      .sk-row {
        padding: 24px 0;
        border-bottom: 1px solid var(--colors-gray-100);
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .sk-row:first-child {
        border-top: 1px solid var(--colors-gray-100);
      }

      /* ── Empty ────────────────────────────────────────────────────────── */
      .empty-state {
        text-align: center;
        padding: 60px 20px;
        color: var(--colors-gray-400);
        font-family: var(--IBMPlexSansAR-R);
        font-size: var(--Text-mdF, 16px);
      }

      /* ── Load More ─────────────────────────────────────────────────── */
      .load-more-wrap {
        display: flex;
        justify-content: center;
        padding-block: var(--spacing-4xl, 32px);
      }

      @keyframes spin {
        to {
          transform: rotate(360deg);
        }
      }
      .spin {
        animation: spin 0.8s linear infinite;
      }
    `,
  ],
  template: `
    <div class="search-wrap RCRCcontainer">
      <!-- Search form — same searchDiv used in navbar -->
      <form class="search-page-form" (ngSubmit)="submitSearch()">
        <div class="searchDiv">
          <div class="input-BAborder">
            <input
              type="search"
              class="form-control"
              [id]="lang === 'en' ? 'search-input-en' : 'search-input-ar'"
              [(ngModel)]="searchInput"
              name="searchQuery"
              [placeholder]="'header.search.placeholder' | translate"
            />
          </div>
          <button
            type="submit"
            class="btn-large waves-effect waves-light RCRC_primaryBTN"
          >
            {{ "header.search.btn" | translate }}
          </button>
        </div>
      </form>

      <!-- Results header -->
      @if (query()) {
        <div class="results-header">
          <div class="left-side">
            <h1 class="results-title">
              {{ "search.resultsFor" | translate }}
              <strong>"{{ query() }}"</strong>
            </h1>
            @if (!loading() && total() > 0) {
              <p class="results-count">
                {{ total() }} {{ "search.resultsCount" | translate }}
              </p>
            }
          </div>
          <div class="right-side">
            <!-- Controls bar -->
            <div class="controls-bar">
              <!-- Sort button -->
              <div class="sort-wrap">
                <button
                  id="srch-sort"
                  style="background-color: white"
                  class="RCRC_SecondaryBTN"
                  type="button"
                  (click)="toggleSortDir()"
                  [title]="
                    sortDir() === 'desc'
                      ? ('search.sortNewest' | translate)
                      : ('search.sortOldest' | translate)
                  "
                >
                  <span>{{ "search.sortBy" | translate }}</span>
                  <hugeicons-icon
                    [icon]="sortDir() === 'desc' ? SortDownIcon : SortUpIcon"
                    [size]="18"
                  />
                </button>
              </div>
              <!-- Filter button + dropdown -->
              <div class="filter-wrap">
                <button
                  id="srch-filter"
                  class="filter-btn"
                  type="button"
                  (click)="filterOpen.set(!filterOpen())"
                >
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 20 20"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      fill-rule="evenodd"
                      clip-rule="evenodd"
                      d="M3.93213 1.58e-06C3.94946 2.35486e-06 3.96686 3.12972e-06 3.98431 3.12972e-06L15.5678 1.58e-06C16.3384 -3.38252e-05 16.9926 -6.38664e-05 17.5087 0.0703036C18.0549 0.144785 18.5773 0.312914 18.9772 0.753097C19.3806 1.19714 19.491 1.73226 19.4994 2.27927C19.5073 2.79013 19.4257 3.42472 19.3305 4.16461L19.3235 4.2185C19.2899 4.48033 19.2393 4.73356 19.134 4.98711C19.0271 5.24453 18.8798 5.46377 18.6964 5.68165C17.7167 6.84554 15.8954 8.9489 13.3314 10.8644C13.29 10.8954 13.2376 10.9688 13.2276 11.079C12.9785 13.8319 12.7594 15.2885 12.6013 16.1323C12.4303 17.0448 11.7343 17.6764 11.1341 18.1112C10.8201 18.3388 10.4867 18.5437 10.1898 18.7244C10.166 18.7389 10.1425 18.7532 10.1193 18.7673C9.84191 18.936 9.6061 19.0794 9.409 19.2187C8.86849 19.6009 8.24491 19.5741 7.76827 19.2964C7.31847 19.0344 7.00196 18.5565 6.93796 18.016C6.7975 16.8296 6.54286 14.5069 6.26176 11.0726C6.25274 10.9624 6.23553 10.9305 6.2341 10.9278C6.23311 10.9259 6.23058 10.9213 6.22219 10.9121C6.2128 10.9017 6.19403 10.8835 6.15835 10.8568C3.59952 8.94368 1.78182 6.844 0.803507 5.68162C0.620802 5.46453 0.46921 5.25051 0.361123 4.99022C0.255311 4.73541 0.210192 4.48089 0.17644 4.21849C0.174121 4.20047 0.171809 4.18251 0.169505 4.1646C0.0742886 3.42472 -0.00737744 2.79013 0.000530313 2.27927C0.00899769 1.73226 0.119419 1.19714 0.522804 0.753097C0.922685 0.312914 1.44502 0.144785 1.9913 0.0703036C2.50741 -6.38664e-05 3.16157 -3.38252e-05 3.93213 1.58e-06ZM2.19394 1.55655C1.80984 1.60892 1.69414 1.69449 1.63307 1.76171C1.57551 1.82507 1.50601 1.93665 1.50035 2.30249C1.49432 2.69212 1.56012 3.21812 1.66418 4.02712C1.6931 4.25193 1.71843 4.34754 1.74643 4.41496C1.77215 4.47691 1.81773 4.55722 1.95114 4.71572C2.90942 5.85431 4.63846 7.84756 7.05654 9.65542C7.25081 9.80066 7.42905 9.98047 7.558 10.2226C7.68505 10.4612 7.73704 10.7094 7.75676 10.9502C8.03632 14.3658 8.28914 16.6704 8.42756 17.8396C8.43178 17.8753 8.44476 17.9104 8.46474 17.9411C8.48518 17.9724 8.50789 17.9913 8.52333 18.0003C8.5253 18.0015 8.52703 18.0024 8.52851 18.0031C8.53207 18.0012 8.53688 17.9983 8.54298 17.994C8.78509 17.8228 9.0661 17.652 9.33133 17.4909C9.35774 17.4748 9.38398 17.4589 9.41002 17.443C9.70883 17.2612 9.99461 17.0845 10.254 16.8966C10.8008 16.5003 11.069 16.1651 11.1269 15.8561C11.2734 15.0743 11.4872 13.6681 11.7337 10.9438C11.7789 10.4447 12.024 9.9688 12.4337 9.66271C14.8567 7.85253 16.5892 5.85571 17.5488 4.7157C17.6652 4.57745 17.7169 4.48831 17.7488 4.4116C17.7823 4.33102 17.8104 4.2244 17.8358 4.02712C17.9399 3.21812 18.0057 2.69212 17.9996 2.30249C17.994 1.93665 17.9245 1.82507 17.8669 1.76171C17.8058 1.69449 17.6901 1.60892 17.306 1.55655C16.9034 1.50165 16.3527 1.5 15.5157 1.5H3.98431C3.14726 1.5 2.5966 1.50165 2.19394 1.55655ZM8.52065 18.0066C8.52069 18.0066 8.52118 18.0064 8.52211 18.0062L8.52065 18.0066Z"
                      fill="white"
                    />
                  </svg>

                  <span>{{ "search.filter" | translate }}</span>
                  <hugeicons-icon
                    [icon]="ArrowDownIcon"
                    [size]="14"
                    [style.transform]="
                      filterOpen() ? 'rotate(180deg)' : 'rotate(0)'
                    "
                    style="transition: transform 0.2s"
                  />
                </button>

                @if (filterOpen()) {
                  <div class="filter-dropdown">
                    <button
                      class="filter-option"
                      [class.active]="activeFilter() === 'all'"
                      type="button"
                      (click)="setFilter('all'); filterOpen.set(false)"
                    >
                      {{ "search.filterAll" | translate }}
                    </button>
                    @for (tc of typeCounts(); track tc.type) {
                      <button
                        class="filter-option"
                        [class.active]="activeFilter() === tc.type"
                        type="button"
                        (click)="setFilter(tc.type); filterOpen.set(false)"
                      >
                        {{ typeLabel(tc.type) }}
                      </button>
                    }
                  </div>
                }
              </div>
            </div>
          </div>
        </div>
      }

      <!-- Skeleton -->
      @if (loading() && displayedResults().length === 0) {
        <div class="results-list">
          @for (n of skeletons; track n) {
            <div class="sk-row">
              <div
                style="display:flex;justify-content:space-between;align-items:center;gap:12px"
              >
                <div
                  class="skel"
                  style="height:17px;width:60%;border-radius:6px"
                ></div>
                <div
                  class="skel"
                  style="height:22px;width:70px;border-radius:9999px;flex-shrink:0"
                ></div>
              </div>
              <div
                class="skel"
                style="height:13px;width:100%;border-radius:4px"
              ></div>
              <div
                class="skel"
                style="height:13px;width:80%;border-radius:4px"
              ></div>
              <div
                class="skel"
                style="height:11px;width:90px;border-radius:4px"
              ></div>
            </div>
          }
        </div>

        <!-- Empty -->
      } @else if (!loading() && displayedResults().length === 0) {
        <div class="empty-state">
          <hugeicons-icon [icon]="Search01Icon" [size]="48" />
          @if (query()) {
            <p>{{ "search.noResultsFor" | translate }} «{{ query() }}»</p>
          } @else {
            <p>{{ "search.noQuery" | translate }}</p>
          }
        </div>

        <!-- Results list -->
      } @else {
        <div class="results-list">
          @for (item of displayedResults(); track item.type + '/' + (item.link || item.nid)) {
            <div class="result-row">
              <!-- Title + type badge -->
              <div class="row-top">
                <span class="type-badge">
                  {{ typeLabel(item.type) }}
                </span>
                <h3 class="row-title">
                  <a [routerLink]="routeForItem(item)">{{ item.title }}</a>
                </h3>
              </div>

              <!-- Excerpt -->
              @if (item.body) {
                <p class="row-excerpt">{{ item.body }}</p>
              }

              <!-- Footer: date + categories -->
              <div class="row-footer">
                @if (item.created) {
                  <span class="row-date">{{ formatDate(item.created) }}</span>
                }
                <!-- @if (item.categories.length) {
                  <div class="row-categories">
                    @for (cat of item.categories.slice(0, 3); track cat) {
                      <span class="cat-pill">{{ cat }}</span>
                    }
                  </div>
                } -->
              </div>
            </div>
          }
        </div>

        <!-- Load More -->
        @if (!loading() && hasMoreResults()) {
          <div class="load-more-wrap">
            <button
              class="RCRC_primaryBTN"
              [disabled]="loadingMore()"
              (click)="loadMore()"
            >
              @if (loadingMore()) {
                <hugeicons-icon [icon]="LoadingIcon" [size]="18" class="spin" />
              }
              {{
                loadingMore()
                  ? ("common.loading" | translate)
                  : ("common.loadMore" | translate)
              }}
            </button>
          </div>
        }
      }
    </div>
  `,
})
export class SearchComponent {
  readonly Search01Icon = Search01Icon;
  readonly Tag01Icon = Tag01Icon;
  readonly ArrowLeft01Icon = ArrowLeft01Icon;
  readonly ArrowRight01Icon = ArrowRight01Icon;
  readonly LoadingIcon = Loading02Icon;
  readonly SortDownIcon = SortByDown01Icon;
  readonly SortUpIcon = SortByUp01Icon;
  readonly FilterIcon = FilterHorizontalIcon;
  readonly ArrowDownIcon = ArrowDown01Icon;
  private searchService = inject(SearchService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private langService = inject(LangService);

  get lang(): string {
    return this.langService.lang();
  }

  searchInput = "";

  /* ── State ──────────────────────────────────────────────────────────── */
  query = signal("");
  results = signal<SearchResult[]>([]);
  allResults = signal<SearchResult[]>([]);
  total = signal(0);
  loading = signal(false);
  loadingMore = signal(false); // button-only spinner; never triggers skeleton/loader
  currentPage = signal(1);
  activeFilter = signal<string>("all");
  filterOpen = signal(false);
  sortKey = signal<SortKey>("relevance");
  sortDir = signal<"asc" | "desc">("desc");

  readonly skeletons = [1, 2, 3, 4, 5, 6];

  /* ── Derived ────────────────────────────────────────────────────────── */
  filteredResults = computed(() => {
    const f = this.activeFilter();
    const items =
      f === "all"
        ? this.allResults()
        : this.allResults().filter((r) => r.type === f);
    return this.sortedResults(items, this.sortKey(), this.sortDir());
  });

  displayedResults = computed(() => this.filteredResults());

  totalPages = computed(() => Math.ceil(this.total() / ITEMS_PER_PAGE));

  hasMoreResults = computed(() => this.allResults().length < this.total());

  typeCounts = computed(() => {
    const map = new Map<string, number>();
    this.results().forEach((r) => map.set(r.type, (map.get(r.type) ?? 0) + 1));
    return [...map.entries()].map(([type, count]) => ({ type, count }));
  });

  /* ── Pagination signals — COMMENTED OUT, replaced by Load More ───────── */
  /*
  searchWindowPages = computed<number[]>(() => {
    const cur  = this.currentPage(); // 1-based
    const max  = this.totalPages();
    const more = false; // total is always known

    if (cur <= 5) {
      const count = (more || max >= 5) ? 5 : max;
      return Array.from({ length: count }, (_, i) => i + 1);
    }
    const win: number[] = [1];
    const winEnd = Math.min(cur + 1, max);
    for (let p = cur - 1; p <= winEnd; p++) win.push(p);
    return win;
  });

  searchShowStaticEllipsis = computed(() => this.currentPage() > 5);

  searchDropdownPages = computed<number[]>(() => {
    const cur  = this.currentPage(); // 1-based
    const max  = this.totalPages();

    const start = cur <= 5 ? 6 : cur + 2;
    const end   = Math.min(start + 9, max - 1);
    if (start > end) return [];
    return Array.from({ length: end - start + 1 }, (_, i) => i + start);
  });

  searchShowLastPage = computed(() => {
    const max = this.totalPages();
    const cur = this.currentPage(); // 1-based
    if (max <= 5) return false;
    const lastInWindow = cur <= 5 ? 5 : Math.min(cur + 1, max);
    return max > lastInWindow;
  });

  searchDropdownOpen = signal(false);

  toggleSearchDropdown(): void {
    this.searchDropdownOpen.update(v => !v);
  }
  */

  constructor() {
    // React to URL ?q and ?page changes.
    // NOTE: a plain subscription (not effect()) — wrapping this in effect()
    // caused a double fetch: queryParams emits synchronously on subscribe, so
    // the callback's `this.query()` read became an effect dependency and the
    // subsequent `this.query.set()` re-triggered the effect, re-subscribing
    // and firing the request a second time.
    this.route.queryParams.pipe(takeUntilDestroyed()).subscribe((params) => {
      const q = params["q"] ?? "";
      const page = Number(params["page"] ?? 1) || 1;
      this.searchInput = q;
      if (q !== this.query()) {
        this.activeFilter.set("all");
        this.allResults.set([]); // reset accumulated results on new query
      }
      this.query.set(q);
      this.currentPage.set(page);
      if (q.trim()) this.fetchResults(q.trim(), page);
      else {
        this.results.set([]);
        this.allResults.set([]);
        this.total.set(0);
      }
    });
  }

  /* ── Actions ────────────────────────────────────────────────────────── */
  setFilter(f: string): void {
    this.activeFilter.set(f);
  }

  onSortChange(event: Event): void {
    this.sortKey.set((event.target as HTMLSelectElement).value as SortKey);
  }

  toggleSortDir(): void {
    this.sortDir.update((d) => (d === "desc" ? "asc" : "desc"));
  }

  loadMore(): void {
    if (!this.loadingMore() && !this.loading() && this.hasMoreResults()) {
      const nextPage = this.currentPage() + 1;
      this.currentPage.set(nextPage);
      this.fetchResults(this.query(), nextPage);
    }
  }

  /* ── Pagination method — COMMENTED OUT, replaced by loadMore() ───────── */
  /*
  goToPage(page: number): void {
    if (page < 1 || page > this.totalPages()) return;
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { q: this.query(), page },
      queryParamsHandling: "merge",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  */

  /* ── Route mapping ──────────────────────────────────────────────────── */
  routeForItem(item: SearchResult): string[] {
    const lang = this.lang;
    switch (item.type) {
      case "news":
        return ["/", lang, "article", item.link || item.nid];
      case "about_city_article":
        return ["/", lang, "city", "article", item.link || item.nid];
      case "tourism_article":
        return ["/", lang, "tourism", "article", item.link || item.nid];
      case "guide":
        return ["/", lang, "tourism", "guide", item.link || item.nid];
      case "event":
        return ["/", lang, "events", item.link || item.nid];
      case "art_culture_article":
        return ["/", lang, "culture", "article", item.link || item.nid];
      case "project":
        return ["/", lang, "moment", "projects", item.link || item.nid];
      case "post":
        return ["/", lang, "post", item.link || item.nid];
      case "business_article":
        return ["/", lang, "article", item.link || item.nid];
      default:
        return ["/", lang, "article", item.link || item.nid];
    }
  }

  typeLabel(type: string): string {
    const t = TYPE_LABELS[type];
    return t ? (this.lang === "ar" ? t.ar : t.en) : type;
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  iconForType(type: string): any {
    const icons: Record<string, unknown> = {
      news: NewsIcon,
      about_city_article: Building03Icon,
      tourism_article: EarthIcon,
      guide: MapPinIcon,
      business_article: Briefcase01Icon,
    };
    return icons[type] ?? File02Icon;
  }

  submitSearch(): void {
    const q = this.searchInput.trim();
    if (!q) return;
    this.router.navigate(["/", this.lang, "search"], {
      queryParams: { q, page: 1 },
    });
  }

  formatDate(raw: string | number): string {
    if (!raw && raw !== 0) return "";
    const n = Number(raw);
    let d: Date;
    if (!isNaN(n) && n > 0) {
      // seconds → ms if value looks like a Unix-seconds timestamp (< 1e11)
      const ms = n < 1e11 ? n * 1000 : n;
      d = new Date(ms);
    } else {
      d = new Date(String(raw));
    }
    if (isNaN(d.getTime())) return String(raw);
    return d.toLocaleDateString(this.lang === "ar" ? "ar-SA" : "en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }

  /* ── Private ────────────────────────────────────────────────────────── */
  private fetchResults(q: string, page: number): void {
    const isLoadMore = page > 1;
    if (isLoadMore) {
      this.loadingMore.set(true); // button spinner only
    } else {
      this.loading.set(true); // skeleton shown only on fresh search
    }
    this.searchService.search(q, this.lang, page).subscribe({
      next: ({ results, total }) => {
        if (isLoadMore) {
          this.allResults.update((prev) => [...prev, ...results]);
        } else {
          this.allResults.set(results);
        }
        this.results.set(results); // keep for typeCounts
        this.total.set(total);
        if (isLoadMore) {
          this.loadingMore.set(false);
        } else {
          this.loading.set(false);
        }
      },
      error: () => {
        this.results.set([]);
        this.allResults.set([]);
        this.total.set(0);
        this.loadingMore.set(false);
        this.loading.set(false);
      },
    });
  }

  private sortedResults(
    items: SearchResult[],
    key: SortKey,
    dir: "asc" | "desc" = "desc",
  ): SearchResult[] {
    // newest first, by the item's date
    const sorted = [...items].sort(
      (a, b) => (Number(b.created) || 0) - (Number(a.created) || 0),
    );
    return dir === "asc" ? sorted.reverse() : sorted;
  }
}
