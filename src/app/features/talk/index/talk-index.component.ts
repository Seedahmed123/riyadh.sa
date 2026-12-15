/** @format */

import {
  Component,
  inject,
  signal,
  computed,
  OnDestroy,
  effect,
} from "@angular/core";
import { AppDatePipe } from "../../../shared/pipes/app-date.pipe";
import { TranslatePipe } from "@ngx-translate/core";
import { forkJoin, interval, Subject } from "rxjs";
import { takeUntil } from "rxjs/operators";
import { PostsService } from "../../../core/services/posts.service";
import { AuthorsService } from "../../../core/services/authors.service";
import { ApiService } from "../../../core/services/api.service";
import { LoaderService } from "../../../core/services/loader.service";
import { Post } from "../../../core/models/post.model";
import { Author } from "../../../core/models/author.model";
import { BreadcrumbComponent } from "../../../shared/components/breadcrumb/breadcrumb.component";
import { NewsCardComponent } from "../../../shared/components/news-card/news-card.component";
import { LangService } from "../../../core/services/lang.service";
import {
  HugeiconsIconComponent,
  ArrowLeft01Icon,
  ArrowRight01Icon,
  NewsIcon,
  UserCircleIcon,
  Calendar03Icon,
  EyeIcon,
  FavouriteIcon,
  Loading02Icon,
  Pen01Icon,
  Add01Icon,
} from "../../../shared/icons";

interface PromoSlide {
  image: string;
  title: string;
  link: string;
}

