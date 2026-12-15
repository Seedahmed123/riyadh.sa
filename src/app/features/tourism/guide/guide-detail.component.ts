/** @format */

import {
  Component,
  inject,
  signal,
  computed,
  effect,
  input,
  OnDestroy,
} from "@angular/core";
import { DomSanitizer, SafeResourceUrl } from "@angular/platform-browser";
import { DecimalPipe } from "@angular/common";
import { TranslatePipe } from "@ngx-translate/core";
import { Subject } from "rxjs";
import { takeUntil } from "rxjs/operators";
import { GuidesService } from "../../../core/services/guides.service";
import { LoaderService } from "../../../core/services/loader.service";
import { Guide, GuideWaypoint } from "../../../core/models/guide.model";
import { BreadcrumbComponent } from "../../../shared/components/breadcrumb/breadcrumb.component";
import { ImageLightboxComponent } from "../../../shared/components/image-lightbox/image-lightbox.component";
import { SafeHtmlPipe } from "../../../shared/pipes/safe-html.pipe";
import { LangService } from "../../../core/services/lang.service";
import {
  HugeiconsIconComponent,
  EyeIcon,
  StarIcon,
  StarHalfIcon,
  Route02Icon,
  Location01Icon,
  ArrowDown01Icon,
  ArrowUpRight01Icon,
  FavouriteIcon,
  FileNotFoundIcon,
} from "../../../shared/icons";
import { ItemLinkService } from "../../../core/services/item-link.service";

