/** @format */

import { Component, inject, signal, effect } from "@angular/core";
import { TranslatePipe } from "@ngx-translate/core";
import { GalleryService } from "../../../core/services/gallery.service";
import { LoaderService } from "../../../core/services/loader.service";
import {
  GalleryItem,
  GalleryCategory,
} from "../../../core/models/gallery.model";
import { BreadcrumbComponent } from "../../../shared/components/breadcrumb/breadcrumb.component";
import { NewsCardComponent } from "../../../shared/components/news-card/news-card.component";
import { LangService } from "../../../core/services/lang.service";
import {
  HugeiconsIconComponent,
  ImageNotFound01Icon,
  Image01Icon,
  Image02Icon,
  Loading02Icon,
} from "../../../shared/icons";

@Component({
  selector: "app-gallery",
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

      /* ── Filter pills ───────────────────────────────────────────────────── */
      .filter-bar {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-bottom: var(--spacing-4xl, 32px);
      }
      .filter-pill {
        padding: 7px 18px;
        border-radius: 9999px;
        border: 1.5px solid var(--colors-gray-200);
        background: var(--colors-white);
        font-family: var(--IBMPlexSansAR-M);
        font-size: var(--Text-smF, 14px);
        color: var(--colors-gray-600);
        cursor: pointer;
        transition: all 0.2s;
        white-space: nowrap;
      }
      .filter-pill:hover {
        border-color: var(--colors-brand-400);
        color: var(--colors-brand-600);
        background: var(--colors-brand-50);
      }
      .filter-pill.active {
        background: var(--colors-brand-600);
        border-color: var(--colors-brand-600);
        color: #fff;
      }

      /* ── Grid ───────────────────────────────────────────────────────────── */
      .gallery-grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 16px;
        margin-bottom: var(--spacing-5xl, 40px);
      }
      @media (max-width: 768px) {
        .gallery-grid {
          grid-template-columns: repeat(2, 1fr);
        }
      }
      @media (max-width: 480px) {
        .gallery-grid {
          grid-template-columns: 1fr;
        }
      }

      /* ── Loading skeleton ───────────────────────────────────────────────── */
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
      .sk-pill {
        height: 36px;
        width: 80px;
        border-radius: 9999px;
      }
      .sk-card {
        border-radius: var(--radius-xl, 12px);
        border: 1px solid var(--colors-gray-200);
        overflow: hidden;
        display: flex;
        flex-direction: column;
      }
      .sk-card-img {
        aspect-ratio: 4 / 3;
      }
      .sk-card-body {
        padding: 12px 14px 14px;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .sk-line {
        border-radius: 6px;
        height: 12px;
      }
      .sk-line-sm {
        width: 50%;
      }
      .sk-line-md {
        width: 80%;
      }
      .sk-line-xs {
        width: 35%;
        height: 20px;
        border-radius: 9999px;
      }

      /* ── Load more ──────────────────────────────────────────────────────── */
      .load-more-wrap {
        display: flex;
        justify-content: center;
        padding-bottom: var(--spacing-5xl, 40px);
      }
      .load-more-btn {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 12px 32px;
        border: 2px solid var(--colors-brand-600);
        border-radius: var(--radius-xl, 12px);
        background: transparent;
        color: var(--colors-brand-600);
        font-family: var(--IBMPlexSansAR-M);
        font-size: var(--Text-mdF, 16px);
        cursor: pointer;
        transition:
          background 0.2s,
          color 0.2s;
      }
      .load-more-btn:hover {
        background: var(--colors-brand-600);
        color: #fff;
      }
      .load-more-btn:disabled {
        opacity: 0.5;
        cursor: not-allowed;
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
      .empty-state p {
        font-family: var(--IBMPlexSansAR-R);
        font-size: var(--Text-lgF, 18px);
        text-align: center;
        padding-top: 12px;
      }
    `,
  ],
  template: `
    <app-breadcrumb
      [items]="[
        { label: ('navbar.home' | translate), route: ['/', lang] },
        { label: ('culture.title' | translate), route: ['/', lang, 'culture'] },
        { label: ('gallery.title' | translate) },
      ]"
      [pageTitle]="'gallery.title' | translate"
    />

    <section class="InnerContent">
      <div class="RCRCcontainer" style="flex-direction:column">
        <!-- <div class="Title-Home">
          <h2 class="Home-sectionTitle">{{ 'gallery.title' | translate }}</h2>
        </div> -->

        <!-- Filter pills -->
        @if (!loading() || categories().length) {
          <!-- <div class="filter-bar">
            @if (loading() && !categories().length) {
              @for (n of [1, 2, 3, 4]; track n) {
                <div class="skel sk-pill"></div>
              }
            } @else {
              <button
                class="filter-pill"
                [class.active]="!selectedCategory()"
                (click)="filterByCategory('')"
              >
                {{ "common.all" | translate }}
              </button>
              @for (cat of categories(); track cat.tid) {
                <button
                  class="filter-pill"
                  [class.active]="selectedCategory() === cat.tid"
                  (click)="filterByCategory(cat.tid)"
                >
                  {{ cat.name }}
                </button>
              }
            }
          </div> -->
        }

        <!-- Grid -->
        <div class="gallery-grid">
          @if (loading()) {
            @for (n of skeletons; track n) {
              <div class="sk-card">
                <div class="skel sk-card-img"></div>
                <div class="sk-card-body">
                  <div class="skel sk-line sk-line-xs"></div>
                  <div class="skel sk-line sk-line-md"></div>
                  <div class="skel sk-line sk-line-sm"></div>
                </div>
              </div>
            }
          } @else if (items().length === 0) {
            <div class="empty-state">
              <hugeicons-icon [icon]="ImageNotFound01Icon" [size]="48" />
              <p>{{ "common.error" | translate }}</p>
            </div>
          } @else {
            @for (item of items(); track item.nid) {
              <app-news-card
                class="culture-card"
                [title]="item.title"
                [imageUrl]="item.field_image || 'assets/images/default-img.png'"
                [tag]="item.categoryName || ''"
                [actionRoute]="['/', lang, 'culture', 'gallery', item.link ?? item.nid]"
                actionLabel="guide.details"
              />
            }
          }
        </div>

        <!-- Load more -->
        @if (!loading() && items().length > 0 && !allLoaded()) {
          <div class="load-more-wrap">
            <button
              class="load-more-btn"
              [disabled]="loadingMore()"
              (click)="loadMore()"
            >
              @if (loadingMore()) {
                <hugeicons-icon
                  [icon]="Loading02Icon"
                  [size]="24"
                  style="animation:spin .8s linear infinite"
                />
              }
              {{
                loadingMore()
                  ? ("common.loading" | translate)
                  : ("common.loadMore" | translate)
              }}
            </button>
          </div>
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
export class GalleryComponent {
  readonly ImageNotFound01Icon = ImageNotFound01Icon;
  readonly Image01Icon = Image01Icon;
  readonly Image02Icon = Image02Icon;
  readonly Loading02Icon = Loading02Icon;

  private galleryService = inject(GalleryService);
  private loaderService = inject(LoaderService);

  private langService = inject(LangService);
  get lang(): string {
    return this.langService.lang();
  }

  items = signal<GalleryItem[]>([]);
  categories = signal<GalleryCategory[]>([]);
  selectedCategory = signal("");
  loading = signal(true);
  loadingMore = signal(false);
  allLoaded = signal(false);

  private currentPage = 0;
  readonly skeletons = [1, 2, 3, 4, 5, 6, 7, 8];

  constructor() {
    effect((onCleanup) => {
      this.langService.lang(); // subscribe so effect re-runs on lang change
      this.loaderService.show();
      this.items.set([]);
      this.allLoaded.set(false);
      this.selectedCategory.set("");
      this.currentPage = 0;
      const sub1 = this.galleryService
        .getGalleryCategories()
        .subscribe((cats) => this.categories.set(cats));
      const sub2 = this.fetchPageInternal(0);
      onCleanup(() => {
        sub1.unsubscribe();
        sub2?.unsubscribe();
      });
    });
  }

  filterByCategory(tid: string): void {
    this.selectedCategory.set(tid);
    this.items.set([]);
    this.allLoaded.set(false);
    this.currentPage = 0;
    this.fetchPage(0);
  }

  loadMore(): void {
    this.loadingMore.set(true);
    const next = this.currentPage + 1;
    this.galleryService
      .getGallery({
        category: this.selectedCategory() || undefined,
        page: next,
      })
      .subscribe({
        next: (data) => {
          this.items.update((prev) => [...prev, ...data]);
          this.currentPage = next;
          if (data.length < 8) this.allLoaded.set(true);
          this.loadingMore.set(false);
        },
        error: () => {
          this.loadingMore.set(false);
          this.allLoaded.set(true);
        },
      });
  }

  private fetchPage(page: number): void {
    this.fetchPageInternal(page);
  }

  private fetchPageInternal(page: number) {
    this.loading.set(true);
    return this.galleryService
      .getGallery({ category: this.selectedCategory() || undefined, page })
      .subscribe({
        next: (data) => {
          this.items.set(data);
          this.currentPage = page;
          if (data.length < 8) this.allLoaded.set(true);
          this.loading.set(false);
          this.loaderService.hide();
        },
        error: () => {
          this.loading.set(false);
          this.loaderService.hide();
        },
      });
  }
}
