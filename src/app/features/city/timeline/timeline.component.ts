/** @format */

import {
  Component,
  inject,
  signal,
  computed,
  effect,
  ChangeDetectionStrategy,
  ViewChild,
  ElementRef,
} from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { TranslatePipe } from "@ngx-translate/core";
import { BreadcrumbComponent } from "../../../shared/components/breadcrumb/breadcrumb.component";
import { LangService } from "../../../core/services/lang.service";
import {
  HugeiconsIconComponent,
  ArrowRight01Icon,
  ArrowLeft01Icon,
  ArrowLeft02Icon,
  TimeQuarterIcon,
  Image01Icon,
  ListViewIcon,
  ArrowUp01Icon,
  ArrowExpandDiagonalIcon,
  ImageNotFound01Icon,
  Cancel01Icon,
} from "../../../shared/icons";

/* ─── Data types ────────────────────────────────────────────────────────────── */

interface Slide {
  title: string;
  text: string[];
  ref: string;
  url: string;
}

interface Period {
  title: string;
  time: string;
  text: string[];
  slides: Slide[];
  coverUrl: string;
}

const IMG_BASE = "assets/img/timeline/";

@Component({
  selector: "app-timeline",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslatePipe, BreadcrumbComponent, HugeiconsIconComponent],
  styles: [
    `
      :host {
        display: block;
      }

      /* ═══════════════════════════════════════════════════════
         HERO
      ═══════════════════════════════════════════════════════ */
      .tl-hero {
        background: linear-gradient(
          140deg,
          var(--colors-brand-950, #092a1e) 0%,
          var(--colors-brand-800, #14573a) 45%,
          var(--colors-brand-600, #1b8354) 100%
        );
        position: relative;
        overflow: hidden;
        padding: 52px 32px 44px;
      }
      .tl-hero::before {
        content: "";
        position: absolute;
        inset: 0;
        background:
          radial-gradient(
            ellipse at 15% 60%,
            rgba(255, 255, 255, 0.06) 0%,
            transparent 50%
          ),
          radial-gradient(
            circle at 85% 25%,
            rgba(255, 255, 255, 0.04) 0%,
            transparent 40%
          );
        pointer-events: none;
      }
      /* decorative rings */
      .tl-hero-ring {
        position: absolute;
        border-radius: 50%;
        pointer-events: none;
        border: 1px solid rgba(255, 255, 255, 0.07);
      }
      .tl-hero-ring.r1 {
        width: 360px;
        height: 360px;
        top: -140px;
        inset-inline-end: -100px;
      }
      .tl-hero-ring.r2 {
        width: 220px;
        height: 220px;
        bottom: -80px;
        inset-inline-start: -60px;
      }

      .tl-hero-inner {
        position: relative;
        max-width: var(--dga-container-max, 1280px);
        margin-inline: auto;
        display: flex;
        align-items: flex-end;
        justify-content: space-between;
        gap: 24px;
        flex-wrap: wrap;
      }
      .tl-hero-eyebrow {
        display: inline-flex;
        align-items: center;
        gap: 7px;
        background: rgba(255, 255, 255, 0.1);
        border: 1px solid rgba(255, 255, 255, 0.18);
        border-radius: var(--radius-full);
        padding: 4px 14px;
        font-size: 12px;
        font-family: var(--IBMPlexSansAR-M);
        color: rgba(255, 255, 255, 0.8);
        margin-bottom: 14px;
        letter-spacing: 0.3px;
      }
      .tl-hero-eyebrow i {
        font-size: 14px;
      }
      .tl-hero-title {
        font-family: var(--IBMPlexSansAR-B);
        font-size: clamp(28px, 4vw, 52px);
        font-weight: 700;
        color: #fff;
        margin: 0 0 8px;
        line-height: 1.15;
      }
      .tl-hero-sub {
        font-family: var(--IBMPlexSansAR-R);
        font-size: var(--Text-mdF, 16px);
        color: rgba(255, 255, 255, 0.65);
        margin: 0;
        max-width: 480px;
        line-height: 1.7;
      }
      .tl-hero-count {
        background: rgba(255, 255, 255, 0.1);
        border: 1px solid rgba(255, 255, 255, 0.18);
        border-radius: var(--radius-xl, 12px);
        padding: 16px 28px;
        text-align: center;
        backdrop-filter: blur(8px);
        flex-shrink: 0;
      }
      .tl-hero-count-num {
        font-family: var(--IBMPlexSansAR-B);
        font-size: clamp(28px, 3vw, 40px);
        font-weight: 700;
        color: #fff;
        line-height: 1;
      }
      .tl-hero-count-lbl {
        font-family: var(--IBMPlexSansAR-R);
        font-size: 12px;
        color: rgba(255, 255, 255, 0.6);
        margin-top: 6px;
      }
      @media (max-width: 768px) {
        .tl-hero {
          padding: 40px 20px 36px;
        }
        .tl-hero-count {
          display: none;
        }
      }

      /* ═══════════════════════════════════════════════════════
         MAIN WRAP
      ═══════════════════════════════════════════════════════ */
      .tl-wrap {
        max-width: var(--dga-container-max, 1280px);
        margin-inline: auto;
        padding-block: var(--spacing-5xl, 40px);
        padding-inline: var(--spacing-8xl, 80px);
      }
      /* Gutters — none on extra-large (max-width centers), padding below */
      @media (max-width: 1280px) {
        .tl-wrap {
          padding-inline: var(--spacing-8xl, 80px);
        }
      }
      @media (max-width: 991px) {
        .tl-wrap {
          padding-inline: var(--spacing-3xl, 24px);
        }
      }
      @media (max-width: 768px) {
        .tl-wrap {
          padding-inline: var(--spacing-2xl, 20px);
          padding-block: 24px;
        }
      }
      @media (max-width: 600px) {
        .tl-wrap {
          padding-inline: var(--spacing-xl, 16px);
        }
      }

      /* ═══════════════════════════════════════════════════════
         TIMELINE RAIL NAVIGATOR
      ═══════════════════════════════════════════════════════ */
      .nav-outer {
        position: relative;
        margin-bottom: 36px;
      }
      /* scroll fade edges */
      .nav-outer::before,
      .nav-outer::after {
        content: "";
        position: absolute;
        top: 0;
        bottom: 0;
        width: 60px;
        z-index: 2;
        pointer-events: none;
      }
      .nav-outer::before {
        inset-inline-start: 0;
        background: linear-gradient(
          to inline-end,
          var(--colors-gray-50),
          transparent
        );
      }
      .nav-outer::after {
        inset-inline-end: 0;
        background: linear-gradient(
          to inline-start,
          var(--colors-gray-50),
          transparent
        );
      }

      .nav-strip {
        display: flex;
        align-items: flex-end;
        overflow-x: auto;
        scroll-behavior: smooth;
        scrollbar-width: none;
        padding: 20px 60px 0;
        gap: 0;
        position: relative;
      }
      .nav-strip::-webkit-scrollbar {
        display: none;
      }

      /* horizontal connecting line */
      .nav-strip::before {
        content: "";
        position: absolute;
        bottom: 28px;
        inset-inline-start: 0;
        inset-inline-end: 0;
        height: 2px;
        background: var(--colors-gray-200);
        z-index: 0;
      }

      .nav-btn {
        flex-shrink: 0;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 6px;
        padding: 0 20px 20px;
        border: none;
        background: transparent;
        cursor: pointer;
        position: relative;
        z-index: 1;
        min-width: 100px;
      }

      /* dot on the line */
      .nav-btn-dot {
        width: 14px;
        height: 14px;
        border-radius: 50%;
        background: var(--colors-gray-300);
        border: 3px solid var(--colors-gray-50);
        transition:
          background 0.25s,
          transform 0.25s,
          box-shadow 0.25s;
        order: 2;
      }
      .nav-btn:hover .nav-btn-dot {
        background: var(--colors-brand-400);
        transform: scale(1.25);
      }
      .nav-btn.active .nav-btn-dot {
        background: var(--colors-brand-600);
        transform: scale(1.5);
        box-shadow:
          0 0 0 4px var(--colors-brand-100),
          0 0 0 6px var(--colors-brand-200);
      }

      .nav-btn-time {
        font-family: var(--IBMPlexSansAR-B);
        font-size: 13px;
        font-weight: 700;
        color: var(--colors-gray-500);
        transition: color 0.25s;
        white-space: nowrap;
        order: 1;
      }
      .nav-btn:hover .nav-btn-time,
      .nav-btn.active .nav-btn-time {
        color: var(--colors-brand-700);
      }
      .nav-btn.active .nav-btn-time {
        font-size: 15px;
      }

      .nav-btn-photos {
        font-family: var(--IBMPlexSansAR-R);
        font-size: 11px;
        color: var(--colors-gray-400);
        display: flex;
        align-items: center;
        gap: 3px;
        order: 3;
        transition: color 0.2s;
      }
      .nav-btn.active .nav-btn-photos {
        color: var(--colors-brand-600);
      }

      /* scroll arrows */
      .nav-arrow {
        position: absolute;
        top: 63%;
        transform: translateY(-50%);
        width: 36px;
        height: 36px;
        border-radius: 50%;
        background: var(--colors-white);
        border: 1px solid var(--colors-gray-200);
        box-shadow: var(--shadow-sm);
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 16px;
        color: var(--colors-brand-600);
        transition:
          background 0.2s,
          box-shadow 0.2s;
        z-index: 3;
      }
      .nav-arrow:hover:not(:disabled) {
        background: var(--colors-brand-600);
        color: #fff;
        box-shadow: var(--shadow-md);
      }
      .nav-arrow:disabled {
        opacity: 0.4;
        cursor: default;
        box-shadow: none;
      }
      .nav-arrow.left {
        inset-inline-end: -10px;
      }
      .nav-arrow.right {
        inset-inline-start: -10px;
      }

      /* ═══════════════════════════════════════════════════════
         PERIOD CARD
      ═══════════════════════════════════════════════════════ */
      .period-card {
        background: var(--colors-white);
        border-radius: 16px;
        box-shadow: var(--shadow-lg);
        overflow: hidden;
        display: grid;
        grid-template-columns: 1fr;
      }

      /* ── Image panel ──────────────────────────────────────── */
      .card-img-panel {
        position: relative;
        min-height: 420px;
        background: linear-gradient(
          135deg,
          var(--colors-brand-900),
          var(--colors-brand-600)
        );
        overflow: hidden;
      }
      .card-img-panel img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
        position: absolute;
        inset: 0;
        transition: transform 0.8s ease;
      }
      .period-card:hover .card-img-panel img {
        transform: scale(1.04);
      }

      .img-overlay {
        position: absolute;
        inset: 0;
        background: linear-gradient(
          to top,
          rgba(0, 0, 0, 0.85) 0%,
          rgba(0, 0, 0, 0.35) 40%,
          transparent 70%
        );
      }
      .img-overlay-top {
        position: absolute;
        inset: 0;
        background: linear-gradient(
          to bottom,
          rgba(0, 0, 0, 0.4) 0%,
          transparent 35%
        );
      }

      .img-era-badge {
        position: absolute;
        top: 24px;
        inset-inline-start: 28px;
        display: flex;
        align-items: center;
        gap: 8px;
        background: rgba(255, 255, 255, 0.12);
        border: 1px solid rgba(255, 255, 255, 0.2);
        border-radius: var(--radius-full);
        padding: 6px 16px;
        backdrop-filter: blur(8px);
      }
      .img-era-badge i {
        font-size: 14px;
        color: rgba(255, 255, 255, 0.8);
      }
      .img-era-badge span {
        font-family: var(--IBMPlexSansAR-M);
        font-size: 13px;
        color: rgba(255, 255, 255, 0.9);
      }

      .img-era-info {
        position: absolute;
        bottom: 0;
        inset-inline-start: 0;
        inset-inline-end: 0;
        padding: 36px 36px 32px;
      }
      .img-era-time {
        font-family: var(--IBMPlexSansAR-B);
        font-size: clamp(36px, 5vw, 64px);
        font-weight: 700;
        color: #fff;
        line-height: 1;
        display: block;
        text-shadow: 0 2px 20px rgba(0, 0, 0, 0.4);
      }
      .img-era-title {
        font-family: var(--IBMPlexSansAR-R);
        font-size: var(--Text-lgF, 18px);
        color: rgba(255, 255, 255, 0.8);
        margin-top: 6px;
        display: block;
      }
      .img-photo-count {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        margin-top: 14px;
        background: rgba(255, 255, 255, 0.15);
        border: 1px solid rgba(255, 255, 255, 0.2);
        border-radius: var(--radius-full);
        padding: 5px 14px;
        font-family: var(--IBMPlexSansAR-M);
        font-size: 13px;
        color: rgba(255, 255, 255, 0.85);
        cursor: pointer;
        transition: background 0.2s;
      }
      .img-photo-count:hover {
        background: rgba(255, 255, 255, 0.25);
      }
      .img-photo-count i {
        font-size: 15px;
      }

      /* ── Content panel ────────────────────────────────────── */
      .card-content {
        display: grid;
        grid-template-columns: 1fr 340px;
      }
      @media (max-width: 900px) {
        .card-content {
          grid-template-columns: 1fr;
        }
      }

      /* Events column */
      .events-col {
        padding: 32px 36px;
        border-inline-end: 1px solid var(--colors-gray-100);
        display: flex;
        flex-direction: column;
        gap: 20px;
      }
      @media (max-width: 900px) {
        .events-col {
          border-inline-end: none;
          border-bottom: 1px solid var(--colors-gray-100);
          padding: 24px 20px;
        }
      }

      .col-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
      }
      .col-title {
        font-family: var(--IBMPlexSansAR-B);
        font-size: var(--Text-mdF, 16px);
        font-weight: 700;
        color: var(--colors-title-Default);
        margin: 0;
        display: flex;
        align-items: center;
        gap: 9px;
      }
      .col-title i {
        font-size: 20px;
        color: var(--colors-brand-600);
      }
      .col-count {
        background: var(--colors-brand-50);
        border: 1px solid var(--colors-brand-200);
        border-radius: 4px;
        padding: 2px 10px;
        font-family: var(--IBMPlexSansAR-M);
        font-size: 12px;
        color: var(--colors-brand-700);
      }

      /* Collapse toggle */
      .panel-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        cursor: pointer;
        user-select: none;
      }
      .panel-chevron {
        font-size: 16px;
        color: var(--colors-brand-500);
        transition: transform 0.3s cubic-bezier(0.34, 1.2, 0.64, 1);
        flex-shrink: 0;
      }
      .panel-chevron.collapsed {
        transform: rotate(-90deg);
      }
      .panel-body {
        display: grid;
        grid-template-rows: 1fr;
        transition:
          grid-template-rows 0.32s ease,
          opacity 0.28s ease,
          margin-top 0.28s ease;
        opacity: 1;
        overflow: hidden;
      }
      .panel-body.collapsed {
        grid-template-rows: 0fr;
        opacity: 0;
      }
      .panel-body-inner {
        min-height: 0;
        overflow: hidden;
      }

      /* Events list */
      .events-list {
        list-style: none;
        margin: 0;
        padding: 0;
        display: flex;
        flex-direction: column;
        gap: 4px;
      }

      .event-item {
        display: flex;
        gap: 12px;
        align-items: flex-start;
        padding: 10px 12px;
        border-radius: var(--radius-md, 8px);
        border-inline-start: 3px solid transparent;
        transition:
          background 0.18s,
          border-color 0.18s;
      }
      .event-item:hover {
        background: var(--colors-brand-50);
        border-inline-start-color: var(--colors-brand-300);
      }
      .event-year {
        font-family: var(--IBMPlexSansAR-B);
        font-size: 12px;
        font-weight: 700;
        background: var(--colors-brand-600);
        color: #fff;
        border-radius: var(--radius-full);
        padding: 2px 9px;
        white-space: nowrap;
        flex-shrink: 0;
        margin-top: 2px;
      }
      .event-text {
        font-family: var(--IBMPlexSansAR-R);
        font-size: 14px;
        color: var(--colors-gray-700);
        line-height: 1.75;
        margin: 0;
      }

      /* Photos column */
      .photos-col {
        padding: 32px 28px;
        display: flex;
        flex-direction: column;
        gap: 16px;
      }
      @media (max-width: 900px) {
        .photos-col {
          padding: 24px 20px;
          background: var(--colors-white);
        }
      }

      .photos-grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 8px;
      }
      .photo-thumb {
        aspect-ratio: 1;
        border-radius: var(--radius-xl, 12px);
        overflow: hidden;
        cursor: pointer;
        position: relative;
        background: var(--colors-gray-200);
        box-shadow: var(--shadow-xs);
        transition:
          transform 0.25s,
          box-shadow 0.25s;
      }
      .photo-thumb:hover {
        transform: scale(1.04);
        box-shadow: var(--shadow-md);
      }
      .photo-thumb img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
        transition: transform 0.4s ease;
      }
      .photo-thumb:hover img {
        transform: scale(1.1);
      }
      .photo-thumb-ov {
        position: absolute;
        inset: 0;
        background: rgba(0, 0, 0, 0);
        display: flex;
        align-items: center;
        justify-content: center;
        transition: background 0.25s;
        border-radius: inherit;
      }
      .photo-thumb:hover .photo-thumb-ov {
        background: rgba(0, 0, 0, 0.3);
      }
      .photo-thumb-ov i {
        font-size: 22px;
        color: #fff;
        opacity: 0;
        transition: opacity 0.25s;
        filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.4));
      }
      .photo-thumb:hover .photo-thumb-ov i {
        opacity: 1;
      }

      .more-btn {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 7px;
        padding: 10px 18px;
        background: var(--colors-white);
        border: 1px solid var(--colors-brand-200);
        border-radius: var(--radius-xl, 12px);
        color: var(--colors-brand-700);
        font-family: var(--IBMPlexSansAR-M);
        font-size: 13px;
        cursor: pointer;
        transition:
          background 0.2s,
          box-shadow 0.2s;
        box-shadow: var(--shadow-xs);
      }
      .more-btn:hover {
        background: var(--colors-brand-600);
        color: #fff;
        border-color: var(--colors-brand-600);
        box-shadow: var(--shadow-sm);
      }

      .no-photos {
        text-align: center;
        padding: 32px 16px;
        color: var(--colors-gray-400);
        font-family: var(--IBMPlexSansAR-R);
        font-size: 13px;
      }
      .no-photos i {
        font-size: 36px;
        display: block;
        margin-bottom: 10px;
        color: var(--colors-gray-300);
      }

      /* ── Period nav footer ────────────────────────────────── */
      .period-nav {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 18px 32px;
        border-top: 1px solid var(--colors-gray-100);
        background: var(--colors-gray-25, #fcfcfd);
        gap: 12px;
      }
      .pnav-btn {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 10px 22px;
        border: 1px solid var(--colors-gray-200);
        border-radius: 4px;
        background: var(--colors-white);
        color: var(--colors-gray-700);
        font-family: var(--IBMPlexSansAR-M);
        font-size: 14px;
        cursor: pointer;
        transition:
          background 0.2s,
          border-color 0.2s,
          color 0.2s,
          box-shadow 0.2s;
        min-width: 120px;
        box-shadow: var(--shadow-xs);
      }
      .pnav-btn:hover:not(:disabled) {
        background: var(--colors-brand-600);
        border-color: var(--colors-brand-600);
        color: #fff;
        box-shadow: var(--shadow-sm);
      }
      .pnav-btn:disabled {
        opacity: 0.35;
        cursor: not-allowed;
      }
      .pnav-btn i {
        font-size: 16px;
      }

      /* Progress dots */
      .period-dots {
        display: flex;
        align-items: center;
        gap: 6px;
        flex-wrap: wrap;
        justify-content: center;
        max-width: 300px;
      }
      .p-dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: var(--colors-gray-200);
        cursor: pointer;
        transition:
          background 0.2s,
          transform 0.2s;
        flex-shrink: 0;
      }
      .p-dot.active {
        background: var(--colors-brand-600);
        transform: scale(1.5);
      }
      .p-dot:hover:not(.active) {
        background: var(--colors-brand-300);
        transform: scale(1.25);
      }

      /* ═══════════════════════════════════════════════════════
         LIGHTBOX
      ═══════════════════════════════════════════════════════ */
      .lb-backdrop {
        position: fixed;
        inset: 0;
        z-index: 9000;
        background: rgba(0, 0, 0, 0.92);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 24px;
        animation: lb-in 0.2s ease;
        backdrop-filter: blur(4px);
      }
      @keyframes lb-in {
        from {
          opacity: 0;
        }
        to {
          opacity: 1;
        }
      }

      .lb-dialog {
        background: #111;
        border-radius: var(--radius-3xl, 24px);
        overflow: hidden;
        width: 100%;
        max-width: 1280px;
        max-height: 95vh;
        display: grid;
        grid-template-columns: 1fr 380px;
        animation: lb-pop 0.28s cubic-bezier(0.34, 1.2, 0.64, 1);
        box-shadow: 0 40px 80px rgba(0, 0, 0, 0.7);
      }
      @keyframes lb-pop {
        from {
          transform: scale(0.94);
          opacity: 0;
        }
        to {
          transform: scale(1);
          opacity: 1;
        }
      }
      @media (max-width: 700px) {
        .lb-dialog {
          grid-template-columns: 1fr;
          max-height: 96vh;
        }
      }

      .lb-img-pane {
        background: #080808;
        display: flex;
        align-items: center;
        justify-content: center;
        position: relative;
        min-height: 360px;
        overflow: hidden;
      }
      .lb-img {
        max-width: 100%;
        max-height: 88vh;
        object-fit: contain;
        display: block;
        transition: opacity 0.18s;
      }
      .lb-img.fading {
        opacity: 0;
      }

      .lb-arr {
        position: absolute;
        top: 50%;
        transform: translateY(-50%);
        width: 44px;
        height: 44px;
        border-radius: 50%;
        background: var(--colors-brand-600);
        border: 1px solid var(--colors-brand-500);
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        color: #fff;
        font-size: 18px;
        transition: background 0.2s;
        z-index: 2;
      }
      .lb-arr:hover {
        background: var(--colors-brand-700);
        border-color: var(--colors-brand-700);
      }
      .lb-arr.left {
        inset-inline-start: 14px;
      }
      .lb-arr.right {
        inset-inline-end: 14px;
      }

      .lb-count {
        position: absolute;
        bottom: 16px;
        left: 50%;
        transform: translateX(-50%);
        background: rgba(0, 0, 0, 0.6);
        color: rgba(255, 255, 255, 0.85);
        font-family: var(--IBMPlexSansAR-R);
        font-size: 12px;
        padding: 4px 14px;
        border-radius: var(--radius-full);
        white-space: nowrap;
        backdrop-filter: blur(4px);
        border: 1px solid rgba(255, 255, 255, 0.1);
      }

      .lb-text-pane {
        display: flex;
        flex-direction: column;
        overflow: hidden;
        background: #1a1a1a;
        border-inline-start: 1px solid rgba(255, 255, 255, 0.07);
      }
      .lb-text-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 18px 20px;
        border-bottom: 1px solid rgba(255, 255, 255, 0.07);
        flex-shrink: 0;
        background: linear-gradient(
          135deg,
          var(--colors-brand-900),
          var(--colors-brand-800)
        );
      }
      .lb-period-time {
        font-family: var(--IBMPlexSansAR-B);
        font-size: 18px;
        font-weight: 700;
        color: #fff;
      }
      .lb-close {
        width: 34px;
        height: 34px;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.1);
        border: 1px solid rgba(255, 255, 255, 0.15);
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        color: rgba(255, 255, 255, 0.8);
        font-size: 15px;
        transition:
          background 0.2s,
          color 0.2s;
      }
      .lb-close:hover {
        background: var(--colors-error-600, #d92d20);
        color: #fff;
        border-color: transparent;
      }

      .lb-text-body {
        flex: 1;
        overflow-y: auto;
        padding: 20px;
        scrollbar-width: thin;
        scrollbar-color: rgba(255, 255, 255, 0.15) transparent;
      }
      .lb-text-body::-webkit-scrollbar {
        width: 4px;
      }
      .lb-text-body::-webkit-scrollbar-thumb {
        background: rgba(255, 255, 255, 0.15);
        border-radius: 2px;
      }

      .lb-slide-title {
        font-family: var(--IBMPlexSansAR-SB);
        font-size: var(--Text-mdF, 16px);
        font-weight: 700;
        color: #fff;
        margin: 0 0 12px;
        line-height: 1.4;
      }
      .lb-slide-text {
        font-family: var(--IBMPlexSansAR-R);
        font-size: 13px;
        color: rgba(255, 255, 255, 0.6);
        line-height: 1.85;
        margin: 0 0 8px;
      }

      .lb-thumbs {
        display: flex;
        gap: 6px;
        padding: 12px 16px;
        border-top: 1px solid rgba(255, 255, 255, 0.07);
        flex-shrink: 0;
        overflow-x: auto;
        scrollbar-width: none;
        background: rgba(255, 255, 255, 0.03);
      }
      .lb-thumbs::-webkit-scrollbar {
        display: none;
      }
      .lb-thumb {
        width: 48px;
        height: 48px;
        border-radius: var(--radius-md, 8px);
        overflow: hidden;
        cursor: pointer;
        flex-shrink: 0;
        border: 2px solid transparent;
        transition:
          border-color 0.2s,
          transform 0.15s,
          opacity 0.2s;
        opacity: 0.55;
      }
      .lb-thumb.active {
        border-color: var(--colors-brand-400);
        transform: scale(1.1);
        opacity: 1;
      }
      .lb-thumb:hover:not(.active) {
        opacity: 0.85;
      }
      .lb-thumb img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }

      /* ═══════════════════════════════════════════════════════
         SKELETON
      ═══════════════════════════════════════════════════════ */
      .skel {
        background: linear-gradient(
          90deg,
          var(--colors-gray-100) 25%,
          var(--colors-gray-50) 50%,
          var(--colors-gray-100) 75%
        );
        background-size: 400% 100%;
        animation: sk-sh 1.4s ease infinite;
        border-radius: var(--radius-md);
      }
      @keyframes sk-sh {
        0% {
          background-position: 100% 0;
        }
        100% {
          background-position: -100% 0;
        }
      }

      /* ═══════════════════════════════════════════════════════
         ERROR STATE
      ═══════════════════════════════════════════════════════ */
      .empty-state {
        text-align: center;
        padding: 80px 20px;
        color: var(--colors-gray-400);
        font-family: var(--IBMPlexSansAR-R);
        font-size: 16px;
      }
      .empty-state i {
        font-size: 56px;
        display: block;
        margin-bottom: 16px;
        color: var(--colors-gray-300);
      }
    `,
  ],
  template: `
    <app-breadcrumb
      [items]="[
        { label: ('navbar.home' | translate), route: ['/', lang] },
        { label: ('city.title' | translate), route: ['/', lang, 'city'] },
        { label: ('timeline.title' | translate) },
      ]"
      [pageTitle]="'timeline.title' | translate"
    />

    <!-- ══ HERO ═══════════════════════════════════════════════════════════════ -->
    <!-- <div class="tl-hero">
      <div class="tl-hero-ring r1"></div>
      <div class="tl-hero-ring r2"></div>
      <div class="tl-hero-inner">
        <div>
          <div class="tl-hero-eyebrow">
            <hugeicons-icon [icon]="TimeQuarterIcon" [size]="20" />
            {{ "timeline.title" | translate }}
          </div>
          <h1 class="tl-hero-title">{{ "city.title" | translate }}</h1>
          <p class="tl-hero-sub">{{ "timeline.title" | translate }}</p>
        </div>
        @if (!loading() && !error()) {
          <div class="tl-hero-count">
            <div class="tl-hero-count-num">{{ periods().length }}</div>
            <div class="tl-hero-count-lbl">
              {{ "timeline.events" | translate }}
            </div>
          </div>
        }
      </div>
    </div> -->

    <div class="tl-wrap">
      <!-- ── Loading skeleton ────────────────────────────────────────────── -->
      @if (loading()) {
        <div
          class="skel"
          style="height:120px;border-radius:16px;margin-bottom:36px"
        ></div>
        <div
          style="border-radius:24px;overflow:hidden;box-shadow:var(--shadow-md)"
        >
          <div class="skel" style="min-height:420px"></div>
          <div style="display:grid;grid-template-columns:1fr 340px">
            <div
              style="padding:32px 36px;display:flex;flex-direction:column;gap:12px;background:#fff"
            >
              <div
                class="skel"
                style="height:18px;width:35%;border-radius:99px"
              ></div>
              @for (n of [1, 2, 3, 4, 5, 6, 7, 8]; track n) {
                <div class="skel" style="height:13px;border-radius:4px"></div>
              }
            </div>
            <div
              style="padding:28px;display:grid;grid-template-columns:repeat(3,1fr);gap:8px;align-content:start;background:var(--colors-gray-50)"
            >
              @for (n of [1, 2, 3, 4, 5, 6]; track n) {
                <div
                  class="skel"
                  style="aspect-ratio:1;border-radius:12px"
                ></div>
              }
            </div>
          </div>
        </div>

        <!-- ── Error ──────────────────────────────────────────────────────── -->
      } @else if (error()) {
        <div class="empty-state">
          <hugeicons-icon [icon]="TimeQuarterIcon" [size]="20" />
          <p>{{ "common.error" | translate }}</p>
        </div>

        <!-- ── Content ────────────────────────────────────────────────────── -->
      } @else {
        <!-- ── Timeline rail ────────────────────────────────────────────── -->
        <div class="nav-outer">
          <button
            class="nav-arrow left"
            [disabled]="!canNavArrow(-1)"
            (click)="navArrow(-1)"
          >
            <hugeicons-icon
              [icon]="lang === 'en' ? ArrowRight01Icon : ArrowLeft01Icon"
              [size]="18"
            />
          </button>

          <div class="nav-strip" #navStrip>
            @for (p of periods(); track p.time; let pi = $index) {
              <button
                class="nav-btn"
                [class.active]="activeIdx() === pi"
                (click)="selectPeriod(pi)"
              >
                <span class="nav-btn-time">{{ p.time }}</span>
                <span class="nav-btn-dot"></span>
                <!-- @if (p.slides.length) {
                  <span class="nav-btn-photos">
                    <hugeicons-icon [icon]="Image01Icon" [size]="14" />{{ p.slides.length }}
                  </span>
                } -->
              </button>
            }
          </div>

          <button
            class="nav-arrow right"
            [disabled]="!canNavArrow(1)"
            (click)="navArrow(1)"
          >
            <hugeicons-icon
              [icon]="lang === 'en' ? ArrowLeft01Icon : ArrowRight01Icon"
              [size]="18"
            />
          </button>
        </div>

        <!-- ── Active period card ──────────────────────────────────────── -->
        @if (activePeriod(); as p) {
          <div class="period-card">
            <!-- Image panel -->
            <div class="card-img-panel">
              @if (p.coverUrl) {
                <img [src]="p.coverUrl" [alt]="p.time" loading="lazy" />
              }
              <div class="img-overlay-top"></div>
              <div class="img-overlay"></div>

              <div class="img-era-badge">
                <hugeicons-icon [icon]="TimeQuarterIcon" [size]="20" />
                <span>{{ "timeline.title" | translate }}</span>
              </div>

              <div class="img-era-info">
                <span class="img-era-time">{{ p.time }}</span>
                <span class="img-era-title">{{ p.title }}</span>
                @if (p.slides.length) {
                  <div class="img-photo-count" (click)="openLightbox(0)">
                    <hugeicons-icon [icon]="Image01Icon" [size]="14" />
                    {{ p.slides.length }}
                    {{ "timeline.viewPhotos" | translate }}
                  </div>
                }
              </div>
            </div>

            <!-- Events + Photos -->
            <div class="card-content">
              <!-- Events column -->
              <div class="events-col">
                <div
                  class="panel-header"
                  (click)="eventsOpen.set(!eventsOpen())"
                >
                  <h3 class="col-title">
                    <hugeicons-icon [icon]="ListViewIcon" [size]="16" />
                    {{ "timeline.events" | translate }}
                    <span class="col-count">{{ eventsOf(p).length }}</span>
                  </h3>
                  <hugeicons-icon
                    [icon]="ArrowUp01Icon"
                    [size]="18"
                    class="panel-chevron"
                    [class.collapsed]="!eventsOpen()"
                  />
                </div>
                <div class="panel-body" [class.collapsed]="!eventsOpen()">
                  <div class="panel-body-inner">
                    <ul class="events-list">
                      @for (line of eventsOf(p); track $index) {
                        <li class="event-item">
                          @if (yearOf(line); as yr) {
                            <span class="event-year">{{ yr }}</span>
                          }
                          <p class="event-text">{{ bodyOf(line) }}</p>
                        </li>
                      }
                    </ul>
                  </div>
                </div>
              </div>

              <!-- Photos column -->
              <div class="photos-col">
                <div
                  class="panel-header"
                  (click)="photosOpen.set(!photosOpen())"
                >
                  <h3 class="col-title">
                    <hugeicons-icon [icon]="Image01Icon" [size]="14" />
                    {{ "timeline.viewPhotos" | translate }}
                    @if (p.slides.length) {
                      <span class="col-count">{{ p.slides.length }}</span>
                    }
                  </h3>
                  <hugeicons-icon
                    [icon]="ArrowUp01Icon"
                    [size]="18"
                    class="panel-chevron"
                    [class.collapsed]="!photosOpen()"
                  />
                </div>
                <div class="panel-body" [class.collapsed]="!photosOpen()">
                  <div class="panel-body-inner">
                    @if (p.slides.length) {
                      <div class="photos-grid">
                        @for (
                          s of p.slides.slice(0, 6);
                          track s.ref;
                          let si = $index
                        ) {
                          <div class="photo-thumb" (click)="openLightbox(si)">
                            <img
                              [src]="s.url"
                              [alt]="s.text[0] || p.time"
                              loading="lazy"
                            />
                            <div class="photo-thumb-ov">
                              <hugeicons-icon
                                [icon]="ArrowExpandDiagonalIcon"
                                [size]="20"
                              />
                            </div>
                          </div>
                        }
                      </div>
                      @if (p.slides.length > 6) {
                        <button
                          class="more-btn"
                          style="margin-top:12px;width:100%"
                          (click)="openLightbox(6)"
                        >
                          <hugeicons-icon [icon]="Image01Icon" [size]="14" />
                          +{{ p.slides.length - 6 }}
                          {{ "timeline.viewPhotos" | translate }}
                        </button>
                      }
                    } @else {
                      <div class="no-photos">
                        <hugeicons-icon
                          [icon]="ImageNotFound01Icon"
                          [size]="32"
                        />
                        {{ "timeline.noPhotos" | translate }}
                      </div>
                    }
                  </div>
                </div>
              </div>
            </div>

            <!-- Prev / Next footer -->
            <div class="period-nav">
              <button
                class="pnav-btn"
                [disabled]="activeIdx() === 0"
                (click)="selectPeriod(activeIdx() - 1)"
              >
                <hugeicons-icon
                  [icon]="lang === 'ar' ? ArrowRight01Icon : ArrowLeft01Icon"
                  [size]="18"
                />
                {{ activeIdx() > 0 ? periods()[activeIdx() - 1].time : "" }}
              </button>

              <div class="period-dots">
                @for (p of periods(); track p.time; let pi = $index) {
                  <span
                    class="p-dot"
                    [class.active]="activeIdx() === pi"
                    (click)="selectPeriod(pi)"
                  >
                  </span>
                }
              </div>

              <button
                class="pnav-btn"
                [disabled]="activeIdx() === periods().length - 1"
                (click)="selectPeriod(activeIdx() + 1)"
              >
                {{
                  activeIdx() < periods().length - 1
                    ? periods()[activeIdx() + 1].time
                    : ""
                }}
                <hugeicons-icon
                  [icon]="lang === 'ar' ? ArrowLeft01Icon : ArrowRight01Icon"
                  [size]="18"
                />
              </button>
            </div>
          </div>
          <!-- /period-card -->
        }
      }
    </div>

    <!-- ══ LIGHTBOX ═══════════════════════════════════════════════════════════ -->
    @if (lbOpen() && activePeriod().slides.length) {
      <div class="lb-backdrop" (click)="onBackdropClick($event)">
        <div class="lb-dialog" (click)="$event.stopPropagation()">
          <div class="lb-img-pane">
            <button class="lb-arr left" (click)="lbPrev()">
              <hugeicons-icon
                [icon]="lang === 'ar' ? ArrowRight01Icon : ArrowLeft01Icon"
                [size]="18"
              />
            </button>
            <img
              class="lb-img"
              [class.fading]="lbFading()"
              [src]="currentSlide()?.url ?? ''"
              [alt]="currentSlide()?.text?.[0] ?? ''"
            />
            <button class="lb-arr right" (click)="lbNext()">
              <hugeicons-icon
                [icon]="lang === 'ar' ? ArrowLeft01Icon : ArrowRight01Icon"
                [size]="18"
              />
            </button>
            <span class="lb-count">
              {{ lbIdx() + 1 }} / {{ activePeriod()!.slides.length }}
            </span>
          </div>

          <div class="lb-text-pane">
            <div class="lb-text-head">
              <span class="lb-period-time">{{ activePeriod()!.time }}</span>
              <button class="lb-close" (click)="closeLightbox()">
                <hugeicons-icon [icon]="Cancel01Icon" [size]="20" />
              </button>
            </div>
            <div class="lb-text-body">
              @if (currentSlide()?.title) {
                <h3 class="lb-slide-title">{{ currentSlide()!.title }}</h3>
              }
              @for (t of currentSlide()?.text ?? []; track $index) {
                @if (t.trim()) {
                  <p class="lb-slide-text">{{ t }}</p>
                }
              }
            </div>
            <div class="lb-thumbs">
              @for (s of activePeriod()!.slides; track s.ref; let si = $index) {
                <div
                  class="lb-thumb"
                  [class.active]="lbIdx() === si"
                  (click)="lbGoTo(si)"
                >
                  <img [src]="s.url" [alt]="s.text[0]" loading="lazy" />
                </div>
              }
            </div>
          </div>
        </div>
      </div>
    }
  `,
})
export class TimelineComponent {
  @ViewChild("navStrip") navStrip!: ElementRef<HTMLDivElement>;

