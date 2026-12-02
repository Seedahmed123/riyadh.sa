/** @format */

import {
  Component,
  inject,
  signal,
  effect,
  ChangeDetectionStrategy,
} from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { TranslatePipe } from "@ngx-translate/core";
import { BreadcrumbComponent } from "../../../shared/components/breadcrumb/breadcrumb.component";
import { LangService } from "../../../core/services/lang.service";
import {
  HugeiconsIconComponent,
  ChartBarLineIcon,
  PieChart01Icon,
  Analytics01Icon,
  InformationCircleIcon,
} from "../../../shared/icons";

/* ─── Chart data types ─────────────────────────────────────────────────────── */

const CIRC = 2 * Math.PI * 40; // circumference for SVG donut r=40

interface DonutSeg {
  label: string;
  pct: number;
  color: string;
  dasharray: string;
  dashoffset: number;
}
interface BarItem {
  label: string;
  pct: number;
  color: string;
}
interface StatItem {
  value: string;
  label: string;
  sublabel?: string;
}

interface InfoSection {
  title: string;
  type: "donut" | "bar" | "stat";
  texts: string[];
  donut?: DonutSeg[];
  bars?: BarItem[];
  stats?: StatItem[];
}

function mkDonut(
  slices: { label: string; pct: number; color: string }[],
): DonutSeg[] {
  let cum = 0;
  return slices.map((s) => {
    const len = (s.pct / 100) * CIRC;
    const seg: DonutSeg = {
      ...s,
      dasharray: `${len} ${CIRC}`,
      dashoffset: -cum,
    };
    cum += len;
    return seg;
  });
}

const C1 = "#ffffff";
const C2 = "#a7f3d0";
const C3 = "#6ee7b7";
const C4 = "#34d399";
const C5 = "#bbf7d0";
const C6 = "rgba(255,255,255,0.35)";