@Component({
  selector: "app-guide-detail",
  standalone: true,
  imports: [
    TranslatePipe,
    DecimalPipe,
    BreadcrumbComponent,
    SafeHtmlPipe,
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

      /* ── Hero ───────────────────────────────────────────────────────────── */
      .gd-hero {
        position: relative;
        height: 420px;
        background: var(--colors-gray-900) center/cover no-repeat;
        overflow: hidden;
      }
      @media (max-width: 768px) {
        .gd-hero {
          height: 260px;
        }
      }
      .gd-hero-img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }
      .gd-hero-overlay {
        position: absolute;
        inset: 0;
        background: linear-gradient(
          to top,
          rgba(0, 0, 0, 0.35) 100%,
          transparent 100%
        );
      }
      .gd-hero-info {
        position: absolute;
        bottom: var(--spacing-4xl, 32px);
        inset-inline-start: var(--spacing-4xl, 32px);
        inset-inline-end: var(--spacing-4xl, 32px);
        color: #fff;
      }
      @media (max-width: 768px) {
        .gd-hero-info {
          inset-inline-start: var(--spacing-xl, 16px);
          inset-inline-end: var(--spacing-xl, 16px);
        }
      }
      .gd-hero-title {
        font-family: var(--IBMPlexSansAR-B);
        font-size: clamp(22px, 3vw, 36px);
        font-weight: 700;
        margin: 0 0 var(--spacing-lg, 12px);
        line-height: 1.3;
        text-shadow: 0 2px 8px rgba(0, 0, 0, 0.4);
      }
      .gd-hero-stats {
        display: flex;
        gap: var(--spacing-3xl, 24px);
        flex-wrap: wrap;
      }
      .hero-stat {
        display: flex;
        align-items: center;
        gap: 6px;
        font-family: var(--IBMPlexSansAR-M);
        font-size: 14px;
        color: rgba(255, 255, 255, 0.9);
      }
      .hero-stat i {
        font-size: 16px;
        color: rgba(255, 255, 255, 0.75);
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
          order: -1;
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

      .gd-intro {
        font-family: var(--IBMPlexSansAR-R);
        font-size: var(--Text-mdF, 16px);
        line-height: 2;
        color: var(--colors-gray-700);
        margin: 0 0 var(--spacing-5xl, 40px);
        padding: var(--spacing-xl, 16px) var(--spacing-3xl, 24px);
        border-inline-start: 4px solid var(--colors-brand-600);
        background: var(--colors-brand-50);
        border-radius: 0 var(--radius-lg, 4px) var(--radius-lg, 4px) 0;
      }

      /* ── Waypoints ──────────────────────────────────────────────────────── */
      .waypoints-section {
        margin-bottom: var(--spacing-5xl, 40px);
      }
      .section-title {
        font-family: var(--IBMPlexSansAR-SB);
        font-size: var(--Text-xlF, 20px);
        font-weight: 600;
        color: var(--colors-title-Default);
        margin: 0 0 var(--spacing-4xl, 32px);
        padding-bottom: var(--spacing-xl, 16px);
        border-bottom: 2px solid var(--colors-brand-600);
        display: inline-block;
      }

      .wp-list {
        display: flex;
        flex-direction: column;
        gap: var(--spacing-3xl, 24px);
      }

      .wp-card {
        display: flex;
        gap: var(--spacing-3xl, 24px);
        padding: 16px;
        border: 1px solid var(--colors-gray-200);
        border-radius: var(--radius-2xl, 16px);
        background: var(--colors-white);
        transition: box-shadow 0.2s;
        /* clip any media that still tries to escape */
        overflow: hidden;
        min-width: 0;
      }

      @media (max-width: 576px) {
        .wp-card {
          flex-direction: column;
        }
      }

      /* Number bullet */
      .wp-num {
        width: 40px;
        height: 40px;
        border-radius: 50%;
        background: var(--colors-brand-600);
        color: #fff;
        display: flex;
        align-items: center;
        justify-content: center;
        font-family: var(--IBMPlexSansAR-SB);
        font-size: 16px;
        font-weight: 700;
        flex-shrink: 0;
      }

      .wp-content {
        flex: 1;
        min-width: 0;
        overflow: hidden;
      }
      .wp-title {
        font-family: var(--IBMPlexSansAR-SB);
        font-size: var(--Text-mdF, 16px);
        font-weight: 600;
        color: var(--colors-title-Default);
        margin: 0 0 var(--spacing-md, 8px);
        line-height: 1.4;
      }
      .wp-address {
        display: flex;
        align-items: center;
        gap: 6px;
        font-family: var(--IBMPlexSansAR-R);
        font-size: 13px;
        color: var(--colors-gray-500);
        margin-bottom: var(--spacing-xl, 16px);
      }
      .wp-address i {
        color: var(--colors-brand-500);
        font-size: 14px;
        flex-shrink: 0;
      }
      .wp-summary {
        font-family: var(--IBMPlexSansAR-R);
        font-size: var(--Text-smF, 14px);
        color: var(--colors-gray-600);
        line-height: 1.8;
        margin: 0 0 var(--spacing-xl, 16px);
      }

      /* Expand toggle — uses the global .RCRC_primaryBTN; only the chevron
         rotation is kept here. */
      .wp-toggle-btn i {
        font-size: 14px;
        transition: transform 0.2s;
      }
      .wp-toggle-btn.open i {
        transform: rotate(180deg);
      }

      .wp-body {
        margin-top: var(--spacing-xl, 16px);
        font-family: var(--IBMPlexSansAR-R);
        font-size: var(--Text-smF, 14px);
        color: var(--colors-gray-700);
        line-height: 1.9;
        /* prevent any child from breaking out of the card */
        min-width: 0;
        overflow: hidden;
      }
      /* ::ng-deep required — content is injected via [innerHTML] so Angular's
       scoped attribute selector never reaches these elements */
      :host ::ng-deep .wp-body img,
      :host ::ng-deep .wp-body picture,
      :host ::ng-deep .wp-body video,
      :host ::ng-deep .wp-body figure,
      :host ::ng-deep .wp-body iframe {
        display: block;
        width: 100% !important;
        max-width: 100% !important;
        height: auto !important;
        border-radius: var(--radius-lg, 10px);
        margin-block: var(--spacing-xl, 16px);
        box-sizing: border-box;
      }
      :host ::ng-deep .wp-body img,
      :host ::ng-deep .wp-body video {
        object-fit: cover;
      }
      :host ::ng-deep .wp-body iframe {
        aspect-ratio: 16 / 9;
        border: 0;
      }
      .wp-body p {
        margin-bottom: var(--spacing-xl, 16px);
      }

      /* Map iframe + link (same pattern as event/project detail) */
      .wp-map-frame {
        display: block;
        width: 100%;
        height: 280px;
        border: 0;
        border-radius: var(--radius-xl, 12px);
        box-shadow: 0 4px 24px rgba(17, 24, 39, 0.1);
        margin-top: var(--spacing-3xl, 24px);
      }
      @media (max-width: 576px) {
        .wp-map-frame {
          height: 220px;
        }
      }
      .wp-map-link {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        margin-top: var(--spacing-lg, 12px);
        font-family: var(--IBMPlexSansAR-M);
        font-size: var(--Text-smF, 14px);
        color: var(--colors-brand-600);
        text-decoration: none;
      }
      .wp-map-link:hover {
        text-decoration: underline;
      }
      .wp-map-link i {
        font-size: 15px;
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

      /* Stats in sidebar */
      .stats-list {
        display: flex;
        flex-direction: column;
        gap: 14px;
      }
      .stat-row {
        display: flex;
        align-items: center;
        gap: 12px;
        font-size: 14px;
        font-family: var(--IBMPlexSansAR-R);
        color: var(--colors-gray-700);
      }
      .stat-icon {
        width: 36px;
        height: 36px;
        border-radius: 8px;
        background: var(--colors-brand-50);
        display: flex;
        align-items: center;
        justify-content: center;
        color: var(--colors-brand-600);
        font-size: 16px;
        flex-shrink: 0;
      }
      .stat-value {
        font-family: var(--IBMPlexSansAR-SB);
        font-size: 15px;
        color: var(--colors-gray-900);
      }
      .stat-lbl {
        font-size: 12px;
        color: var(--colors-gray-400);
      }

      /* Star rating */
      .stars {
        display: flex;
        gap: 2px;
        margin-bottom: 4px;
      }
      .star {
        color: var(--colors-gray-200);
        font-size: 16px;
      }
      .star.filled {
        color: #f59e0b;
      }

      /* Route overview in sidebar */
      .route-list {
        display: flex;
        flex-direction: column;
        gap: 0;
      }
      .route-stop {
        display: flex;
        gap: 10px;
        align-items: flex-start;
        position: relative;
        padding-bottom: 16px;
      }
      .route-stop:last-child {
        padding-bottom: 0;
      }
      .route-stop::before {
        content: "";
        position: absolute;
        inset-inline-start: 11px;
        top: 24px;
        bottom: 0;
        width: 2px;
        background: var(--colors-gray-150, #eee);
      }
      .route-stop:last-child::before {
        display: none;
      }
      .stop-dot {
        width: 24px;
        height: 24px;
        border-radius: 50%;
        border: 2px solid var(--colors-brand-600);
        background: #fff;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 10px;
        font-family: var(--IBMPlexSansAR-SB);
        color: var(--colors-brand-600);
        flex-shrink: 0;
        margin-top: 2px;
      }
      .stop-name {
        font-family: var(--IBMPlexSansAR-R);
        font-size: 13px;
        color: var(--colors-gray-700);
        line-height: 1.4;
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
            label: ('tourism.title' | translate),
            route: ['/', lang, 'tourism'],
          },
          {
            label: ('tourism.guide' | translate),
            route: ['/', lang, 'tourism', 'guide'],
          },
          { label: guide()?.title ?? '...' },
        ]"
        [pageTitle]="guide()?.title ?? ''"
      />

      <!-- ── Hero ──────────────────────────────────────────────────────── -->
      @if (loading()) {
        <div class="gd-hero skel"></div>
      } @else if (guide()?.field_image) {
        <div class="gd-hero" style="cursor: zoom-in" (click)="lb.open(0)">
          <img
            class="gd-hero-img"
            [src]="guide()!.field_image!"
            [alt]="guide()!.title"
          />
          <div class="gd-hero-overlay"></div>
          <div class="gd-hero-info">
            <h1 class="gd-hero-title">{{ guide()!.title }}</h1>
            <div class="gd-hero-stats">
              @if (guide()!.views) {
                <span class="hero-stat">
                  <hugeicons-icon [icon]="EyeIcon" [size]="20" />
                  {{ guide()!.views | number }}
                </span>
              }
              @if (guide()!.rating) {
                <span class="hero-stat">
                  <hugeicons-icon [icon]="StarIcon" [size]="20" />
                  {{ guide()!.rating }}
                </span>
              }
              @if (guide()!.waypoints?.length) {
                <span class="hero-stat">
                  <hugeicons-icon [icon]="Route02Icon" [size]="20" />
                  {{ guide()!.waypoints!.length }}
                  {{ "guide.stops" | translate }}
                </span>
              }
            </div>
          </div>
        </div>
        <app-image-lightbox
          #lb
          [images]="[guide()!.field_image!]"
          [alt]="guide()!.title"
        />
      }

      <!-- ── Body ──────────────────────────────────────────────────────── -->
      @if (loading()) {
        <div class="gd-layout">
          <div style="display:flex;flex-direction:column;gap:20px">
            <div class="skel" style="height:80px;border-radius:10px"></div>
            <div class="skel" style="height:20px;border-radius:6px"></div>
            <div
              class="skel"
              style="height:20px;width:85%;border-radius:6px"
            ></div>
            <div
              class="skel"
              style="height:120px;border-radius:16px;margin-top:12px"
            ></div>
            <div class="skel" style="height:120px;border-radius:16px"></div>
          </div>
          <div style="display:flex;flex-direction:column;gap:16px">
            <div class="skel" style="height:200px;border-radius:16px"></div>
          </div>
        </div>
      } @else if (guide()) {
        <div class="gd-layout">
          <!-- MAIN -->
          <main class="gd-main">
            @if (guide()!.body) {
              <p class="gd-intro">{{ guide()!.body }}</p>
            }

            <!-- Waypoints -->
            @if (guide()!.waypoints?.length) {
              <div class="waypoints-section">
                <h2 class="section-title">
                  {{ "guide.itinerary" | translate }}
                </h2>
                <div class="wp-list">
                  @for (
                    wp of guide()!.waypoints!;
                    track wp.title;
                    let i = $index
                  ) {
                    <div class="wp-card">
                      <div class="wp-num">{{ i + 1 }}</div>
                      <div class="wp-content">
                        <h3 class="wp-title">{{ wp.title }}</h3>
                        @if (wp.address) {
                          <div class="wp-address">
                            <hugeicons-icon
                              [icon]="Location01Icon"
                              [size]="16"
                            />
                            <span>{{ wp.address }}</span>
                          </div>
                        }
                        @if (wp.summary) {
                          <p class="wp-summary">{{ wp.summary }}</p>
                        }
                        @if (wp.body) {
                          <button
                            class="wp-toggle-btn RCRC_primaryBTN"
                            [class.open]="expanded()[i]"
                            (click)="toggle(i)"
                          >
                            <span>{{
                              expanded()[i]
                                ? ("guide.collapse" | translate)
                                : ("guide.details" | translate)
                            }}</span>
                            <hugeicons-icon
                              [icon]="ArrowDown01Icon"
                              [size]="18"
                            />
                          </button>
                          @if (expanded()[i]) {
                            <div
                              class="wp-body"
                              [innerHTML]="wp.body | safeHtml"
                            ></div>
                            @if (wp.lat && wp.lon) {
                              <h3
                                class="section-heading"
                                style="font-size: 18px;
    color: var(--colors-gray-900, #111827);
    margin: 0 0 16px;"
                              >
                                {{ "events.location" | translate }}
                              </h3>
                              <iframe
                                class="wp-map-frame"
                                loading="lazy"
                                referrerpolicy="no-referrer-when-downgrade"
                                sandbox="allow-scripts allow-same-origin allow-popups"
                                title="Google Maps"
                                [src]="wpMapUrl(wp.lat, wp.lon)"
                              ></iframe>

                              <a
                                class="wp-map-link"
                                target="_blank"
                                rel="noopener"
                                [href]="
                                  'https://www.google.com/maps/search/?api=1&query=' +
                                  wp.lat +
                                  ',' +
                                  wp.lon
                                "
                              >
                                <hugeicons-icon
                                  [icon]="ArrowUpRight01Icon"
                                  [size]="16"
                                />
                                {{ "events.openInMaps" | translate }}
                              </a>
                            }
                          }
                        }
                      </div>
                    </div>
                  }
                </div>
              </div>
            }
          </main>

          <!-- SIDEBAR -->
          <aside class="gd-sidebar">
            <!-- Stats widget -->
            @if (guide()!.views || guide()!.rating || guide()!.likes) {
              <div class="sidebar-widget">
                <h4 class="widget-title">{{ "guide.stats" | translate }}</h4>
                <div class="stats-list">
                  @if (guide()!.rating) {
                    <div class="stat-row">
                      <div class="stat-icon">
                        <hugeicons-icon [icon]="StarIcon" [size]="20" />
                      </div>
                      <div>
                        <div class="stars">
                          @for (
                            s of starArray();
                            track $index;
                            let si = $index
                          ) {
                            <hugeicons-icon
                              [icon]="
                                si < guide()!.rating! ? StarHalfIcon : StarIcon
                              "
                              [size]="16"
                              class="star"
                              [class.filled]="si < guide()!.rating!"
                            />
                          }
                        </div>
                        <div class="stat-lbl">
                          {{ "guide.rating" | translate }}
                        </div>
                      </div>
                    </div>
                  }
                  @if (guide()!.views) {
                    <div class="stat-row">
                      <div class="stat-icon">
                        <hugeicons-icon [icon]="EyeIcon" [size]="20" />
                      </div>
                      <div>
                        <div class="stat-value">
                          {{ guide()!.views | number }}
                        </div>
                        <div class="stat-lbl">
                          {{ "guide.views" | translate }}
                        </div>
                      </div>
                    </div>
                  }
                  @if (guide()!.likes) {
                    <div class="stat-row">
                      <div class="stat-icon">
                        <hugeicons-icon [icon]="FavouriteIcon" [size]="20" />
                      </div>
                      <div>
                        <div class="stat-value">{{ guide()!.likes }}</div>
                        <div class="stat-lbl">
                          {{ "guide.likes" | translate }}
                        </div>
                      </div>
                    </div>
                  }
                </div>
              </div>
            }

            <!-- Route overview widget -->
            @if (guide()!.waypoints?.length) {
              <div class="sidebar-widget">
                <h4 class="widget-title">{{ "guide.route" | translate }}</h4>
                <div class="route-list">
                  @for (
                    wp of guide()!.waypoints!;
                    track wp.title;
                    let i = $index
                  ) {
                    <div class="route-stop">
                      <div class="stop-dot">{{ i + 1 }}</div>
                      <span class="stop-name">{{ wp.title }}</span>
                    </div>
                  }
                </div>
              </div>
            }
          </aside>
        </div>
        <!-- /gd-layout -->
      } @else {
        <div class="gd-layout">
          <div class="gd-not-found">
            <hugeicons-icon [icon]="FileNotFoundIcon" [size]="48" />
            <p>{{ "article.notFound" | translate }}</p>
          </div>
        </div>
      }
    </div>
    <!-- /gd-page -->
  `,
})
export class GuideDetailComponent implements OnDestroy {
  id = input<string>("");

  readonly EyeIcon = EyeIcon;
  readonly StarIcon = StarIcon;
  readonly StarHalfIcon = StarHalfIcon;
  readonly Route02Icon = Route02Icon;
  readonly Location01Icon = Location01Icon;
  readonly ArrowDown01Icon = ArrowDown01Icon;
  readonly ArrowUpRight01Icon = ArrowUpRight01Icon;
  readonly FavouriteIcon = FavouriteIcon;
  readonly FileNotFoundIcon = FileNotFoundIcon;

  private guidesService = inject(GuidesService);
  private itemLink = inject(ItemLinkService);
  private loaderService = inject(LoaderService);
  private sanitizer = inject(DomSanitizer);

  private langService = inject(LangService);
  get lang(): string {
    return this.langService.lang();
  }

  guide = signal<Guide | null>(null);
  loading = signal(true);
  expanded = signal<boolean[]>([]);

  starArray = computed(() => new Array(5).fill(0));

  private destroy$ = new Subject<void>();

  constructor() {
    // Re-load when EITHER the guide id OR the language changes
    effect((onCleanup) => {
      const id = this.id();
      const lang = this.langService.lang(); // subscribe to lang
      if (!id) return;
      this.loading.set(true);
      this.guide.set(null);
      this.expanded.set([]);
      this.loaderService.show();
      const sub = this.guidesService
        .getGuideById(id, lang)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (g) => {
            this.guide.set(g);
            this.itemLink.show(id, g?.link);
            this.expanded.set(new Array(g.waypoints?.length ?? 0).fill(false));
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

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  wpMapUrl(lat: number, lon: number): SafeResourceUrl {
    const url = `https://www.google.com/maps?q=${lat},${lon}&hl=${this.lang}&z=15&output=embed`;
    return this.sanitizer.bypassSecurityTrustResourceUrl(url);
  }

  toggle(i: number): void {
    this.expanded.update((arr) => {
      const copy = [...arr];
      copy[i] = !copy[i];
      return copy;
    });
  }
}
