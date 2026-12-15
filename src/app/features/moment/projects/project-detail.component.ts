/** @format */

import {
  Component,
  ChangeDetectionStrategy,
  HostListener,
  inject,
  signal,
  computed,
  input,
  effect,
} from "@angular/core";
import { AppDatePipe } from "../../../shared/pipes/app-date.pipe";
import { DomSanitizer, SafeResourceUrl } from "@angular/platform-browser";
import { TranslatePipe, TranslateService } from "@ngx-translate/core";
import { ProjectsService } from "../../../core/services/projects.service";
import { LoaderService } from "../../../core/services/loader.service";
import { Project } from "../../../core/models/project.model";
import { BreadcrumbComponent } from "../../../shared/components/breadcrumb/breadcrumb.component";
import { NewsCardComponent } from "../../../shared/components/news-card/news-card.component";
import { SafeHtmlPipe } from "../../../shared/pipes/safe-html.pipe";
import { LangService } from "../../../core/services/lang.service";
import {
  HugeiconsIconComponent,
  Calendar03Icon,
  TaskDone01Icon,
  ArrowRight01Icon,
  ArrowLeft01Icon,
  ArrowUpRight01Icon,
  FileNotFoundIcon,
  CallIcon,
  InternetIcon,
  Cancel01Icon,
  ArrowExpandDiagonalIcon,
} from "../../../shared/icons";
import { ItemLinkService } from "../../../core/services/item-link.service";