@Component({
  selector: "app-infographics",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslatePipe, BreadcrumbComponent, HugeiconsIconComponent],
  styles: [
    `
      :host {
        display: block;
      }

      /* ═══════════════════════════════════════════════════════════════════
         HERO BANNER
      ═══════════════════════════════════════════════════════════════════ */
      .info-hero {
        background: linear-gradient(
          135deg,
          var(--colors-brand-900, #104631) 0%,
          var(--colors-brand-700, #166a45) 50%,
          var(--colors-brand-500, #25935f) 100%
        );
        position: relative;
        overflow: hidden;
        padding: 56px var(--spacing-4xl, 32px) 48px;
      }
      .info-hero::before {
        content: "";
        position: absolute;
        inset: 0;
        background:
          radial-gradient(
            circle at 10% 50%,
            rgba(255, 255, 255, 0.07) 0%,
            transparent 50%
          ),
          radial-gradient(
            circle at 90% 20%,
            rgba(255, 255, 255, 0.05) 0%,
            transparent 40%
          );
        pointer-events: none;
      }
      /* decorative circles */
      .info-hero::after {
        content: "";
        position: absolute;
        width: 400px;
        height: 400px;
        border-radius: 50%;
        border: 60px solid rgba(255, 255, 255, 0.04);
        top: -120px;
        inset-inline-end: -80px;
        pointer-events: none;
      }
      .hero-inner {
        position: relative;
        max-width: var(--dga-container-max, 1280px);
        margin-inline: auto;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 24px;
        flex-wrap: wrap;
      }
      .hero-text {
      }
      .hero-eyebrow {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        background: rgba(255, 255, 255, 0.12);
        border: 1px solid rgba(255, 255, 255, 0.2);
        border-radius: var(--radius-full);
        padding: 4px 14px;
        font-family: var(--IBMPlexSansAR-M);
        font-size: var(--Text-xsF, 12px);
        color: rgba(255, 255, 255, 0.85);
        margin-bottom: 16px;
        letter-spacing: 0.3px;
      }
      .hero-eyebrow i {
        font-size: 14px;
      }
      .hero-title {
        font-family: var(--IBMPlexSansAR-B);
        font-size: clamp(28px, 4vw, 48px);
        font-weight: 700;
        color: #fff;
        margin: 0 0 12px;
        line-height: 1.2;
      }
      .hero-subtitle {
        font-family: var(--IBMPlexSansAR-R);
        font-size: var(--Text-mdF, 16px);
        color: rgba(255, 255, 255, 0.7);
        margin: 0;
        max-width: 520px;
        line-height: 1.7;
      }
      .hero-badges {
        display: flex;
        gap: 12px;
        flex-wrap: wrap;
        align-items: flex-end;
      }
      .hero-badge {
        background: rgba(255, 255, 255, 0.1);
        border: 1px solid rgba(255, 255, 255, 0.18);
        border-radius: var(--radius-xl, 12px);
        padding: 14px 22px;
        text-align: center;
        min-width: 110px;
        backdrop-filter: blur(6px);
      }
      .hero-badge-value {
        font-family: var(--IBMPlexSansAR-B);
        font-size: clamp(20px, 2.5vw, 28px);
        font-weight: 700;
        color: #fff;
        line-height: 1.1;
      }
      .hero-badge-label {
        font-family: var(--IBMPlexSansAR-R);
        font-size: var(--Text-xsF, 12px);
        color: rgba(255, 255, 255, 0.65);
        margin-top: 4px;
      }

      /* ═══════════════════════════════════════════════════════════════════
         SECTIONS WRAPPER
      ═══════════════════════════════════════════════════════════════════ */
      .infographics-wrap {
        max-width: var(--dga-container-max, 1280px);
        margin-inline: auto;
        padding-block: var(--spacing-5xl, 40px);
        padding-inline: var(--spacing-8xl, 80px);
      }
      /* Gutters — none on extra-large (max-width centers), padding below */
      @media (max-width: 1280px) {
        .infographics-wrap {
          padding-inline: var(--spacing-8xl, 80px);
        }
      }
      @media (max-width: 991px) {
        .infographics-wrap {
          padding-inline: var(--spacing-3xl, 24px);
        }
      }
      @media (max-width: 768px) {
        .info-hero {
          padding: 40px 20px 36px;
        }
        .infographics-wrap {
          padding-inline: var(--spacing-2xl, 20px);
          padding-block: 24px;
        }
      }
      @media (max-width: 600px) {
        .infographics-wrap {
          padding-inline: var(--spacing-xl, 16px);
        }
      }

      .sections-list {
        display: flex;
        flex-direction: column;
        gap: 28px;
      }

      /* ═══════════════════════════════════════════════════════════════════
         SECTION CARD
      ═══════════════════════════════════════════════════════════════════ */
      .section-card {
        background: var(--colors-white);
        border-radius: var(--radius-3xl, 24px);
        overflow: hidden;
        display: grid;
        grid-template-columns: 600px 1fr;
        box-shadow: var(--shadow-md);
        transition:
          box-shadow 0.3s,
          transform 0.3s;
        opacity: 0;
        transform: translateY(20px);
      }
      .section-card.ready {
        animation: card-in 0.5s cubic-bezier(0.22, 1, 0.36, 1) both;
      }
      @keyframes card-in {
        from {
          opacity: 0;
          transform: translateY(20px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }
      .section-card:hover {
        box-shadow: var(--shadow-xl);
        transform: translateY(-3px);
      }
      @media (max-width: 900px) {
        .section-card {
          grid-template-columns: 1fr;
        }
      }

      /* ═══════════════════════════════════════════════════════════════════
         CHART PANEL
      ═══════════════════════════════════════════════════════════════════ */
      .chart-side {
        position: relative;
        background: linear-gradient(
          150deg,
          var(--colors-brand-900, #104631) 0%,
          var(--colors-brand-700, #166a45) 55%,
          var(--colors-brand-600, #1b8354) 100%
        );
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 24px;
        gap: 24px;
        min-height: 380px;
        overflow: hidden;
      }
      /* decorative geometric background */
      .chart-side::before {
        content: "";
        position: absolute;
        width: 320px;
        height: 320px;
        border-radius: 50%;
        border: 48px solid rgba(255, 255, 255, 0.05);
        inset-inline-end: -100px;
        top: -80px;
        pointer-events: none;
      }
      .chart-side::after {
        content: "";
        position: absolute;
        width: 160px;
        height: 160px;
        border-radius: 50%;
        border: 28px solid rgba(255, 255, 255, 0.04);
        inset-inline-start: -40px;
        bottom: -40px;
        pointer-events: none;
      }

      /* ── Section number badge ────────────────────────────────────────────── */
      .chart-header {
        position: relative;
        z-index: 1;
        width: 100%;
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: -8px;
      }
      .section-num {
        font-family: var(--IBMPlexSansAR-B);
        font-size: 13px;
        font-weight: 700;
        color: rgba(255, 255, 255, 0.5);
        background: rgba(255, 255, 255, 0.1);
        border: 1px solid rgba(255, 255, 255, 0.15);
        border-radius: var(--radius-full);
        padding: 3px 12px;
        letter-spacing: 1px;
        border-radius: 4px;
      }
      .chart-type-badge {
        display: flex;
        align-items: center;
        gap: 5px;
        font-family: var(--IBMPlexSansAR-M);
        font-size: 11px;
        color: rgba(255, 255, 255, 0.55);
        background: rgba(255, 255, 255, 0.08);
        border-radius: 4px;
        padding: 3px 10px;
        border: 1px solid rgba(255, 255, 255, 0.1);
        text-transform: uppercase;
        letter-spacing: 0.5px;
      }
      .chart-type-badge i {
        font-size: 13px;
      }

      /* ── Chart body (sits above decorative BG) ───────────────────────────── */
      .chart-body {
        position: relative;
        z-index: 1;
        width: 100%;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 20px;
      }

      /* ═══════════════════════════════════════════════════════════════════
         DONUT
      ═══════════════════════════════════════════════════════════════════ */
      .donut-wrap {
        position: relative;
        flex-shrink: 0;
      }
      .donut-svg {
        overflow: visible;
        display: block;
      }
      .donut-svg circle {
        transition:
          stroke-width 0.25s ease,
          opacity 0.25s ease;
      }
      .donut-svg {
        transform: scale(0);
        transform-origin: center;
      }
      .donut-svg.ready {
        animation: donut-pop 0.6s cubic-bezier(0.34, 1.45, 0.64, 1) forwards;
      }
      @keyframes donut-pop {
        from {
          transform: scale(0);
          opacity: 0;
        }
        to {
          transform: scale(1);
          opacity: 1;
        }
      }

      /* Legend */
      .chart-legend {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 8px 12px;
        width: 100%;
      }
      .chart-legend.legend-few {
        grid-template-columns: 1fr;
      }

      .legend-item {
        display: flex;
        align-items: center;
        gap: 10px;
        font-family: var(--IBMPlexSansAR-R);
        font-size: 13px;
        color: rgba(255, 255, 255, 0.75);
        line-height: 1.4;
        cursor: pointer;
        padding: 7px 10px;
        border-radius: var(--radius-md, 8px);
        border: 1px solid transparent;
        transition:
          background 0.2s,
          color 0.2s,
          border-color 0.2s,
          transform 0.15s;
        opacity: 0;
      }
      .legend-item.ready {
        animation: legend-in 0.3s ease-out both;
      }
      @keyframes legend-in {
        from {
          opacity: 0;
          transform: translateY(6px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }
      .legend-item:hover,
      .legend-item.active {
        background: rgba(255, 255, 255, 0.12);
        border-color: rgba(255, 255, 255, 0.2);
        color: #fff;
      }
      .legend-dot {
        width: 10px;
        height: 10px;
        border-radius: 50%;
        flex-shrink: 0;
        transition:
          transform 0.2s,
          box-shadow 0.2s;
      }
      .legend-item.active .legend-dot {
        transform: scale(1.4);
        box-shadow: 0 0 0 3px rgba(255, 255, 255, 0.22);
      }
      .legend-pct {
        font-family: var(--IBMPlexSansAR-SB);
        font-weight: 700;
        color: #fff;
        font-size: 14px;
      }
      .legend-label {
        flex: 1;
      }

      /* ═══════════════════════════════════════════════════════════════════
         BAR CHART
      ═══════════════════════════════════════════════════════════════════ */
      .bar-chart {
        width: 100%;
        display: flex;
        flex-direction: column;
        gap: 18px;
      }
      .bar-row {
        display: flex;
        flex-direction: column;
        gap: 7px;
        cursor: pointer;
        border-radius: var(--radius-md, 8px);
        padding: 4px 2px;
        opacity: 0;
      }
      .bar-row.ready {
        animation: bar-in 0.35s ease-out both;
      }
      @keyframes bar-in {
        from {
          opacity: 0;
          transform: translateX(-10px);
        }
        to {
          opacity: 1;
          transform: translateX(0);
        }
      }
      [dir="ltr"] .bar-row.ready {
        animation-name: bar-in-ltr;
      }
      @keyframes bar-in-ltr {
        from {
          opacity: 0;
          transform: translateX(10px);
        }
        to {
          opacity: 1;
          transform: translateX(0);
        }
      }
      .bar-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
      }
      .bar-label {
        font-family: var(--IBMPlexSansAR-R);
        font-size: 14px;
        color: rgba(255, 255, 255, 0.8);
        transition: color 0.2s;
      }
      .bar-row:hover .bar-label {
        color: #fff;
      }
      .bar-value {
        font-family: var(--IBMPlexSansAR-B);
        font-size: 15px;
        font-weight: 700;
        color: #fff;
        background: rgba(255, 255, 255, 0.12);
        border: 1px solid rgba(255, 255, 255, 0.18);
        padding: 2px 12px;
        border-radius: var(--radius-full);
        transition: background 0.2s;
      }
      .bar-row:hover .bar-value {
        background: rgba(255, 255, 255, 0.22);
      }
      .bar-track {
        height: 16px;
        background: rgba(255, 255, 255, 0.1);
        border-radius: var(--radius-full);
        overflow: hidden;
        position: relative;
      }
      .bar-fill {
        height: 100%;
        border-radius: var(--radius-full);
        width: 0%;
        transition:
          width 0.9s cubic-bezier(0.25, 0.46, 0.45, 0.94),
          filter 0.2s;
      }
      .bar-row:hover .bar-fill {
        filter: brightness(1.2);
      }

      /* ═══════════════════════════════════════════════════════════════════
         STAT CARDS
      ═══════════════════════════════════════════════════════════════════ */
      .stat-grid {
        width: 100%;
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
        gap: 14px;
      }
      .stat-card {
        background: rgba(255, 255, 255, 0.09);
        border: 1px solid rgba(255, 255, 255, 0.14);
        border-radius: var(--radius-2xl, 16px);
        padding: 24px 18px;
        text-align: center;
        transition:
          background 0.2s,
          transform 0.2s,
          box-shadow 0.2s;
        opacity: 0;
        transform: translateY(10px);
      }
      .stat-card.ready {
        animation: stat-in 0.45s ease-out both;
      }
      @keyframes stat-in {
        from {
          opacity: 0;
          transform: translateY(10px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }
      .stat-card:hover {
        background: rgba(255, 255, 255, 0.18);
        transform: translateY(-4px);
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);
      }
      .stat-icon {
        width: 44px;
        height: 44px;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.12);
        border: 1px solid rgba(255, 255, 255, 0.18);
        display: flex;
        align-items: center;
        justify-content: center;
        margin: 0 auto 12px;
        font-size: 20px;
        color: rgba(255, 255, 255, 0.75);
      }
      .stat-value {
        font-family: var(--IBMPlexSansAR-B);
        font-size: clamp(22px, 2.5vw, 34px);
        font-weight: 700;
        color: #fff;
        line-height: 1.15;
      }
      .stat-label {
        font-family: var(--IBMPlexSansAR-R);
        font-size: 13px;
        color: rgba(255, 255, 255, 0.7);
        margin-top: 8px;
        line-height: 1.5;
      }
      .stat-sublabel {
        font-family: var(--IBMPlexSansAR-R);
        font-size: 11px;
        color: rgba(255, 255, 255, 0.5);
        margin-top: 4px;
      }

      /* ═══════════════════════════════════════════════════════════════════
         CONTENT PANEL
      ═══════════════════════════════════════════════════════════════════ */
      .content-side {
        padding: 24px;

        background: var(--colors-white);
      }
      @media (max-width: 768px) {
        .content-side {
          padding: 24px;
        }
      }

      .content-tag {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        background: var(--colors-brand-50);
        border: 1px solid var(--colors-brand-200);
        border-radius: var(--radius-full);
        padding: 4px 12px;
        font-family: var(--IBMPlexSansAR-M);
        font-size: 11px;
        color: var(--colors-brand-700);
        margin-bottom: 16px;
        align-self: flex-start;
        letter-spacing: 0.3px;
        text-transform: uppercase;
      }
      .content-tag i {
        font-size: 13px;
      }

      .section-title {
        font-family: var(--IBMPlexSansAR-B);
        font-size: clamp(18px, 2vw, 24px);
        font-weight: 700;
        color: var(--colors-title-Default);
        margin: 0 0 20px;
        line-height: 1.4;
        padding-bottom: 16px;
        border-bottom: 2px solid var(--colors-brand-100);
        position: relative;
      }
      .section-title::before {
        content: "";
        position: absolute;
        bottom: -2px;
        inset-inline-start: 0;
        width: 48px;
        height: 2px;
        background: var(--colors-brand-600);
        border-radius: 2px;
      }

      .texts-wrap {
        display: flex;
        flex-direction: column;
        gap: 14px;
      }
      .section-text {
        font-family: var(--IBMPlexSansAR-R);
        font-size: var(--Text-smF, 14px);
        color: var(--colors-gray-600);
        line-height: 1.9;
        margin: 0;
        padding-inline-start: 14px;
        border-inline-start: 3px solid var(--colors-brand-100);
      }

      /* ═══════════════════════════════════════════════════════════════════
         SOURCE NOTE
      ═══════════════════════════════════════════════════════════════════ */
      .source-note {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        font-family: var(--IBMPlexSansAR-R);
        font-size: 13px;
        color: var(--colors-gray-400);
        padding-block: 32px 16px;
      }
      .source-note::before {
        content: "";
        flex: 1;
        height: 1px;
        background: var(--colors-gray-200);
        max-width: 120px;
      }
      .source-note::after {
        content: "";
        flex: 1;
        height: 1px;
        background: var(--colors-gray-200);
        max-width: 120px;
      }

      /* ═══════════════════════════════════════════════════════════════════
         SKELETON
      ═══════════════════════════════════════════════════════════════════ */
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
      .sk-card {
        border-radius: var(--radius-3xl, 24px);
        overflow: hidden;
        display: grid;
        grid-template-columns: 420px 1fr;
        box-shadow: var(--shadow-sm);
      }
      @media (max-width: 900px) {
        .sk-card {
          grid-template-columns: 1fr;
        }
      }

      /* ═══════════════════════════════════════════════════════════════════
         ERROR STATE
      ═══════════════════════════════════════════════════════════════════ */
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
        { label: ('infographics.title' | translate) },
      ]"
      [pageTitle]="'infographics.title' | translate"
    />

    <!-- ══ HERO BANNER ════════════════════════════════════════════════════════ -->
    <!-- <div class="info-hero">
      <div class="hero-inner">
        <div class="hero-text">
          <div class="hero-eyebrow">
            <hugeicons-icon [icon]="ChartBarLineIcon" [size]="20" />
            {{ "infographics.title" | translate }}
          </div>
          <h1 class="hero-title">{{ "city.title" | translate }}</h1>
          <p class="hero-subtitle">{{ "infographics.title" | translate }}</p>
        </div>
        <div class="hero-badges">
          <div class="hero-badge">
            <div class="hero-badge-value">{{ sections().length }}</div>
            <div class="hero-badge-label">
              {{ "infographics.title" | translate }}
            </div>
          </div>
        </div>
      </div>
    </div> -->

    <div class="infographics-wrap">
      <!-- ── Loading skeleton ──────────────────────────────────────────────── -->
      @if (loading()) {
        <div class="sections-list">
          @for (n of [1, 2, 3, 4]; track n) {
            <div class="sk-card">
              <div class="skel" style="min-height:360px"></div>
              <div
                style="padding:40px;display:flex;flex-direction:column;gap:16px;background:#fff"
              >
                <div
                  class="skel"
                  style="height:20px;width:30%;border-radius:99px"
                ></div>
                <div
                  class="skel"
                  style="height:26px;width:65%;border-radius:8px;margin-bottom:4px"
                ></div>
                <div
                  class="skel"
                  style="height:14px;width:100%;border-radius:4px"
                ></div>
                <div
                  class="skel"
                  style="height:14px;width:92%;border-radius:4px"
                ></div>
                <div
                  class="skel"
                  style="height:14px;width:80%;border-radius:4px"
                ></div>
                <div
                  class="skel"
                  style="height:14px;width:70%;border-radius:4px"
                ></div>
              </div>
            </div>
          }
        </div>

        <!-- ── Error ─────────────────────────────────────────────────────────── -->
      } @else if (error()) {
        <div class="empty-state">
          <hugeicons-icon [icon]="ChartBarLineIcon" [size]="20" />
          <p>{{ "common.error" | translate }}</p>
        </div>

        <!-- ── Content ───────────────────────────────────────────────────────── -->
      } @else {
        <div class="sections-list">
          @for (section of sections(); track section.title; let idx = $index) {
            <div
              class="section-card"
              [class.ready]="ready()"
              [style.animationDelay]="ready() ? idx * 0.08 + 's' : '0s'"
            >
              <!-- ── CHART PANEL ─────────────────────────────────────────── -->
              <div class="chart-side">
                <!-- header row: number + type badge -->
                <div class="chart-header">
                  <span class="section-num">{{
                    (idx + 1).toString().padStart(2, "0")
                  }}</span>
                  @switch (section.type) {
                    @case ("donut") {
                      <span class="chart-type-badge">
                        <hugeicons-icon [icon]="PieChart01Icon" [size]="20" />
                      </span>
                    }
                    @case ("bar") {
                      <span class="chart-type-badge">
                        <hugeicons-icon [icon]="ChartBarLineIcon" [size]="20" />
                      </span>
                    }
                    @case ("stat") {
                      <span class="chart-type-badge">
                        <hugeicons-icon [icon]="Analytics01Icon" [size]="20" />
                      </span>
                    }
                  }
                </div>

                <!-- chart body -->
                <div class="chart-body">
                  @switch (section.type) {
                    <!-- ───── DONUT ───── -->
                    @case ("donut") {
                      <div class="donut-wrap">
                        <svg
                          class="donut-svg"
                          [class.ready]="ready()"
                          viewBox="0 0 100 100"
                          width="210"
                          height="210"
                        >
                          <circle
                            cx="50"
                            cy="50"
                            r="40"
                            fill="none"
                            stroke="rgba(255,255,255,0.08)"
                            stroke-width="16"
                          />
                          @for (seg of section.donut; track seg.label) {
                            <circle
                              cx="50"
                              cy="50"
                              r="40"
                              fill="none"
                              [attr.stroke]="seg.color"
                              [attr.stroke-width]="
                                segStrokeWidth(section.title, seg.label)
                              "
                              [attr.opacity]="
                                segOpacity(section.title, seg.label)
                              "
                              [attr.stroke-dasharray]="seg.dasharray"
                              [attr.stroke-dashoffset]="seg.dashoffset"
                              style="transform:rotate(-90deg);transform-origin:50% 50%;cursor:pointer"
                              (mouseenter)="
                                onSegEnter(section.title, seg.label)
                              "
                              (mouseleave)="onSegLeave()"
                            />
                          }
                          @if (getHoveredSeg(section.title); as hs) {
                            <text
                              x="50"
                              y="43"
                              text-anchor="middle"
                              font-size="17"
                              font-weight="bold"
                              fill="#fff"
                            >
                              {{ hs.pct }}%
                            </text>
                            <text
                              x="50"
                              y="57"
                              text-anchor="middle"
                              font-size="6.5"
                              fill="rgba(255,255,255,0.7)"
                            >
                              {{ hs.label }}
                            </text>
                          } @else {
                            <text
                              x="50"
                              y="43"
                              text-anchor="middle"
                              font-size="15"
                              font-weight="bold"
                              fill="rgba(255,255,255,0.75)"
                            >
                              {{ section.donut![0].pct }}%
                            </text>
                            <text
                              x="50"
                              y="57"
                              text-anchor="middle"
                              font-size="6.5"
                              fill="rgba(255,255,255,0.45)"
                            >
                              {{ section.donut![0].label }}
                            </text>
                          }
                        </svg>
                      </div>

                      <div
                        class="chart-legend"
                        [class.legend-few]="(section.donut?.length ?? 0) <= 2"
                      >
                        @for (
                          seg of section.donut;
                          track seg.label;
                          let li = $index
                        ) {
                          <div
                            class="legend-item"
                            [class.ready]="ready()"
                            [class.active]="
                              isSegHovered(section.title, seg.label)
                            "
                            [style.animationDelay]="
                              ready() ? li * 0.07 + 0.15 + 's' : '0s'
                            "
                            (mouseenter)="onSegEnter(section.title, seg.label)"
                            (mouseleave)="onSegLeave()"
                          >
                            <span
                              class="legend-dot"
                              [style.background]="seg.color"
                            ></span>
                            <span class="legend-label">{{ seg.label }}</span>
                            <span class="legend-pct">{{ seg.pct }}%</span>
                          </div>
                        }
                      </div>
                    }

                    <!-- ───── BAR ───── -->
                    @case ("bar") {
                      <div class="bar-chart">
                        @for (
                          bar of section.bars;
                          track bar.label;
                          let bi = $index
                        ) {
                          <div
                            class="bar-row"
                            [class.ready]="ready()"
                            [style.animationDelay]="
                              ready() ? bi * 0.1 + 0.1 + 's' : '0s'
                            "
                          >
                            <div class="bar-header">
                              <span class="bar-label">{{ bar.label }}</span>
                              <span class="bar-value">{{ bar.pct }}%</span>
                            </div>
                            <div class="bar-track">
                              <div
                                class="bar-fill"
                                [style.width]="ready() ? bar.pct + '%' : '0%'"
                                [style.transitionDelay]="
                                  ready() ? bi * 0.12 + 0.1 + 's' : '0s'
                                "
                                [style.background]="bar.color"
                              ></div>
                            </div>
                          </div>
                        }
                      </div>
                    }

                    <!-- ───── STAT ───── -->
                    @case ("stat") {
                      <div class="stat-grid">
                        @for (
                          stat of section.stats;
                          track stat.value;
                          let si = $index
                        ) {
                          <div
                            class="stat-card"
                            [class.ready]="ready()"
                            [style.animationDelay]="
                              ready() ? si * 0.14 + 0.08 + 's' : '0s'
                            "
                          >
                            <div class="stat-icon">
                              <hugeicons-icon
                                [icon]="Analytics01Icon"
                                [size]="20"
                              />
                            </div>
                            <div class="stat-value">{{ stat.value }}</div>
                            <div class="stat-label">{{ stat.label }}</div>
                            @if (stat.sublabel) {
                              <div class="stat-sublabel">
                                {{ stat.sublabel }}
                              </div>
                            }
                          </div>
                        }
                      </div>
                    }
                  }
                </div>
              </div>

              <!-- ── CONTENT PANEL ──────────────────────────────────────── -->
              <div class="content-side">
                <h2 class="section-title">{{ section.title }}</h2>
                @if (section.texts.length) {
                  <div class="texts-wrap">
                    @for (text of section.texts; track $index) {
                      @if (text.trim()) {
                        <p class="section-text">{{ text }}</p>
                      }
                    }
                  </div>
                }
              </div>
            </div>
          }
        </div>

        @if (sourceNote()) {
          <p class="source-note">{{ sourceNote() }}</p>
        }
      }
    </div>
  `,
})
export class InfographicsComponent {
  readonly ChartBarLineIcon = ChartBarLineIcon;
  readonly PieChart01Icon = PieChart01Icon;
  readonly Analytics01Icon = Analytics01Icon;
  readonly InformationCircleIcon = InformationCircleIcon;