@Component({
  selector: "app-talk-index",
  standalone: true,
  imports: [
    TranslatePipe,
    AppDatePipe,
    BreadcrumbComponent,
    HugeiconsIconComponent,
    NewsCardComponent,
  ],
  styles: [
    `
      :host {
        display: block;
      }

      /* ── Promo Slider ───────────────────────────────────────────────────── */
      .slider-wrap {
        position: relative;
        overflow: hidden;
        background: var(--colors-gray-900);
      }
      .slider-track {
        display: flex;
        direction: ltr;
        transition: transform 0.5s ease;
      }
      .slider-slide {
        min-width: 100%;
        position: relative;
      }
      .slider-img {
        width: 100%;
        height: 460px;
        object-fit: cover;
        display: block;
      }
      @media (max-width: 768px) {
        .slider-img {
          height: 260px;
        }
      }
      .slider-overlay {
        position: absolute;
        inset: 0;
        background: linear-gradient(
          to top,
          rgba(0, 0, 0, 0.7) 0%,
          transparent 55%
        );
      }
      .slider-caption {
        position: absolute;
        bottom: var(--spacing-4xl, 32px);
        inset-inline-start: var(--spacing-4xl, 32px);
        inset-inline-end: var(--spacing-4xl, 32px);
        color: #fff;
      }
      @media (max-width: 768px) {
        .slider-caption {
          inset-inline-start: var(--spacing-xl, 16px);
          inset-inline-end: var(--spacing-xl, 16px);
        }
      }
      .slider-title {
        font-family: var(--IBMPlexSansAR-B);
        font-size: clamp(18px, 2.5vw, 30px);
        font-weight: 700;
        margin: 0 0 var(--spacing-xl, 16px);
        text-shadow: 0 2px 8px rgba(0, 0, 0, 0.4);
        line-height: 1.3;
      }
      .slider-btn {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 9px 20px;
        background: var(--colors-brand-600);
        color: #fff;
        border-radius: var(--radius-lg, 10px);
        font-family: var(--IBMPlexSansAR-M);
        font-size: 14px;
        text-decoration: none;
        transition: background 0.2s;
      }
      .slider-btn:hover {
        background: var(--colors-brand-700);
      }
      /* Nav arrows */
      .sl-arrow {
        position: absolute;
        top: 50%;
        transform: translateY(-50%);
        width: 40px;
        height: 40px;
        border-radius: 50%;
        background: rgba(0, 0, 0, 0.4);
        border: 1px solid rgba(255, 255, 255, 0.4);
        color: #fff;
        font-size: 18px;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        z-index: 2;
        transition: background 0.2s;
        padding: 0;
      }
      .sl-arrow:hover {
        background: rgba(0, 0, 0, 0.7);
      }
      .sl-arrow-prev {
        inset-inline-start: 14px;
      }
      .sl-arrow-next {
        inset-inline-end: 14px;
      }
      /* Dots */
      .sl-dots {
        position: absolute;
        bottom: 14px;
        inset-inline-start: 0;
        inset-inline-end: 0;
        display: flex;
        justify-content: center;
        gap: 6px;
        z-index: 2;
      }
      .sl-dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        border: none;
        background: rgba(255, 255, 255, 0.5);
        cursor: pointer;
        padding: 0;
        transition:
          background 0.2s,
          transform 0.2s;
      }
      .sl-dot.active {
        background: #fff;
        transform: scale(1.3);
      }

      /* ── Layout ─────────────────────────────────────────────────────────── */
      .talk-layout {
        display: flex;
        align-items: flex-start;
        gap: var(--spacing-5xl, 40px);
        max-width: var(--dga-container-max, 1280px);
        margin-inline: auto;
        padding-block: var(--spacing-5xl, 40px);
        padding-inline: var(--spacing-8xl, 80px);
      }
      /* Gutters — none on extra-large (max-width centers), padding below */
      @media (max-width: 1280px) {
        .talk-layout {
          padding-inline: var(--spacing-8xl, 80px);
        }
      }
      /* Posts column — grows to fill the row and is allowed to shrink so the
         card grid inside never forces the page wider than the viewport. */
      .posts-col {
        flex: 1 1 auto;
        min-width: 0;
      }
      /* Sidebar — fixed width, never shrinks. */
      .talk-sidebar {
        flex: 0 0 280px;
        width: 280px;
      }
      @media (max-width: 991px) {
        .talk-layout {
          flex-direction: column;
          padding-inline: var(--spacing-3xl, 24px);
        }
        /* Stacked — both columns span the full width. */
        .posts-col,
        .talk-sidebar {
          flex: 1 1 auto;
          width: 100%;
        }
      }
      @media (max-width: 768px) {
        .talk-layout {
          padding-inline: var(--spacing-2xl, 20px);
          padding-block: var(--spacing-3xl, 24px);
          gap: var(--spacing-3xl, 24px);
        }
      }
      @media (max-width: 480px) {
        .talk-layout {
          padding-inline: var(--spacing-xl, 16px);
          padding-block: var(--spacing-xl, 16px);
          gap: var(--spacing-xl, 16px);
        }
      }

      /* ── Section header ─────────────────────────────────────────────────── */
      .section-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 8px;
        padding-bottom: var(--spacing-xl, 16px);
      }
      .section-title {
        font-family: var(--IBMPlexSansAR-SB);
        font-size: var(--Text-xlF, 20px);
        font-weight: 600;
        color: var(--colors-title-Default);
        margin: 0;
      }
      .view-all {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        font-family: var(--IBMPlexSansAR-M);
        font-size: var(--Text-smF, 14px);
        color: var(--colors-brand-600);
        text-decoration: none;
      }
      .view-all:hover {
        text-decoration: underline;
      }
      .view-all i {
        font-size: 14px;
      }
      [dir="ltr"] .view-all i {
        transform: scaleX(-1);
      }

      /* ── Posts grid — handled by global .News-List / .News-Item in app.css ── */

      /* ── Pagination ── */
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
        font-size: 14px;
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
        color: var(--colors-brand-600, #1b8354);
        font-family: var(--IBMPlexSansAR-SB, sans-serif);
        font-weight: 600;
        border: 1.5px solid var(--colors-brand-600, #1b8354);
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

      .pg-dropdown-item:focus,
      .pg-ellipsis-btn:focus {
        border: 1px solid var(--colors-white) !important;
        text-decoration: none;
        outline: 2px solid var(--colors-gray-950) !important;
        border-radius: 4px;
      }

      /* ── Sidebar ────────────────────────────────────────────────────────── */
      .talk-sidebar {
        display: flex;
        flex-direction: column;
        gap: var(--spacing-3xl, 24px);
        position: sticky;
        top: 90px;
      }
      @media (max-width: 991px) {
        .talk-sidebar {
          position: static;
        }
      }
      .sidebar-card {
        background: var(--colors-white);
        border: 1px solid var(--colors-gray-200);
        border-radius: var(--radius-2xl, 16px);
        padding: var(--spacing-3xl, 24px);
      }
      @media (max-width: 600px) {
        .sidebar-card {
          padding: var(--spacing-xl, 16px);
        }
      }
      .widget-title {
        font-family: var(--IBMPlexSansAR-SB);
        font-size: var(--Text-mdF, 16px);
        font-weight: 600;
        color: var(--colors-title-Default);
        margin: 0 0 var(--spacing-3xl, 24px);

        display: inline-block;
      }

      /* Authors in sidebar */
      .author-list {
        display: flex;
        flex-direction: column;
        gap: var(--spacing-xl, 16px);
      }
      .author-row {
        display: flex;
        align-items: center;
        gap: 12px;
        text-decoration: none;
        color: inherit;
        padding: var(--spacing-md, 8px);
        border-radius: var(--radius-lg, 10px);
        transition: background 0.2s;
      }
      .author-row:hover {
        background: var(--colors-gray-50);
      }
      .a-avatar {
        width: 44px;
        height: 44px;
        border-radius: 50%;
        object-fit: cover;
        flex-shrink: 0;
        border: 2px solid var(--colors-gray-100);
      }
      .a-avatar-ph {
        width: 44px;
        height: 44px;
        border-radius: 50%;
        background: var(--colors-brand-100);
        display: flex;
        align-items: center;
        justify-content: center;
        color: var(--colors-brand-600);
        font-size: 18px;
        flex-shrink: 0;
      }
      .a-info {
        flex: 1;
        min-width: 0;
      }
      .a-name {
        font-family: var(--IBMPlexSansAR-M);
        font-size: var(--Text-smF, 14px);
        color: var(--colors-title-Default);
        margin-bottom: 2px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .a-bio {
        font-family: var(--IBMPlexSansAR-R);
        font-size: 12px;
        color: var(--colors-gray-500);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      /* Write CTA card */
      .write-cta {
        background: linear-gradient(
          135deg,
          var(--colors-brand-700) 0%,
          var(--colors-brand-500) 100%
        );
        border: none;
        color: #fff;
        text-align: center;
        padding: var(--spacing-4xl, 32px) var(--spacing-3xl, 24px);
      }
      .write-cta-icon {
        font-size: 36px;
        margin-bottom: var(--spacing-xl, 16px);
        opacity: 0.85;
      }
      .write-cta-title {
        font-family: var(--IBMPlexSansAR-SB);
        font-size: var(--Text-mdF, 16px);
        margin: 0 0 var(--spacing-md, 8px);
      }
      .write-cta-sub {
        font-family: var(--IBMPlexSansAR-R);
        font-size: var(--Text-smF, 14px);
        opacity: 0.8;
        margin: 0 0 var(--spacing-3xl, 24px);
      }
      .write-cta-btn {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 10px 22px;
        background: #fff;
        color: var(--colors-brand-700);
        border-radius: var(--radius-xl, 12px);
        font-family: var(--IBMPlexSansAR-SB);
        font-size: var(--Text-smF, 14px);
        text-decoration: none;
        transition:
          background 0.2s,
          color 0.2s;
      }
      .write-cta-btn:hover {
        background: var(--colors-brand-50);
      }

      /* ── Skeletons ───────────────────────────────────────────────────────── */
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
      .sk-post {
        display: flex;
        gap: 24px;
        border: 1px solid var(--colors-gray-100);
        border-radius: 16px;
        overflow: hidden;
        height: 150px;
      }
      @media (max-width: 576px) {
        .sk-post {
          flex-direction: column;
          height: auto;
        }
        .sk-post > .skel:first-child {
          width: 100% !important;
          height: 120px;
          flex-shrink: unset;
        }
      }
    `,
  ],
  template: `
    <app-breadcrumb
      [items]="[
        { label: ('navbar.home' | translate), route: ['/', lang] },
        { label: ('talk.title' | translate) },
      ]"
      [pageTitle]="'talk.title' | translate"
    />

    <!-- ── Promo Slider ──────────────────────────────────────────────────── -->
    <!-- @if (slides().length) {
      <div class="slider-wrap">
        <div
          class="slider-track"
          [style.transform]="'translateX(' + slideOffset() + ')'"
        >
          @for (slide of slides(); track slide.image) {
            <div class="slider-slide">
              <img
                class="slider-img"
                [src]="slide.image"
                [alt]="slide.title"
                loading="lazy"
              />
              <div class="slider-overlay"></div>
              <div class="slider-caption">
                @if (slide.title) {
                  <p class="slider-title">{{ slide.title }}</p>
                }
                <a class="slider-btn" [href]="slide.link">
                  {{ "talk.readMore" | translate }}
                  <hugeicons-icon [icon]="ArrowLeft01Icon" [size]="18" />
                </a>
              </div>
            </div>
          }
        </div>
        @if (slides().length > 1) {
          <button
            class="sl-arrow sl-arrow-prev"
            (click)="slidePrev()"
            aria-label="السابق"
          >
            <hugeicons-icon [icon]="ArrowRight01Icon" [size]="18" />
          </button>
          <button
            class="sl-arrow sl-arrow-next"
            (click)="slideNext()"
            aria-label="التالي"
          >
            <hugeicons-icon [icon]="ArrowLeft01Icon" [size]="18" />
          </button>
          <div class="sl-dots">
            @for (s of slides(); track s.image; let i = $index) {
              <button
                class="sl-dot"
                [class.active]="slideIndex() === i"
                (click)="slideTo(i)"
              ></button>
            }
          </div>
        }
      </div>
    } -->

    <!-- ── Main layout ───────────────────────────────────────────────────── -->
    <div class="talk-layout">
      <!-- Posts column -->
      <div class="posts-col">
        <!-- <div class="section-head">
          <h2 class="section-title">{{ "talk.title" | translate }}</h2>
          <a class="view-all" [routerLink]="['/', lang, 'talk', 'authors']">
            {{ "talk.viewAuthors" | translate }}
            <hugeicons-icon [icon]="ArrowLeft01Icon" [size]="18" />
          </a>
        </div> -->

        <!-- Skeletons -->
        @if (loading()) {
          @for (n of [1, 2, 3, 4]; track n) {
            <div class="sk-post" style="margin-bottom:24px">
              <div class="skel" style="width:200px;flex-shrink:0"></div>
              <div
                style="flex:1;padding:24px;display:flex;flex-direction:column;gap:12px"
              >
                <div
                  class="skel"
                  style="height:12px;width:30%;border-radius:6px"
                ></div>
                <div
                  class="skel"
                  style="height:18px;width:85%;border-radius:6px"
                ></div>
                <div
                  class="skel"
                  style="height:13px;width:70%;border-radius:6px"
                ></div>
              </div>
            </div>
          }
        } @else {
          <div class="News-List">
            @for (post of posts(); track post.nid) {
              <div class="News-Item">
                <app-news-card
                  [title]="post.title"
                  [imageUrl]="
                    post.field_image || 'assets/images/default-img.png'
                  "
                  [tag]="post.categoryName || ''"
                  [date]="(+post.created | appDate: 'both') || ''"
                  [actionRoute]="['/', lang, 'post', post.link || post.nid]"
                />
              </div>
            }
          </div>

          @if (!loading() && (maxKnownPage() > 1 || hasMore())) {
            <div class="pagination-row">
              <nav class="pagination" aria-label="pagination">
                <button
                  type="button"
                  class="pg-btn"
                  [disabled]="paging() || currentPage() === 1"
                  (click)="goToPage(currentPage() - 1)"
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
                      (click)="dropdownOpen.set(!dropdownOpen())"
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
                    [class.active]="currentPage() === maxKnownPage()"
                    [disabled]="paging()"
                    (click)="goToPage(maxKnownPage())"
                  >
                    {{ maxKnownPage() }}
                  </button>
                }

                <button
                  type="button"
                  class="pg-btn"
                  [disabled]="
                    paging() || (!hasMore() && currentPage() >= maxKnownPage())
                  "
                  (click)="goToPage(currentPage() + 1)"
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

      <!-- Sidebar -->
      <!-- <aside class="talk-sidebar"> -->
      <!-- Write CTA -->
      <!-- <div class="sidebar-card write-cta">
          <div class="write-cta-icon"><hugeicons-icon [icon]="Pen01Icon" [size]="24" /></div>
          <p class="write-cta-title">{{ 'talk.addPost' | translate }}</p>
          <p class="write-cta-sub">شارك أفكارك مع مجتمع الرياض</p>
          <a class="write-cta-btn" [routerLink]="['/', lang, 'add', 'post']">
            <hugeicons-icon [icon]="Add01Icon" [size]="18" />
            {{ 'talk.addPost' | translate }}
          </a>
        </div> -->

      <!-- Authors -->
      <!-- @if (authors().length) {
          <div class="sidebar-card">
            <div
              class="section-head"
              style="margin-bottom:var(--spacing-xl,16px)"
            >
              <h3 class="widget-title" style="margin:0">
                {{ "talk.viewAuthors" | translate }}
              </h3>
              <a class="view-all" [routerLink]="['/', lang, 'talk', 'authors']">
                {{ "common.viewAll" | translate }}
                <hugeicons-icon [icon]="ArrowLeft01Icon" [size]="18" />
              </a>
            </div>
            <div class="author-list">
              @for (author of authors(); track author.uid) {
                <a
                  class="author-row"
                  [routerLink]="['/', lang, 'talk', 'authors', author.uid]"
                >
                  @if (author.field_image) {
                    <img
                      class="a-avatar"
                      [src]="author.field_image"
                      [alt]="author.full_name || author.name"
                      loading="lazy"
                    />
                  } @else {
                    <div class="a-avatar-ph">
                      <hugeicons-icon [icon]="UserCircleIcon" [size]="24" />
                    </div>
                  }
                  <div class="a-info">
                    <div class="a-name">
                      {{ author.full_name || author.name }}
                    </div>
                    @if (author.field_bio) {
                      <div class="a-bio">{{ author.field_bio }}</div>
                    }
                  </div>
                </a>
              }
            </div>
          </div>
        } -->
      <!-- </aside> -->
    </div>

    <style>
      @keyframes spin {
        to {
          transform: rotate(360deg);
        }
      }
    </style>
  `,
})
export class TalkIndexComponent implements OnDestroy {
  readonly ArrowLeft01Icon = ArrowLeft01Icon;
  readonly ArrowRight01Icon = ArrowRight01Icon;
  readonly NewsIcon = NewsIcon;
  readonly UserCircleIcon = UserCircleIcon;
  readonly Calendar03Icon = Calendar03Icon;
  readonly EyeIcon = EyeIcon;
  readonly FavouriteIcon = FavouriteIcon;
  readonly Loading02Icon = Loading02Icon;
  readonly Pen01Icon = Pen01Icon;
  readonly Add01Icon = Add01Icon;