@Component({
  selector: "app-project-detail",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    TranslatePipe,
    AppDatePipe,
    BreadcrumbComponent,
    NewsCardComponent,
    SafeHtmlPipe,
    HugeiconsIconComponent,
  ],
  styles: [
    `
      :host {
        display: block;
      }

      /* ── Same shell as article-page ─────────────────────────────────────── */
      .article-page {
        background: var(--colors-white, #fff);
        min-height: 60vh;
      }
      .article-layout {
        display: flex;
        gap: var(--spacing-5xl, 40px);
        align-items: flex-start;
        max-width: var(--dga-container-max, 1280px);
        margin-inline: auto;
        padding-block: var(--spacing-5xl, 40px);
        padding-inline: var(--spacing-8xl, 80px);
      }
      /* Gutters — none on extra-large (max-width centers), padding below */
      @media (max-width: 1280px) {
        .article-layout {
          padding-inline: var(--spacing-8xl, 80px);
        }
      }
      @media (max-width: 992px) {
        .article-layout {
          padding-inline: var(--spacing-3xl, 24px);
        }
      }
      @media (max-width: 991px) {
        .article-layout {
          flex-direction: column;
        }
        .article-sidebar {
          order: 2;
          flex-basis: auto;
          width: 100%;
          position: static;
        }
      }
      @media (max-width: 768px) {
        .article-layout {
          padding-inline: var(--spacing-2xl, 20px);
        }
      }
      @media (max-width: 600px) {
        .article-layout {
          padding-inline: var(--spacing-xl, 16px);
        }
      }

      /* ── Main column ────────────────────────────────────────────────────── */
      .article-main {
        flex: 1;
        min-width: 0;
      }

      .article-meta {
        display: flex;
        align-items: center;
        gap: var(--spacing-xl, 16px);
        flex-wrap: wrap;
        margin-bottom: var(--spacing-3xl, 24px);
      }
      .article-cat-badge {
        display: inline-block;
        padding: 4px 14px;
        background: var(--colors-brand-50, #f3fcf6);
        color: var(--colors-brand-700, #166a45);
        border-radius: var(--radius-full, 9999px);
        font-size: var(--Text-xsF, 12px);
        font-weight: 700;
        font-family: var(--IBMPlexSansAR-SB);
        border: 1px solid var(--colors-brand-200, #b8eacb);
      }
      .article-meta-date {
        display: flex;
        align-items: center;
        gap: 6px;
        font-size: var(--Text-xsF, 12px);
        color: var(--colors-gray-500);
        font-family: var(--IBMPlexSansAR-R);
      }
      .article-meta-date i {
        font-size: 14px;
        color: var(--colors-brand-500);
      }

      /* Progress badge */
      .progress-badge {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 4px 12px;
        border-radius: 9999px;
        background: var(--colors-brand-50);
        border: 1px solid var(--colors-brand-200);
        font-family: var(--IBMPlexSansAR-M);
        font-size: 12px;
        color: var(--colors-brand-700);
      }

      /* Featured image carousel */
      .carousel-wrap {
        position: relative;
        border-radius: var(--radius-2xl, 16px);
        overflow: hidden;
        margin-bottom: var(--spacing-4xl, 32px);
        background: var(--colors-gray-100);
      }
      .carousel-track {
        display: flex;
        direction: ltr;
        transition: transform 0.4s ease;
      }
      .carousel-slide {
        min-width: 100%;
      }
      .carousel-slide img {
        width: 100%;
        max-height: 460px;
        object-fit: contain;
        display: block;
      }
      .carousel-btn {
        position: absolute;
        top: 50%;
        transform: translateY(-50%);
        width: 36px;
        height: 36px;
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
      .carousel-dots {
        position: absolute;
        bottom: 10px;
        inset-inline-start: 0;
        inset-inline-end: 0;
        display: flex;
        justify-content: center;
        gap: 6px;
      }
      .carousel-dot {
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
      .carousel-dot.active {
        background: #fff;
        transform: scale(1.3);
      }
      .carousel-slide img.zoomable {
        cursor: zoom-in;
      }

      /* Lightbox */
      .lightbox {
        position: fixed;
        inset: 0;
        z-index: 9999;
        display: flex;
        align-items: center;
        justify-content: center;
        background: rgba(0, 0, 0, 0.92);
        animation: lb-fade 0.2s ease;
      }
      @keyframes lb-fade {
        from {
          opacity: 0;
        }
        to {
          opacity: 1;
        }
      }
      .lb-img {
        max-width: 92vw;
        max-height: 88vh;
        object-fit: contain;
        border-radius: 6px;
        box-shadow: 0 10px 40px rgba(0, 0, 0, 0.5);
      }
      .lightbox:fullscreen {
        background: #000;
      }
      .lightbox:fullscreen .lb-img {
        max-width: 100vw;
        max-height: 100vh;
      }
      .lb-btn {
        position: absolute;
        display: flex;
        align-items: center;
        justify-content: center;
        border: none;
        cursor: pointer;
        color: #fff;
        background: rgba(255, 255, 255, 0.12);
        border-radius: 50%;
        width: 44px;
        height: 44px;
        transition: background 0.2s;
      }
      .lb-btn:hover {
        background: rgba(255, 255, 255, 0.28);
      }
      .lb-close {
        top: 18px;
        inset-inline-end: 18px;
      }
      .lb-fs {
        top: 18px;
        inset-inline-end: 72px;
      }
      .lb-nav {
        top: 50%;
        transform: translateY(-50%);
      }
      .lb-prev {
        inset-inline-start: 18px;
      }
      .lb-next {
        inset-inline-end: 18px;
      }
      .lb-counter {
        position: absolute;
        bottom: 22px;
        left: 50%;
        transform: translateX(-50%);
        color: #fff;
        font-family: var(--IBMPlexSansAR-R);
        font-size: 14px;
        background: rgba(0, 0, 0, 0.4);
        padding: 4px 14px;
        border-radius: 20px;
        direction: ltr;
      }

      /* Body */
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
      .article-body img,
      .article-body picture,
      .article-body video,
      .article-body iframe,
      .article-body table {
        max-width: 100% !important;
        width: auto !important;
        height: auto !important;
        box-sizing: border-box;
      }
      .article-body img {
        display: block;
        margin: var(--spacing-4xl, 32px) auto;
        border-radius: var(--radius-xl, 12px);
        box-shadow: 0 6px 24px rgba(17, 24, 39, 0.08);
      }
      .article-body a {
        color: var(--colors-brand-600);
      }

      :host ::ng-deep .article-body a .article-link-ic {
        display: inline-block;
        width: 14px;
        height: 14px;
        padding-inline: 4px;
        box-sizing: content-box;
        vertical-align: -2px;
        flex-shrink: 0;
      }

      :host ::ng-deep .highlight-animated,
      :host ::ng-deep ul.full-width-list li {
        display: block;
        background-color: transparent !important;
        border: none !important;
        padding: 0.6em 0;
        border-radius: 0.4em;
        animation: none !important;
      }

      ::ng-deep .article-body .wb_main_header.container {
        width: 100% !important;
        max-width: 100% !important;
      }

      ::ng-deep .article-body p a

      /* ── Map section ────────────────────────────────────────────────────── */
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
        height: 360px;
        border: 0;
        border-radius: 16px;
        display: block;
      }
      @media (max-width: 768px) {
        .map-frame {
          height: 260px;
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
        color: var(--colors-brand-400);
      }
      .map-link:active {
        text-decoration: underline;
        color: var(--colors-brand-300);
      }

      .map-link:focus {
        text-decoration: none;
        color: var(--colors-brand-600);
      }
      .map-link i {
        font-size: 16px;
      }

      /* ── Stations / sub-projects ────────────────────────────────────────── */
      .stations-section {
        margin-bottom: var(--spacing-5xl, 40px);
      }
      .stations-section-title {
        font-family: var(--IBMPlexSansAR-SB);
        font-size: var(--Text-xlF, 20px);
        font-weight: 600;
        color: var(--colors-title-Default);
        margin: 0 0 var(--spacing-3xl, 24px);
        padding-bottom: var(--spacing-xl, 16px);
        border-bottom: 2px solid var(--colors-brand-600);
        display: inline-block;
      }

      /* ── Sidebar ────────────────────────────────────────────────────────── */
      .article-sidebar {
        flex: 0 0 320px;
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

      /* Specs table in sidebar */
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

      /* Progress in sidebar */
      .prog-head {
        display: flex;
        justify-content: space-between;
        margin-bottom: 6px;
      }
      .prog-lbl {
        font-family: var(--IBMPlexSansAR-M);
        font-size: 12px;
        color: var(--colors-gray-500);
      }
      .prog-pct {
        font-family: var(--IBMPlexSansAR-SB);
        font-size: 13px;
        color: var(--colors-brand-700);
      }
      .prog-track {
        height: 6px;
        border-radius: 3px;
        background: var(--colors-gray-200);
        overflow: hidden;
        margin-bottom: 18px;
      }
      .prog-fill {
        height: 100%;
        border-radius: 3px;
        background: var(--colors-brand-600);
      }

      /* Contacts in sidebar */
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

      /* Skeleton */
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
      .article-loading {
        display: flex;
        flex-direction: column;
        gap: var(--spacing-3xl);
        padding-block: var(--spacing-5xl);
      }

      /* Not found */
      .article-not-found {
        text-align: center;
        padding: 60px 20px;
        color: var(--colors-gray-400);
        font-family: var(--IBMPlexSansAR-R);
      }
      .article-not-found i {
        font-size: 48px;
        display: block;
        margin-bottom: 14px;
        color: var(--colors-gray-300);
      }
      .article-not-found p {
        font-size: var(--Text-lgF, 18px);
        text-align: center;
      }
    `,
  ],
  template: `
    <div class="article-page">
      <app-breadcrumb
        [items]="breadcrumbs()"
        [pageTitle]="project()?.title ?? ''"
      />

      <div class="article-layout">
        <!-- ════════ MAIN ════════ -->
        <main class="article-main">
          @if (loading()) {
            <div class="article-loading">
              <div class="skel" style="height:40px;width:30%"></div>
              <div class="skel" style="height:460px;border-radius:16px"></div>
              <div class="skel" style="height:16px;width:100%"></div>
              <div class="skel" style="height:16px;width:90%"></div>
              <div class="skel" style="height:16px;width:80%"></div>
            </div>
          } @else if (project()) {
            <!-- Meta row -->
            <div class="article-meta">
              <!-- @if (project()!.category) {
                <span class="article-cat-badge">{{ project()!.category }}</span>
              } -->
              @if (project()!.created) {
                <div class="article-meta-date">
                  <hugeicons-icon [icon]="Calendar03Icon" [size]="16" />
                  <span>{{
                    project()!.created! * 1000 | appDate: "both"
                  }}</span>
                </div>
              }
              @if (project()!.progress !== undefined) {
                <span class="progress-badge">
                  <hugeicons-icon [icon]="TaskDone01Icon" [size]="16" />
                  {{ project()!.progress }}%
                </span>
              }
            </div>

            <!-- Image carousel -->
            @if (project()!.images?.length) {
              <div class="carousel-wrap">
                <div
                  class="carousel-track"
                  [style.transform]="'translateX(' + carouselOffset() + ')'"
                >
                  @for (img of project()!.images!; track img; let i = $index) {
                    <div class="carousel-slide">
                      <img
                        [src]="img"
                        [alt]="project()!.title + ' - ' + (i + 1)"
                        loading="lazy"
                        class="zoomable"
                        (click)="openLightbox(i)"
                      />
                    </div>
                  }
                </div>
                @if (project()!.images!.length > 1) {
                  <button
                    class="carousel-btn carousel-btn-prev"
                    (click)="carouselPrev()"
                    aria-label="السابق"
                  >
                    <hugeicons-icon
                      [icon]="
                        lang === 'en' ? ArrowLeft01Icon : ArrowRight01Icon
                      "
                      [size]="18"
                    />
                  </button>
                  <button
                    class="carousel-btn carousel-btn-next"
                    (click)="carouselNext()"
                    aria-label="التالي"
                  >
                    <hugeicons-icon
                      [icon]="
                        lang === 'en' ? ArrowRight01Icon : ArrowLeft01Icon
                      "
                      [size]="18"
                    />
                  </button>
                  <div class="carousel-dots">
                    @for (
                      img of project()!.images!;
                      track img;
                      let i = $index
                    ) {
                      <button
                        class="carousel-dot"
                        [class.active]="carouselIndex() === i"
                        (click)="carouselGoTo(i)"
                      ></button>
                    }
                  </div>
                }
              </div>
            } @else if (project()!.field_image) {
              <div class="carousel-wrap">
                <div class="carousel-track">
                  <div class="carousel-slide">
                    <img
                      [src]="project()!.field_image"
                      [alt]="project()!.title"
                      loading="lazy"
                      class="zoomable"
                      (click)="openLightbox(0)"
                    />
                  </div>
                </div>
              </div>
            }

            <!-- Body -->
            @if (project()!.body) {
              <div
                class="article-body"
                [innerHTML]="processedBody() | safeHtml"
              ></div>
            }

            <!-- Map location -->
            @if (mapUrl()) {
              <div class="map-section">
                <h3 class="map-section-title">
                  {{ "project.location" | translate }}
                </h3>
                <iframe
                  class="map-frame"
                  loading="lazy"
                  referrerpolicy="no-referrer-when-downgrade"
                  sandbox="allow-scripts allow-same-origin allow-popups"
                  title="Google Maps"
                  [src]="mapUrl()!"
                ></iframe>
                <a
                  class="map-link"
                  target="_blank"
                  rel="noopener"
                  [href]="
                    'https://www.google.com/maps/search/?api=1&query=' +
                    project()!.lat +
                    ',' +
                    project()!.lng
                  "
                >
                  <hugeicons-icon [icon]="ArrowUpRight01Icon" [size]="16" />
                  {{ "events.openInMaps" | translate }}
                </a>
              </div>
            }

            <!-- Sub-projects / stations — rendered as news cards -->
            @if (project()!.subProjects?.length) {
              <div class="stations-section">
                <h3 class="stations-section-title">
                  {{ "project.tabs.stations" | translate }}
                </h3>
                <div class="News-List">
                  @for (sub of project()!.subProjects!; track sub.nid) {
                    <div class="News-Item">
                      <app-news-card
                        minHeight="100%"
                        [imageUrl]="
                          sub.field_image || 'assets/images/default-img.png'
                        "
                        [title]="sub.title"
                        [description]="sub.address ?? ''"
                        [showAction]="!subId()"
                        [actionRoute]="[
                          '/',
                          lang,
                          'moment',
                          'projects',
                          link(),
                          sub.link || sub.nid,
                        ]"
                      />
                    </div>
                  }
                </div>
              </div>
            }
          } @else {
            <div class="article-not-found">
              <hugeicons-icon [icon]="FileNotFoundIcon" [size]="48" />
              <p>{{ "article.notFound" | translate }}</p>
            </div>
          }
        </main>
      </div>
      <!-- /article-layout -->
    </div>
    <!-- /article-page -->

    <!-- ════════ Image lightbox (full-size viewer) ════════ -->
    @if (lightboxOpen()) {
      <div #lb class="lightbox" (click)="closeLightbox()">
        <button
          type="button"
          class="lb-btn lb-close"
          (click)="closeLightbox()"
          [attr.aria-label]="'common.close' | translate"
        >
          <hugeicons-icon [icon]="Cancel01Icon" [size]="22" />
        </button>
        <button
          type="button"
          class="lb-btn lb-fs"
          (click)="toggleFullscreen(lb); $event.stopPropagation()"
          aria-label="Fullscreen"
        >
          <hugeicons-icon [icon]="ArrowExpandDiagonalIcon" [size]="20" />
        </button>

        @if (lightboxImages().length > 1) {
          <button
            type="button"
            class="lb-btn lb-nav lb-prev"
            (click)="lightboxPrev(); $event.stopPropagation()"
            aria-label="السابق"
          >
            <hugeicons-icon
              [icon]="lang === 'en' ? ArrowLeft01Icon : ArrowRight01Icon"
              [size]="24"
            />
          </button>
        }

        <img
          class="lb-img"
          [src]="lightboxImages()[lightboxIndex()]"
          [alt]="project()?.title ?? ''"
          (click)="$event.stopPropagation()"
        />

        @if (lightboxImages().length > 1) {
          <button
            type="button"
            class="lb-btn lb-nav lb-next"
            (click)="lightboxNext(); $event.stopPropagation()"
            aria-label="التالي"
          >
            <hugeicons-icon
              [icon]="lang === 'en' ? ArrowRight01Icon : ArrowLeft01Icon"
              [size]="24"
            />
          </button>

          <div class="lb-counter">
            {{ lightboxIndex() + 1 }} / {{ lightboxImages().length }}
          </div>
        }
      </div>
    }
  `,
})
export class ProjectDetailComponent {
  private static readonly LINK_ICON_SVG = `<svg class="article-link-ic" width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M11.0991 3.00012C7.45013 3.00669 5.53932 3.09629 4.31817 4.31764C3.00034 5.63568 3.00034 7.75704 3.00034 11.9997C3.00034 16.2424 3.00034 18.3638 4.31817 19.6818C5.63599 20.9999 7.75701 20.9999 11.9991 20.9999C16.241 20.9999 18.3621 20.9999 19.6799 19.6818C20.901 18.4605 20.9906 16.5493 20.9972 12.8998" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"/><path d="M20.556 3.49612L11.0487 13.0586M20.556 3.49612C20.062 3.00151 16.7343 3.04761 16.0308 3.05762M20.556 3.49612C21.05 3.99074 21.0039 7.32273 20.9939 8.02714" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"/></svg>`;