  private http = inject(HttpClient);
  private langService = inject(LangService);

  get lang(): string {
    return this.langService.lang();
  }

  sections = signal<InfoSection[]>([]);
  loading = signal(true);
  error = signal(false);
  sourceNote = signal("");
  ready = signal(false); // gates entry animations

  // ─── Hover state ────────────────────────────────────────────────────────────
  private _hoveredSec = signal<string | null>(null);
  private _hoveredSeg = signal<string | null>(null);

  onSegEnter(sectionTitle: string, segLabel: string): void {
    this._hoveredSec.set(sectionTitle);
    this._hoveredSeg.set(segLabel);
  }
  onSegLeave(): void {
    this._hoveredSec.set(null);
    this._hoveredSeg.set(null);
  }

  isSegHovered(title: string, seg: string): boolean {
    return this._hoveredSec() === title && this._hoveredSeg() === seg;
  }
  isSectionHovered(title: string): boolean {
    return this._hoveredSec() === title;
  }
  getHoveredSeg(title: string): DonutSeg | null {
    if (this._hoveredSec() !== title) return null;
    const lbl = this._hoveredSeg();
    return (
      this.sections()
        .find((s) => s.title === title)
        ?.donut?.find((d) => d.label === lbl) ?? null
    );
  }

  /** Stroke-width for a donut segment — grows when active, shrinks when another is hovered */
  segStrokeWidth(title: string, seg: string): number {
    if (!this.isSectionHovered(title)) return 18;
    return this.isSegHovered(title, seg) ? 23 : 14;
  }

