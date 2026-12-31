/** @format */

import {
  Component,
  inject,
  signal,
  computed,
  ChangeDetectionStrategy,
  HostListener,
} from "@angular/core";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { Router, ActivatedRoute, RouterLink } from "@angular/router";
import { TranslatePipe } from "@ngx-translate/core";
import { FormsModule } from "@angular/forms";
import {
  SearchService,
  SearchResult,
  SearchSort,
  SEARCH_TYPE_KEYS,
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
  Cancel01Icon,
} from "../../shared/icons";

type SortKey = SearchSort;

/** The periods the results can be narrowed to, and their length in days. */
type Period = "any" | "week" | "month" | "year";
const PERIOD_DAYS: Record<Period, number> = { any: 0, week: 7, month: 30, year: 365 };
const PERIODS: Period[] = ["any", "week", "month", "year"];
const SORTS: SortKey[] = ["relevance", "newest", "oldest"];

/* ── Showing where the words were found ──────────────────────────────────────
   The API sends the words it searched for in a normalized spelling (ا for أ إ آ,
   ه for ة, ي for ى, no tashkeel). The page marks them in the title and the
   excerpt as they are really written there, so each letter is matched with its
   other spellings, and marks between letters are allowed. */
const MARKS = "[\\u064B-\\u065F\\u0670\\u0640]*";
function letterPattern(c: string): string {
  switch (c) {
    case "ا": return "[اأإآٱ]";
    case "ي": return "[يىئ]";
    case "ه": return "[هة]";
    case "و": return "[وؤ]";
  }
  if (c >= "0" && c <= "9") return "[" + c + String.fromCharCode(0x0660 + Number(c)) + "]";
  return c.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function wordsPattern(words: string[]): RegExp | null {
  const parts = words
    .filter((w) => w && w.length >= 2)
    .sort((a, b) => b.length - a.length)
    .map((w) => Array.from(w).map(letterPattern).join(MARKS));
  if (!parts.length) return null;
  try {
    return new RegExp("(" + parts.join("|") + ")", "giu");
  } catch {
    return null;
  }
}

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

      /* One more look for a drop-down button: outlined (sort, period) */
      .filter-btn.plain {
        background: #fff;
        color: var(--colors-gray-950, #111);
        border: 1px solid var(--colors-gray-300, #d2d6db);
      }
      .filter-btn.plain:hover {
        background: var(--colors-gray-50, #f9fafb);
      }
      .filter-btn.plain:focus {
        background: #fff;
        outline: 2px solid var(--colors-gray-950) !important;
      }
      .filter-option {
        white-space: nowrap;
      }
      .filter-option .count {
        color: var(--colors-gray-500, #6b7280);
        margin-inline-start: 8px;
        font-size: 0.85em;
      }
      .filter-dropdown.end {
        inset-inline-start: auto;
        inset-inline-end: 0;
      }
      .active-filters {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 8px;
        margin: 4px 0 12px;
        font-size: var(--Text-smF, 14px);
        color: var(--colors-gray-700);
      }
      .active-filters .chip {
        background: var(--colors-gray-100, #f3f4f6);
        border-radius: 9999px;
        padding: 2px 12px;
      }
      .active-filters .clear {
        background: none;
        border: none;
        padding: 0;
        cursor: pointer;
        text-decoration: underline;
        color: inherit;
        font: inherit;
      }
      .search-scope {
        margin: 2px 0 0;
        font-size: var(--Text-smF, 14px);
        color: var(--colors-gray-500, #6b7280);
      }
      mark.hit {
        background: #fff3bf;
        color: inherit;
        padding: 0 1px;
        border-radius: 2px;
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
          <div class="input-BAborder has-clear">
            <input
              #pageSearchInput
              type="search"
              class="form-control"
              [id]="lang === 'en' ? 'search-input-en' : 'search-input-ar'"
              [(ngModel)]="searchInput"
              name="searchQuery"
              autocomplete="off"
              [placeholder]="'header.search.placeholder' | translate"
            />
            @if (searchInput.length) {
              <button
                type="button"
                class="search-clear"
                [attr.aria-label]="'search.clear' | translate"
                [title]="'search.clear' | translate"
                (click)="searchInput = ''; pageSearchInput.focus()"
              >
                <hugeicons-icon [icon]="CancelIcon" [size]="16" />
              </button>
            }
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
            <p class="search-scope">{{ "search.inContent" | translate }}</p>
          </div>
          <div class="right-side">
            <!-- Controls bar -->
            <div class="controls-bar">
              <!-- Order -->
              <div class="filter-wrap">
                <button
                  id="srch-sort"
                  class="filter-btn plain"
                  type="button"
                  [attr.aria-expanded]="open() === 'sort'"
                  (click)="toggle('sort')"
                >
                  <hugeicons-icon
                    [icon]="sortKey() === 'oldest' ? SortUpIcon : SortDownIcon"
                    [size]="18"
                  />
                  <span>{{ sortLabelKey(sortKey()) | translate }}</span>
                </button>
                @if (open() === "sort") {
                  <div class="filter-dropdown">
                    @for (k of sorts; track k) {
                      <button
                        class="filter-option"
                        [class.active]="sortKey() === k"
                        type="button"
                        (click)="setSort(k)"
                      >
                        {{ sortLabelKey(k) | translate }}
                      </button>
                    }
                  </div>
                }
              </div>
              <!-- Period -->
              <div class="filter-wrap">
                <button
                  id="srch-period"
                  class="filter-btn plain"
                  type="button"
                  [attr.aria-expanded]="open() === 'period'"
                  (click)="toggle('period')"
                >
                  <span>{{ periodLabelKey(period()) | translate }}</span>
                  <hugeicons-icon [icon]="ArrowDownIcon" [size]="14" />
                </button>
                @if (open() === "period") {
                  <div class="filter-dropdown">
                    @for (p of periods; track p) {
                      <button
                        class="filter-option"
                        [class.active]="period() === p"
                        type="button"
                        (click)="setPeriod(p)"
                      >
                        {{ periodLabelKey(p) | translate }}
                      </button>
                    }
                  </div>
                }
              </div>
              <!-- Type -->
              <div class="filter-wrap">
                <button
                  id="srch-filter"
                  class="filter-btn"
                  type="button"
                  [attr.aria-expanded]="open() === 'type'"
                  (click)="toggle('type')"
                >
                  <hugeicons-icon [icon]="FilterIcon" [size]="18" />
                  <span>{{
                    activeFilter() === "all"
                      ? ("search.filter" | translate)
                      : typeLabel(activeFilter())
                  }}</span>
                  <hugeicons-icon
                    [icon]="ArrowDownIcon"
                    [size]="14"
                    [style.transform]="
                      open() === 'type' ? 'rotate(180deg)' : 'rotate(0)'
                    "
                    style="transition: transform 0.2s"
                  />
                </button>
                @if (open() === "type") {
                  <div class="filter-dropdown end">
                    <button
                      class="filter-option"
                      [class.active]="activeFilter() === 'all'"
                      type="button"
                      (click)="setFilter('all')"
                    >
                      {{ "search.filterAll" | translate }}
                      @if (allCount() !== null) {
                        <span class="count">{{ allCount() }}</span>
                      }
                    </button>
                    @for (tc of typeCounts(); track tc.type) {
                      <button
                        class="filter-option"
                        [class.active]="activeFilter() === tc.type"
                        type="button"
                        (click)="setFilter(tc.type)"
                      >
                        {{ typeLabel(tc.type) }}
                        <span class="count">{{ tc.count }}</span>
                      </button>
                    }
                  </div>
                }
              </div>
            </div>
          </div>
        </div>
        @if (hasFilters()) {
          <div class="active-filters">
            @if (activeFilter() !== "all") {
              <span class="chip">{{ typeLabel(activeFilter()) }}</span>
            }
            @if (period() !== "any") {
              <span class="chip">{{ periodLabelKey(period()) | translate }}</span>
            }
            <button class="clear" type="button" (click)="clearFilters()">
              {{ "search.clearFilters" | translate }}
            </button>
          </div>
        }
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
            <p class="search-scope">{{ "search.noResultsHint" | translate }}</p>
            @if (hasFilters()) {
              <button class="RCRC_SecondaryBTN" type="button" (click)="clearFilters()">
                {{ "search.clearFilters" | translate }}
              </button>
            }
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
                  <a [routerLink]="routeForItem(item)"
                    >@for (part of marked(item.title); track $index) {
                      @if (part.hit) {<mark class="hit">{{ part.text }}</mark>} @else {{{ part.text }}}
                    }</a
                  >
                </h3>
              </div>

              <!-- Excerpt -->
              @if (item.body) {
                <p class="row-excerpt">
                  @for (part of marked(item.body); track $index) {
                    @if (part.hit) {<mark class="hit">{{ part.text }}</mark>} @else {{{ part.text }}}
                  }
                </p>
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
  readonly CancelIcon = Cancel01Icon;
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
  /** The type the results are narrowed to ("all" = every type) — applied by the API. */
  activeFilter = signal<string>("all");
  /** The order of the results — applied by the API. */
  sortKey = signal<SortKey>("relevance");
  /** The period the results are narrowed to — applied by the API. */
  period = signal<Period>("any");
  /** Which of the three drop-downs is open. */
  open = signal<"" | "sort" | "period" | "type">("");
  /** The number of results per type, as the API counted them (empty when it sent none). */
  facets = signal<Record<string, number>>({});
  /** The words the API searched for; marked in the titles and excerpts. */
  words = signal<string[]>([]);

  readonly sorts = SORTS;
  readonly periods = PERIODS;

  readonly skeletons = [1, 2, 3, 4, 5, 6];

  /* ── Derived ────────────────────────────────────────────────────────── */
  /** The results as the API ordered and filtered them. */
  filteredResults = computed(() => this.allResults());

  displayedResults = computed(() => this.filteredResults());

  totalPages = computed(() => Math.ceil(this.total() / ITEMS_PER_PAGE));

  hasMoreResults = computed(() => this.allResults().length < this.total());

  /** The types that have results, with their numbers (the API's count for the whole search). */
  typeCounts = computed(() => {
    const counted = this.facets();
    if (Object.keys(counted).length) {
      return SEARCH_TYPE_KEYS.filter(
        (type) => (counted[type] ?? 0) > 0 || type === this.activeFilter(),
      ).map((type) => ({ type, count: counted[type] ?? 0 }));
    }
    // an API that sends no numbers: the types seen in the results loaded so far
    const map = new Map<string, number>();
    this.allResults().forEach((r) => map.set(r.type, (map.get(r.type) ?? 0) + 1));
    return [...map.entries()].map(([type, count]) => ({ type, count }));
  });

  /** The number beside "All": the sum over the types, when the API counted them. */
  allCount = computed<number | null>(() => {
    const counted = Object.values(this.facets());
    return counted.length ? counted.reduce((a, b) => a + b, 0) : null;
  });

  hasFilters = computed(() => this.activeFilter() !== "all" || this.period() !== "any");

  private markPattern = computed(() => wordsPattern(this.words()));
  private markCache = new Map<string, { text: string; hit: boolean }[]>();
  private markCacheFor: RegExp | null = null;

  /** `text` cut where the searched words are, so the page can mark them. */
  marked(text: string): { text: string; hit: boolean }[] {
    const rx = this.markPattern();
    if (!text) return [];
    if (!rx) return [{ text, hit: false }];
    if (this.markCacheFor !== rx) {
      this.markCache.clear();
      this.markCacheFor = rx;
    }
    let parts = this.markCache.get(text);
    if (!parts) {
      // split() with one group: the matches are the odd pieces
      parts = text
        .split(rx)
        .map((piece, i) => ({ text: piece, hit: i % 2 === 1 }))
        .filter((piece) => piece.text.length > 0);
      this.markCache.set(text, parts);
    }
    return parts;
  }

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
      // the type, period and order are part of the address: a filtered search can be shared,
      // and "back" returns to it
      const type = SEARCH_TYPE_KEYS.includes(params["type"]) ? params["type"] : "all";
      const sort = SORTS.includes(params["sort"]) ? (params["sort"] as SortKey) : "relevance";
      const period = PERIODS.includes(params["period"]) ? (params["period"] as Period) : "any";
      this.searchInput = q;
      this.open.set("");
      this.allResults.set([]); // a new search, or the same one narrowed or ordered differently
      this.query.set(q);
      this.activeFilter.set(type);
      this.sortKey.set(sort);
      this.period.set(period);
      this.currentPage.set(1);
      if (q.trim()) this.fetchResults(q.trim(), 1);
      else {
        this.results.set([]);
        this.allResults.set([]);
        this.total.set(0);
        this.facets.set({});
        this.words.set([]);
      }
    });
  }

  /* ── Actions ────────────────────────────────────────────────────────── */
  toggle(which: "sort" | "period" | "type"): void {
    this.open.set(this.open() === which ? "" : which);
  }

  /** A click outside an open list closes it. */
  @HostListener("document:click", ["$event"])
  onDocumentClick(event: MouseEvent): void {
    if (!this.open()) return;
    const target = event.target as HTMLElement | null;
    if (!target?.closest?.(".filter-wrap")) this.open.set("");
  }

  /** Esc closes the open list and gives the keyboard back to its button. */
  @HostListener("document:keydown.escape")
  onEscape(): void {
    const which = this.open();
    if (!which) return;
    this.open.set("");
    const id = which === "type" ? "srch-filter" : which === "sort" ? "srch-sort" : "srch-period";
    document.getElementById(id)?.focus();
  }

  setFilter(f: string): void {
    this.applyToAddress({ type: f === "all" ? null : f });
  }

  setSort(k: SortKey): void {
    this.applyToAddress({ sort: k === "relevance" ? null : k });
  }

  setPeriod(p: Period): void {
    this.applyToAddress({ period: p === "any" ? null : p });
  }

  clearFilters(): void {
    this.applyToAddress({ type: null, period: null });
  }

  sortLabelKey(k: SortKey): string {
    return k === "newest" ? "search.sortNewest" : k === "oldest" ? "search.sortOldest" : "search.sortRelevance";
  }

  periodLabelKey(p: Period): string {
    return p === "week" ? "search.periodWeek" : p === "month" ? "search.periodMonth" : p === "year" ? "search.periodYear" : "search.periodAny";
  }

  /** Writes a filter or the order into the address; the page then searches again from there. */
  private applyToAddress(change: Record<string, string | null>): void {
    this.open.set("");
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { ...change, page: null },
      queryParamsHandling: "merge",
    });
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
      // a new search starts without the type and period of the one before; the order stays
      queryParams: { q, sort: this.sortKey() === "relevance" ? null : this.sortKey() },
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
    const days = PERIOD_DAYS[this.period()];
    this.searchService
      .search(q, this.lang, page, {
        type: this.activeFilter() === "all" ? "" : this.activeFilter(),
        sort: this.sortKey(),
        from: days ? Math.floor(Date.now() / 1000) - days * 86400 : undefined,
        facets: !isLoadMore,
      })
      .subscribe({
      next: ({ results, total, facets, words }) => {
        if (!isLoadMore) {
          this.facets.set(facets);
          this.words.set(words);
        }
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
}
