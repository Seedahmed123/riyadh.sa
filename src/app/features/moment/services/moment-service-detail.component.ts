/** @format */

import {
  Component,
  inject,
  signal,
  computed,
  effect,
  ChangeDetectionStrategy,
} from "@angular/core";
import { ActivatedRoute, RouterLink } from "@angular/router";
import { TranslatePipe } from "@ngx-translate/core";
import { DomSanitizer, SafeResourceUrl } from "@angular/platform-browser";
import { DirectoryService } from "../../../core/services/directory.service";
import { DirectoryItem } from "../../../core/models/directory.model";
import { BreadcrumbComponent } from "../../../shared/components/breadcrumb/breadcrumb.component";
import { LangService } from "../../../core/services/lang.service";
import {
  HugeiconsIconComponent,
  Building03Icon,
  ArrowRight01Icon,
  Tag01Icon,
  MapsLocation01Icon,
  CallIcon,
  Globe02Icon,
  Clock01Icon,
  ArrowUpRight01Icon,
} from "../../../shared/icons";

@Component({
  selector: "app-moment-service-detail",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    TranslatePipe,
    BreadcrumbComponent,
    HugeiconsIconComponent,
  ],
  styles: [
    `
      :host {
        display: block;
      }

      .detail-wrap {
        max-width: 900px;
        margin-inline: auto;
        padding-inline: var(--spacing-8xl, 80px);
        padding-block: var(--spacing-5xl, 40px);
      }
      @media (max-width: 768px) {
        .detail-wrap {
          padding-inline: var(--spacing-xl, 16px);
          padding-block: var(--spacing-3xl, 24px);
        }
      }

      /* ── Hero card ───────────────────────────────────────────────── */
      .hero-card {
        background: #fff;
        border: 1px solid var(--colors-gray-200);
        border-radius: var(--radius-2xl, 16px);
        overflow: hidden;
        margin-bottom: var(--spacing-4xl, 32px);
      }

      .hero-img {
        width: 100%;
        height: 280px;
        object-fit: cover;
        display: block;
      }
      .hero-img-ph {
        width: 100%;
        height: 280px;
        display: flex;
        align-items: center;
        justify-content: center;
        background: linear-gradient(
          135deg,
          var(--colors-brand-50),
          var(--colors-gray-100)
        );
        font-size: 72px;
        color: var(--colors-brand-200);
      }
      @media (max-width: 576px) {
        .hero-img,
        .hero-img-ph {
          height: 200px;
        }
      }

      .hero-body {
        padding: var(--spacing-4xl, 32px);
      }
      .hero-title {
        font-family: var(--IBMPlexSansAR-SB);
        font-size: clamp(22px, 3vw, 28px);
        font-weight: 700;
        color: var(--colors-title-Default);
        margin: 0 0 var(--spacing-xl, 16px);
        line-height: 1.4;
      }
      .hero-tags {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-bottom: var(--spacing-xl, 16px);
      }
      .tag-pill {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 4px 14px;
        border-radius: 9999px;
        background: var(--colors-brand-50);
        border: 1px solid var(--colors-brand-200);
        color: var(--colors-brand-700);
        font-family: var(--IBMPlexSansAR-M);
        font-size: 12px;
      }
      .tag-pill i {
        font-size: 12px;
      }

      /* ── Info grid ───────────────────────────────────────────────── */
      .info-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
        gap: var(--spacing-xl, 16px);
        margin-bottom: var(--spacing-4xl, 32px);
      }
      .info-card {
        display: flex;
        align-items: flex-start;
        gap: var(--spacing-lg, 12px);
        background: #fff;
        border: 1px solid var(--colors-gray-200);
        border-radius: var(--radius-xl, 12px);
        padding: var(--spacing-3xl, 24px);
      }
      .info-icon {
        width: 44px;
        height: 44px;
        flex-shrink: 0;
        border-radius: var(--radius-lg, 4px);
        background: var(--colors-brand-50);
        border: 1px solid var(--colors-brand-100);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 20px;
        color: var(--colors-brand-600);
      }
      .info-content {
        flex: 1;
        min-width: 0;
      }
      .info-label {
        font-family: var(--IBMPlexSansAR-R);
        font-size: 12px;
        color: var(--colors-gray-400);
        margin-bottom: 4px;
      }
      .info-value {
        font-family: var(--IBMPlexSansAR-M);
        font-size: var(--Text-smF, 14px);
        color: var(--colors-gray-900);
        word-break: break-word;
      }
      .info-link {
        color: var(--colors-brand-600);
        text-decoration: none;
      }
      .info-link:hover {
        color: var(--colors-brand-700);
        text-decoration: underline;
      }

      /* ── Action buttons ──────────────────────────────────────────── */
      .action-row {
        display: flex;
        gap: var(--spacing-lg, 12px);
        flex-wrap: wrap;
        margin-bottom: var(--spacing-4xl, 32px);
      }
      .action-btn {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 12px 24px;
        border-radius: var(--radius-xl, 12px);
        font-family: var(--IBMPlexSansAR-M);
        font-size: var(--Text-smF, 14px);
        font-weight: 500;
        text-decoration: none;
        cursor: pointer;
        transition:
          background 0.2s,
          color 0.2s,
          border-color 0.2s;
      }
      .action-btn-primary {
        background: var(--colors-brand-600);
        color: #fff;
        border: none;
      }
      .action-btn-primary:hover {
        background: var(--colors-brand-700);
        color: #fff;
      }
      .action-btn-outline {
        background: transparent;
        color: var(--colors-brand-600);
        border: 1.5px solid var(--colors-brand-600);
      }
      .action-btn-outline:hover {
        background: var(--colors-brand-600);
        color: #fff;
      }

      /* ── Map ─────────────────────────────────────────────────────── */
      .map-section {
        background: #fff;
        border: 1px solid var(--colors-gray-200);
        border-radius: var(--radius-2xl, 16px);
        overflow: hidden;
        margin-bottom: var(--spacing-4xl, 32px);
      }
      .map-section-header {
        padding: var(--spacing-xl, 16px) var(--spacing-3xl, 24px);
        border-bottom: 1px solid var(--colors-gray-100);
        display: flex;
        align-items: center;
        gap: 10px;
        font-family: var(--IBMPlexSansAR-SB);
        font-size: var(--Text-mdF, 16px);
        font-weight: 600;
        color: var(--colors-title-Default);
      }
      .map-section-header i {
        color: var(--colors-brand-600);
        font-size: 18px;
      }
      .map-frame {
        width: 100%;
        height: 380px;
        border: none;
        display: block;
      }
      .map-open-link {
        display: flex;
        align-items: center;
        gap: 6px;
        padding: var(--spacing-lg, 12px) var(--spacing-3xl, 24px);
        font-family: var(--IBMPlexSansAR-M);
        font-size: var(--Text-smF, 14px);
        color: var(--colors-brand-600);
        text-decoration: none;
        border-top: 1px solid var(--colors-gray-100);
        transition: background 0.15s;
      }
      .map-open-link:hover {
        background: var(--colors-brand-25, #f7fdf9);
        color: var(--colors-brand-700);
      }
      .map-open-link i {
        font-size: 14px;
      }

      /* ── Back link ───────────────────────────────────────────────── */
      .back-link {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        margin-bottom: var(--spacing-3xl, 24px);
        color: var(--colors-gray-600);
        font-family: var(--IBMPlexSansAR-M);
        font-size: var(--Text-smF, 14px);
        text-decoration: none;
        transition: color 0.15s;
      }
      .back-link:hover {
        color: var(--colors-brand-600);
      }
      [dir="ltr"] .back-link i {
        transform: scaleX(-1);
      }

      /* ── Skeleton ────────────────────────────────────────────────── */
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

      /* ── Not found ───────────────────────────────────────────────── */
      .not-found {
        text-align: center;
        padding: 80px 20px;
        color: var(--colors-gray-400);
      }
      .not-found i {
        font-size: 64px;
        display: block;
        margin-bottom: 16px;
        color: var(--colors-gray-300);
      }
      .not-found p {
        font-family: var(--IBMPlexSansAR-R);
        font-size: var(--Text-mdF, 16px);
      }
    `,
  ],
  template: `
    <app-breadcrumb
      [items]="[
        { label: ('navbar.home' | translate), route: ['/', lang] },
        { label: ('moment.title' | translate), route: ['/', lang, 'moment'] },
        {
          label: ('moment.services' | translate),
          route: ['/', lang, 'moment', 'services'],
        },
        { label: item()?.title ?? '' },
      ]"
      [pageTitle]="item()?.title ?? ''"
    />

    <div class="detail-wrap">
      <!-- Skeleton -->
      @if (loading()) {
        <div class="hero-card">
          <div class="skel" style="height:280px"></div>
          <div style="padding:32px;display:flex;flex-direction:column;gap:16px">
            <div
              class="skel"
              style="height:28px;width:60%;border-radius:8px"
            ></div>
            <div
              class="skel"
              style="height:14px;width:40%;border-radius:9999px"
            ></div>
          </div>
        </div>
        <div
          style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px;margin-bottom:32px"
        >
          @for (n of [1, 2, 3]; track n) {
            <div class="skel" style="height:90px;border-radius:12px"></div>
          }
        </div>

        <!-- Not found -->
      } @else if (!item()) {
        <div class="not-found">
          <hugeicons-icon [icon]="Building03Icon" [size]="48" />
          <p>{{ "common.error" | translate }}</p>
          <a class="back-link" [routerLink]="['/', lang, 'moment', 'services']">
            <hugeicons-icon [icon]="ArrowRight01Icon" [size]="18" />
            {{ "common.back" | translate }}
          </a>
        </div>
      } @else {
        <!-- Back link -->
        <a class="back-link" [routerLink]="['/', lang, 'moment', 'services']">
          <hugeicons-icon [icon]="ArrowRight01Icon" [size]="18" />
          {{ "common.back" | translate }}
        </a>

        <!-- Hero card -->
        <div class="hero-card">
          @if (item()!.image) {
            <img
              class="hero-img"
              [src]="item()!.image"
              [alt]="item()!.title"
              loading="lazy"
            />
          } @else {
            <div class="hero-img-ph">
              <hugeicons-icon [icon]="Building03Icon" [size]="48" />
            </div>
          }
          <div class="hero-body">
            <h1 class="hero-title">{{ item()!.title }}</h1>
            @if (item()!.tags.length) {
              <div class="hero-tags">
                @for (tag of item()!.tags; track tag.tid) {
                  <span class="tag-pill">
                    <hugeicons-icon [icon]="Tag01Icon" [size]="16" />
                    {{ tag.name }}
                  </span>
                }
              </div>
            }
          </div>
        </div>

        <!-- Info grid -->
        <div class="info-grid">
          @if (item()!.address) {
            <div class="info-card">
              <div class="info-icon">
                <hugeicons-icon [icon]="MapsLocation01Icon" [size]="16" />
              </div>
              <div class="info-content">
                <div class="info-label">{{ "moment.address" | translate }}</div>
                <div class="info-value">{{ item()!.address }}</div>
              </div>
            </div>
          }
          @if (item()!.phone) {
            <div class="info-card">
              <div class="info-icon">
                <hugeicons-icon [icon]="CallIcon" [size]="16" />
              </div>
              <div class="info-content">
                <div class="info-label">{{ "moment.phone" | translate }}</div>
                <div class="info-value">
                  <a class="info-link" [href]="'tel:' + item()!.phone">{{
                    item()!.phone
                  }}</a>
                </div>
              </div>
            </div>
          }
          @if (item()!.website) {
            <div class="info-card">
              <div class="info-icon">
                <hugeicons-icon [icon]="Globe02Icon" [size]="16" />
              </div>
              <div class="info-content">
                <div class="info-label">{{ "common.website" | translate }}</div>
                <div class="info-value">
                  <a
                    class="info-link"
                    [href]="item()!.website!"
                    target="_blank"
                    rel="noopener"
                  >
                    {{ item()!.website }}
                  </a>
                </div>
              </div>
            </div>
          }
          @if (item()!.workHours) {
            <div class="info-card">
              <div class="info-icon">
                <hugeicons-icon [icon]="Clock01Icon" [size]="16" />
              </div>
              <div class="info-content">
                <div class="info-label">
                  {{ "moment.workHours" | translate }}
                </div>
                <div class="info-value">{{ item()!.workHours }}</div>
              </div>
            </div>
          }
        </div>

        <!-- Action buttons -->
        @if (item()!.phone || item()!.website) {
          <div class="action-row">
            @if (item()!.phone) {
              <a
                class="action-btn action-btn-primary"
                [href]="'tel:' + item()!.phone"
              >
                <hugeicons-icon [icon]="CallIcon" [size]="16" />
                {{ "common.call" | translate }}
              </a>
            }
            @if (item()!.website) {
              <a
                class="action-btn action-btn-outline"
                [href]="item()!.website!"
                target="_blank"
                rel="noopener"
              >
                <hugeicons-icon [icon]="Globe02Icon" [size]="16" />
                {{ "common.website" | translate }}
              </a>
            }
          </div>
        }

        <!-- Map -->
        @if (mapUrl()) {
          <div class="map-section">
            <div class="map-section-header">
              <hugeicons-icon [icon]="MapsLocation01Icon" [size]="16" />
              {{ "project.location" | translate }}
            </div>
            <iframe
              class="map-frame"
              loading="lazy"
              referrerpolicy="no-referrer-when-downgrade"
              sandbox="allow-scripts allow-same-origin allow-popups"
              title="Google Maps"
              [src]="mapUrl()!"
            ></iframe>
            <a
              class="map-open-link"
              target="_blank"
              rel="noopener"
              [href]="
                'https://www.google.com/maps/search/?api=1&query=' +
                item()!.lat +
                ',' +
                item()!.lon
              "
            >
              <hugeicons-icon [icon]="ArrowUpRight01Icon" [size]="16" />
              {{ "events.openInMaps" | translate }}
            </a>
          </div>
        }
      }
    </div>
  `,
})
export class MomentServiceDetailComponent {
  readonly Building03Icon = Building03Icon;
  readonly ArrowRight01Icon = ArrowRight01Icon;
  readonly Tag01Icon = Tag01Icon;
  readonly MapsLocation01Icon = MapsLocation01Icon;
  readonly CallIcon = CallIcon;
  readonly Globe02Icon = Globe02Icon;
  readonly Clock01Icon = Clock01Icon;
  readonly ArrowUpRight01Icon = ArrowUpRight01Icon;

  private route = inject(ActivatedRoute);
  private dirService = inject(DirectoryService);
  private sanitizer = inject(DomSanitizer);
  private langService = inject(LangService);

  get lang(): string {
    return this.langService.lang();
  }

  loading = signal(true);
  item = signal<DirectoryItem | null>(null);

  mapUrl = computed<SafeResourceUrl | null>(() => {
    const s = this.item();
    if (!s || !s.lat || !s.lon) return null;
    const url = `https://www.google.com/maps?q=${s.lat},${s.lon}&hl=${this.lang}&z=15&output=embed`;
    return this.sanitizer.bypassSecurityTrustResourceUrl(url);
  });

  constructor() {
    effect((onCleanup) => {
      const id = this.route.snapshot.paramMap.get("id") ?? "";
      const lang = this.langService.lang();
      this.loading.set(true);
      const sub = this.dirService.getServices().subscribe({
        next: (items) => {
          this.item.set(items.find((i) => i.id === id || (!!i.link && i.link === id)) ?? null);
          this.loading.set(false);
        },
        error: () => {
          this.item.set(null);
          this.loading.set(false);
        },
      });
      onCleanup(() => sub.unsubscribe());
    });
  }
}