  /** Opacity for a donut segment — dims non-active segments */
  segOpacity(title: string, seg: string): number {
    if (!this.isSectionHovered(title)) return 1;
    return this.isSegHovered(title, seg) ? 1 : 0.35;
  }

  // ─── Data loading ────────────────────────────────────────────────────────────
  constructor() {
    effect((onCleanup) => {
      const lang = this.langService.lang() as "en" | "ar";
      this.loading.set(true);
      this.error.set(false);
      this.ready.set(false);

      const sub = this.http
        .get<Record<string, any>>("assets/json/infographicContent.json")
        .subscribe({
          next: (data) => {
            const d = data[lang];
            this.sourceNote.set((d.brief[17] as string) ?? "");
            this.sections.set(this.buildSections(lang, d));
            this.loading.set(false);
            // Trigger entry animations one frame after render
            setTimeout(() => this.ready.set(true), 60);
          },
          error: () => {
            this.error.set(true);
            this.loading.set(false);
          },
        });

      onCleanup(() => sub.unsubscribe());
    });
  }

  // ─── Build the displayed sections from raw JSON ─────────────────────────────
  private buildSections(lang: "en" | "ar", d: any): InfoSection[] {
    const h = d.header as string[];
    const b = d.brief as string[];
    const det = d.details as { text: string[]; ranked: string[] };
    const e = lang === "en";

    const all: InfoSection[] = [
      /* 0 ── Riyadh Population ──────────────────────────── donut */
      {
        title: h[0],
        type: "donut",
        texts: [b[0], b[1]],
        donut: mkDonut([
          { label: e ? "Saudi" : "سعودي", pct: 47.8, color: C1 },
          { label: e ? "Non-Saudi" : "غير سعودي", pct: 52.2, color: C2 },
        ]),
      },

      /* 1 ── Educational Attainment ─────────────────────── bar */
      {
        title: h[1],
        type: "bar",
        texts: [b[2], b[3]],
        bars: [
          { label: e ? "Primary" : "ابتدائي", pct: 10, color: C1 },
          { label: e ? "Middle School" : "متوسط", pct: 18, color: C2 },
          { label: e ? "High School" : "ثانوي", pct: 32, color: C3 },
          { label: e ? "Graduate" : "جامعي", pct: 22, color: C4 },
          { label: e ? "Postgraduate" : "دراسات عليا", pct: 2, color: C5 },
          { label: e ? "Illiteracy" : "أمية", pct: 4, color: C6 },
        ],
      },

      /* 2 ── Family & Marital Status ────────────────────── donut */
      {
        title: h[2],
        type: "donut",
        texts: [b[4], b[5]],
        donut: mkDonut([
          { label: e ? "Married" : "متزوج", pct: 55.4, color: C1 },
          { label: e ? "Never Married" : "أعزب", pct: 40.5, color: C2 },
          { label: e ? "Divorced" : "مطلق", pct: 2.4, color: C3 },
          { label: e ? "Widows" : "أرامل", pct: 1.7, color: C4 },
        ]),
      },

      /* 3 ── Internal Migration ─────────────────────────── donut */
      {
        title: h[3],
        type: "donut",
        texts: [b[6], b[7]],
        donut: mkDonut([
          { label: e ? "Employment" : "البحث عن عمل", pct: 75.4, color: C1 },
          {
            label: e ? "Relatives/Spouse" : "الأقارب أو الزوج",
            pct: 8.9,
            color: C2,
          },
          { label: e ? "Education" : "إكمال التعليم", pct: 8.8, color: C3 },
          { label: e ? "Other" : "أخرى", pct: 6.9, color: C4 },
        ]),
      },

      /* 4 ── Labor Force ────────────────────────────────── bar */
      {
        title: h[4],
        type: "bar",
        texts: [b[8], b[9]],
        bars: [
          { label: e ? "Saudi" : "سعودي", pct: 34, color: C1 },
          { label: e ? "Non-Saudi" : "غير سعودي", pct: 73, color: C2 },
        ],
      },

      /* 5 ── Average Annual Income ──────────────────────── stat */
      {
        title: h[5],
        type: "stat",
        texts: [b[10], b[11]],
        stats: [
          {
            value: "89,000",
            label: e ? "SAR — Avg. Annual Income" : "ريال — متوسط الدخل السنوي",
          },
          {
            value: "47.8%",
            label: e
              ? "of Saudis earn 120,000 SAR+ per year"
              : "من السعوديين يكسبون 120,000 ريال فأكثر سنوياً",
          },
        ],
      },

      /* 6 ── Economic Aspects (GDP) ─────────────────────── stat */
      {
        title: h[6],
        type: "stat",
        texts: [],
        stats: [
          { value: det.text[5], label: det.text[0] },
          { value: det.text[6], label: det.text[1], sublabel: det.text[7] },
          { value: det.text[8], label: det.text[3] },
        ],
      },

      /* 7 ── Transport Ownership ────────────────────────── donut */
      {
        title: h[7],
        type: "donut",
        texts: [b[12], b[13]],
        donut: mkDonut([
          { label: e ? "Private Cars" : "سيارات خاصة", pct: 77.0, color: C1 },
          { label: e ? "Buses/Vans" : "حافلات/فانات", pct: 16.0, color: C2 },
          { label: e ? "Taxis" : "تاكسي/ليموزين", pct: 3.7, color: C3 },
          { label: e ? "Other" : "أخرى", pct: 3.3, color: C4 },
        ]),
      },

      /* 8 ── Housing Units ──────────────────────────────── stat */
      {
        title: h[8],
        type: "stat",
        texts: [b[14]],
        stats: [
          {
            value: "1,894,070",
            label: e
              ? "Total housing units (2022)"
              : "إجمالي الوحدات السكنية (2022)",
          },
          {
            value: "558,945",
            label: e ? "Owned housing units" : "الوحدات السكنية المملوكة",
          },
        ],
      },

      /* 9 ── Home Ownership Rate ────────────────────────── bar */
      {
        title: h[9],
        type: "bar",
        texts: [b[16]],
        bars: [
          {
            label: e ? "Saudi Households" : "الأسر السعودية",
            pct: 58.4,
            color: C1,
          },
          {
            label: e ? "Non-Saudi Households" : "الأسر غير السعودية",
            pct: 9.7,
            color: C2,
          },
        ],
      },

      /* 10 ── Types of Housing ──────────────────────────── donut */
      {
        title: h[10],
        type: "donut",
        texts: [b[15]],
        donut: mkDonut([
          { label: e ? "Apartments" : "شقق", pct: 42.8, color: C1 },
          { label: e ? "Villas" : "فيلات", pct: 23.0, color: C2 },
          { label: e ? "Traditional" : "بيوت تقليدية", pct: 4.0, color: C3 },
          { label: e ? "Other" : "أخرى", pct: 30.2, color: C4 },
        ]),
      },
    ];

    // Keep only the 5 requested infographics, in this order:
    //   Riyadh Population (0), Family & Marital Status (2),
    //   Number of Housing Units (8), Types of Housing Units (10),
    //   Home Ownership Rate (9).
    const KEEP = [0, 2, 8, 10, 9];
    return KEEP.map((i) => all[i]);
  }
}
