/** @format */

import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Directive,
  ElementRef,
  HostListener,
  OnDestroy,
  computed,
  inject,
  output,
  signal,
  viewChild,
} from "@angular/core";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { ActivatedRoute, Router, RouterLink } from "@angular/router";
import { TranslatePipe } from "@ngx-translate/core";
import { catchError, of } from "rxjs";

import { ApiService } from "../../core/services/api.service";
import { EventsService } from "../../core/services/events.service";
import { GuidesService } from "../../core/services/guides.service";
import { LangService } from "../../core/services/lang.service";
import { LoaderService } from "../../core/services/loader.service";
import { MetaService } from "../../core/services/meta.service";
import { NewsService } from "../../core/services/news.service";
import { ProjectsService } from "../../core/services/projects.service";
import { EventItem } from "../../core/models/event.model";
import { Guide } from "../../core/models/guide.model";
import { NewsItem } from "../../core/models/news.model";
import { Project } from "../../core/models/project.model";
import { PromoSlide } from "../../core/models/promo-slider.model";
import { AppDatePipe } from "../../shared/pipes/app-date.pipe";
import {
  HugeiconsIconComponent,
  ArrowLeft01Icon,
  ArrowRight01Icon,
  BedDoubleIcon,
  BookEditIcon,
  Briefcase03Icon,
  Building06Icon,
  Bus01Icon,
  Calendar03Icon,
  CallIcon,
  Camera02Icon,
  Coffee02Icon,
  HealtcareIcon,
  LocationStar02Icon,
  PauseIcon,
  PlayIcon,
  ShoppingBag03Icon,
  Wifi02Icon,
} from "../../shared/icons";

type Icon = typeof Camera02Icon;

/** One card of the two "guide" sections (icon, title, text, button). */
interface GuideCard {
  /** Translation group: homeV2.<section>.<key>.title / .text */
  key: string;
  icon: Icon;
  /** Where "Read more" goes, under /:lang. */
  route: string[];
}

/** One post of the "Latest on X" wall. */
export interface XPost {
  id: string;
  text: string;
  image?: string;
  url: string;
}

/* ── Where the buttons go ────────────────────────────────────────────────────
   Everything a button of this page links to is listed here, so a link is
   changed in one place. Routes are written without the language: the page
   adds /ar or /en itself. */

const VIEW_ALL = {
  news: ["news"],
  events: ["events", "all"],
  destinations: ["tourism", "guide"],
  projects: ["moment", "projects"],
};

/** The account the "Latest on X" section links to. */
const X_ACCOUNT_URL = "https://x.com/RiyadhCitySA";

/** "Plan your trip" — in reading order (first card is at the start side). */
const PLAN_CARDS: GuideCard[] = [
  { key: "stay", icon: BedDoubleIcon, route: ["tourism"] },
  { key: "transport", icon: Bus01Icon, route: ["moment"] },
  { key: "destinations", icon: Camera02Icon, route: ["tourism", "guide"] },
  { key: "food", icon: Coffee02Icon, route: ["tourism"] },
  { key: "shopping", icon: ShoppingBag03Icon, route: ["tourism"] },
  { key: "about", icon: LocationStar02Icon, route: ["city"] },
];

/** "Your guide to living in Riyadh" — in reading order. */
const LIVING_CARDS: GuideCard[] = [
  { key: "health", icon: HealtcareIcon, route: ["city"] },
  { key: "education", icon: BookEditIcon, route: ["city"] },
  { key: "business", icon: Briefcase03Icon, route: ["city"] },
  { key: "digital", icon: Wifi02Icon, route: ["moment", "services"] },
  { key: "projects", icon: Building06Icon, route: ["moment", "projects"] },
  { key: "contacts", icon: CallIcon, route: ["useful-contacts"] },
];

/**
 * The "Latest on X" wall shows the posts the CMS serves at /api/XPosts
 * (content type "X post": text, picture, link). The section appears when the
 * API returns posts and stays hidden when it returns none. Set this to false
 * to stop asking the API for them.
 */
const X_WALL_SOURCE_READY = true;

/** Where "Rate your experience on the site" goes, under /:lang. */
const RATE_EXPERIENCE_ROUTE = ["contacts"];

/**
 * "Last update of the platform" shown at the end of the page: the date of the
 * release. Change it with each release (year-month-day).
 */
const PLATFORM_UPDATED = "2026-12-15";

/** The parts of the page whose data is asked for only when the visitor nears them. */
type LazyPart = "events" | "destinations" | "projects" | "x";

/**
 * Tells when an element is about to come into view (once).
 *
 * The sections below the first screen ask the API for their data only then, so
 * opening the page costs what its first screen costs: the hero and the news.
 */
@Directive({ selector: "[hv2WhenNear]", standalone: true })
export class WhenNearDirective implements OnDestroy {
  readonly hv2WhenNear = output<void>();
  private observer?: IntersectionObserver;

  constructor() {
    const element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    if (typeof IntersectionObserver === "undefined") {
      queueMicrotask(() => this.hv2WhenNear.emit());
      return;
    }
    this.observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        this.observer?.disconnect();
        this.hv2WhenNear.emit();
      },
      { rootMargin: "500px 0px" },
    );
    this.observer.observe(element);
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }
}

const FALLBACK_IMAGE = "assets/images/default-img.png";

/**
 * Home page — new design (DGA v2).
 *
 * A page of its own, next to the previous home page (features/home), which is
 * kept as it was. Which of the two opens at /:lang is one line in
 * app.routes.ts.
 *
 * The header, the "was this page useful" bar, the last-updated line and the
 * footer are drawn by the page shell (RootLayoutComponent), as for every page.
 */
