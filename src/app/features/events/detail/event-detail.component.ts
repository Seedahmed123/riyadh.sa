/** @format */

import {
  Component,
  inject,
  signal,
  effect,
  input,
  computed,
} from "@angular/core";
import { DecimalPipe } from "@angular/common";
import { AppDatePipe } from "../../../shared/pipes/app-date.pipe";
import { DomSanitizer, SafeResourceUrl } from "@angular/platform-browser";
import { TranslatePipe, TranslateService } from "@ngx-translate/core";
import { EventsService } from "../../../core/services/events.service";
import { NewsService } from "../../../core/services/news.service";
import { MetaService } from "../../../core/services/meta.service";
import { EventItem } from "../../../core/models/event.model";
import { SafeHtmlPipe } from "../../../shared/pipes/safe-html.pipe";
import { BreadcrumbComponent } from "../../../shared/components/breadcrumb/breadcrumb.component";
import { FeedbackBarComponent } from "../../../shared/components/feedback-bar/feedback-bar.component";
import { CommentsComponent } from "../../../shared/components/comments/comments.component";
import { NewsCardComponent } from "../../../shared/components/news-card/news-card.component";
import { LangService } from "../../../core/services/lang.service";
import {
  HugeiconsIconComponent,
  Calendar03Icon,
  Location01Icon,
  ViewIcon,
  PrinterIcon,
  Share08Icon,
  MoneyBag02Icon,
  Building04Icon,
  Tag01Icon,
  ArrowUpRight01Icon,
  NewTwitterIcon,
  Facebook02Icon,
  Linkedin02Icon,
  WhatsappIcon,
} from "../../../shared/icons";
import { LastUpdatedComponent } from "../../../shared/components/last-updated/last-updated.component";
import { ImageLightboxComponent } from "../../../shared/components/image-lightbox/image-lightbox.component";
import { ItemLinkService } from "../../../core/services/item-link.service";

/**
 * Full event detail page — mirrors the article page in look-and-feel and
 * adds event-specific sections:
 *   - Hero image + title + meta (date / location / category / views)
 *   - Event-info card (dates, location, price, organizer, tags)
 *   - Body HTML
 *   - Map embed when geo coordinates are present
 *   - Share row (X / Facebook / LinkedIn / WhatsApp)
 *   - Related events strip
 *   - Comments list + form (form gated behind auth)
 *   - Feedback bar at the bottom
 */