  readonly Calendar03Icon = Calendar03Icon;
  readonly TaskDone01Icon = TaskDone01Icon;
  readonly ArrowRight01Icon = ArrowRight01Icon;
  readonly ArrowLeft01Icon = ArrowLeft01Icon;
  readonly ArrowUpRight01Icon = ArrowUpRight01Icon;
  readonly FileNotFoundIcon = FileNotFoundIcon;
  readonly CallIcon = CallIcon;
  readonly InternetIcon = InternetIcon;
  readonly Cancel01Icon = Cancel01Icon;
  readonly ArrowExpandDiagonalIcon = ArrowExpandDiagonalIcon;

  private projectsService = inject(ProjectsService);
  private itemLink = inject(ItemLinkService);
  private loaderService = inject(LoaderService);
  private sanitizer = inject(DomSanitizer);
  private translate = inject(TranslateService);

  private langService = inject(LangService);
  get lang(): string {
    return this.langService.lang();
  }

  id = input<string>(""); // parent project id (route :id)
  link = input<string | null>(null); // optional sub-project link (route :link)
  subId = input<string>(""); // present on a sub-project (station) detail route

  loading = signal(true);
  project = signal<Project | null>(null);
  /** The parent project — only set when viewing a sub-project, for the breadcrumb. */
  parent = signal<Project | null>(null);
  carouselIndex = signal(0);