  private postsService = inject(PostsService);
  private authorsService = inject(AuthorsService);
  private apiService = inject(ApiService);
  private loaderService = inject(LoaderService);

  private langService = inject(LangService);
  get lang(): string {
    return this.langService.lang();
  }

  posts = signal<Post[]>([]);
  authors = signal<Author[]>([]);
  slides = signal<PromoSlide[]>([]);
  loading = signal(true);
  paging = signal(false);
  slideIndex = signal(0);

  slideOffset = computed(() => `${this.slideIndex() * -100}%`);

  // ── Pagination (server-side, PAGE_SIZE = 9) ─────────────────────
  private static readonly PAGE_SIZE = 9;
  currentPage = signal(1);
  maxKnownPage = signal(1);
  hasMore = signal(false);
  dropdownOpen = signal(false);

  /* Pagination windows — bounded by maxKnownPage (the true last page from the
     Posts total; grows as the user clicks if no total is returned). */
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

  goToPage(page: number): void {
    if (page < 1 || page === this.currentPage() || this.paging()) return;
    if (page > this.maxKnownPage() && !this.hasMore()) return;
    this.paging.set(true);
    this.dropdownOpen.set(false);
    const lang = this.langService.lang();
    this.postsService
      .getPostsWithTotal({
        page: page - 1,
        items: TalkIndexComponent.PAGE_SIZE,
        lang,
      })
      .subscribe({
        next: ({ items, total }) => {
          this.applyPostsPage(items, page, total);
          this.paging.set(false);
          if (this.currentPage() === page && typeof window !== "undefined") {
            window.scrollTo({ top: 0, behavior: "smooth" });
          }
        },
        error: () => {
          this.paging.set(false);
        },
      });
  }