@Component({
  selector: "app-event-detail",
  standalone: true,
  imports: [
    TranslatePipe,
    AppDatePipe,
    DecimalPipe,
    SafeHtmlPipe,
    BreadcrumbComponent,
    FeedbackBarComponent,
    CommentsComponent,
    HugeiconsIconComponent,
    NewsCardComponent,
    LastUpdatedComponent,
    ImageLightboxComponent,
  ],
  styles: [
    `
      /* ── Page layout — mirrors article ───────────────────────── */
      .article-page {
        background: var(--colors-white, #fff);
        min-height: 60vh;
      }
      .article-layout {
        display: grid;
        grid-template-columns: 1fr;
        gap: var(--spacing-5xl, 40px);
        align-items: flex-start;
        max-width: var(--dga-container-max, 1280px);
        margin-inline: auto;
        padding-block: var(--spacing-5xl, 40px);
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
      .article-main {
        min-width: 0;
      }

      /* Hero image */
      .article-img-wrap {
        position: relative;
        border-radius: var(--radius-2xl, 16px);
        overflow: hidden;
        margin-bottom: var(--spacing-4xl, 32px);
        background: var(--colors-gray-100, #f3f4f6);
      }
      .article-img {
        width: 100%;
        max-height: 460px;
        object-fit: contain;
        display: block;
        transition: transform 0.4s ease;
      }
      .article-img-wrap:hover .article-img {
        transform: scale(1.02);
      }

      /* Title */
      .article-title {
        font-family: var(--IBMPlexSansAR-B);
        font-size: clamp(22px, 3vw, 36px);
        font-weight: 700;
        color: var(--colors-title-Default, #161616);
        line-height: 1.4;
        margin: 0 0 var(--spacing-3xl, 24px);
      }

      /* Meta row */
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
        font-size: 12px;
        font-weight: 700;
        font-family: var(--IBMPlexSansAR-SB);
        border: 1px solid var(--colors-brand-200, #b8eacb);
      }
      .article-meta-item {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        font-size: 13px;
        color: var(--colors-gray-500, #6b7280);
        font-family: var(--IBMPlexSansAR-R);
      }
      .article-meta-item i {
        font-size: 15px;
        color: var(--colors-brand-500, #28a86a);
      }
      .article-meta-actions {
        margin-inline-start: auto;
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .article-action-btn {
        width: 36px;
        height: 36px;
        border: 1px solid var(--colors-gray-200);
        border-radius: 4px;
        background: #fff;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        color: var(--colors-gray-500);
        font-size: 16px;
        cursor: pointer;
        text-decoration: none;
        transition: all 0.15s;
      }
      .article-action-btn:hover {
        background: var(--colors-brand-600);
        border-color: var(--colors-brand-600);
        color: #fff;
      }

      /* Lead summary */
      .event-lead {
        font-family: var(--IBMPlexSansAR-R);
        font-size: var(--Text-lgF, 18px);
        line-height: 1.8;
        color: var(--colors-gray-600);
        margin: 0 0 var(--spacing-4xl, 32px);
        padding: 16px 24px;
        border-inline-start: 4px solid var(--colors-brand-600);
        background: var(--colors-brand-50);
        border-radius: 0 12px 12px 0;
      }

      /* Body */
      /* Pictures inside the body come from [innerHTML], so only a ::ng-deep rule reaches them.
         Every picture gets the rounded corners the editor gives a picture it inserts — whether
         or not the picture still carries that inline style (the editor drops it when a picture
         is resized). */
      :host ::ng-deep .article-body img {
        border-radius: 8px;
      }

      .article-body {
        font-family: var(--IBMPlexSansAR-R);
        font-size: 16px;
        line-height: 2;
        color: var(--colors-gray-700, #374151);
        margin-bottom: var(--spacing-5xl, 40px);
        min-width: 0;
        max-width: 100%;
        overflow-wrap: anywhere;
        word-break: break-word;
      }
      .article-body p {
        margin-bottom: 24px;
      }
      .article-body h2 {
        font-family: var(--IBMPlexSansAR-SB);
        font-size: 20px;
        margin: 32px 0 16px;
      }
      .article-body h3 {
        font-family: var(--IBMPlexSansAR-SB);
        font-size: 18px;
        margin: 32px 0 16px;
      }
      .article-body a {
        color: var(--colors-brand-600);
      }
      /* CMS-injected "سجل الآن / Register Now" link, styled as a primary button.
         ::ng-deep is required because this anchor comes from [innerHTML] and is
         not reached by this component's emulated-encapsulation styles. Mirrors
         the global .RCRC_primaryBTN. */
      :host ::ng-deep .article-body a.register-btn {
        display: inline-flex !important;
        height: 40px !important;
        min-height: 40px !important;
        max-height: 40px !important;
        padding: var(--spacing-md) var(--spacing-xl) !important;
        justify-content: center !important;
        align-items: center !important;
        gap: var(--spacing-xs) !important;
        border-radius: var(--spacing-xs) !important;
        background: var(--colors-brand-600) !important;
        width: fit-content !important;
        min-width: fit-content !important;
        border: 0 !important;
        color: var(--colors-white) !important;
        font-family: var(--IBMPlexSansAR-M) !important;
        font-size: var(--Text-mdF) !important;
        font-style: normal !important;
        font-weight: 500 !important;
        line-height: var(--Text-mdL) !important;
        text-decoration: none !important;
        cursor: pointer !important;
        margin: 0 !important;
      }
      :host ::ng-deep .article-body a.register-btn:hover {
        background-color: var(--colors-brand-700) !important;
        color: var(--colors-white) !important;
        text-decoration: none !important;
      }
      :host ::ng-deep .article-body a.register-btn:active {
        background-color: var(--colors-brand-900) !important;
      }
      :host ::ng-deep .article-body a.register-btn:focus {
        border: 1px solid var(--colors-white) !important;
        outline: 2px solid var(--colors-gray-950) !important;
      }
      .article-body ul {
        padding-inline-start: 24px;
        margin-bottom: 24px;
      }
      .article-body li {
        margin-bottom: 8px;
      }

      /* ── Event info card ───────────────────────────────────── */
      .info-card {
        /* border: 1px solid var(--colors-gray-200, #e5e7eb); */
        /* border-radius: 16px; */
        padding: 24px 0;
        /* background: var(--colors-gray-50, #f9fafb); */
        margin-bottom: var(--spacing-4xl, 32px);
      }
      .info-card-title {
        font-family: var(--IBMPlexSansAR-SB);
        font-size: 16px;
        color: var(--colors-gray-900, #111827);
        margin: 0 0 16px;
      }
      .info-grid {
        display: flex;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 16px 24px;
      }
      @media (max-width: 600px) {
        .info-grid {
          flex-direction: column;
        }
      }
      .info-row {
        display: flex;
        gap: 12px;
        align-items: flex-start;
      }
      .info-icon {
        flex-shrink: 0;
        width: 36px;
        height: 36px;
        border-radius: 4px;
        background: #fff;
        border: 1px solid var(--colors-gray-200);
        display: flex;
        align-items: center;
        justify-content: center;
        color: var(--colors-brand-600);
        font-size: 16px;
      }
      .info-text {
        display: flex;
        flex-direction: column;
        gap: 2px;
        min-width: 0;
      }
      .info-label {
        font-family: var(--IBMPlexSansAR-M);
        font-size: 11px;
        color: var(--colors-gray-500);
        text-transform: uppercase;
        letter-spacing: 0.04em;
      }
      .info-value {
        font-family: var(--IBMPlexSansAR-R);
        font-size: 14px;
        color: var(--colors-gray-800, #1f2937);
        line-height: 1.5;
        word-break: break-word;
      }
      .tag-chip {
        display: inline-block;
        padding: 2px 10px;
        background: #fff;
        border: 1px solid var(--colors-gray-200);
        border-radius: 4px;
        font-size: 12px;
        color: var(--colors-gray-600);
        margin: 0px 4px 0px 0;
      }

      /* ── Map ────────────────────────────────────────────────── */
      .map-section {
        margin-bottom: var(--spacing-4xl, 32px);
      }
      .section-heading {
        font-family: var(--IBMPlexSansAR-SB);
        font-size: 18px;
        color: var(--colors-gray-900, #111827);
        margin: 0 0 16px;
      }
      .map-frame {
        width: 100%;
        height: 360px;
        border: 0;
        border-radius: 16px;
        display: block;
      }
      .map-link {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        margin-top: 10px;
        font-family: var(--IBMPlexSansAR-M);
        font-size: 13px;
        color: var(--colors-brand-600);
        text-decoration: none;
      }
      .map-link:hover {
        text-decoration: underline;
      }

      /* ── Share row ─────────────────────────────────────────── */
      .article-share {
        display: flex;
        align-items: center;
        gap: var(--spacing-xl, 16px);
        padding-block: var(--spacing-3xl, 24px);
        border-top: 1px solid var(--colors-gray-200);
        border-bottom: 1px solid var(--colors-gray-200);
        margin-bottom: var(--spacing-4xl, 32px);
        flex-wrap: wrap;
      }
      .share-label {
        font-family: var(--IBMPlexSansAR-SB);
        font-size: 14px;
        color: var(--colors-gray-600);
      }
      .share-btns {
        display: flex;
        gap: 8px;
      }
      .share-btn {
        width: 36px;
        height: 36px;
        border: 1px solid var(--colors-gray-300);
        border-radius: 4px;
        background: #fff;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        color: var(--colors-gray-600);
        font-size: 16px;
        text-decoration: none;
        transition: all 0.15s;
      }
      .share-btn:hover {
        background: var(--colors-brand-600);
        border-color: var(--colors-brand-600);
        color: #fff;
      }

      /* ── Related events — 4 in a row on desktop ────────────── */
      .related-section {
        margin-bottom: var(--spacing-4xl, 32px);
      }
      .related-grid {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 16px;
      }
      @media (max-width: 1100px) {
        .related-grid {
          grid-template-columns: repeat(3, 1fr);
        }
      }
      @media (max-width: 800px) {
        .related-grid {
          grid-template-columns: repeat(2, 1fr);
        }
      }
      @media (max-width: 500px) {
        .related-grid {
          grid-template-columns: 1fr;
        }
      }

      .last-updated-row {
        max-width: var(--dga-container-max, 1280px);
        margin-inline: auto;
      }

      /* Loading skeleton */
      .sk-block {
        border-radius: 12px;
        background: linear-gradient(
          90deg,
          var(--colors-gray-100) 25%,
          var(--colors-gray-50) 50%,
          var(--colors-gray-100) 75%
        );
        background-size: 400% 100%;
        animation: sk-shimmer 1.4s ease infinite;
      }
      .sk-hero {
        height: 360px;
        margin-bottom: 32px;
      }
      .sk-line {
        height: 14px;
        border-radius: 6px;
        margin-bottom: 14px;
      }
      .sk-line.w70 {
        width: 70%;
      }
      .sk-line.w90 {
        width: 90%;
      }
      .sk-line.w50 {
        width: 50%;
      }
      @keyframes sk-shimmer {
        0% {
          background-position: 100% 0;
        }
        100% {
          background-position: -100% 0;
        }
      }

      .empty-state {
        padding: 80px 24px;
        text-align: center;
        color: var(--colors-gray-500);
      }
    `,
  ],
  template: `
    <app-breadcrumb [items]="breadcrumbs()" />

    <div class="article-page">
      <div class="article-layout">
        <main class="article-main">
          @if (loading()) {
            <div class="sk-block sk-hero"></div>
            <div class="sk-block sk-line w50"></div>
            <div class="sk-block sk-line w90"></div>
            <div class="sk-block sk-line w70"></div>
            <div class="sk-block sk-line w90"></div>
            <div class="sk-block sk-line w70"></div>
          } @else if (event()) {
            <!-- Hero -->
            @if (event()!.field_image) {
              <div class="article-img-wrap">
                <img
                  class="article-img"
                  [src]="event()!.field_image"
                  [alt]="event()!.title"
                  style="cursor: zoom-in"
                  (click)="lb.open(0)"
                />
              </div>
              <app-image-lightbox
                #lb
                [images]="[event()!.field_image!]"
                [alt]="event()!.title"
              />
            }

            <!-- Title -->
            <h1 class="article-title">{{ event()!.title }}</h1>

            <!-- Meta row (date, location, views, share/print) -->
            <div class="article-meta">
              <!-- @if (event()!.category) {
                <span class="article-cat-badge">{{ event()!.category }}</span>
              } -->
              @if (event()!.field_date) {
                <span class="article-meta-item">
                  <hugeicons-icon [icon]="Calendar03Icon" [size]="16" />
                  {{ event()!.field_date | appDate: "both" }}
                  @if (event()!.field_date_end) {
                    – {{ event()!.field_date_end | appDate: "both" }}
                  }
                </span>
              }
              @if (event()!.location) {
                <span class="article-meta-item">
                  <hugeicons-icon [icon]="Location01Icon" [size]="16" />
                  {{ event()!.location }}
                </span>
              }
              @if (event()!.views_count) {
                <span class="article-meta-item">
                  <hugeicons-icon [icon]="ViewIcon" [size]="16" />
                  {{ event()!.views_count | number }}
                </span>
              }

              <div class="article-meta-actions">
                <button
                  type="button"
                  class="article-action-btn"
                  (click)="print()"
                  [title]="'action.print' | translate"
                >
                  <hugeicons-icon [icon]="PrinterIcon" [size]="20" />
                </button>
                <!-- <button
                  type="button"
                  class="article-action-btn"
                  (click)="shareNative()"
                  [title]="'action.share' | translate"
                >
                  <hugeicons-icon [icon]="Share08Icon" [size]="20" />
                </button> -->
              </div>
            </div>

            <!-- Lead summary -->
            @if (event()!.body_summary) {
              <p class="event-lead">{{ event()!.body_summary }}</p>
            }

            <!-- Event info card -->
            @if (hasInfo()) {
              <section class="info-card">
                <h3 class="info-card-title">{{ "events.info" | translate }}</h3>
                <div class="info-grid">
                  @if (event()!.field_date) {
                    <div class="info-row">
                      <div class="info-icon">
                        <hugeicons-icon [icon]="Calendar03Icon" [size]="16" />
                      </div>
                      <div class="info-text">
                        <span class="info-label">{{
                          "events.startDate" | translate
                        }}</span>
                        <span class="info-value">{{
                          event()!.field_date | appDate: "both"
                        }}</span>
                      </div>
                    </div>
                  }
                  @if (event()!.field_date_end) {
                    <div class="info-row">
                      <div class="info-icon">
                        <hugeicons-icon [icon]="Calendar03Icon" [size]="16" />
                      </div>
                      <div class="info-text">
                        <span class="info-label">{{
                          "events.endDate" | translate
                        }}</span>
                        <span class="info-value">{{
                          event()!.field_date_end | appDate: "both"
                        }}</span>
                      </div>
                    </div>
                  }
                  @if (event()!.field_date && event()!.field_date_end) {
                    <div class="info-row">
                      <div class="info-icon">
                        <hugeicons-icon [icon]="Calendar03Icon" [size]="16" />
                      </div>
                      <div class="info-text">
                        <span class="info-label">{{
                          "events.dateRange" | translate
                        }}</span>
                        <span class="info-value">
                          {{ event()!.field_date | appDate: "both" }} –
                          {{ event()!.field_date_end | appDate: "both" }}
                        </span>
                      </div>
                    </div>
                  }
                  @if (event()!.location) {
                    <div class="info-row">
                      <div class="info-icon">
                        <hugeicons-icon [icon]="Location01Icon" [size]="16" />
                      </div>
                      <div class="info-text">
                        <span class="info-label">{{
                          "events.location" | translate
                        }}</span>
                        <span class="info-value">{{ event()!.location }}</span>
                      </div>
                    </div>
                  }
                  @if (event()!.price) {
                    <div class="info-row">
                      <div class="info-icon">
                        <hugeicons-icon [icon]="MoneyBag02Icon" [size]="16" />
                      </div>
                      <div class="info-text">
                        <span class="info-label">{{
                          "events.price" | translate
                        }}</span>
                        <span class="info-value">{{ event()!.price }}</span>
                      </div>
                    </div>
                  }
                  @if (event()!.organizer) {
                    <div class="info-row">
                      <div class="info-icon">
                        <hugeicons-icon [icon]="Building04Icon" [size]="16" />
                      </div>
                      <div class="info-text">
                        <span class="info-label">{{
                          "events.organizer" | translate
                        }}</span>
                        <span class="info-value">{{ event()!.organizer }}</span>
                      </div>
                    </div>
                  }
                  @if (event()!.tags?.length) {
                    <div class="info-row" style="grid-column: 1 / -1">
                      <div class="info-icon">
                        <hugeicons-icon [icon]="Tag01Icon" [size]="16" />
                      </div>
                      <div class="info-text">
                        <span class="info-label">{{
                          "events.tags" | translate
                        }}</span>
                        <span class="info-value">
                          @for (tag of event()!.tags!; track tag) {
                            <span class="tag-chip">{{ tag }}</span>
                          }
                        </span>
                      </div>
                    </div>
                  }
                </div>
              </section>
            }

            <!-- Body -->
            @if (event()!.body) {
              <div
                class="article-body"
                [innerHTML]="processedBody() | safeHtml"
              ></div>
            }

            <!-- Map -->
            @if (event()!.lat && event()!.lng && mapUrl()) {
              <section class="map-section">
                <h3 class="section-heading">
                  {{ "events.location" | translate }}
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
                    event()!.lat +
                    ',' +
                    event()!.lng
                  "
                >
                  <hugeicons-icon [icon]="ArrowUpRight01Icon" [size]="16" />
                  {{ "events.openInMaps" | translate }}
                </a>
              </section>
            }

            <!-- Share row -->
            <div class="article-share">
              <span class="share-label">{{ "action.share" | translate }}</span>
              <div class="share-btns">
                <a
                  class="share-btn"
                  target="_blank"
                  rel="noopener"
                  [href]="shareUrl('twitter')"
                  [title]="'share.twitter' | translate"
                  ><hugeicons-icon [icon]="NewTwitterIcon" [size]="18"
                /></a>
                <a
                  class="share-btn"
                  target="_blank"
                  rel="noopener"
                  [href]="shareUrl('facebook')"
                  [title]="'share.facebook' | translate"
                  ><hugeicons-icon [icon]="Facebook02Icon" [size]="18"
                /></a>
                <a
                  class="share-btn"
                  target="_blank"
                  rel="noopener"
                  [href]="shareUrl('linkedin')"
                  [title]="'share.linkedin' | translate"
                  ><hugeicons-icon [icon]="Linkedin02Icon" [size]="18"
                /></a>
                <a
                  class="share-btn"
                  target="_blank"
                  rel="noopener"
                  [href]="shareUrl('whatsapp')"
                  [title]="'share.whatsapp' | translate"
                  ><hugeicons-icon [icon]="WhatsappIcon" [size]="18"
                /></a>
              </div>
            </div>

            <!-- Related events -->
            @if (related().length > 0) {
              <section class="related-section">
                <h3 class="section-heading">
                  {{ "events.related" | translate }}
                </h3>
                <div class="related-grid">
                  @for (item of related(); track item.nid) {
                    <app-news-card
                      [title]="item.title"
                      [imageUrl]="
                        item.field_image || 'assets/images/default-img.png'
                      "
                      [date]="
                        item.field_date
                          ? (item.field_date | appDate: 'both')
                          : ''
                      "
                      [actionRoute]="['/', lang, 'events', item.link || item.nid]"
                    />
                  }
                </div>
              </section>
            }

            <!-- Comments -->
            <app-comments [nid]="event()!.nid" />
          } @else {
            <div class="empty-state">{{ "search.noResults" | translate }}</div>
          }
        </main>
      </div>
    </div>

    <!-- Feedback bar — sits between event content and footer. -->
    <!-- @if (event()) {
      <div class="last-updated-row">
        <app-last-updated />
      </div>
      <app-feedback-bar
        [likes]="event()!.likes ?? null"
        [views]="event()!.views_count ?? null"
      />
    } -->
  `,
})
export class EventDetailComponent {
  readonly Calendar03Icon = Calendar03Icon;
  readonly Location01Icon = Location01Icon;
  readonly ViewIcon = ViewIcon;
  readonly PrinterIcon = PrinterIcon;
  readonly Share08Icon = Share08Icon;
  readonly MoneyBag02Icon = MoneyBag02Icon;
  readonly Building04Icon = Building04Icon;
  readonly Tag01Icon = Tag01Icon;
  readonly ArrowUpRight01Icon = ArrowUpRight01Icon;
  readonly NewTwitterIcon = NewTwitterIcon;
  readonly Facebook02Icon = Facebook02Icon;
  readonly Linkedin02Icon = Linkedin02Icon;
  readonly WhatsappIcon = WhatsappIcon;