  /* ── Image lightbox (full-size viewer) ─────────────────────────────────── */
  lightboxOpen = signal(false);
  lightboxIndex = signal(0);
  /** Images shown in the lightbox — the gallery, or the single field image. */
  lightboxImages = computed<string[]>(() => {
    const p = this.project();
    if (p?.images?.length) return p.images;
    return p?.field_image ? [p.field_image] : [];
  });

  /**
   * Breadcrumb trail:
   *   Home › Projects › {project title}                       (normal project)
   *   Home › Projects › {parent title} › {sub title}          (sub-project)
   */
  breadcrumbs = computed(() => {
    const lang = this.langService.lang();
    const t = (key: string) => this.translate.instant(key);
    const items: { label: string; route?: any[] }[] = [
      { label: t("navbar.home"), route: ["/", lang] },
      {
        label: t("moment.projects"),
        route: ["/", lang, "moment", "projects"],
      },
    ];
    const parent = this.parent();
    if (parent) {
      items.push({
        label: parent.title,
        route: ["/", lang, "moment", "projects", parent.link || parent.nid],
      });
    }
    items.push({ label: this.project()?.title ?? "..." });
    return items;
  });

  carouselOffset = computed(() => `${this.carouselIndex() * -100}%`);

  mapUrl = computed<SafeResourceUrl | null>(() => {
    const p = this.project();
    if (!p?.lat || !p?.lng) return null;
    const url = `https://www.google.com/maps?q=${p.lat},${p.lng}&hl=${this.lang}&z=15&output=embed`;
    return this.sanitizer.bypassSecurityTrustResourceUrl(url);
  });

