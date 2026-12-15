/** @format */

import {
  Component,
  inject,
  signal,
  computed,
  OnDestroy,
  effect,
  input,
} from "@angular/core";
import { AppDatePipe } from "../../../shared/pipes/app-date.pipe";
import { DomSanitizer, SafeResourceUrl } from "@angular/platform-browser";
import { TranslatePipe } from "@ngx-translate/core";
import { Subject } from "rxjs";
import { GalleryService } from "../../../core/services/gallery.service";
import { LoaderService } from "../../../core/services/loader.service";
import { MetaService } from "../../../core/services/meta.service";
import { GalleryItem } from "../../../core/models/gallery.model";
import { BreadcrumbComponent } from "../../../shared/components/breadcrumb/breadcrumb.component";
import { ImageLightboxComponent } from "../../../shared/components/image-lightbox/image-lightbox.component";
import { SafeHtmlPipe } from "../../../shared/pipes/safe-html.pipe";
import { LangService } from "../../../core/services/lang.service";
import {
  HugeiconsIconComponent,
  UserCircleIcon,
  Calendar03Icon,
  EyeIcon,
  ArrowRight01Icon,
  ArrowLeft01Icon,
  ArrowUpRight01Icon,
  ImageNotFound01Icon,
  StarIcon,
  StarHalfIcon,
  CallIcon,
  Mail01Icon,
  InternetIcon,
} from "../../../shared/icons";
import { ItemLinkService } from "../../../core/services/item-link.service";