@Component({
  selector: "app-home-v2",
  standalone: true,
  // Everything the template shows is held in signals: the page is checked again
  // only when one of them changes, not on every event anywhere in the site.
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    TranslatePipe,
    AppDatePipe,
    HugeiconsIconComponent,
    WhenNearDirective,
  ],
  styles: [
    `
      :host {
        display: block;
        --hv2-brand: var(--colors-brand-600, #1b8354);
        --hv2-brand-hover: var(--colors-brand-700, #166a45);
        --hv2-brand-pressed: var(--colors-brand-800, #14573a);
        --hv2-brand-light: var(--colors-brand-50, #f3fcf6);
        --hv2-text: #161616;
        --hv2-text-display: #1f2a37;
        --hv2-border: var(--colors-gray-300, #d2d6db);
        --hv2-neutral: var(--colors-gray-100, #f3f4f6);
        --hv2-neutral-hover: var(--colors-gray-200, #e5e7eb);
        --hv2-body: #f9fafb;
        --hv2-pad: 80px;
        --hv2-regular: var(--IBMPlexSansAR-R, "IBM Plex Sans Arabic", sans-serif);
        --hv2-medium: var(--IBMPlexSansAR-M, "IBM Plex Sans Arabic", sans-serif);
        --hv2-semibold: var(--IBMPlexSansAR-SB, "IBM Plex Sans Arabic", sans-serif);
        --hv2-bold: var(--IBMPlexSansAR-B, "IBM Plex Sans Arabic", sans-serif);
        color: var(--hv2-text);
        font-family: var(--hv2-regular);
      }
      h2,
      h3 {
        margin: 0;
      }
      /* The site's global style gives every paragraph a bottom margin (with
         !important) and justified text; neither belongs to this design. */
      p {
        margin: 0 !important;
        text-align: start;
      }

      /* ── Buttons ───────────────────────────────────────────── */
      .hv2-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 4px;
        box-sizing: border-box;
        height: 40px;
        padding: 0 16px;
        border: 1px solid transparent;
        border-radius: 4px;
        font-family: var(--hv2-medium);
        font-size: 16px;
        font-weight: normal;
        line-height: 24px;
        white-space: nowrap;
        text-decoration: none;
        cursor: pointer;
        flex: none;
        transition:
          background-color 0.15s ease,
          border-color 0.15s ease;
      }
      .hv2-btn:focus-visible,
      .hv2-arrow:focus-visible,
      .hv2-dot:focus-visible {
        outline: 2px solid var(--hv2-text);
        outline-offset: 2px;
      }
      .hv2-btn--primary,
      .hv2-btn--primary:visited {
        background: var(--hv2-brand);
        color: #fff;
      }
      .hv2-btn--primary:hover {
        background: var(--hv2-brand-hover);
        color: #fff;
      }
      .hv2-btn--primary:active {
        background: var(--hv2-brand-pressed);
      }
      .hv2-btn--neutral,
      .hv2-btn--neutral:visited {
        background: var(--hv2-neutral);
        color: var(--hv2-text);
      }
      .hv2-btn--neutral:hover {
        background: var(--hv2-neutral-hover);
        color: var(--hv2-text);
      }
      .hv2-btn--neutral:active {
        background: var(--hv2-border);
      }
      .hv2-btn--outline,
      .hv2-btn--outline:visited {
        background: transparent;
        border-color: var(--hv2-border);
        color: var(--hv2-text);
      }
      .hv2-btn--outline:hover {
        background: var(--hv2-neutral);
        color: var(--hv2-text);
      }
      .hv2-btn--outline:active {
        background: var(--hv2-neutral-hover);
      }
      .hv2-btn--oncolor {
        background: #fff;
        color: var(--hv2-text);
      }
      .hv2-btn--oncolor:hover {
        background: var(--hv2-neutral);
      }
      .hv2-btn--oncolor:active {
        background: var(--hv2-neutral-hover);
      }

      /* ── Hero ──────────────────────────────────────────────── */
      .hv2-hero {
        position: relative;
        height: 550px;
        overflow: hidden;
        background: var(--hv2-brand-pressed);
      }
      .hv2-hero-slide {
        position: absolute;
        inset: 0;
        opacity: 0;
        visibility: hidden;
        transition:
          opacity 0.6s ease,
          visibility 0.6s;
      }
      .hv2-hero-slide.is-active {
        opacity: 1;
        visibility: visible;
      }
      .hv2-hero-bg {
        position: absolute;
        inset: 0;
        background-position: center;
        background-size: cover;
      }
      .hv2-hero-video {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
      /* The same dark green veil as the previous home page's hero. */
      .hv2-hero-shade {
        position: absolute;
        inset: 0;
        background: rgba(9, 42, 30, 0.8);
      }
      /* Lighter over a video, so the video can be seen; the title stays readable. */
      .hv2-hero-shade--video {
        background: rgba(9, 42, 30, 0.55);
      }
      .hv2-hero-toggle {
        position: absolute;
        inset-inline-end: var(--hv2-pad);
        bottom: 24px;
        width: 40px;
        height: 40px;
        padding: 0;
        border: 1px solid rgba(255, 255, 255, 0.6);
        border-radius: 50%;
        background: rgba(0, 0, 0, 0.35);
        color: #fff;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
      }
      .hv2-hero-toggle hugeicons-icon {
        display: inline-flex;
      }
      .hv2-hero-toggle:hover {
        background: rgba(0, 0, 0, 0.55);
      }
      .hv2-hero-toggle:focus-visible {
        outline: 2px solid #fff;
        outline-offset: 2px;
      }
      .hv2-hero-inner {
        position: relative;
        box-sizing: border-box;
        height: 100%;
        max-width: calc(1280px + 2 * var(--hv2-pad));
        margin-inline: auto;
        /* The title block sits a little above the middle, as in the design:
           the room kept for the slide indicators is below it. */
        padding: 80px var(--hv2-pad) 92px;
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: flex-start;
        gap: 32px;
      }
      .hv2-hero-title {
        max-width: 624px;
        color: #fff;
        font-family: var(--hv2-semibold);
        font-size: 48px;
        font-weight: normal;
        line-height: 60px;
        letter-spacing: -0.96px;
        overflow-wrap: anywhere;
      }
      .hv2-dots {
        position: absolute;
        inset-inline: 0;
        bottom: 70px;
        display: flex;
        justify-content: center;
        gap: 8px;
        padding: 4px 12px;
      }
      .hv2-dot {
        width: 12px;
        height: 12px;
        padding: 0;
        border: 0;
        border-radius: 50%;
        background: var(--hv2-neutral-hover);
        cursor: pointer;
      }
      .hv2-dot.is-active {
        background: var(--hv2-brand);
      }

      /* ── Sections ──────────────────────────────────────────── */
      .hv2-section {
        padding: 40px var(--hv2-pad);
        background: #fff;
      }
      .hv2-section--body {
        background: var(--hv2-body);
      }
      .hv2-section--tint {
        background: var(--colors-brand-25, #f7fdf9);
      }
      .hv2-wrap {
        max-width: 1280px;
        margin-inline: auto;
        display: flex;
        flex-direction: column;
        gap: 32px;
      }
      .hv2-head {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 32px;
      }
      .hv2-title {
        color: var(--hv2-text);
        font-family: var(--hv2-bold);
        font-size: 30px;
        font-weight: normal;
        line-height: 38px;
      }
      .hv2-intro {
        display: flex;
        flex-direction: column;
        gap: 24px;
      }
      .hv2-intro-text {
        max-width: 720px;
        color: var(--hv2-text);
        font-size: 16px;
        line-height: 24px;
      }

      /* ── Cards with a picture ──────────────────────────────── */
      .hv2-grid {
        display: grid;
        gap: 16px;
      }
      /* --hv2-cols is set by the page to the number of cards when the API
         returns fewer than a full row, so a short row fills the width instead
         of leaving a gap at its end. */
      .hv2-grid--3 {
        grid-template-columns: repeat(var(--hv2-cols, 3), minmax(0, 1fr));
      }
      .hv2-grid--4 {
        grid-template-columns: repeat(var(--hv2-cols, 4), minmax(0, 1fr));
      }
      .hv2-card {
        box-sizing: border-box;
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 24px;
        padding: 15px; /* 16px in the design, its 1px border included */
        border: 1px solid var(--hv2-border);
        border-radius: 16px;
        background: #fff;
      }
      .hv2-card-img {
        flex: none;
        height: 250px;
        border-radius: 8px;
        overflow: hidden;
        background: var(--hv2-neutral);
      }
      .hv2-card-img img {
        display: block;
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
      .hv2-card--tall .hv2-card-img {
        height: 330px;
      }
      .hv2-card-body {
        flex: 1 0 auto;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .hv2-card-title {
        color: var(--hv2-text-display);
        font-family: var(--hv2-bold);
        font-size: 18px;
        font-weight: normal;
        line-height: 28px;
        overflow-wrap: anywhere;
      }
      /* Project cards: room for two lines, a one-line title sits in the middle. */
      .hv2-card-body--fixed {
        min-height: 60px;
        justify-content: center;
      }
      .hv2-card-title--2 {
        display: -webkit-box;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: 2;
        overflow: hidden;
      }
      .hv2-card-date {
        display: flex;
        align-items: center;
        gap: 8px;
        color: var(--hv2-brand);
        font-size: 16px;
        line-height: 24px;
      }
      .hv2-card-date hugeicons-icon {
        flex: none;
        display: inline-flex;
      }
      .hv2-card-text {
        color: var(--hv2-text-display);
        font-size: 14px;
        line-height: 24px;
        display: -webkit-box;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: 3;
        overflow: hidden;
      }
      .hv2-card-actions {
        display: flex;
        align-items: center;
        gap: 16px;
      }
      .hv2-card-actions--end {
        justify-content: flex-end;
      }

      /* ── Cards with an icon (the two guide sections) ───────── */
      .hv2-guide {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 32px 16px;
      }
      .hv2-guide-card {
        min-width: 0;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 24px;
        padding: 16px 80px;
        border-radius: 16px;
        text-align: center;
      }
      .hv2-guide--wide .hv2-guide-card {
        padding-inline: 16px;
      }
      .hv2-guide-icon {
        flex: none;
        width: 56px;
        height: 56px;
        border-radius: 50%;
        background: var(--hv2-brand-light);
        color: var(--hv2-brand);
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .hv2-guide-icon hugeicons-icon {
        display: inline-flex;
      }
      .hv2-guide-body {
        flex: 1 0 auto;
        width: 100%;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 8px;
      }
      .hv2-guide-title {
        color: var(--hv2-brand-pressed);
        font-family: var(--hv2-bold);
        font-size: 30px;
        font-weight: normal;
        line-height: 38px;
      }
      /* Buttons of one row stay on one line when a title or a text of that
         row takes more lines than its neighbours (longer translations). */
      .hv2-guide-body .hv2-btn {
        margin-top: auto;
      }
      .hv2-guide-text {
        min-height: 48px;
        text-align: center;
        color: var(--hv2-text-display);
        font-size: 16px;
        line-height: 24px;
      }

      /* ── Events carousel ───────────────────────────────────── */
      .hv2-carousel {
        display: flex;
        align-items: center;
        gap: 24px;
      }
      .hv2-arrow {
        flex: none;
        width: 48px;
        height: 48px;
        padding: 0;
        border: 0;
        border-radius: 50%;
        background: var(--hv2-brand);
        color: #fff;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: background-color 0.15s ease;
      }
      .hv2-arrow hugeicons-icon {
        display: inline-flex;
      }
      .hv2-arrow:hover {
        background: var(--hv2-brand-hover);
      }
      .hv2-arrow:active {
        background: var(--hv2-brand-pressed);
      }
      .hv2-arrow:disabled {
        background: var(--hv2-neutral-hover);
        color: #9da4ae;
        cursor: default;
      }
      .hv2-track {
        flex: 1 1 0;
        min-width: 0;
        display: flex;
        gap: 8px;
        overflow-x: auto;
        scroll-snap-type: x mandatory;
        scrollbar-width: none;
      }
      .hv2-track::-webkit-scrollbar {
        display: none;
      }
      .hv2-track > .hv2-card {
        flex: 0 0 calc((100% - 16px) / 3);
        scroll-snap-align: start;
      }

      /* ── Latest on X ───────────────────────────────────────── */
      .hv2-xwall {
        columns: 4;
        column-gap: 16px;
      }
      .hv2-xwall .hv2-card {
        break-inside: avoid;
        margin-bottom: 16px;
      }
      .hv2-x-text {
        color: var(--hv2-text-display);
        font-size: 14px;
        line-height: 24px;
        white-space: pre-line;
        overflow-wrap: anywhere;
      }

      /* ── Was this page useful? / last update ───────────────── */
      .hv2-feedback {
        padding: 32px var(--hv2-pad);
        background: #fff;
      }
      .hv2-feedback-wrap {
        max-width: 1280px;
        margin-inline: auto;
        display: flex;
        flex-direction: column;
        gap: 16px;
      }
      .hv2-feedback-row {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 12px;
        min-height: 40px;
      }
      .hv2-feedback-question {
        color: var(--hv2-text);
        font-family: var(--hv2-medium);
        font-size: 16px;
        line-height: 24px;
      }
      .hv2-link,
      .hv2-link:visited {
        color: var(--hv2-brand);
        font-family: var(--hv2-medium);
        font-size: 16px;
        line-height: 24px;
        text-decoration: underline;
        text-underline-offset: 4px;
      }
      .hv2-link:hover {
        color: var(--hv2-brand-hover);
      }
      .hv2-link:focus-visible {
        outline: 2px solid var(--hv2-text);
        outline-offset: 2px;
      }
      .hv2-feedback-date {
        color: #384250;
        font-size: 14px;
        line-height: 20px !important;
      }
      .hv2-sentinel {
        height: 1px;
        margin-top: -1px;
      }

      /* ── Waiting for data ──────────────────────────────────── */
      .hv2-skel {
        border-radius: 8px;
        background: linear-gradient(90deg, #eef0f2 25%, #f6f7f8 37%, #eef0f2 63%);
        background-size: 400% 100%;
        animation: hv2-skel 1.4s ease infinite;
      }
      .hv2-skel--img {
        height: 250px;
      }
      .hv2-skel--line {
        height: 20px;
      }
      .hv2-skel--short {
        width: 60%;
        height: 20px;
      }
      @keyframes hv2-skel {
        0% {
          background-position: 100% 50%;
        }
        100% {
          background-position: 0 50%;
        }
      }

      /* ── Smaller screens ───────────────────────────────────── */
      @media (max-width: 1200px) {
        .hv2-grid--4 {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
        .hv2-guide-card {
          padding-inline: 16px;
        }
        .hv2-xwall {
          columns: 3;
        }
      }
      @media (max-width: 992px) {
        :host {
          --hv2-pad: 24px;
        }
        .hv2-grid--3,
        .hv2-guide {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
        .hv2-track > .hv2-card {
          flex-basis: calc((100% - 8px) / 2);
        }
        .hv2-xwall {
          columns: 2;
        }
        .hv2-hero-title {
          font-size: 36px;
          line-height: 44px;
          letter-spacing: -0.72px;
        }
      }
      @media (max-width: 768px) {
        :host {
          --hv2-pad: 20px;
        }
        .hv2-hero {
          height: 480px;
        }
        .hv2-dots {
          bottom: 32px;
        }
        .hv2-title,
        .hv2-guide-title {
          font-size: 24px;
          line-height: 32px;
        }
      }
      @media (max-width: 600px) {
        :host {
          --hv2-pad: 16px;
        }
        .hv2-hero {
          height: 380px;
        }
        .hv2-hero-title {
          font-size: 30px;
          line-height: 38px;
          letter-spacing: 0;
        }
        .hv2-grid--3,
        .hv2-grid--4,
        .hv2-guide {
          grid-template-columns: minmax(0, 1fr);
        }
        .hv2-carousel {
          gap: 8px;
        }
        .hv2-arrow {
          width: 40px;
          height: 40px;
        }
        .hv2-track > .hv2-card {
          flex-basis: 100%;
        }
        .hv2-xwall {
          columns: 1;
        }
        .hv2-card--tall .hv2-card-img {
          height: 250px;
        }
      }
      @media (prefers-reduced-motion: reduce) {
        .hv2-hero-slide,
        .hv2-btn,
        .hv2-arrow {
          transition: none;
        }
        .hv2-skel {
          animation: none;
        }
      }
    `,
  ],
  template: `
    <!-- ── Hero (promo slider "mainpage") ──────────────────── -->
    <section class="hv2-hero" [attr.aria-label]="'homeV2.hero.label' | translate">
      @for (slide of heroSlides(); track slide.image.target_id; let i = $index) {
        <div
          class="hv2-hero-slide"
          [class.is-active]="heroIndex() === i"
          [attr.aria-hidden]="heroIndex() !== i"
        >
          <div
            class="hv2-hero-bg"
            [style.backgroundImage]="
              heroReached().has(i) ? 'url(' + slide.image.url + ')' : null
            "
          ></div>
          <!-- The slide's video, only while the slide is shown; the image above is its cover. -->
          @if (heroIndex() === i && videoOf(slide); as video) {
            <video
              #heroVideo
              class="hv2-hero-video"
              [src]="video"
              [poster]="slide.image.url"
              [muted]="true"
              [loop]="heroSlides().length === 1"
              autoplay
              playsinline
              preload="auto"
              aria-hidden="true"
              tabindex="-1"
              (canplay)="playMuted(heroVideo)"
              (ended)="heroNext()"
              (error)="onHeroVideoError()"
            ></video>
          }
          <div
            class="hv2-hero-shade"
            [class.hv2-hero-shade--video]="!!videoOf(slide)"
          ></div>
          <div class="hv2-hero-inner">
            <h2 class="hv2-hero-title">{{ slide.image.title }}</h2>
            @if (slide.link) {
              <button
                type="button"
                class="hv2-btn hv2-btn--oncolor"
                [attr.tabindex]="heroIndex() === i ? null : -1"
                (click)="open(slide.link)"
              >
                {{ "homeV2.hero.discover" | translate }}
              </button>
            }
          </div>
          @if (heroIndex() === i && videoOf(slide)) {
            <button
              type="button"
              class="hv2-hero-toggle"
              [attr.aria-label]="
                (heroPaused() ? 'homeV2.hero.play' : 'homeV2.hero.pause') | translate
              "
              (click)="toggleHeroVideo()"
            >
              <hugeicons-icon [icon]="heroPaused() ? PlayIcon : PauseIcon" [size]="20" />
            </button>
          }
        </div>
      }
      @if (heroSlides().length > 1) {
        <div class="hv2-dots">
          @for (slide of heroSlides(); track slide.image.target_id; let i = $index) {
            <button
              type="button"
              class="hv2-dot"
              [class.is-active]="heroIndex() === i"
              [attr.aria-label]="'homeV2.hero.slide' | translate: { n: i + 1 }"
              [attr.aria-current]="heroIndex() === i ? 'true' : null"
              (click)="heroGoTo(i)"
            ></button>
          }
        </div>
      }
    </section>

    <!-- ── Latest news ─────────────────────────────────────── -->
    @if (newsLoading() || news().length) {
      <section class="hv2-section hv2-section--body">
        <div class="hv2-wrap">
          <div class="hv2-head">
            <h2 class="hv2-title">{{ "homeV2.news.title" | translate }}</h2>
            <a class="hv2-btn hv2-btn--outline" [routerLink]="link(viewAll.news)">
              {{ "common.viewAll" | translate }}
            </a>
          </div>
          <div class="hv2-grid hv2-grid--3" [style.--hv2-cols]="columns(news().length, 3)">
            @if (newsLoading()) {
              @for (n of three; track n) {
                <div class="hv2-card" aria-hidden="true">
                  <div class="hv2-skel hv2-skel--img"></div>
                  <div class="hv2-skel hv2-skel--line"></div>
                  <div class="hv2-skel hv2-skel--short"></div>
                </div>
              }
            } @else {
              @for (item of news(); track item.nid) {
                <article class="hv2-card">
                  <div class="hv2-card-img">
                    <img
                      [src]="item.field_image || fallbackImage"
                      [alt]="item.title"
                      loading="lazy"
                      decoding="async"
                      (error)="useFallback($event)"
                    />
                  </div>
                  <div class="hv2-card-body">
                    <h3 class="hv2-card-title">{{ item.title }}</h3>
                    @if (item.created) {
                      <p class="hv2-card-date">
                        <hugeicons-icon [icon]="Calendar03Icon" [size]="24" />
                        <span>{{ item.created | appDate: "both" }}</span>
                      </p>
                    }
                  </div>
                  <div class="hv2-card-actions">
                    <a
                      class="hv2-btn hv2-btn--primary"
                      [routerLink]="link(['article', item.link || item.nid])"
                    >
                      {{ "homeV2.readMore" | translate }}
                    </a>
                  </div>
                </article>
              }
            }
          </div>
        </div>
      </section>
    }

    <!-- ── Plan your trip ──────────────────────────────────── -->
    <section class="hv2-section">
      <div class="hv2-wrap">
        <div class="hv2-intro">
          <h2 class="hv2-title">{{ "homeV2.plan.title" | translate }}</h2>
          <p class="hv2-intro-text">{{ "homeV2.plan.intro" | translate }}</p>
        </div>
        <div class="hv2-guide">
          @for (card of planCards; track card.key) {
            <div class="hv2-guide-card">
              <span class="hv2-guide-icon" aria-hidden="true">
                <hugeicons-icon [icon]="card.icon" [size]="28" />
              </span>
              <div class="hv2-guide-body">
                <h3 class="hv2-guide-title">
                  {{ "homeV2.plan." + card.key + ".title" | translate }}
                </h3>
                <p class="hv2-guide-text">
                  {{ "homeV2.plan." + card.key + ".text" | translate }}
                </p>
                <a class="hv2-btn hv2-btn--primary" [routerLink]="link(card.route)">
                  {{ "homeV2.readMore" | translate }}
                </a>
              </div>
            </div>
          }
        </div>
      </div>
    </section>

    <!-- ── Top events (carousel) ───────────────────────────── -->
    @if (eventsLoading() || events().length) {
      <section class="hv2-section hv2-section--body" (hv2WhenNear)="want('events')">
        <div class="hv2-wrap">
          <div class="hv2-head">
            <h2 class="hv2-title">{{ "homeV2.events.title" | translate }}</h2>
            <a class="hv2-btn hv2-btn--outline" [routerLink]="link(viewAll.events)">
              {{ "common.viewAll" | translate }}
            </a>
          </div>
          <div class="hv2-carousel">
            <button
              type="button"
              class="hv2-arrow"
              [disabled]="eventsAtStart()"
              [attr.aria-label]="'homeV2.previous' | translate"
              (click)="scrollEvents(-1)"
            >
              <hugeicons-icon
                [icon]="rtl ? ArrowRight01Icon : ArrowLeft01Icon"
                [size]="24"
              />
            </button>
            <div class="hv2-track" #eventsTrack (scroll)="updateArrows()">
              @if (eventsLoading()) {
                @for (n of three; track n) {
                  <div class="hv2-card" aria-hidden="true">
                    <div class="hv2-skel hv2-skel--img"></div>
                    <div class="hv2-skel hv2-skel--line"></div>
                    <div class="hv2-skel hv2-skel--short"></div>
                  </div>
                }
              } @else {
                @for (item of events(); track item.nid) {
                  <article class="hv2-card">
                    <div class="hv2-card-img">
                      <img
                        [src]="item.field_image || fallbackImage"
                        [alt]="item.title"
                        loading="lazy"
                        decoding="async"
                        (error)="useFallback($event)"
                      />
                    </div>
                    <div class="hv2-card-body">
                      <h3 class="hv2-card-title">{{ item.title }}</h3>
                      @if (item.field_date) {
                        <p class="hv2-card-date">
                          <hugeicons-icon [icon]="Calendar03Icon" [size]="24" />
                          <span>{{ item.field_date | appDate: "both" }}</span>
                        </p>
                      }
                      <p class="hv2-card-text">{{ summary(item) }}</p>
                    </div>
                    <div class="hv2-card-actions">
                      <a
                        class="hv2-btn hv2-btn--primary"
                        [routerLink]="link(['events', item.link || item.nid])"
                      >
                        {{ "homeV2.readMore" | translate }}
                      </a>
                    </div>
                  </article>
                }
              }
            </div>
            <button
              type="button"
              class="hv2-arrow"
              [disabled]="eventsAtEnd()"
              [attr.aria-label]="'homeV2.next' | translate"
              (click)="scrollEvents(1)"
            >
              <hugeicons-icon
                [icon]="rtl ? ArrowLeft01Icon : ArrowRight01Icon"
                [size]="24"
              />
            </button>
          </div>
        </div>
      </section>
    }

    <!-- ── Top destinations ────────────────────────────────── -->
    @if (destinationsLoading() || destinations().length) {
      <section class="hv2-section" (hv2WhenNear)="want('destinations')">
        <div class="hv2-wrap">
          <div class="hv2-head">
            <h2 class="hv2-title">{{ "homeV2.destinations.title" | translate }}</h2>
            <a
              class="hv2-btn hv2-btn--outline"
              [routerLink]="link(viewAll.destinations)"
            >
              {{ "common.viewAll" | translate }}
            </a>
          </div>
          <div
            class="hv2-grid hv2-grid--4"
            [style.--hv2-cols]="columns(destinations().length, 4)"
          >
            @if (destinationsLoading()) {
              @for (n of four; track n) {
                <div class="hv2-card" aria-hidden="true">
                  <div class="hv2-skel hv2-skel--img"></div>
                  <div class="hv2-skel hv2-skel--line"></div>
                </div>
              }
            } @else {
              @for (item of destinations(); track item.nid) {
                <article class="hv2-card hv2-card--tall">
                  <div class="hv2-card-img">
                    <img
                      [src]="item.field_image || fallbackImage"
                      [alt]="item.title"
                      loading="lazy"
                      decoding="async"
                      (error)="useFallback($event)"
                    />
                  </div>
                  <div class="hv2-card-body">
                    <h3 class="hv2-card-title">{{ item.title }}</h3>
                  </div>
                  <div class="hv2-card-actions">
                    <a
                      class="hv2-btn hv2-btn--neutral"
                      [routerLink]="
                        link(['tourism', 'guide', item.link || item.nid])
                      "
                    >
                      {{ "homeV2.details" | translate }}
                    </a>
                  </div>
                </article>
              }
            }
          </div>
        </div>
      </section>
    }

    <!-- ── Your guide to living in Riyadh ──────────────────── -->
    <section class="hv2-section hv2-section--tint">
      <div class="hv2-wrap">
        <div class="hv2-intro">
          <h2 class="hv2-title">{{ "homeV2.living.title" | translate }}</h2>
          <p class="hv2-intro-text">{{ "homeV2.living.intro" | translate }}</p>
        </div>
        <div class="hv2-guide hv2-guide--wide">
          @for (card of livingCards; track card.key) {
            <div class="hv2-guide-card">
              <span class="hv2-guide-icon" aria-hidden="true">
                <hugeicons-icon [icon]="card.icon" [size]="28" />
              </span>
              <div class="hv2-guide-body">
                <h3 class="hv2-guide-title">
                  {{ "homeV2.living." + card.key + ".title" | translate }}
                </h3>
                <p class="hv2-guide-text">
                  {{ "homeV2.living." + card.key + ".text" | translate }}
                </p>
                <a class="hv2-btn hv2-btn--primary" [routerLink]="link(card.route)">
                  {{ "homeV2.readMore" | translate }}
                </a>
              </div>
            </div>
          }
        </div>
      </div>
    </section>

    <!-- ── Riyadh projects ─────────────────────────────────── -->
    @if (projectsLoading() || projects().length) {
      <section class="hv2-section" (hv2WhenNear)="want('projects')">
        <div class="hv2-wrap">
          <div class="hv2-head">
            <h2 class="hv2-title">{{ "homeV2.projects.title" | translate }}</h2>
            <a class="hv2-btn hv2-btn--outline" [routerLink]="link(viewAll.projects)">
              {{ "common.viewAll" | translate }}
            </a>
          </div>
          <div
            class="hv2-grid hv2-grid--3"
            [style.--hv2-cols]="columns(projects().length, 3)"
          >
            @if (projectsLoading()) {
              @for (n of three; track n) {
                <div class="hv2-card" aria-hidden="true">
                  <div class="hv2-skel hv2-skel--img"></div>
                  <div class="hv2-skel hv2-skel--line"></div>
                </div>
              }
            } @else {
              @for (item of projects(); track item.nid) {
                <article class="hv2-card">
                  <div class="hv2-card-img">
                    <img
                      [src]="item.field_image || fallbackImage"
                      [alt]="item.title"
                      loading="lazy"
                      decoding="async"
                      (error)="useFallback($event)"
                    />
                  </div>
                  <div class="hv2-card-body hv2-card-body--fixed">
                    <h3 class="hv2-card-title hv2-card-title--2">
                      {{ item.title }}
                    </h3>
                  </div>
                  <div class="hv2-card-actions hv2-card-actions--end">
                    <a
                      class="hv2-btn hv2-btn--neutral"
                      [routerLink]="
                        link(['moment', 'projects', item.link || item.nid])
                      "
                    >
                      {{ "homeV2.readMore" | translate }}
                    </a>
                  </div>
                </article>
              }
            }
          </div>
        </div>
      </section>
    }

    <!-- ── Latest on X (shown when the API returns posts) ──── -->
    @if (xWallReady) {
      <div class="hv2-sentinel" (hv2WhenNear)="want('x')"></div>
    }
    @if (xPosts().length) {
      <section class="hv2-section hv2-section--body">
        <div class="hv2-wrap">
          <div class="hv2-head">
            <h2 class="hv2-title">{{ "homeV2.x.title" | translate }}</h2>
            <a
              class="hv2-btn hv2-btn--outline"
              [href]="xAccountUrl"
              target="_blank"
              rel="noopener noreferrer"
            >
              {{ "common.viewAll" | translate }}
            </a>
          </div>
          <div class="hv2-xwall">
            @for (post of xPosts(); track post.id) {
              <article class="hv2-card">
                @if (post.image) {
                  <div class="hv2-card-img">
                    <img
                      [src]="post.image"
                      alt=""
                      loading="lazy"
                      decoding="async"
                      (error)="useFallback($event)"
                    />
                  </div>
                }
                <p class="hv2-x-text">{{ post.text }}</p>
                <div class="hv2-card-actions hv2-card-actions--end">
                  <a
                    class="hv2-btn hv2-btn--neutral"
                    [href]="post.url"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {{ "homeV2.x.open" | translate }}
                  </a>
                </div>
              </article>
            }
          </div>
        </div>
      </section>
    }

    <!-- ── Was this page useful? / last update ─────────────── -->
    <section class="hv2-feedback">
      <div class="hv2-feedback-wrap">
        <div class="hv2-feedback-row" aria-live="polite">
          @if (feedback() === null) {
            <span class="hv2-feedback-question">{{ "feedback.question" | translate }}</span>
            <button
              type="button"
              class="hv2-btn hv2-btn--outline"
              (click)="feedback.set(true)"
            >
              {{ "feedback.yes" | translate }}
            </button>
            <button
              type="button"
              class="hv2-btn hv2-btn--outline"
              (click)="feedback.set(false)"
            >
              {{ "feedback.no" | translate }}
            </button>
          } @else {
            <span class="hv2-feedback-question">
              {{ (feedback() ? "feedback.thanks" : "feedback.sorry") | translate }}
            </span>
          }
          <a class="hv2-link" [routerLink]="link(rateRoute)">
            {{ "homeV2.feedback.rate" | translate }}
          </a>
        </div>
        @if (pageUpdated(); as when) {
          <p class="hv2-feedback-date">
            {{ "homeV2.feedback.pageUpdated" | translate }}: {{ when }}
          </p>
        }
        <p class="hv2-feedback-date">
          {{ "homeV2.feedback.platformUpdated" | translate }}: {{ platformUpdated() }}
        </p>
      </div>
    </section>
  `,
})
export class HomeV2Component {
  readonly Calendar03Icon = Calendar03Icon;
  readonly ArrowLeft01Icon = ArrowLeft01Icon;
  readonly ArrowRight01Icon = ArrowRight01Icon;
  readonly PlayIcon = PlayIcon;
  readonly PauseIcon = PauseIcon;