  readonly ArrowRight01Icon = ArrowRight01Icon;
  readonly ArrowLeft01Icon = ArrowLeft01Icon;
  readonly ArrowLeft02Icon = ArrowLeft02Icon;
  readonly TimeQuarterIcon = TimeQuarterIcon;
  readonly Image01Icon = Image01Icon;
  readonly ListViewIcon = ListViewIcon;
  readonly ArrowUp01Icon = ArrowUp01Icon;
  readonly ArrowExpandDiagonalIcon = ArrowExpandDiagonalIcon;
  readonly ImageNotFound01Icon = ImageNotFound01Icon;
  readonly Cancel01Icon = Cancel01Icon;

  private http = inject(HttpClient);
  private langService = inject(LangService);

  get lang(): string {
    return this.langService.lang();
  }

  periods = signal<Period[]>([]);
  loading = signal(true);
  error = signal(false);
  activeIdx = signal(0);

  activePeriod = computed(() => this.periods()[this.activeIdx()] ?? null);

  // ── Panel toggle state ────────────────────────────────────────────────────
  eventsOpen = signal(true);
  photosOpen = signal(true);

  // ── Lightbox state ────────────────────────────────────────────────────────
  lbOpen = signal(false);
  lbIdx = signal(0);
  lbFading = signal(false);