  /** Apply a fetched posts page (numbered pagination — replaces the list). */
  private applyPostsPage(data: Post[], page: number, total: number): void {
    // Past the real end — don't strand the user; drop the phantom pages.
    if (page > 1 && data.length === 0) {
      this.maxKnownPage.set(Math.max(1, page - 1));
      this.hasMore.set(false);
      return;
    }
    this.posts.set(data);
    this.currentPage.set(page);
    if (data.length < TalkIndexComponent.PAGE_SIZE) {
      this.maxKnownPage.set(page);
      this.hasMore.set(false);
    } else if (total > 0) {
      const lastPage = Math.max(
        1,
        Math.ceil(total / TalkIndexComponent.PAGE_SIZE),
      );
      this.maxKnownPage.set(Math.max(page, lastPage));
      this.hasMore.set(page < lastPage);
    } else {
      if (page > this.maxKnownPage()) this.maxKnownPage.set(page);
      this.hasMore.set(true);
    }
  }

  private destroy$ = new Subject<void>();

  constructor() {
    // Re-load whenever the language changes
    effect((onCleanup) => {
      const lang = this.langService.lang();

      // Cancel previous interval and subscriptions when lang changes
      const langStop$ = new Subject<void>();
      onCleanup(() => {
        langStop$.next();
        langStop$.complete();
      });

      this.loading.set(true);
      this.slides.set([]);
      this.posts.set([]);
      this.authors.set([]);
      this.currentPage.set(1);
      this.maxKnownPage.set(1);
      this.hasMore.set(false);
      this.slideIndex.set(0);
      this.loaderService.show();

      // Load promo slider
      this.apiService
        .get<any>("/api/PromoSlider", {
          name: "talk",
          _format: "json",
          langcode: lang,
        })
        .pipe(takeUntil(langStop$))
        .subscribe({
          next: (res) => {
            const raw: any[] = res?.result?.item?.slider ?? [];
            this.slides.set(
              raw.map((s) => ({
                image: s.image?.url ?? "",
                title: s.image?.title ?? "",
                link: s.link ?? "#",
              })),
            );
            if (raw.length > 1) {
              interval(5000)
                .pipe(takeUntil(langStop$), takeUntil(this.destroy$))
                .subscribe(() =>
                  this.slideIndex.update((i) => (i + 1) % this.slides().length),
                );
            }
          },
        });

      // Load posts (page 1, with total) + authors in parallel
      forkJoin({
        posts: this.postsService.getPostsWithTotal({
          lang,
          items: TalkIndexComponent.PAGE_SIZE,
        }),
        authors: this.authorsService.getAuthors(0), // authors exist only in Arabic; omit lang to use default 'ar'
      })
        .pipe(takeUntil(langStop$))
        .subscribe({
          next: ({ posts, authors }) => {
            this.authors.set(authors);
            this.applyPostsPage(posts.items, 1, posts.total);
            this.loading.set(false);
            this.loaderService.hide();
          },
          error: () => {
            this.loading.set(false);
            this.loaderService.hide();
          },
        });
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  slideTo(i: number): void {
    this.slideIndex.set(i);
  }
  slidePrev(): void {
    this.slideIndex.update(
      (i) => (i - 1 + this.slides().length) % this.slides().length,
    );
  }
  slideNext(): void {
    this.slideIndex.update((i) => (i + 1) % this.slides().length);
  }
}
