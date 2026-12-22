/** @format */

import {
  Component,
  inject,
  signal,
  computed,
  input,
  effect,
} from "@angular/core";
import { AppDatePipe } from "../../shared/pipes/app-date.pipe";
import { Router } from "@angular/router";
import { TranslatePipe, TranslateService } from "@ngx-translate/core";
import { NewsService } from "../../core/services/news.service";
import { LoaderService } from "../../core/services/loader.service";
import { MetaService } from "../../core/services/meta.service";
import { SpeechService } from "../../core/services/speech.service";
import { SafeHtmlPipe } from "../../shared/pipes/safe-html.pipe";
import { BreadcrumbComponent } from "../../shared/components/breadcrumb/breadcrumb.component";
import { FeedbackBarComponent } from "../../shared/components/feedback-bar/feedback-bar.component";
import { CommentsComponent } from "../../shared/components/comments/comments.component";
import { NewsCardComponent } from "../../shared/components/news-card/news-card.component";
import { LangService } from "../../core/services/lang.service";
import { NewsItem } from "../../core/models/news.model";
import {
  HugeiconsIconComponent,
  Calendar03Icon,
  PrinterIcon,
  ArrowRight01Icon,
  ArrowLeft01Icon,
  NewTwitterIcon,
  WhatsappIcon,
  Linkedin02Icon,
  Facebook02Icon,
  FileNotFoundIcon,
} from "../../shared/icons";
import { LastUpdatedComponent } from "../../shared/components/last-updated/last-updated.component";
import { ImageLightboxComponent } from "../../shared/components/image-lightbox/image-lightbox.component";
import { ItemLinkService } from "../../core/services/item-link.service";