  hasSpecs = computed(() => {
    const p = this.project();
    return !!(p?.status || p?.construction_dates || p?.company || p?.architect);
  });

  /** Any field worth showing in the sub-project info card. */
  hasInfo = computed(() => {
    const p = this.project();
    return this.hasSpecs() || !!(p?.address || p?.category);
  });

  processedBody = computed(() => {
    const html = this.project()?.body ?? "";
    if (!html) return "";
    const doc = new DOMParser().parseFromString(html, "text/html");
    doc.querySelectorAll("a").forEach((a) => {
      if (!a.textContent?.trim() && a.querySelector("img")) return;
      a.insertAdjacentHTML("beforeend", ProjectDetailComponent.LINK_ICON_SVG);
    });
    return doc.body.innerHTML;
  });

  constructor() {
    effect((onCleanup) => {
      const id = this.id();
      const subId = this.subId();
      const lang = this.langService.lang();
      if (!id) return;
      this.loading.set(true);
      this.project.set(null);
      this.parent.set(null);
      this.carouselIndex.set(0);
      this.loaderService.show();
      const sub = this.projectsService.getProjectById(id, lang).subscribe({
        next: (p) => {
          if (subId) {
            // Sub-project page: the parent (p) carries the nested sub-projects.
            this.parent.set(p);
            // The address holds the sub-project's link, or its number in an older address.
            const found =
              (p.subProjects ?? []).find(
                (s) => s.nid === subId || (!!s.link && s.link === subId),
              ) ?? null;
            this.project.set(found);
            this.itemLink.show(subId, found?.link);
          } else {
            this.project.set(p);
          }
          this.itemLink.show(id, p?.link);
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

  carouselGoTo(i: number): void {
    this.carouselIndex.set(i);
  }
  carouselPrev(): void {
    const len = this.project()!.images!.length;
    this.carouselIndex.set((this.carouselIndex() - 1 + len) % len);
  }
  carouselNext(): void {
    const len = this.project()!.images!.length;
    this.carouselIndex.set((this.carouselIndex() + 1) % len);
  }

  /* ── Lightbox ──────────────────────────────────────────────────────────── */
  openLightbox(i: number): void {
    if (!this.lightboxImages().length) return;
    this.lightboxIndex.set(i);
    this.lightboxOpen.set(true);
  }
  closeLightbox(): void {
    this.lightboxOpen.set(false);
    if (typeof document !== "undefined" && document.fullscreenElement) {
      document.exitFullscreen?.();
    }
  }
  lightboxPrev(): void {
    const len = this.lightboxImages().length;
    if (len) this.lightboxIndex.set((this.lightboxIndex() - 1 + len) % len);
  }
  lightboxNext(): void {
    const len = this.lightboxImages().length;
    if (len) this.lightboxIndex.set((this.lightboxIndex() + 1) % len);
  }
  /** Toggle native fullscreen for the lightbox element. */
  toggleFullscreen(el: HTMLElement): void {
    if (typeof document === "undefined") return;
    if (document.fullscreenElement) {
      document.exitFullscreen?.();
    } else {
      el.requestFullscreen?.();
    }
  }

  @HostListener("document:keydown", ["$event"])
  onKeydown(e: KeyboardEvent): void {
    if (!this.lightboxOpen()) return;
    if (e.key === "Escape") this.closeLightbox();
    else if (e.key === "ArrowLeft") this.lightboxPrev();
    else if (e.key === "ArrowRight") this.lightboxNext();
  }
}
