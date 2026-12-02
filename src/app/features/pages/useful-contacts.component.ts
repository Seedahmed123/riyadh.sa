/** @format */

import { Component, inject, signal, computed, effect } from "@angular/core";
import { TranslatePipe } from "@ngx-translate/core";
import { FooterService, ContactItem } from "../../core/services/footer.service";
import { BreadcrumbComponent } from "../../shared/components/breadcrumb/breadcrumb.component";
import { LangService } from "../../core/services/lang.service";
import {
  HugeiconsIconComponent,
  Search01Icon,
  ContactBookIcon,
  Building03Icon,
  CallIcon,
  TelephoneIcon,
  Mail01Icon,
  InternetIcon,
  Location01Icon,
  Loading02Icon,
  Add01Icon,
} from "../../shared/icons";

@Component({
  selector: "app-useful-contacts",
  standalone: true,
  imports: [TranslatePipe, BreadcrumbComponent, HugeiconsIconComponent],
  styles: [
    `
      :host {
        display: block;
      }

      .uc-page {
        background: var(--colors-white, #fff);
        min-height: 60vh;
      }

      /* ── Layout ─────────────────────────────────────────────────────────── */
      .uc-layout {
        max-width: var(--dga-container-max, 1280px);
        margin-inline: auto;
        padding-block: var(--spacing-5xl, 40px);
        padding-inline: var(--spacing-8xl, 80px);
      }
      /* Gutters — none on extra-large (max-width centers), padding below */
      @media (max-width: 1280px) {
        .uc-layout {
          padding-inline: var(--spacing-8xl, 80px);
        }
      }
      @media (max-width: 992px) {
        .uc-layout {
          padding-inline: var(--spacing-3xl, 24px);
        }
      }
      @media (max-width: 768px) {
        .uc-layout {
          padding-inline: var(--spacing-2xl, 20px);
        }
      }
      @media (max-width: 600px) {
        .uc-layout {
          padding-inline: var(--spacing-xl, 16px);
        }
      }

      /* ── Header ─────────────────────────────────────────────────────────── */
      .uc-header {
        margin-bottom: var(--spacing-5xl, 40px);
      }
      .uc-title {
        font-family: var(--IBMPlexSansAR-B);
        font-size: clamp(22px, 3vw, 36px);
        font-weight: 700;
        color: var(--colors-title-Default, #161616);
        margin: 0 0 var(--spacing-md, 8px);
        line-height: 1.3;
      }
      .uc-subtitle {
        font-family: var(--IBMPlexSansAR-R);
        font-size: var(--Text-mdF, 16px);
        color: var(--colors-gray-500);
      }

      /* ── Search bar ─────────────────────────────────────────────────────── */
      .uc-search-wrap {
        margin-bottom: var(--spacing-5xl, 40px);
        position: relative;
        max-width: 480px;
      }
      .uc-search-input {
        width: 100%;
        padding-block: 12px;
        padding-inline-start: 16px;
        padding-inline-end: 44px;
        border: 1.5px solid var(--colors-gray-200);
        border-radius: var(--radius-xl, 12px);
        font-family: var(--IBMPlexSansAR-R);
        font-size: var(--Text-mdF, 16px);
        color: var(--colors-gray-800);
        background: var(--colors-gray-50);
        transition:
          border-color 0.2s,
          box-shadow 0.2s;
        box-sizing: border-box;
        outline: none;
      }
      .uc-search-input:focus {
        border-color: var(--colors-brand-500);
        box-shadow: 0 0 0 3px rgba(27, 131, 84, 0.12);
        background: #fff;
      }
      .uc-search-icon {
        position: absolute;
        inset-inline-end: 14px;
        top: 50%;
        transform: translateY(-50%);
        color: var(--colors-gray-400);
        font-size: 18px;
        pointer-events: none;
      }

      /* ── Grid ───────────────────────────────────────────────────────────── */
      .uc-grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: var(--spacing-3xl, 24px);
      }
      @media (max-width: 1024px) {
        .uc-grid {
          grid-template-columns: repeat(2, 1fr);
        }
      }
      @media (max-width: 576px) {
        .uc-grid {
          grid-template-columns: 1fr;
        }
      }

      /* ── Card ───────────────────────────────────────────────────────────── */
      .contact-card {
        background: var(--colors-white, #fff);
        border: 1px solid var(--colors-gray-200);
        border-radius: var(--radius-2xl, 8px);
        padding: var(--spacing-3xl, 24px);
        display: flex;
        flex-direction: column;
        gap: var(--spacing-xl, 16px);
        transition:
          box-shadow 0.25s,
          transform 0.25s;
        /* Prevent grid item from overflowing its column track */
        min-width: 0;
        width: 100%;
        box-sizing: border-box;
      }

      /* Logo */
      .card-logo {
        display: flex;
        align-items: center;
        gap: var(--spacing-xl, 16px);
      }
      .logo-wrap {
        width: 64px;
        height: 64px;
        border-radius: var(--radius-xl, 12px);
        border: 1px solid var(--colors-gray-100);
        background: var(--colors-gray-50);
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        overflow: hidden;
      }
      .logo-wrap img {
        width: 100%;
        height: 100%;
        object-fit: contain;
        padding: 6px;
      }
      .logo-ph {
        width: 100%;
        height: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
        color: var(--colors-brand-300);
        font-size: 28px;
      }
      .card-name {
        font-family: var(--IBMPlexSansAR-SB);
        font-size: var(--Text-mdF, 16px);
        font-weight: 600;
        color: var(--colors-title-Default, #161616);
        line-height: 1.4;
        flex: 1;
        min-width: 0;
        overflow: hidden;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
      }

      /* Divider */
      .card-divider {
        height: 1px;
        background: var(--colors-gray-100);
      }

      /* Info rows */
      .card-info {
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .info-row {
        display: flex;
        align-items: flex-start;
        gap: 10px;
        font-size: var(--Text-smF, 14px);
        font-family: var(--IBMPlexSansAR-R);
        color: var(--colors-gray-700);
      }
      .info-icon {
        width: 28px;
        height: 28px;
        border-radius: 4px;
        background: var(--colors-brand-50);
        display: flex;
        align-items: center;
        justify-content: center;
        color: var(--colors-brand-600);
        font-size: 14px;
        flex-shrink: 0;
        margin-top: 1px;
      }
      .info-content {
        flex: 1;
        min-width: 0;
        line-height: 1.5;
      }
      .info-label {
        font-size: 11px;
        font-family: var(--IBMPlexSansAR-M);
        color: var(--colors-gray-400);
        display: block;
        margin-bottom: 2px;
      }
      .info-value {
        color: var(--colors-gray-800);
        word-break: break-word;
      }
      .info-link {
        color: var(--colors-brand-600);
        text-decoration: none;
        overflow: hidden;
        text-overflow: ellipsis;
        display: block;
        white-space: nowrap;
      }
      .info-link:hover {
        text-decoration: underline;
      }

      /* ── Load more ──────────────────────────────────────────────────────── */
      .uc-footer {
        text-align: center;
        margin-top: var(--spacing-5xl, 40px);
      }
      /* Load-more uses the global .RCRC_primaryBTN; only the disabled state
         needs a local rule (the global class doesn't define one). */
      .uc-footer .RCRC_primaryBTN:disabled {
        opacity: 0.6;
        cursor: not-allowed;
      }

      /* ── Empty / Loading states ─────────────────────────────────────────── */
      .uc-loading {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: var(--spacing-3xl, 24px);
      }
      @media (max-width: 1024px) {
        .uc-loading {
          grid-template-columns: repeat(2, 1fr);
        }
      }
      @media (max-width: 576px) {
        .uc-loading {
          grid-template-columns: 1fr;
        }
      }

      .skel-card {
        border-radius: var(--radius-2xl, 16px);
        padding: var(--spacing-3xl, 24px);
        border: 1px solid var(--colors-gray-100);
        display: flex;
        flex-direction: column;
        gap: 14px;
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

      .uc-empty {
        text-align: center;
        padding: 60px 20px;
        color: var(--colors-gray-400);
        font-family: var(--IBMPlexSansAR-R);
      }
      .uc-empty i {
        font-size: 48px;
        display: block;
        margin-bottom: var(--spacing-xl);
        color: var(--colors-gray-300);
      }
      .uc-empty p {
        font-size: var(--Text-lgF, 18px);
      }
    `,
  ],
  template: `
    <div class="uc-page">
      <app-breadcrumb
        [items]="[
          { label: ('navbar.home' | translate), route: ['/', lang] },
          { label: ('usefulContacts.title' | translate) },
        ]"
        [pageTitle]="'usefulContacts.title' | translate"
      />

      <div class="uc-layout">
        <!-- Header -->
        <!-- <div class="uc-header">
          <h1 class="uc-title">{{ 'usefulContacts.title' | translate }}</h1>
          <p class="uc-subtitle">{{ 'usefulContacts.subtitle' | translate }}</p>
        </div> -->

        <!-- Loading skeleton -->
        @if (loading() && contacts().length === 0) {
          <div class="uc-loading">
            @for (n of skeletons; track n) {
              <div class="skel-card">
                <div style="display:flex;gap:12px;align-items:center">
                  <div
                    class="skel"
                    style="width:64px;height:64px;border-radius:12px;flex-shrink:0"
                  ></div>
                  <div
                    class="skel"
                    style="flex:1;height:20px;border-radius:8px"
                  ></div>
                </div>
                <div class="skel" style="height:1px"></div>
                <div class="skel" style="height:14px;width:80%"></div>
                <div class="skel" style="height:14px;width:65%"></div>
                <div class="skel" style="height:14px;width:70%"></div>
              </div>
            }
          </div>

          <!-- Empty -->
        } @else if (!loading() && filtered().length === 0) {
          <div class="uc-empty">
            <hugeicons-icon [icon]="ContactBookIcon" [size]="48" />
            <p>{{ "usefulContacts.noResults" | translate }}</p>
          </div>

          <!-- Grid -->
        } @else {
          <div class="uc-grid">
            @for (c of filtered(); track c.id) {
              <div class="contact-card">
                <!-- Logo + name -->
                <div class="card-logo">
                  <div class="logo-wrap">
                    @if (c.image) {
                      <img [src]="c.image" [alt]="c.title" loading="lazy" />
                    } @else {
                      <div class="logo-ph">
                        <hugeicons-icon [icon]="Building03Icon" [size]="32" />
                      </div>
                    }
                  </div>
                  <span class="card-name">{{ c.title }}</span>
                </div>

                <div class="card-divider"></div>

                <!-- Info rows -->
                <div class="card-info">
                  @if (c.phone) {
                    <div class="info-row">
                      <div class="info-icon">
                        <hugeicons-icon [icon]="CallIcon" [size]="18" />
                      </div>
                      <div class="info-content">
                        <span class="info-label">{{
                          "usefulContacts.phone" | translate
                        }}</span>
                        <a class="info-link" [href]="'tel:' + c.phone">{{
                          c.phone
                        }}</a>
                      </div>
                    </div>
                  }

                  @if (c.fax && c.fax !== c.phone) {
                    <div class="info-row">
                      <div class="info-icon">
                        <hugeicons-icon [icon]="TelephoneIcon" [size]="18" />
                      </div>
                      <div class="info-content">
                        <span class="info-label">{{
                          "usefulContacts.fax" | translate
                        }}</span>
                        <span class="info-value">{{ c.fax }}</span>
                      </div>
                    </div>
                  }

                  @if (c.email) {
                    <div class="info-row">
                      <div class="info-icon">
                        <hugeicons-icon [icon]="Mail01Icon" [size]="18" />
                      </div>
                      <div class="info-content">
                        <span class="info-label">{{
                          "usefulContacts.email" | translate
                        }}</span>
                        <a class="info-link" [href]="'mailto:' + c.email">{{
                          c.email
                        }}</a>
                      </div>
                    </div>
                  }

                  @if (c.website) {
                    <div class="info-row">
                      <div class="info-icon">
                        <hugeicons-icon [icon]="InternetIcon" [size]="18" />
                      </div>
                      <div class="info-content">
                        <span class="info-label">{{
                          "usefulContacts.website" | translate
                        }}</span>
                        <a
                          class="info-link"
                          [href]="c.website.uri"
                          target="_blank"
                          rel="noopener"
                        >
                          {{ c.website.uri }}
                        </a>
                      </div>
                    </div>
                  }

                  <!-- @if (c.address) {
                    <div class="info-row">
                      <div class="info-icon">
                        <hugeicons-icon [icon]="Location01Icon" [size]="18" />
                      </div>
                      <div class="info-content">
                        <span class="info-label">{{
                          "usefulContacts.address" | translate
                        }}</span>
                        <span class="info-value">{{ c.address }}</span>
                      </div>
                    </div>
                  } -->
                </div>
              </div>
            }
          </div>

          <!-- Load more -->
          @if (!allLoaded()) {
            <div class="uc-footer">
              <button
                class="RCRC_primaryBTN"
                [disabled]="loading()"
                (click)="loadMore()"
              >
                @if (loading()) {
                  {{ "common.loading" | translate }}
                } @else {
                  {{ "common.loadMore" | translate }}
                }
              </button>
            </div>
          }
        }
      </div>
    </div>
  `,
})
export class UsefulContactsComponent {
  readonly Search01Icon = Search01Icon;
  readonly ContactBookIcon = ContactBookIcon;
  readonly Building03Icon = Building03Icon;
  readonly CallIcon = CallIcon;
  readonly TelephoneIcon = TelephoneIcon;
  readonly Mail01Icon = Mail01Icon;
  readonly InternetIcon = InternetIcon;
  readonly Location01Icon = Location01Icon;
  readonly Loading02Icon = Loading02Icon;
  readonly Add01Icon = Add01Icon;