@Component({
  selector: "app-article",
  standalone: true,
  imports: [
    TranslatePipe,
    AppDatePipe,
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
      /* ── Page layout ─────────────────────────────────────── */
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
        padding-inline: var(--spacing-8xl, 80px);
      }
      /* Gutters — none on extra-large (max-width centers), padding below.
         Matches .RCRCcontainer: 80px at ≤1280, then 24 / 20 / 16. */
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

      /* ── Article main ────────────────────────────────────── */
      .article-main {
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
        background: var(--colors-white);
        display: flex;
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
        color: var(--colors-white);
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

      /* Lead summary */
      .article-lead {
        font-family: var(--IBMPlexSansAR-R);
        font-size: var(--Text-lgF, 18px);
        line-height: 1.8;
        color: var(--colors-gray-600);
        margin: 0 0 var(--spacing-4xl, 32px);
        padding: var(--spacing-xl, 16px) var(--spacing-3xl, 24px);
        border-inline-start: 4px solid var(--colors-brand-600);
        background: var(--colors-brand-50);
        border-radius: 0 var(--radius-lg, 10px) var(--radius-lg, 10px) 0;
      }

      /* Featured image */
      .article-img-wrap {
        position: relative;
        border-radius: var(--radius-2xl, 16px);
        overflow: hidden;
        margin-bottom: var(--spacing-4xl, 32px);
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

      /* Pictures inside the body come from [innerHTML], so only a ::ng-deep rule reaches them.
         Every picture gets the rounded corners the editor gives a picture it inserts — whether
         or not the picture still carries that inline style (the editor drops it when a picture
         is resized). */
      :host ::ng-deep .article-body img {
        border-radius: 8px;
      }

      /* Body */
      .article-body {
        font-family: var(--IBMPlexSansAR-R);
        font-size: var(--Text-mdF, 16px);
        line-height: 2;
        color: var(--colors-gray-700);
        margin-bottom: var(--spacing-5xl, 40px);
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
      /* ── Body container — must allow children to shrink below their
            intrinsic content size, otherwise oversized embedded images
            blow out the grid column. */
      .article-body {
        min-width: 0;
        max-width: 100%;
        overflow-wrap: anywhere;
        word-break: break-word;
      }

      /* ── Embedded media: images, figures, picture, video, iframe ──
            !important is intentional — Drupal/CKEditor frequently emits
            inline width="..."/style="width:..." attributes baked into the
            article HTML. Without !important those win over our max-width
            and the image overflows the grid column. */
      .article-body img,
      .article-body picture,
      .article-body embed,
      .article-body object,
      .article-body table {
        max-width: 100% !important;
        width: auto !important; /* defeat inline width=NNN / style="width:NNNpx" */
        height: auto !important;
        box-sizing: border-box;
      }

      /* Images get the styled-card look (centered, rounded, subtle shadow) */
      .article-body img {
        display: block;
        margin: var(--spacing-4xl, 32px) auto;
        border-radius: var(--radius-xl, 12px);
        box-shadow: 0 6px 24px rgba(17, 24, 39, 0.08);
        border: 1px solid var(--colors-gray-100, #f3f4f6);
        background: var(--colors-gray-50, #f9fafb);
        transition:
          transform 0.25s ease,
          box-shadow 0.25s ease;
      }
      .article-body img:hover {
        transform: translateY(-2px);
        box-shadow: 0 10px 32px rgba(17, 24, 39, 0.12);
      }
      .article-body a > img {
        box-shadow: 0 6px 24px rgba(17, 24, 39, 0.08);
      }

      /* Figure with caption (some Drupal articles wrap images in <figure>) */
      .article-body figure {
        max-width: 100% !important;
        width: auto !important;
        margin: var(--spacing-4xl, 32px) auto;
        text-align: center;
      }
      .article-body figure img {
        margin: 0 auto;
      }
      .article-body figcaption {
        font-family: var(--IBMPlexSansAR-R);
        font-size: var(--Text-smF, 13px);
        color: var(--colors-gray-500, #6b7280);
        margin-top: var(--spacing-md, 8px);
        line-height: 1.5;
      }

      /* iframes and videos (YouTube, Google Maps, etc.) — full width */
      .article-body iframe,
      .article-body video {
        width: 100% !important;
        max-width: 100% !important;
        aspect-ratio: 16 / 9;
        height: auto !important;
        display: block;
        margin: var(--spacing-4xl, 32px) 0;
        border: 0;
        border-radius: var(--radius-xl, 12px);
      }

      /* DGA primary green button for any <button> or <a class="btn"> in article body */
      .article-body button,
      .article-body a[class*="btn"],
      .article-body input[type="button"],
      .article-body input[type="submit"] {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        padding: 10px 24px;
        background: var(--colors-brand-600, #1b8354);
        color: #fff !important;
        border: none;
        border-radius: var(--radius-xl, 12px);
        font-family: var(--IBMPlexSansAR-SB);
        font-size: var(--Text-smF, 14px);
        font-weight: 600;
        cursor: pointer;
        text-decoration: none !important;
        transition: background 0.2s;
        margin-block: var(--spacing-md, 8px);
      }
      .article-body button:hover,
      .article-body a[class*="btn"]:hover,
      .article-body input[type="button"]:hover,
      .article-body input[type="submit"]:hover {
        background: var(--colors-brand-700, #166a45);
      }

      /* External-link indicator appended after each plain <a> in the body.
         ::ng-deep is required — this <svg> comes from [innerHTML] and is not
         reached by this component's emulated-encapsulation styles (same as
         .register-btn above). padding-inline uses logical sides so the 4px
         gap lands on the correct edge for both RTL (Arabic) and LTR (English). */
      :host ::ng-deep .article-body a .article-link-ic {
        display: inline-block;
        width: 14px;
        height: 14px;
        padding-inline: 4px !important;
        box-sizing: content-box;
        vertical-align: -3px;
        flex-shrink: 0;
      }

      /* Mobile tweaks */
      @media (max-width: 768px) {
        .article-body img {
          margin: var(--spacing-3xl, 24px) auto;
          border-radius: var(--radius-lg, 8px);
        }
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
        padding-inline-start: var(--spacing-3xl, 24px);
        margin-bottom: var(--spacing-3xl, 24px);
      }
      .article-body li {
        margin-bottom: var(--spacing-md, 8px);
      }

      /* Share row */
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
        font-size: var(--Text-smF, 14px);
        font-family: var(--IBMPlexSansAR-SB);
        color: var(--colors-gray-600);
        font-weight: 600;
      }
      .share-btns {
        display: flex;
        gap: var(--spacing-md, 8px);
      }
      .share-btn {
        width: 36px;
        height: 36px;
        border: 1px solid var(--colors-gray-300);
        border-radius: 4px;
        background: var(--colors-white);
        display: flex;
        align-items: center;
        justify-content: center;
        color: var(--colors-gray-600);
        font-size: 16px;
        cursor: pointer;
        text-decoration: none;
        transition: all 0.15s;
      }
      .share-btn:hover {
        background: var(--colors-brand-600);
        border-color: var(--colors-brand-600);
        color: white;
      }
      .speech-btn {
        margin-inline-start: auto;
        display: flex;
        align-items: center;
        gap: 6px;
        background: var(--colors-brand-50);
        border: 1px solid var(--colors-brand-200);
        color: var(--colors-brand-600);
        padding: 6px 14px;
        border-radius: var(--radius-full, 9999px);
        font-family: var(--IBMPlexSansAR-M);
        font-size: var(--Text-xsF, 12px);
        font-weight: 500;
        cursor: pointer;
        transition: all 0.15s;
      }
      .speech-btn:hover {
        background: var(--colors-brand-600);
        color: white;
        border-color: var(--colors-brand-600);
      }

      /* Related news */
      .related-section {
        margin-top: var(--spacing-5xl, 40px);
      }
      .related-header {
        font-family: var(--IBMPlexSansAR-SB);
        font-size: var(--Text-xlF, 20px);
        font-weight: 600;
        color: var(--colors-title-Default);
        margin: 0 0 var(--spacing-3xl, 24px);
        display: inline-block;
      }
      .related-grid {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: var(--spacing-xl, 16px);
      }
      @media (max-width: 1024px) {
        .related-grid {
          grid-template-columns: repeat(2, 1fr);
        }
      }
      @media (max-width: 576px) {
        .related-grid {
          grid-template-columns: 1fr;
        }
      }
      /* Loading state */
      .article-loading {
        display: flex;
        flex-direction: column;
        gap: var(--spacing-3xl);
        padding-block: var(--spacing-5xl);
      }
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

      .last-updated-row {
        max-width: var(--dga-container-max, 1280px);
        margin-inline: auto;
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
        margin-bottom: var(--spacing-xl);
        color: var(--colors-gray-300);
      }
      .article-not-found p {
        font-size: var(--Text-lgF, 18px);
        text-align: center;
      }

      /* ── Image Carousel ─────────────────────────────────── */
      .carousel-wrap {
        position: relative;
        border-radius: var(--radius-2xl, 16px);
        overflow: hidden;
        margin-bottom: var(--spacing-4xl, 32px);
        background: var(--colors-gray-100);
      }
      .carousel-track {
        display: flex;
        direction: ltr; /* force LTR so slides always flow left→right in both RTL and LTR modes */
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

      /* ── Hashtags ────────────────────────────────────────── */
      .article-hashtags {
        display: flex;
        flex-wrap: wrap;
        gap: var(--spacing-md, 8px);
        margin-bottom: var(--spacing-4xl, 32px);
      }
      .hashtag-pill {
        display: inline-flex;
        align-items: center;
        padding: 4px 12px;
        background: var(--colors-brand-50, #f3fcf6);
        color: var(--colors-brand-700, #166a45);
        border: 1px solid var(--colors-brand-200, #b8eacb);
        border-radius: var(--dga-radius-sm, 4px);
        font-size: var(--Text-smF, 12px);
        font-family: var(--IBMPlexSansAR-M);
        font-weight: 500;
        text-decoration: none;
        transition: all 0.15s;
      }
      /* .hashtag-pill:hover {
        background: var(--colors-brand-600);
        color: #fff;
        border-color: var(--colors-brand-600);
      } */
    `,
  ],
  template: `
    <div class="article-page">
      <!-- Breadcrumb -->
      <app-breadcrumb
        [items]="breadcrumbs()"
        [pageTitle]="article()?.title ?? ''"
      />

      <div class="article-layout">
        <!-- ── Main content ── -->
        <main class="article-main">
          @if (loading()) {
            <div class="article-loading">
              <div class="skel" style="height:40px;width:30%"></div>
              <div class="skel" style="height:24px;width:80%"></div>
              <div class="skel" style="height:24px;width:60%"></div>
              <div
                class="skel"
                style="height:400px;border-radius:var(--radius-2xl)"
              ></div>
              <div class="skel" style="height:16px;width:100%"></div>
              <div class="skel" style="height:16px;width:90%"></div>
              <div class="skel" style="height:16px;width:95%"></div>
            </div>
          } @else if (article()) {
            <!-- Meta -->
            <div class="article-meta">
              <!-- @if (article()!.category) {
                <span class="article-cat-badge">{{ article()!.category }}</span>
              } -->
              <div class="article-meta-date">
                <hugeicons-icon [icon]="Calendar03Icon" [size]="16" />
                <span>{{ article()!.created | appDate: "both" }}</span>
              </div>
              <div class="article-meta-actions">
                <button
                  class="article-action-btn"
                  [title]="'article.listen' | translate"
                  (click)="speakArticle()"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  >
                    <path stroke="none" d="M0 0h24v24H0z" fill="none"></path>
                    <path d="M15 8a5 5 0 0 1 0 8"></path>
                    <path d="M17.7 5a9 9 0 0 1 0 14"></path>
                    <path
                      d="M6 15h-2a1 1 0 0 1 -1 -1v-4a1 1 0 0 1 1 -1h2l3.5 -4.5a.8 .8 0 0 1 1.5 .5v14a.8 .8 0 0 1 -1.5 .5l-3.5 -4.5"
                    ></path>
                  </svg>
                </button>
                <button
                  class="article-action-btn"
                  onclick="window.print()"
                  title="طباعة"
                >
                  <hugeicons-icon [icon]="PrinterIcon" [size]="20" />
                </button>
              </div>
            </div>

            <!-- Title -->
            <!-- <h1 class="article-title">{{ article()!.title }}</h1> -->

            <!-- Lead / Summary -->
            @if (article()!.body_summary) {
              <p class="article-lead">{{ article()!.body_summary }}</p>
            }

            <!-- Featured image carousel -->
            @if (article()!.images.length > 0) {
              <div class="carousel-wrap">
                <div
                  class="carousel-track"
                  [style.transform]="'translateX(' + carouselOffset() + ')'"
                >
                  @for (img of article()!.images; track img; let i = $index) {
                    <div class="carousel-slide">
                      <img
                        [src]="img"
                        [alt]="article()!.title + ' - ' + (i + 1)"
                        loading="lazy"
                        style="cursor: zoom-in"
                        (click)="lb.open(i)"
                      />
                    </div>
                  }
                </div>
                @if (article()!.images.length > 1) {
                  <button
                    class="carousel-btn carousel-btn-prev"
                    (click)="carouselPrev()"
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
                    (click)="carouselNext()"
                    aria-label="التالي"
                  >
                    <hugeicons-icon
                      [icon]="
                        lang === 'en' ? ArrowRight01Icon : ArrowLeft01Icon
                      "
                      [size]="16"
                    />
                  </button>
                  <div class="carousel-dots">
                    @for (img of article()!.images; track img; let i = $index) {
                      <button
                        class="carousel-dot"
                        [class.active]="carouselIndex() === i"
                        (click)="carouselGoTo(i)"
                      ></button>
                    }
                  </div>
                }
              </div>
              <app-image-lightbox
                #lb
                [images]="article()!.images"
                [alt]="article()!.title"
              />
            }

            <!-- Body -->
            <div
              class="article-body"
              [innerHTML]="processedBody() | safeHtml"
            ></div>

            <!-- Hashtags -->
            @if (article()!.tags?.length) {
              <div class="article-hashtags">
                @for (tag of article()!.tags!; track tag) {
                  <span class="hashtag-pill">#{{ tag }}</span>
                }
              </div>
            }

            <!-- Share + Speech -->
            <div class="article-share">
              <span class="share-label">مشاركة:</span>
              <div class="share-btns">
                <a href="#" class="share-btn" title="اكس">
                  <hugeicons-icon [icon]="NewTwitterIcon" [size]="18" />
                </a>
                <a href="#" class="share-btn" title="واتس اب">
                  <hugeicons-icon [icon]="WhatsappIcon" [size]="18" />
                </a>
                <a href="#" class="share-btn" title="لينكدإن">
                  <hugeicons-icon [icon]="Linkedin02Icon" [size]="18" />
                </a>
                <a href="#" class="share-btn" title="فيسبوك">
                  <hugeicons-icon [icon]="Facebook02Icon" [size]="18" />
                </a>
              </div>
              <!-- <button class="speech-btn" (click)="speakArticle()">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <path stroke="none" d="M0 0h24v24H0z" fill="none"></path>
                  <path d="M15 8a5 5 0 0 1 0 8"></path>
                  <path d="M17.7 5a9 9 0 0 1 0 14"></path>
                  <path
                    d="M6 15h-2a1 1 0 0 1 -1 -1v-4a1 1 0 0 1 1 -1h2l3.5 -4.5a.8 .8 0 0 1 1.5 .5v14a.8 .8 0 0 1 -1.5 .5l-3.5 -4.5"
                  ></path>
                </svg>
                <span>{{ "article.listen" | translate }}</span>
              </button> -->
            </div>

            <!-- Related news — only shown for plain news articles (no section in URL).
                 City / Tourism / Culture detail pages don't show a related list. -->
            @if (!section() && relatedNews().length > 0) {
              <div class="related-section">
                <h3 class="related-header">
                  {{ "nav.relatedNews" | translate }}
                </h3>
                <div class="related-grid">
                  @for (item of relatedNews(); track item.nid) {
                    <app-news-card
                      [title]="item.title"
                      [imageUrl]="
                        item.field_image || 'assets/images/default-img.png'
                      "
                      [date]="item.created | appDate: 'both'"
                      [actionRoute]="['/', lang, 'article', item.link || item.nid]"
                    />
                  }
                </div>
              </div>
            }

            <!-- Comments -->
            <app-comments [nid]="article()!.nid" />
          } @else {
            <div class="article-not-found">
              <hugeicons-icon [icon]="FileNotFoundIcon" [size]="48" />
              <p>{{ "article.notFound" | translate }}</p>
            </div>
          }
        </main>
      </div>
    </div>

    <!-- ── Feedback bar — sits between article and footer ── -->
    @if (article()) {
      <div class="last-updated-row">
        <app-last-updated />
      </div>
      <app-feedback-bar
        [likes]="article()!.likes ?? null"
        [views]="article()!.views_count ?? null"
      />
    }
  `,
})
export class ArticleComponent {
  readonly Calendar03Icon = Calendar03Icon;
  readonly PrinterIcon = PrinterIcon;
  readonly ArrowRight01Icon = ArrowRight01Icon;
  readonly ArrowLeft01Icon = ArrowLeft01Icon;
  readonly NewTwitterIcon = NewTwitterIcon;
  readonly WhatsappIcon = WhatsappIcon;
  readonly Linkedin02Icon = Linkedin02Icon;
  readonly Facebook02Icon = Facebook02Icon;
  readonly FileNotFoundIcon = FileNotFoundIcon;

  private newsService = inject(NewsService);
  private itemLink = inject(ItemLinkService);
  private loaderService = inject(LoaderService);
  private metaService = inject(MetaService);
  private speechService = inject(SpeechService);
  private translateService = inject(TranslateService);
  private langService = inject(LangService);
  get lang(): string {
    return this.langService.lang();
  }

  id = input<string>("");
  section = input<string>(""); // present when route is /:lang/:section/article/:id

  article = signal<NewsItem | null>(null);
  relatedNews = signal<NewsItem[]>([]);
  loading = signal<boolean>(true);

  /** Inline SVG markup for LinkSquare02Icon, appended after each plain link
   *  in the article body (raw CMS HTML can't host an Angular icon component). */
  private static readonly LINK_ICON_SVG = `<svg class="article-link-ic" width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M11.0991 3.00012C7.45013 3.00669 5.53932 3.09629 4.31817 4.31764C3.00034 5.63568 3.00034 7.75704 3.00034 11.9997C3.00034 16.2424 3.00034 18.3638 4.31817 19.6818C5.63599 20.9999 7.75701 20.9999 11.9991 20.9999C16.241 20.9999 18.3621 20.9999 19.6799 19.6818C20.901 18.4605 20.9906 16.5493 20.9972 12.8998" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"/><path d="M20.556 3.49612L11.0487 13.0586M20.556 3.49612C20.062 3.00151 16.7343 3.04761 16.0308 3.05762M20.556 3.49612C21.05 3.99074 21.0039 7.32273 20.9939 8.02714" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"/></svg>`;

  /**
   * Article body HTML (from the CMS) with the registration link tagged so it
   * can be styled as a primary button. Matches the Arabic and English labels.
   * Plain text links also get a trailing LinkSquare02Icon appended.
   */
  processedBody = computed(() => {
    const html = this.article()?.body ?? "";
    if (!html) return "";
    const doc = new DOMParser().parseFromString(html, "text/html");
    doc.querySelectorAll("p > a").forEach((a) => {
      if (
        a.textContent?.trim() === "سجل الآن" ||
        a.textContent?.trim().toLowerCase() === "register now" ||
        a.textContent?.trim() === "احجز تذكرتك" ||
        a.textContent?.trim().toLowerCase() === "book now" ||
        a.textContent?.trim() === "احجز الآن" ||
        a.textContent?.trim().toLowerCase() === "reserve now" ||
        a.textContent?.trim() === "احجز غرفتك" ||
        a.textContent?.trim().toLowerCase() === "book a room" ||
        a.textContent?.trim() === "احجز فعاليتك" ||
        a.textContent?.trim().toLowerCase() === "book an event" ||
        a.textContent?.trim() === "احجز طاولتك الآن" ||
        a.textContent?.trim().toLowerCase() === "تحميل" ||
        a.textContent?.trim().toLowerCase() === "download" ||
        a.textContent?.trim() === "تحميل (PDF)" ||
        a.textContent?.trim() === "استأجر سيارة" ||
        a.textContent?.trim().toLowerCase() === "rent a car" ||
        a.textContent?.trim().toLowerCase() === "حمل خريطة النقل العام" ||
        a.textContent?.trim().toLowerCase() === "download map [pdf]"
      )
        a.classList.add("register-btn");
    });
    // Append a trailing icon to every plain link — skip CTA buttons and
    // links that only wrap an image (icon would float oddly next to media).
    doc.querySelectorAll("a").forEach((a) => {
      if (a.classList.contains("register-btn")) return;
      if (!a.textContent?.trim() && a.querySelector("img")) return;
      a.insertAdjacentHTML("beforeend", ArticleComponent.LINK_ICON_SVG);
    });
    return doc.body.innerHTML;
  });

  carouselIndex = signal(0);
  carouselOffset = computed(() => `${this.carouselIndex() * -100}%`);

  breadcrumbs = signal([
    {
      label: this.translateService.instant("navbar.home"),
      route: ["/", this.langService.lang() || "ar"],
    },
    {
      label: this.translateService.instant("nav.news"),
      route: ["/", this.langService.lang() || "ar"],
    },
    { label: "" },
  ]);

  constructor() {
    console.log;
    effect((onCleanup) => {
      const articleId = this.id();
      const lang = this.langService.lang(); // track lang — re-run on lang change
      if (!articleId) return;
      const sub = this.loadArticle(articleId, lang);
      onCleanup(() => sub?.unsubscribe());
    });
  }

  /**
   * Per-section breadcrumb label key: the section landing crumb
   * (e.g. "مدينة الرياض" / "About Riyadh") → /:lang/:section
   */
  private static readonly SECTION_META: Record<string, { titleKey: string }> = {
    city: { titleKey: "city.title" },
    tourism: { titleKey: "tourism.title" },
    culture: { titleKey: "culture.title" },
  };

  /**
   * Build the breadcrumb trail, mirroring app-section-list:
   *   Home › {section landing → /section} › [list crumb] › {article title}
   * The optional list crumb is carried via navigation state when the user
   * arrives from a section-list card; on a direct link it's simply omitted.
   */
  private setBreadcrumbs(section: string, lang: string, title: string): void {
    const t = (key: string) => this.translateService.instant(key);
    const home = { label: t("navbar.home"), route: ["/", lang] };
    const meta = ArticleComponent.SECTION_META[section];

    if (section && meta) {
      const crumbs: { label: string; route?: any[] }[] = [
        home,
        { label: t(meta.titleKey), route: ["/", lang, section] },
      ];
      const carried = this.carriedCrumb();
      if (carried) crumbs.push(carried);
      crumbs.push({ label: title });
      this.breadcrumbs.set(crumbs);
    } else {
      // No section, or an unrecognised one (e.g. "item" from a CMS deep link
      // such as the home-hero "Read more" links). Fall back to the generic
      // News crumb rather than echoing the raw URL segment.
      this.breadcrumbs.set([
        home,
        { label: t("nav.news"), route: ["/", lang] },
        { label: title },
      ]);
    }
  }

  /** Reads the list crumb passed via router navigation state (from a section
   *  list card). Returns null for direct links / refresh. */
  private carriedCrumb(): { label: string; route?: any[] } | null {
    const crumb = (
      history.state as { crumb?: { label?: string; route?: any[] } }
    )?.crumb;
    return crumb?.label ? { label: crumb.label, route: crumb.route } : null;
  }

  private loadArticle(id: string, lang?: string) {
    this.loading.set(true);
    this.loaderService.show();

    lang = lang ?? this.langService.lang();
    const section = this.section();

    // Set the parent crumbs immediately (title filled once the article loads).
    this.setBreadcrumbs(section, lang, "");
    console.log(section, lang);

    // Section-aware fetch — calls the dedicated articles API per section
    // (AboutRiyadhArticles, TourismArticles, ArtCultureArticles).
    // Falls back to the generic news endpoint when no section is on the URL.
    const fetch$ = section
      ? this.newsService.getArticleBySection(section, id, lang)
      : this.newsService.getNewsById(id, lang);

    return fetch$.subscribe({
      next: (data) => {
        this.loading.set(false);
        this.loaderService.hide();

        // Fill in the article title (re-applies parent crumbs with current lang)
        this.setBreadcrumbs(section, lang, data?.title ?? "");

        // Treat an empty response (no nid) as not-found
        if (!data?.nid) {
          this.article.set(null);
          return;
        }

        this.article.set(data);
        this.itemLink.show(id, data.link);

        this.metaService.setTitle(data.title);
        if (data.body) {
          const plainText = data.body.replace(/<[^>]*>/g, "");
          this.metaService.setDescription(plainText.slice(0, 160));
        }
        if (data.field_image) this.metaService.setOgImage(data.field_image);

        // Increment view count (fire-and-forget — swallow CORS / network errors)
        this.newsService
          .incrementViews(data.nid)
          .subscribe({ next: () => {}, error: () => {} });
        this.loadRelated(data, lang!);
      },
      error: () => {
        this.article.set(null);
        this.loading.set(false);
        this.loaderService.hide();
      },
    });
  }

  private loadRelated(article: NewsItem, lang?: string): void {
    // Related news is only shown for plain news articles — skip the network
    // call entirely on section pages (city / tourism / culture).
    if (this.section()) {
      this.relatedNews.set([]);
      return;
    }
    // Tag-based fetch — same contract as the legacy getRelatedNews:
    //   /api/NewsBlock?tags[]=A&tags[]=B&exclude_id=N&items_per_page=4&page=0
    const activeLang = lang ?? this.langService.lang();
    const tagIds = article.tag_ids ?? [];
    this.newsService
      .getRelatedNews(tagIds, article.nid, 4, activeLang)
      .subscribe({
        next: (news) => this.relatedNews.set(news),
        error: () => this.relatedNews.set([]),
      });
  }

  speakArticle(): void {
    const art = this.article();
    if (!art?.body) return;
    const plainText = art.body.replace(/<[^>]*>/g, "");
    this.speechService.speak(plainText, this.langService.lang());
  }

  carouselGoTo(i: number): void {
    this.carouselIndex.set(i);
  }
  carouselPrev(): void {
    const len = this.article()!.images.length;
    this.carouselIndex.set((this.carouselIndex() - 1 + len) % len);
  }
  carouselNext(): void {
    const len = this.article()!.images.length;
    this.carouselIndex.set((this.carouselIndex() + 1) % len);
  }
}