  id = input<string>("");

  private eventsService = inject(EventsService);
  private itemLink = inject(ItemLinkService);
  private newsService = inject(NewsService); // reused for /api/Comments + view increment
  private metaService = inject(MetaService);
  private translateService = inject(TranslateService);
  private sanitizer = inject(DomSanitizer);

  private langService = inject(LangService);
  get lang(): string {
    return this.langService.lang();
  }

  event = signal<EventItem | null>(null);
  loading = signal<boolean>(true);

  related = signal<EventItem[]>([]);

  breadcrumbs = signal<{ label: string; route?: string[] }[]>([
    {
      label: this.translateService.instant("navbar.home"),
      route: ["/", this.lang],
    },
    {
      label: this.translateService.instant("events.title"),
      route: ["/", this.lang, "events"],
    },
    { label: "" },
  ]);

  /** True when the info card has at least one populated field. */
  hasInfo = computed(() => {
    const e = this.event();
    if (!e) return false;
    return !!(
      e.field_date ||
      e.field_date_end ||
      e.location ||
      e.price ||
      e.organizer ||
      (e.tags && e.tags.length)
    );
  });

  /** Sanitised Google Maps embed URL when geo coords are present. */
  mapUrl = computed<SafeResourceUrl | null>(() => {
    const e = this.event();
    if (!e?.lat || !e?.lng) return null;
    const url = `https://www.google.com/maps?q=${e.lat},${e.lng}&hl=${this.lang}&z=15&output=embed`;
    return this.sanitizer.bypassSecurityTrustResourceUrl(url);
  });