  currentSlide = computed(() => {
    const p = this.activePeriod();
    if (!p) return null;
    return p.slides[this.lbIdx()] ?? null;
  });

  // ── Data loading ──────────────────────────────────────────────────────────
  constructor() {
    effect((onCleanup) => {
      const lang = this.langService.lang() as "en" | "ar";
      this.loading.set(true);
      this.error.set(false);
      this.activeIdx.set(0);
      this.lbOpen.set(false);

      const sub = this.http
        .get<Record<string, any>>("assets/json/timelineContent.json")
        .subscribe({
          next: (data) => {
            const raw: any[] = data[lang]?.timeline?.period ?? [];
            this.periods.set(this.parsePeriods(raw));
            this.loading.set(false);
          },
          error: () => {
            this.error.set(true);
            this.loading.set(false);
          },
        });

      onCleanup(() => sub.unsubscribe());
    });
  }

  // ── Period navigation ─────────────────────────────────────────────────────
  selectPeriod(idx: number): void {
    const max = this.periods().length - 1;
    this.activeIdx.set(Math.max(0, Math.min(idx, max)));
    this.lbOpen.set(false);
    // Re-open both panels when switching to a new period
    this.eventsOpen.set(true);
    this.photosOpen.set(true);
    this.scrollNavTo(this.activeIdx());
  }