@Component({
  selector: "app-gallery-detail",
  standalone: true,
  imports: [
    TranslatePipe,
    AppDatePipe,
    SafeHtmlPipe,
    BreadcrumbComponent,
    HugeiconsIconComponent,
    ImageLightboxComponent,
  ],
  styles: [
    `
      :host {
        display: block;
      }

      .gd-page {
        background: var(--colors-white, #fff);
        min-height: 60vh;
      }

      /* ── Layout ─────────────────────────────────────────────────────────── */
      .gd-layout {
        display: grid;
        grid-template-columns: 1fr 300px;
        gap: var(--spacing-5xl, 40px);
        align-items: flex-start;
        max-width: var(--dga-container-max, 1280px);
        margin-inline: auto;
        padding-block: var(--spacing-5xl, 40px);
        padding-inline: var(--spacing-8xl, 80px);
      }
      /* Gutters — none on extra-large (max-width centers), padding below */
      @media (max-width: 1280px) {
        .gd-layout {
          padding-inline: var(--spacing-8xl, 80px);
        }
      }
      @media (max-width: 992px) {
        .gd-layout {
          padding-inline: var(--spacing-3xl, 24px);
        }
      }
      @media (max-width: 991px) {
        .gd-layout {
          grid-template-columns: 1fr;
        }
        .gd-sidebar {
          order: 2;
        }
      }
      @media (max-width: 768px) {
        .gd-layout {
          padding-inline: var(--spacing-2xl, 20px);
        }
      }
      @media (max-width: 600px) {
        .gd-layout {
          padding-inline: var(--spacing-xl, 16px);
        }
      }

      /* ── Main ───────────────────────────────────────────────────────────── */
      .gd-main {
        min-width: 0;
      }

      /* Meta row */
      .article-meta {
        display: flex;
        align-items: center;
        gap: var(--spacing-xl, 16px);
        flex-wrap: wrap;
        margin-bottom: var(--spacing-3xl, 24px);
      }
      .cat-badge {
        display: inline-block;
        padding: 4px 14px;
        background: var(--colors-brand-50);
        color: var(--colors-brand-700);
        border-radius: 4px;
        font-size: 12px;
        font-weight: 700;
        font-family: var(--IBMPlexSansAR-SB);
        border: 1px solid var(--colors-brand-200);
      }
      .meta-item {
        display: flex;
        align-items: center;
        gap: 6px;
        font-size: 12px;
        color: var(--colors-gray-500);
        font-family: var(--IBMPlexSansAR-R);
      }
      .meta-item i {
        font-size: 14px;
        color: var(--colors-brand-400);
      }

      /* ── Image carousel ─────────────────────────────────────────────────── */
      .carousel-wrap {
        position: relative;
        border-radius: var(--radius-2xl, 16px);
        overflow: hidden;
        margin-bottom: var(--spacing-4xl, 32px);
        background: var(--colors-gray-100);
        aspect-ratio: 16 / 9;
      }
      .carousel-track {
        display: flex;
        direction: ltr;
        height: 100%;
        transition: transform 0.4s ease;
      }
      .carousel-slide {
        min-width: 100%;
        height: 100%;
      }
      .carousel-slide img {
        width: 100%;
        height: 100%;
        object-fit: contain;
        display: block;
      }
      .carousel-btn {
        position: absolute;
        top: 50%;
        transform: translateY(-50%);
        width: 38px;
        height: 38px;
        border-radius: 50%;
        border: 1px solid rgba(255, 255, 255, 0.5);
        background: rgba(0, 0, 0, 0.35);
        color: #fff;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        font-size: 18px;
        z-index: 2;
        transition: background 0.2s;
        padding: 0;
      }
      .carousel-btn:hover {
        background: rgba(0, 0, 0, 0.6);
      }
      .carousel-btn-prev {
        inset-inline-start: 12px;
      }
      .carousel-btn-next {
        inset-inline-end: 12px;
      }
      .carousel-count {
        position: absolute;
        bottom: 12px;
        inset-inline-end: 14px;
        background: rgba(0, 0, 0, 0.5);
        backdrop-filter: blur(4px);
        color: #fff;
        font-family: var(--IBMPlexSansAR-M);
        font-size: 12px;
        padding: 4px 10px;
        border-radius: 9999px;
      }

      /* Thumbnails strip */
      .thumb-strip {
        display: flex;
        gap: 8px;
        overflow-x: auto;
        padding-bottom: 4px;
        margin-bottom: var(--spacing-4xl, 32px);
        scrollbar-width: thin;
      }
      .thumb-strip::-webkit-scrollbar {
        height: 4px;
      }
      .thumb-strip::-webkit-scrollbar-track {
        background: transparent;
      }
      .thumb-strip::-webkit-scrollbar-thumb {
        background: var(--colors-gray-300);
        border-radius: 4px;
      }
      .thumb {
        flex-shrink: 0;
        width: 72px;
        height: 52px;
        border-radius: var(--radius-md, 8px);
        overflow: hidden;
        cursor: pointer;
        border: 2px solid transparent;
        transition:
          border-color 0.2s,
          opacity 0.2s;
        opacity: 0.65;
      }
      .thumb.active {
        border-color: var(--colors-brand-600);
        opacity: 1;
      }
      .thumb:hover {
        opacity: 1;
      }
      .thumb img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }

      /* ── Body ───────────────────────────────────────────────────────────── */
      .article-body {
        font-family: var(--IBMPlexSansAR-R);
        font-size: var(--Text-mdF, 16px);
        line-height: 2;
        color: var(--colors-gray-700);
        margin-bottom: var(--spacing-5xl, 40px);
        min-width: 0;
        max-width: 100%;
        overflow-wrap: anywhere;
        word-break: break-word;
      }
      .article-body p {
        margin-bottom: var(--spacing-3xl, 24px);
      }
      .article-body h2,
      .article-body h3 {
        font-family: var(--IBMPlexSansAR-SB);
        font-weight: 600;
        color: var(--colors-title-Default);
        margin: var(--spacing-4xl, 32px) 0 var(--spacing-xl, 16px);
      }
      .article-body h2 {
        font-size: var(--Text-xlF, 20px);
      }
      .article-body h3 {
        font-size: var(--Text-lgF, 18px);
      }
      :host ::ng-deep .article-body img,
      :host ::ng-deep .article-body picture,
      :host ::ng-deep .article-body video,
      :host ::ng-deep .article-body iframe,
      :host ::ng-deep .article-body figure {
        display: block;
        width: 100% !important;
        max-width: 100% !important;
        height: auto !important;
        border-radius: var(--radius-xl, 12px);
        margin-block: var(--spacing-4xl, 32px);
        box-sizing: border-box;
        box-shadow: 0 6px 24px rgba(17, 24, 39, 0.08);
      }
      :host ::ng-deep .article-body iframe {
        aspect-ratio: 16 / 9;
        border: 0;
      }
      .article-body a {
        color: var(--colors-brand-600);
      }

      /* Tags */
      .tags-row {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-bottom: var(--spacing-4xl, 32px);
      }
      .tag-chip {
        padding: 4px 12px;
        background: var(--colors-gray-100);
        border-radius: 4px;
        font-family: var(--IBMPlexSansAR-R);
        font-size: 12px;
        color: var(--colors-gray-600);
      }

      /* ── Map ────────────────────────────────────────────────────────────── */
      .map-section {
        margin-bottom: var(--spacing-5xl, 40px);
      }
      .map-section-title {
        font-family: var(--IBMPlexSansAR-SB);
        font-size: var(--Text-xlF, 20px);
        font-weight: 600;
        color: var(--colors-title-Default);
        margin: 0 0 var(--spacing-3xl, 24px);
        padding-bottom: var(--spacing-xl, 16px);
        border-bottom: 2px solid var(--colors-brand-600);
        display: inline-block;
      }
      .map-frame {
        width: 100%;
        height: 320px;
        border: 0;
        border-radius: var(--radius-2xl, 16px);
        display: block;
      }
      @media (max-width: 768px) {
        .map-frame {
          height: 240px;
        }
      }
      .map-link {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        margin-top: var(--spacing-xl, 16px);
        font-family: var(--IBMPlexSansAR-M);
        font-size: var(--Text-smF, 14px);
        color: var(--colors-brand-600);
        text-decoration: none;
      }
      .map-link:hover {
        text-decoration: underline;
      }

      /* ── Sidebar ────────────────────────────────────────────────────────── */
      .gd-sidebar {
        position: sticky;
        top: 90px;
        display: flex;
        flex-direction: column;
        gap: var(--spacing-3xl, 24px);
      }
      .sidebar-widget {
        background: var(--colors-white);
        border: 1px solid var(--colors-gray-200);
        border-radius: var(--radius-2xl, 16px);
        padding: 16px;
      }
      .widget-title {
        font-family: var(--IBMPlexSansAR-SB);
        font-size: var(--Text-mdF, 16px);
        font-weight: 600;
        color: var(--colors-title-Default);
        padding-bottom: var(--spacing-xl, 16px);
        display: inline-block;
      }
      .specs {
        width: 100%;
        border-collapse: collapse;
      }
      .specs tr + tr td {
        border-top: 1px solid var(--colors-gray-100);
      }
      .specs td {
        padding: 9px 4px;
        vertical-align: top;
        font-size: 13px;
      }
      .sp-lbl {
        color: var(--colors-gray-500);
        font-family: var(--IBMPlexSansAR-M);
        width: 40%;
        white-space: nowrap;
      }
      .sp-val {
        color: var(--colors-gray-800);
        font-family: var(--IBMPlexSansAR-R);
      }
      .sp-val a {
        color: var(--colors-brand-600);
        text-decoration: none;
      }
      .sp-val a:hover {
        text-decoration: underline;
      }

      /* Stats */
      .stats-row {
        display: flex;
        gap: var(--spacing-xl, 16px);
        flex-wrap: wrap;
      }
      .stat-box {
        flex: 1;
        min-width: 70px;
        text-align: center;
        padding: 16px;
        background: #fffbeb;
        border: 1px solid #fde68a;
        border-radius: var(--radius-lg, 10px);
      }
      .stat-val {
        font-family: var(--IBMPlexSansAR-SB);
        font-size: var(--Text-lgF, 18px);
        color: #b45309;
        line-height: 1.2;
      }
      .stat-lbl {
        font-family: var(--IBMPlexSansAR-R);
        font-size: 11px;
        color: #92400e;
        margin-top: 2px;
      }
      .stars {
        display: flex;
        justify-content: center;
        gap: 2px;
        margin-bottom: 2px;
      }
      .star {
        color: #d1d5db;
      }
      .star.filled {
        color: #f59e0b;
      }
      .star.filled {
        color: #f59e0b;
      }

      /* Contact rows */
      .contact-list {
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .c-row {
        display: flex;
        align-items: center;
        gap: 10px;
        font-size: 13px;
        font-family: var(--IBMPlexSansAR-R);
        color: var(--colors-gray-700);
      }
      .c-ico {
        width: 32px;
        height: 32px;
        border-radius: 8px;
        background: var(--colors-brand-50);
        display: flex;
        align-items: center;
        justify-content: center;
        color: var(--colors-brand-600);
        font-size: 15px;
        flex-shrink: 0;
      }
      .c-row a {
        color: var(--colors-brand-600);
        text-decoration: none;
      }
      .c-row a:hover {
        text-decoration: underline;
      }

      /* ── Skeleton ───────────────────────────────────────────────────────── */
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
      .sk-wrap {
        display: flex;
        flex-direction: column;
        gap: 20px;
      }

      /* ── Not found ──────────────────────────────────────────────────────── */
      .gd-not-found {
        text-align: center;
        padding: 60px 20px;
        color: var(--colors-gray-400);
        font-family: var(--IBMPlexSansAR-R);
      }
      .gd-not-found i {
        font-size: 48px;
        display: block;
        margin-bottom: 14px;
        color: var(--colors-gray-300);
      }
      .gd-not-found p {
        font-size: var(--Text-lgF, 18px);
      }
    `,
  ],
  template: `
    <div class="gd-page">
      <app-breadcrumb
        [items]="[
          { label: ('navbar.home' | translate), route: ['/', lang] },
          {
            label: ('culture.title' | translate),
            route: ['/', lang, 'culture'],
          },
          {
            label: ('gallery.title' | translate),
            route: ['/', lang, 'culture', 'gallery'],
          },
          { label: item()?.title ?? '...' },
        ]"
        [pageTitle]="item()?.title ?? ''"
      />

      <div class="gd-layout">
        <!-- ════ MAIN ════ -->
        <main class="gd-main">
          @if (loading()) {
            <div class="sk-wrap">
              <div
                class="skel"
                style="aspect-ratio:16/9;border-radius:16px"
              ></div>
              <div class="skel" style="height:18px;width:40%"></div>
              <div class="skel" style="height:14px;width:100%"></div>
              <div class="skel" style="height:14px;width:85%"></div>
              <div class="skel" style="height:14px;width:70%"></div>
            </div>
          } @else if (item()) {
            <!-- Image carousel -->
            @if (item()!.images.length) {
              <div class="carousel-wrap">
                <div
                  class="carousel-track"
                  [style.transform]="'translateX(' + carouselOffset() + ')'"
                >
                  @for (img of item()!.images; track img; let i = $index) {
                    <div class="carousel-slide">
                      <img
                        [src]="img"
                        [alt]="item()!.title + ' - ' + (i + 1)"
                        loading="lazy"
                        style="cursor: zoom-in"
                        (click)="lb.open(i)"
                      />
                    </div>
                  }
                </div>
                @if (item()!.images.length > 1) {
                  <button
                    class="carousel-btn carousel-btn-prev"
                    (click)="prev()"
                    aria-label="السابق"
                  >
                    <hugeicons-icon
                      [icon]="
                        lang === 'en' ? ArrowLeft01Icon : ArrowRight01Icon
                      "
                      [size]="16"
                    />
                  </button>
                  <button
                    class="carousel-btn carousel-btn-next"
                    (click)="next()"
                    aria-label="التالي"
                  >
                    <hugeicons-icon
                      [icon]="
                        lang === 'en' ? ArrowRight01Icon : ArrowLeft01Icon
                      "
                      [size]="16"
                    />
                  </button>
                  <span class="carousel-count"
                    >{{ carouselIndex() + 1 }} /
                    {{ item()!.images.length }}</span
                  >
                }
              </div>

              <!-- Thumbnails -->
              @if (item()!.images.length > 1) {
                <div class="thumb-strip">
                  @for (img of item()!.images; track img; let i = $index) {
                    <div
                      class="thumb"
                      [class.active]="carouselIndex() === i"
                      (click)="goTo(i)"
                    >
                      <img [src]="img" [alt]="item()!.title" loading="lazy" />
                    </div>
                  }
                </div>
              }
              <app-image-lightbox
                #lb
                [images]="item()!.images"
                [alt]="item()!.title"
              />
            }

            <!-- Meta -->
            <div class="article-meta">
              <!-- @if (item()!.categoryName) {
                <span class="cat-badge">{{ item()!.categoryName }}</span>
              } -->
              @if (item()!.organizer) {
                <span class="meta-item">
                  <hugeicons-icon [icon]="UserCircleIcon" [size]="36" />
                  {{ item()!.organizer }}
                </span>
              }
              @if (item()!.start_date) {
                <span class="meta-item">
                  <hugeicons-icon [icon]="Calendar03Icon" [size]="16" />
                  {{ item()!.start_date! * 1000 | appDate: "both" }}
                </span>
              }
              @if (item()!.views) {
                <span class="meta-item">
                  <hugeicons-icon [icon]="EyeIcon" [size]="16" />
                  {{ item()!.views }}
                </span>
              }
            </div>

            <!-- Body -->
            @if (item()!.body) {
              <div
                class="article-body"
                [innerHTML]="item()!.body! | safeHtml"
              ></div>
            }

            <!-- Tags -->
            @if (item()!.tags?.length) {
              <div class="tags-row">
                @for (tag of item()!.tags!; track tag) {
                  <span class="tag-chip">{{ tag }}</span>
                }
              </div>
            }

            <!-- Map -->
            @if (mapUrl()) {
              <div class="map-section">
                <h3 class="map-section-title">
                  {{ "project.location" | translate }}
                </h3>
                <iframe
                  class="map-frame"
                  loading="lazy"
                  referrerpolicy="no-referrer-when-downgrade"
                  [src]="mapUrl()!"
                ></iframe>
                <a
                  class="map-link"
                  target="_blank"
                  rel="noopener"
                  [href]="
                    'https://www.google.com/maps/search/?api=1&query=' +
                    item()!.lat +
                    ',' +
                    item()!.lng
                  "
                >
                  <hugeicons-icon [icon]="ArrowUpRight01Icon" [size]="16" />
                  {{ "events.openInMaps" | translate }}
                </a>
              </div>
            }
          } @else {
            <div class="gd-not-found">
              <hugeicons-icon [icon]="ImageNotFound01Icon" [size]="48" />
              <p>{{ "article.notFound" | translate }}</p>
            </div>
          }
        </main>

        <!-- ════ SIDEBAR ════ -->
        <aside class="gd-sidebar">
          @if (!loading() && item()) {
            <!-- Stats -->
            <!-- @if (item()!.views || item()!.rating || item()!.likes) {
              <div class="sidebar-widget">
                <h4 class="widget-title">{{ "guide.stats" | translate }}</h4>
                <div class="stats-row">
                  @if (item()!.rating) {
                    <div class="stat-box">
                      <div class="stars">
                        @for (s of [0, 1, 2, 3, 4]; track s) {
                          <hugeicons-icon
                            class="star"
                            [icon]="
                              s < item()!.rating! ? StarHalfIcon : StarIcon
                            "
                            [size]="16"
                            [class.filled]="s < item()!.rating!"
                          />
                        }
                      </div>
                      <div class="stat-lbl">
                        {{ "guide.rating" | translate }}
                      </div>
                    </div>
                  }
                  @if (item()!.views) {
                    <div class="stat-box">
                      <div class="stat-val">{{ item()!.views }}</div>
                      <div class="stat-lbl">
                        {{ "guide.views" | translate }}
                      </div>
                    </div>
                  }
                  @if (item()!.likes) {
                    <div class="stat-box">
                      <div class="stat-val">{{ item()!.likes }}</div>
                      <div class="stat-lbl">
                        {{ "guide.likes" | translate }}
                      </div>
                    </div>
                  }
                </div>
              </div>
            } -->

            <!-- Details specs -->
            @if (hasSpecs()) {
              <div class="sidebar-widget">
                <h4 class="widget-title">
                  {{ "project.specs.title" | translate }}
                </h4>
                <table class="specs">
                  @if (item()!.categoryName) {
                    <tr>
                      <td class="sp-lbl">
                        {{ "project.specs.category" | translate }}
                      </td>
                      <td class="sp-val">{{ item()!.categoryName }}</td>
                    </tr>
                  }
                  @if (item()!.start_date) {
                    <tr>
                      <td class="sp-lbl">{{ "events.date" | translate }}</td>
                      <td class="sp-val">
                        {{ item()!.start_date! * 1000 | appDate: "both" }}
                      </td>
                    </tr>
                  }
                  @if (
                    item()!.finish_date &&
                    item()!.finish_date !== item()!.start_date
                  ) {
                    <tr>
                      <td class="sp-lbl">{{ "events.endDate" | translate }}</td>
                      <td class="sp-val">
                        {{ item()!.finish_date! * 1000 | appDate: "both" }}
                      </td>
                    </tr>
                  }
                  @if (item()!.cost) {
                    <tr>
                      <td class="sp-lbl">{{ "events.price" | translate }}</td>
                      <td class="sp-val">{{ item()!.cost }}</td>
                    </tr>
                  }
                  @if (item()!.address) {
                    <tr>
                      <td class="sp-lbl">
                        {{ "events.location" | translate }}
                      </td>
                      <td class="sp-val">{{ item()!.address }}</td>
                    </tr>
                  }
                </table>
              </div>
            }

            <!-- Contact -->
            @if (item()!.phone || item()!.email || item()!.website) {
              <div class="sidebar-widget">
                <h4 class="widget-title">
                  {{ "project.specs.contact" | translate }}
                </h4>
                <div class="contact-list">
                  @if (item()!.phone) {
                    <div class="c-row">
                      <span class="c-ico"
                        ><hugeicons-icon [icon]="CallIcon" [size]="16"
                      /></span>
                      <a [href]="'tel:' + item()!.phone">{{ item()!.phone }}</a>
                    </div>
                  }
                  @if (item()!.email) {
                    <div class="c-row">
                      <span class="c-ico"
                        ><hugeicons-icon [icon]="Mail01Icon" [size]="16"
                      /></span>
                      <a [href]="'mailto:' + item()!.email">{{
                        item()!.email
                      }}</a>
                    </div>
                  }
                  @if (item()!.website) {
                    <div class="c-row">
                      <span class="c-ico"
                        ><hugeicons-icon [icon]="InternetIcon" [size]="16"
                      /></span>
                      <a
                        [href]="item()!.website!.uri"
                        target="_blank"
                        rel="noopener"
                      >
                        {{ item()!.website!.title || item()!.website!.uri }}
                      </a>
                    </div>
                  }
                </div>
              </div>
            }
          }
        </aside>
      </div>
    </div>
  `,
})
export class GalleryDetailComponent implements OnDestroy {
  readonly UserCircleIcon = UserCircleIcon;
  readonly Calendar03Icon = Calendar03Icon;
  readonly EyeIcon = EyeIcon;
  readonly ArrowRight01Icon = ArrowRight01Icon;
  readonly ArrowLeft01Icon = ArrowLeft01Icon;
  readonly ArrowUpRight01Icon = ArrowUpRight01Icon;
  readonly ImageNotFound01Icon = ImageNotFound01Icon;
  readonly StarIcon = StarIcon;
  readonly StarHalfIcon = StarHalfIcon;
  readonly CallIcon = CallIcon;
  readonly Mail01Icon = Mail01Icon;
  readonly InternetIcon = InternetIcon;