  constructor() {
    effect((onCleanup) => {
      const currentId = this.id();
      this.langService.lang(); // track lang — re-run on lang change
      if (!currentId) return;
      const sub = this.loadEvent(currentId);
      onCleanup(() => sub?.unsubscribe());
    });
  }

  /**
   * Breadcrumb mirroring the events list pattern:
   *   Home › Events(→/events) › [category crumb] › {event title}
   * The optional category crumb is carried via navigation state from the
   * events-category card; on a direct link it's omitted.
   */
  private setBreadcrumbs(title: string): void {
    const crumbs: { label: string; route?: any[] }[] = [
      {
        label: this.translateService.instant("navbar.home"),
        route: ["/", this.lang],
      },
      {
        label: this.translateService.instant("events.title"),
        route: ["/", this.lang, "events"],
      },
    ];
    const carried = (
      history.state as { crumb?: { label?: string; route?: any[] } }
    )?.crumb;
    if (carried?.label)
      crumbs.push({ label: carried.label, route: carried.route });
    crumbs.push({ label: title });
    this.breadcrumbs.set(crumbs);
  }

  private loadEvent(id: string) {
    this.loading.set(true);
    this.setBreadcrumbs(""); // parents immediately (title filled on load)
    return this.eventsService.getEventById(id, this.lang).subscribe({
      next: (data) => {
        this.event.set(data);
        this.itemLink.show(id, data?.link);
        if (data?.title) {
          this.metaService.setTitle(data.title);
          this.setBreadcrumbs(data.title);
        }
        this.loading.set(false);

        // Fire-and-forget side effects
        if (data?.nid) {
          this.newsService
            .incrementViews(data.nid)
            .subscribe({ next: () => {}, error: () => {} });
          this.loadRelated(data.nid);
        }
      },
      error: () => {
        this.event.set(null);
        this.loading.set(false);
      },
    });
  }