  /**
   * Navigate to the previous/next timeline period via the rail arrows.
   * `visualDir` is the on-screen arrow side: -1 = left button, +1 = right.
   * In RTL the strip runs right→left, so the left arrow advances forward.
   */
  navArrow(visualDir: number): void {
    const step = this.lang === "ar" ? -visualDir : visualDir;
    this.selectPeriod(this.activeIdx() + step);
  }

  /** Whether a rail arrow can move further (used to disable it at the ends). */
  canNavArrow(visualDir: number): boolean {
    const step = this.lang === "ar" ? -visualDir : visualDir;
    const target = this.activeIdx() + step;
    return target >= 0 && target <= this.periods().length - 1;
  }

  private scrollNavTo(idx: number): void {
    setTimeout(() => {
      const el = this.navStrip?.nativeElement;
      if (!el) return;
      const btns = el.querySelectorAll<HTMLElement>(".nav-btn");
      btns[idx]?.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
        inline: "center",
      });
    }, 50);
  }

  // ── Lightbox ──────────────────────────────────────────────────────────────
  openLightbox(idx: number): void {
    this.lbIdx.set(idx);
    this.lbFading.set(false);
    this.lbOpen.set(true);
    document.body.style.overflow = "hidden";
  }

  closeLightbox(): void {
    this.lbOpen.set(false);
    document.body.style.overflow = "";
  }

  onBackdropClick(e: Event): void {
    if (e.target === e.currentTarget) this.closeLightbox();
  }

  lbGoTo(idx: number): void {
    if (idx === this.lbIdx()) return;
    this.lbFading.set(true);
    setTimeout(() => {
      this.lbIdx.set(idx);
      this.lbFading.set(false);
    }, 160);
  }

  lbPrev(): void {
    const p = this.activePeriod();
    if (!p?.slides.length) return;
    this.lbGoTo((this.lbIdx() - 1 + p.slides.length) % p.slides.length);
  }

  lbNext(): void {
    const p = this.activePeriod();
    if (!p?.slides.length) return;
    this.lbGoTo((this.lbIdx() + 1) % p.slides.length);
  }

  // ── Template helpers ──────────────────────────────────────────────────────
  eventsOf(p: Period): string[] {
    return p.text.filter((t) => t.trim().length > 0);
  }

  yearOf(line: string): string {
    const m = line.match(/^(\d{4})/);
    return m ? m[1] : "";
  }

  bodyOf(line: string): string {
    return line.replace(/^\d{4}:\s*/, "");
  }

  // ── Data parsing ──────────────────────────────────────────────────────────
  private parsePeriods(raw: any[]): Period[] {
    return raw.map((p) => {
      const slides: Slide[] = (p.slides ?? []).map((s: any) => ({
        title: s.title ?? "",
        text: Array.isArray(s.text) ? (s.text as string[]) : [],
        ref: s.ref ?? "",
        url: `${IMG_BASE}${s.ref}`,
      }));

      return {
        title: p.title ?? "",
        time: p.time ?? "",
        text: Array.isArray(p.text) ? (p.text as string[]) : [],
        slides,
        coverUrl: slides.length ? slides[0].url : "",
      };
    });
  }
}