  id = input<string>("");

  private galleryService = inject(GalleryService);
  private itemLink = inject(ItemLinkService);
  private loaderService = inject(LoaderService);
  private metaService = inject(MetaService);
  private sanitizer = inject(DomSanitizer);

  private langService = inject(LangService);
  get lang(): string {
    return this.langService.lang();
  }

  item = signal<GalleryItem | null>(null);
  loading = signal(true);
  carouselIndex = signal(0);

  carouselOffset = computed(() => `${this.carouselIndex() * -100}%`);

  mapUrl = computed<SafeResourceUrl | null>(() => {
    const i = this.item();
    if (!i?.lat || !i?.lng) return null;
    const url = `https://www.google.com/maps?q=${i.lat},${i.lng}&hl=${this.lang}&z=15&output=embed`;
    return this.sanitizer.bypassSecurityTrustResourceUrl(url);
  });

  hasSpecs = computed(() => {
    const i = this.item();
    return !!(i?.categoryName || i?.start_date || i?.cost || i?.address);
  });

  private destroy$ = new Subject<void>();

  constructor() {
    // Re-load when EITHER the gallery id OR the language changes
    effect((onCleanup) => {
      const id = this.id();
      const lang = this.langService.lang(); // subscribe to lang changes
      if (!id) return;
      this.loading.set(true);
      this.carouselIndex.set(0);
      this.loaderService.show();
      const sub = this.galleryService.getGalleryById(id).subscribe({
        next: (data) => {
          this.item.set(data);
          this.itemLink.show(id, data?.link);
          this.loading.set(false);
          this.loaderService.hide();
        },
        error: () => {
          this.item.set(null);
          this.loading.set(false);
          this.loaderService.hide();
        },
      });
      onCleanup(() => sub.unsubscribe());
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  goTo(i: number): void {
    this.carouselIndex.set(i);
  }
  prev(): void {
    const len = this.item()!.images.length;
    this.carouselIndex.set((this.carouselIndex() - 1 + len) % len);
  }
  next(): void {
    const len = this.item()!.images.length;
    this.carouselIndex.set((this.carouselIndex() + 1) % len);
  }
}