  private footerService = inject(FooterService);

  private langService = inject(LangService);
  get lang(): string {
    return this.langService.lang();
  }

  contacts = signal<ContactItem[]>([]);
  loading = signal(true);
  allLoaded = signal(false);
  query = signal("");

  private currentPage = 0;

  readonly skeletons = [1, 2, 3, 4, 5, 6];

  filtered = computed(() => {
    const q = this.query().trim().toLowerCase();
    if (!q) return this.contacts();
    return this.contacts().filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.address.toLowerCase().includes(q) ||
        c.phone.includes(q),
    );
  });

  constructor() {
    effect((onCleanup) => {
      const lang = this.langService.lang();
      this.contacts.set([]);
      this.allLoaded.set(false);
      this.currentPage = 0;
      const sub = this.fetchPageInternal(0, lang);
      onCleanup(() => sub.unsubscribe());
    });
  }

  loadMore(): void {
    this.fetchPage(this.currentPage + 1);
  }

  private fetchPage(page: number): void {
    this.fetchPageInternal(page, this.lang);
  }

  private fetchPageInternal(page: number, lang: string) {
    this.loading.set(true);
    return this.footerService.getContacts(page, lang).subscribe({
      next: (items) => {
        this.contacts.update((prev) => [...prev, ...items]);
        this.currentPage = page;
        // If fewer than 24 items returned, we've reached the last page
        if (items.length < 24) {
          this.allLoaded.set(true);
        }
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.allLoaded.set(true);
      },
    });
  }
}
