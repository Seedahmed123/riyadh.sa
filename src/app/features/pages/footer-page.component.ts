/** @format */

import { Component, inject, input, signal, effect } from "@angular/core";
import { FooterService, FooterPage } from "../../core/services/footer.service";
import { SafeHtmlPipe } from "../../shared/pipes/safe-html.pipe";
import { BreadcrumbComponent } from "../../shared/components/breadcrumb/breadcrumb.component";
import { LangService } from "../../core/services/lang.service";
import { HugeiconsIconComponent, FileNotFoundIcon } from "../../shared/icons";
import { ItemLinkService } from "../../core/services/item-link.service";

@Component({
  selector: "app-footer-page",
  standalone: true,
  imports: [SafeHtmlPipe, BreadcrumbComponent, HugeiconsIconComponent],
  styles: [
    `
      .fp-page {
        background: var(--colors-white, #fff);
        min-height: 60vh;
      }

      /* ── Layout ───────────────────────────────────────────── */
      .fp-layout {
        max-width: var(--dga-container-max, 1280px);
        margin-inline: auto;
        padding-block: var(--spacing-5xl, 40px);
        padding-inline: var(--spacing-8xl, 80px);
      }
      /* Gutters — none on extra-large (max-width centers), padding below */
      @media (max-width: 1280px) {
        .fp-layout {
          padding-inline: var(--spacing-8xl, 80px);
        }
      }
      @media (max-width: 992px) {
        .fp-layout {
          padding-inline: var(--spacing-3xl, 24px);
        }
      }
      @media (max-width: 768px) {
        .fp-layout {
          padding-inline: var(--spacing-2xl, 20px);
        }
      }
      @media (max-width: 600px) {
        .fp-layout {
          padding-inline: var(--spacing-xl, 16px);
        }
      }

      /* ── Title ────────────────────────────────────────────── */
      .fp-title {
        font-family: var(--IBMPlexSansAR-B);
        font-size: clamp(22px, 3vw, 36px);
        font-weight: 700;
        color: var(--colors-title-Default, #161616);
        line-height: 1.4;
        margin: 0 0 var(--spacing-3xl, 24px);
        padding-bottom: var(--spacing-xl, 16px);
        border-bottom: 2px solid var(--colors-brand-600, #1b8354);
      }

      /* ── Lead / Summary ───────────────────────────────────── */
      .fp-lead {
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

      /* ── Body ─────────────────────────────────────────────── */
      .fp-body {
        font-family: var(--IBMPlexSansAR-R);
        font-size: var(--Text-mdF, 16px);
        line-height: 2;
        color: var(--colors-gray-700);
        min-width: 0;
        max-width: 100%;
        overflow-wrap: anywhere;
      }
      .fp-body p {
        margin-bottom: var(--spacing-3xl, 24px);
      }
      .fp-body h2 {
        font-family: var(--IBMPlexSansAR-SB);
        font-size: var(--Text-xlF, 20px);
        font-weight: 600;
        color: var(--colors-title-Default);
        margin: var(--spacing-4xl, 32px) 0 var(--spacing-xl, 16px);
      }
      .fp-body h3 {
        font-family: var(--IBMPlexSansAR-SB);
        font-size: var(--Text-lgF, 18px);
        font-weight: 600;
        color: var(--colors-title-Default);
        margin: var(--spacing-4xl, 32px) 0 var(--spacing-xl, 16px);
      }
      .fp-body a {
        color: var(--colors-brand-600);
      }
      .fp-body ul {
        padding-inline-start: var(--spacing-3xl, 24px);
        margin-bottom: var(--spacing-3xl, 24px);
      }
      .fp-body li {
        margin-bottom: var(--spacing-md, 8px);
      }
      .fp-body img,
      .fp-body table {
        max-width: 100% !important;
        width: auto !important;
        height: auto !important;
      }

      /* ── Loading skeleton ─────────────────────────────────── */
      .fp-loading {
        display: flex;
        flex-direction: column;
        gap: var(--spacing-3xl, 24px);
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

      /* ── Not found ────────────────────────────────────────── */
      .fp-not-found {
        text-align: center;
        padding: 60px 20px;
        color: var(--colors-gray-400);
        font-family: var(--IBMPlexSansAR-R);
      }
      .fp-not-found i {
        font-size: 48px;
        display: block;
        margin-bottom: var(--spacing-xl);
        color: var(--colors-gray-300);
      }
      .fp-not-found p {
        font-size: var(--Text-lgF, 18px);
      }
    `,
  ],
  template: `
    <div class="fp-page">
      <app-breadcrumb
        [items]="breadcrumbs()"
        [pageTitle]="page()?.title ?? ''"
      />

      <div class="fp-layout">
        @if (loading()) {
          <div class="fp-loading">
            <div class="skel" style="height:40px; width:50%"></div>
            <div class="skel" style="height:20px; width:80%"></div>
            <div class="skel" style="height:20px; width:70%"></div>
            <div class="skel" style="height:20px; width:90%"></div>
            <div class="skel" style="height:20px; width:60%"></div>
            <div class="skel" style="height:20px; width:75%"></div>
          </div>
        } @else if (page()) {
          <!-- <h1 class="fp-title">{{ page()!.title }}</h1> -->

          @if (page()!.body_summary) {
            <p class="fp-lead">{{ page()!.body_summary }}</p>
          }

          <div class="fp-body" [innerHTML]="page()!.body | safeHtml"></div>
        } @else {
          <div class="fp-not-found">
            <hugeicons-icon [icon]="FileNotFoundIcon" [size]="48" />
            <p>الصفحة غير موجودة</p>
          </div>
        }
      </div>
    </div>
  `,
})
export class FooterPageComponent {
  readonly FileNotFoundIcon = FileNotFoundIcon;

  private footerService = inject(FooterService);
  private itemLink = inject(ItemLinkService);
  private langService = inject(LangService);

  id = input<string>("");

  page = signal<FooterPage | null>(null);
  loading = signal(true);

  breadcrumbs = signal([
    { label: "الرئيسية", route: ["/", this.langService.lang()] },
    { label: "" },
  ]);

  constructor() {
    effect((onCleanup) => {
      const id = this.id();
      const lang = this.langService.lang(); // also re-run on lang change
      if (!id) return;
      const sub = this.loadPage(id, lang);
      onCleanup(() => sub?.unsubscribe());
    });
  }

  private loadPage(id: string, lang: string) {
    this.loading.set(true);

    return this.footerService.getFooterPageById(id, lang).subscribe({
      next: (p) => {
        this.page.set(p);
        this.itemLink.show(id, p?.link);
        this.loading.set(false);
        if (p?.title) {
          this.breadcrumbs.set([
            {
              label: this.langService.lang() === "ar" ? "الرئيسية" : "Home",
              route: ["/", lang],
            },
            { label: p.title },
          ]);
        }
      },
      error: () => {
        this.page.set(null);
        this.loading.set(false);
      },
    });
  }
}