  private loadRelated(currentId: string): void {
    // Tag-based "related" — sends the current event's tag target_ids plus
    // exclude_id so the API itself filters server-side (matches legacy).
    const tagIds = this.event()?.tag_ids ?? [];
    this.eventsService
      .getRelatedEvents(currentId, tagIds, this.lang, 4)
      .subscribe({
        next: (items) => this.related.set(items),
        error: () => this.related.set([]),
      });
  }

  /** Native share with clipboard fallback. */
  shareNative(): void {
    const data = {
      title: this.event()?.title ?? "",
      text: this.event()?.title ?? "",
      url: window.location.href,
    };
    const nav: any = navigator;
    if (nav?.share) {
      nav.share(data).catch(() => {});
    } else if (nav?.clipboard?.writeText) {
      nav.clipboard.writeText(window.location.href).catch(() => {});
    }
  }

  print(): void {
    window.print();
  }

  shareUrl(network: "twitter" | "facebook" | "linkedin" | "whatsapp"): string {
    const url = encodeURIComponent(window.location.href);
    const title = encodeURIComponent(this.event()?.title ?? "");
    switch (network) {
      case "twitter":
        return `https://twitter.com/intent/tweet?url=${url}&text=${title}`;
      case "facebook":
        return `https://www.facebook.com/sharer/sharer.php?u=${url}`;
      case "linkedin":
        return `https://www.linkedin.com/sharing/share-offsite/?url=${url}`;
      case "whatsapp":
        return `https://wa.me/?text=${title}%20${url}`;
    }
  }

  processedBody = computed(() => {
    const html = this.event()?.body ?? "";
    if (!html) return "";
    const doc = new DOMParser().parseFromString(html, "text/html");
    doc.querySelectorAll("p > a").forEach((a) => {
      if (
        a.textContent?.trim() === "سجل الآن" ||
        a.textContent?.trim().toLowerCase() === "register now" ||
        a.textContent?.trim() === "احجز تذكرتك" ||
        a.textContent?.trim().toLowerCase() === "book now" ||
        a.textContent?.trim() === "احجز الآن" ||
        a.textContent?.trim().toLowerCase() === "reserve now"
      )
        a.classList.add("register-btn");
    });
    return doc.body.innerHTML;
  });
}