  readonly planCards = PLAN_CARDS;
  readonly livingCards = LIVING_CARDS;
  readonly viewAll = VIEW_ALL;
  readonly xAccountUrl = X_ACCOUNT_URL;
  readonly xWallReady = X_WALL_SOURCE_READY;
  readonly rateRoute = RATE_EXPERIENCE_ROUTE;
  readonly fallbackImage = FALLBACK_IMAGE;
  readonly three = [1, 2, 3];
  readonly four = [1, 2, 3, 4];

  private readonly api = inject(ApiService);
  private readonly newsService = inject(NewsService);
  private readonly eventsService = inject(EventsService);
  private readonly guidesService = inject(GuidesService);
  private readonly projectsService = inject(ProjectsService);
  private readonly langService = inject(LangService);
  private readonly loaderService = inject(LoaderService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly metaService = inject(MetaService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  readonly heroSlides = signal<PromoSlide[]>([]);
  readonly heroIndex = signal(0);
  /** Slides whose picture is requested: the ones shown so far and the next one. */
  readonly heroReached = signal<ReadonlySet<number>>(new Set<number>());
  /** The visitor paused the video of the slide on show. */
  readonly heroPaused = signal(false);
  /** Visitors who asked their device for less motion get the image, not the video. */
  private readonly reducedMotion =
    typeof matchMedia === "function" &&
    matchMedia("(prefers-reduced-motion: reduce)").matches;
  /** First-screen requests still on their way (the page loader is shown meanwhile). */
  private pending = 0;

  readonly news = signal<NewsItem[]>([]);
  readonly newsLoading = signal(true);

  readonly events = signal<EventItem[]>([]);
  readonly eventsLoading = signal(true);
  readonly eventsAtStart = signal(true);
  readonly eventsAtEnd = signal(true);

  readonly destinations = signal<Guide[]>([]);
  readonly destinationsLoading = signal(true);

  readonly projects = signal<Project[]>([]);
  readonly projectsLoading = signal(true);

  readonly xPosts = signal<XPost[]>([]);

  /** The visitor's answer to "was this page useful?" (null = not answered). */
  readonly feedback = signal<boolean | null>(null);

  /** When the page's content last changed: its newest news item. */
  readonly pageUpdated = computed(() => {
    const newest = Math.max(0, ...this.news().map((n) => Number(n.created) || 0));
    return newest ? this.fullDate(new Date(newest), true) : "";
  });
  readonly platformUpdated = computed(() =>
    this.fullDate(new Date(PLATFORM_UPDATED + "T12:00:00+03:00"), false),
  );

  /** Parts below the first screen that the visitor has come near to. */
  private readonly wanted = new Set<LazyPart>();

  private readonly eventsTrack = viewChild<ElementRef<HTMLElement>>("eventsTrack");
  private heroTimer?: ReturnType<typeof setTimeout>;

  get lang(): string {
    return this.langService.lang();
  }
  get rtl(): boolean {
    return this.lang === "ar";
  }

  constructor() {
    // The language is the parent route's :lang — load again when it changes.
    this.route.paramMap
      .pipe(takeUntilDestroyed())
      .subscribe(() => this.load());
    this.metaService.setTitle("مدينة الرياض");
    this.destroyRef.onDestroy(() => {
      this.stopHero();
      if (this.pending > 0) this.loaderService.hide();
    });
  }

  /**
   * Columns of a row of cards: a full row when there are enough cards, else as
   * many columns as cards (never fewer than two, so a single card is not
   * stretched across the page).
   */
  columns(count: number, full: number): number {
    return count > 0 ? Math.max(2, Math.min(count, full)) : full;
  }

  /** A route under the current language: ['news'] → ['/', 'ar', 'news']. */
  link(parts: string[]): string[] {
    return ["/", this.lang, ...parts];
  }

  private load(): void {
    const lang = this.lang;

    // The page loader, as on the previous home page: shown on opening the page
    // and on changing the language, until the first screen's data has arrived.
    this.pending = 2;
    this.loaderService.show();
    const arrived = () => {
      if (--this.pending === 0) this.loaderService.hide();
    };

    this.stopHero();
    this.heroIndex.set(0);
    this.api
      .getPromoSlider("mainpage")
      .pipe(
        catchError(() => of([] as PromoSlide[])),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((slides) => {
        this.heroSlides.set(slides.filter((s) => !!s?.image?.url));
        this.heroReached.set(new Set<number>());
        this.showHero(0);
        arrived();
      });

    this.newsLoading.set(true);
    this.newsService
      .getNewsWithTotal({
        lang,
        items: 3,
        page: 0,
        displayOnMainPage: true,
        sortOrder: "DESC",
        sortBy: "created",
      })
      .pipe(
        catchError(() => of({ items: [] as NewsItem[], total: 0 })),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(({ items }) => {
        this.news.set(items.slice(0, 3));
        this.newsLoading.set(false);
        arrived();
      });

    // Parts already reached are loaded again (the language changed); the
    // others wait until the visitor nears them.
    for (const part of this.wanted) this.loadPart(part);
  }

  /** Called by a section when it is about to come into view. */
  want(part: LazyPart): void {
    if (this.wanted.has(part)) return;
    this.wanted.add(part);
    this.loadPart(part);
  }

  private loadPart(part: LazyPart): void {
    const lang = this.lang;
    switch (part) {
      case "events":
        this.eventsLoading.set(true);
        this.eventsService
          .getEvents({ lang, items: 6, page: 0 })
          .pipe(
            catchError(() => of([] as EventItem[])),
            takeUntilDestroyed(this.destroyRef),
          )
          .subscribe((items) => {
            this.events.set(items.slice(0, 6));
            this.eventsLoading.set(false);
            // The arrows depend on the width of what was just drawn.
            setTimeout(() => this.updateArrows());
          });
        break;

      case "destinations":
        this.destinationsLoading.set(true);
        this.guidesService
          .getGuides(0, 4)
          .pipe(
            catchError(() => of({ items: [] as Guide[], total: 0 })),
            takeUntilDestroyed(this.destroyRef),
          )
          .subscribe(({ items }) => {
            this.destinations.set(items.slice(0, 4));
            this.destinationsLoading.set(false);
          });
        break;

      case "projects":
        this.projectsLoading.set(true);
        this.projectsService
          .getProjects()
          .pipe(
            catchError(() => of([] as Project[])),
            takeUntilDestroyed(this.destroyRef),
          )
          .subscribe((items) => {
            this.projects.set(items.slice(0, 3));
            this.projectsLoading.set(false);
          });
        break;

      case "x":
        if (!X_WALL_SOURCE_READY) break;
        this.api
          .getList<Record<string, unknown>>("/api/XPosts", {
            _format: "json",
            langcode: lang,
          })
          .pipe(
            catchError(() => of([] as Record<string, unknown>[])),
            takeUntilDestroyed(this.destroyRef),
          )
          .subscribe((items) => this.xPosts.set(this.toXPosts(items)));
        break;
    }
  }

  /* ── Hero ─────────────────────────────────────────────────────────────── */

  heroGoTo(i: number): void {
    this.showHero(i);
  }

  heroNext(): void {
    const count = this.heroSlides().length;
    if (count > 1) this.showHero((this.heroIndex() + 1) % count);
  }

  /** Shows slide i, gets the following slide's picture ready and plans the next change. */
  private showHero(i: number): void {
    const count = this.heroSlides().length;
    if (!count) return;
    this.heroIndex.set(i);
    this.heroPaused.set(false);
    const reached = new Set(this.heroReached());
    reached.add(i);
    reached.add((i + 1) % count);
    this.heroReached.set(reached);
    this.scheduleHero();
  }

  /**
   * The next automatic change. A slide with a picture stays 5 seconds. A slide
   * with a video stays until the video ends (heroNext is called by the video);
   * the long delay here only moves on if that never happens.
   */
  private scheduleHero(delay?: number): void {
    this.stopHero();
    const slides = this.heroSlides();
    if (slides.length < 2) return;
    const current = slides[this.heroIndex()];
    const wait = delay ?? (current && this.videoOf(current) ? 180000 : 5000);
    this.heroTimer = setTimeout(() => this.heroNext(), wait);
  }

  private stopHero(): void {
    if (this.heroTimer) clearTimeout(this.heroTimer);
    this.heroTimer = undefined;
  }

  /** The address of a slide's video when the page plays it, else "". */
  videoOf(slide: PromoSlide): string {
    const video = slide.video;
    return !this.reducedMotion && video?.type === "file" && video.url
      ? video.url
      : "";
  }

  /** Browsers start a video by themselves only when it is silent. */
  playMuted(video: HTMLVideoElement): void {
    video.muted = true;
    if (video.paused && !this.heroPaused()) video.play().catch(() => undefined);
  }

  /** The video could not be played: the slide keeps its image and moves on as usual. */
  onHeroVideoError(): void {
    this.scheduleHero(5000);
  }

  /** Pause / resume the video of the slide on show; a paused slide stays. */
  toggleHeroVideo(): void {
    const video = this.host.nativeElement.querySelector<HTMLVideoElement>(
      ".hv2-hero-video",
    );
    if (!video) return;
    if (video.paused) {
      this.heroPaused.set(false);
      video.play().catch(() => undefined);
      this.scheduleHero();
    } else {
      video.pause();
      this.heroPaused.set(true);
      this.stopHero();
    }
  }

  /** A slide's link: another site opens as is, anything else is a route. */
  open(link: string): void {
    if (!link) return;
    if (/^https?:\/\//i.test(link)) {
      window.location.href = link;
      return;
    }
    this.router.navigateByUrl(link.startsWith("/") ? link : "/" + link);
  }

  /* ── Events carousel ──────────────────────────────────────────────────── */

  /** Moves one card back (-1) or forward (1), whatever the text direction. */
  scrollEvents(step: -1 | 1): void {
    const track = this.eventsTrack()?.nativeElement;
    const card = track?.firstElementChild as HTMLElement | null;
    if (!track || !card) return;
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    const distance = (card.offsetWidth + gap) * step * (this.rtl ? -1 : 1);
    track.scrollBy({ left: distance, behavior: "smooth" });
  }

  @HostListener("window:resize")
  updateArrows(): void {
    const track = this.eventsTrack()?.nativeElement;
    if (!track) return;
    // scrollLeft runs from 0 downwards in a right-to-left track: use its size.
    const offset = Math.abs(track.scrollLeft);
    const room = track.scrollWidth - track.clientWidth;
    this.eventsAtStart.set(offset <= 1);
    this.eventsAtEnd.set(room <= 1 || offset >= room - 1);
  }

  /* ── Helpers ──────────────────────────────────────────────────────────── */

  /** The short text of an event card: its summary, else its body as plain text. */
  summary(item: EventItem): string {
    const source = item.body_summary || item.body || "";
    return source
      .replace(/<[^>]*>/g, " ")
      .replace(/&nbsp;/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  /**
   * A date as the end of the page shows it, in the page's language:
   * "٤ جمادى الأولى ١٤٤٨هـ الموافق ١٥ أكتوبر ٢٠٢٦م – ٤:١٣ م بتوقيت السعودية"
   * (the time and the time zone only when withTime is true).
   */
  private fullDate(date: Date, withTime: boolean): string {
    if (isNaN(date.getTime())) return "";
    const ar = this.lang === "ar";
    const zone = "Asia/Riyadh";
    const day: Intl.DateTimeFormatOptions = {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: zone,
    };
    try {
      const hijri = new Intl.DateTimeFormat(
        ar ? "ar-SA-u-ca-islamic-umalqura-nu-arab" : "en-GB-u-ca-islamic-umalqura",
        day,
      )
        .format(date)
        .replace(/\s+هـ$/, "هـ");
      const gregorian = new Intl.DateTimeFormat(
        ar ? "ar-u-ca-gregory-nu-arab" : "en-GB",
        day,
      ).format(date);
      let text = ar
        ? `${hijri} الموافق ${gregorian}م`
        : `${hijri}, corresponding to ${gregorian}`;
      if (withTime) {
        const time = new Intl.DateTimeFormat(ar ? "ar-u-nu-arab" : "en-GB", {
          hour: "numeric",
          minute: "2-digit",
          hour12: true,
          timeZone: zone,
        }).format(date);
        text += ar ? ` – ${time} بتوقيت السعودية` : ` – ${time} Saudi Arabia time`;
      }
      return text;
    } catch {
      return "";
    }
  }

  useFallback(event: Event): void {
    const img = event.target as HTMLImageElement;
    if (!img.src.endsWith(FALLBACK_IMAGE)) img.src = FALLBACK_IMAGE;
  }

  private toXPosts(items: Record<string, unknown>[]): XPost[] {
    const text = (v: unknown) => (typeof v === "string" ? v : "");
    return items
      .map((raw, i) => {
        const image = raw["image"] as { url?: string } | string | undefined;
        return {
          id: text(raw["id"]) || String(i),
          text: text(raw["text"]),
          image: typeof image === "string" ? image : (image?.url ?? ""),
          url: text(raw["url"]) || X_ACCOUNT_URL,
        };
      })
      .filter((post) => !!post.text || !!post.image);
  }
}
