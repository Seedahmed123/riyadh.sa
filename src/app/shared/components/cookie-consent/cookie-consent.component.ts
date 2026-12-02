/** @format */

import { Component, inject, signal } from "@angular/core";
import { TranslatePipe } from "@ngx-translate/core";
import { CookieConsentService } from "../../../core/services/cookie-consent.service";
import { LangService } from "../../../core/services/lang.service";
import { FooterService } from "../../../core/services/footer.service";
import { ContentModalComponent } from "../content-modal/content-modal.component";
import { HugeiconsIconComponent, CookieIcon, Cancel01Icon } from "../../icons";

/**
 * Cookie-consent banner (DGA style). Anchored to the bottom of the viewport.
 *  - "manage" view: intro text + per-category toggles + confirm / reject all.
 *  - "thanks" view: confirmation message + undo (re-opens the manage view).
 */
@Component({
  selector: "app-cookie-consent",
  standalone: true,
  imports: [TranslatePipe, HugeiconsIconComponent, ContentModalComponent],
  styles: [
    `
      :host {
        display: block;
      }

      .ck-banner {
        position: fixed;
        inset-inline: 0;
        bottom: 0;
        z-index: 1000;
        background: var(--colors-white, #fff);
        border-top: 1px solid var(--colors-gray-200, #e5e7eb);
        box-shadow: 0 -8px 24px rgba(0, 0, 0, 0.12);
        animation: ck-slide-up 0.3s ease-out;
      }
      @keyframes ck-slide-up {
        from {
          transform: translateY(100%);
        }
        to {
          transform: translateY(0);
        }
      }
      .ck-inner {
        max-width: var(--dga-container-max, 1280px);
        margin-inline: auto;
        padding: var(--spacing-3xl, 24px) var(--spacing-4xl, 32px);
        max-height: 85vh;
        overflow-y: auto;
      }
      @media (max-width: 640px) {
        .ck-inner {
          padding: var(--spacing-xl, 16px);
        }
      }

      /* ── Header ─────────────────────────────────────────────────────── */
      .ck-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--spacing-lg, 12px);
        margin-bottom: var(--spacing-lg, 12px);
      }
      .ck-title {
        display: inline-flex;
        align-items: center;
        gap: var(--spacing-md, 8px);
        font-family: var(--IBMPlexSansAR-SB);
        font-size: var(--Text-lgF, 18px);
        font-weight: 700;
        color: var(--colors-title-Default, #161616);
      }
      .ck-icon {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        color: var(--colors-brand-600, #1b8354);
      }
      .ck-close {
        flex-shrink: 0;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 32px;
        height: 32px;
        border: none;
        background: none;
        border-radius: var(--radius-md, 4px);
        color: var(--colors-gray-600, #4b5563);
        cursor: pointer;
        transition: background 0.15s ease;
      }
      .ck-close:hover {
        background: var(--colors-gray-100, #f3f4f6);
      }

      /* ── Intro text ─────────────────────────────────────────────────── */
      .ck-intro {
        margin: 0 0 var(--spacing-2xl, 20px);
        font-family: var(--IBMPlexSansAR-R);
        font-size: var(--Text-smF, 14px);
        line-height: 1.8;
        color: var(--colors-gray-600, #4b5563);
        text-align: start;
      }

      /* ── Category list ──────────────────────────────────────────────── */
      .ck-list {
        display: flex;
        flex-direction: column;
        gap: var(--spacing-lg, 12px);
        margin-bottom: var(--spacing-2xl, 20px);
      }
      .ck-row {
        display: flex;
        align-items: center;
        gap: var(--spacing-lg, 12px);
      }
      .ck-row-label {
        font-family: var(--IBMPlexSansAR-M);
        font-size: var(--Text-smF, 14px);
        color: var(--colors-title-Default, #161616);
      }

      /* ── Toggle switch (RTL-aware via flex justify) ─────────────────── */
      .ck-switch {
        flex-shrink: 0;
        width: 40px;
        height: 22px;
        padding: 2px;
        border: none;
        border-radius: 999px;
        background: var(--colors-gray-300, #d2d6db);
        display: inline-flex;
        align-items: center;
        justify-content: flex-start;
        cursor: pointer;
        transition:
          background 0.2s ease,
          justify-content 0.2s ease;
      }
      .ck-switch.on {
        background: var(--colors-brand-600, #1b8354);
        justify-content: flex-end;
      }
      .ck-switch:disabled {
        cursor: default;
      }
      /* Strictly-necessary: always active, locked (green but faded). */
      .ck-switch.locked {
        opacity: 0.55;
      }
      .ck-knob {
        width: 18px;
        height: 18px;
        border-radius: 50%;
        background: #fff;
        box-shadow: 0 1px 2px rgba(0, 0, 0, 0.25);
      }

      /* ── Buttons ────────────────────────────────────────────────────── */
      .ck-confirm {
        display: block;
        width: 100%;
        padding: 12px;
        border: none;
        border-radius: var(--radius-md, 8px);
        background: var(--colors-brand-600, #1b8354);
        color: #fff;
        font-family: var(--IBMPlexSansAR-M);
        font-size: var(--Text-mdF, 16px);
        font-weight: 500;
        cursor: pointer;
        transition: background 0.15s ease;
      }
      .ck-confirm:hover {
        background: var(--colors-brand-700, #166a45);
      }
      .ck-text-btn {
        display: block;
        width: 100%;
        margin-top: var(--spacing-md, 8px);
        padding: 10px;
        border: none;
        background: none;
        font-family: var(--IBMPlexSansAR-M);
        font-size: var(--Text-mdF, 16px);
        color: var(--colors-title-Default, #161616);
        cursor: pointer;
        border-radius: var(--radius-md, 8px);
        transition: background 0.15s ease;
      }
      .ck-text-btn:hover {
        background: var(--colors-gray-100, #f3f4f6);
      }

      /* Outlined (reject) button — consent view */
      .ck-outline-btn {
        display: block;
        width: 100%;
        margin-top: var(--spacing-md, 8px);
        padding: 11px;
        border: 1px solid var(--colors-gray-300, #d2d6db);
        border-radius: var(--radius-md, 8px);
        background: var(--colors-white, #fff);
        font-family: var(--IBMPlexSansAR-M);
        font-size: var(--Text-mdF, 16px);
        color: var(--colors-title-Default, #161616);
        cursor: pointer;
        transition:
          background 0.15s ease,
          border-color 0.15s ease;
      }
      .ck-outline-btn:hover {
        background: var(--colors-gray-50, #f9fafb);
        border-color: var(--colors-gray-500, #6c737f);
      }

      /* Privacy-policy link — consent view */
      .ck-policy {
        display: inline-block;
        align-self: flex-start;
        margin: 0 0 var(--spacing-2xl, 20px);
        padding: 0;
        border: none;
        background: none;
        font-family: var(--IBMPlexSansAR-M);
        font-size: var(--Text-smF, 14px);
        color: var(--colors-brand-600, #1b8354);
        text-decoration: none;
        cursor: pointer;
      }
      .ck-policy:hover {
        text-decoration: underline;
      }

      /* ── Thank-you view ─────────────────────────────────────────────── */
      .ck-thanks-msg {
        margin: 0 0 var(--spacing-lg, 12px);
        font-family: var(--IBMPlexSansAR-R);
        font-size: var(--Text-smF, 14px);
        line-height: 1.8;
        color: var(--colors-gray-600, #4b5563);
        text-align: start;
      }
      .ck-undo {
        display: flex;
        width: 100%;
        align-items: center;
        justify-content: center;
        padding: 10px;
        border: none;
        border-radius: var(--radius-md, 8px);
        background: none;
        font-family: var(--IBMPlexSansAR-M);
        font-size: var(--Text-mdF, 16px);
        color: var(--colors-title-Default, #161616);
        cursor: pointer;
        transition: background 0.15s ease;
      }
      .ck-undo:hover {
        background: var(--colors-gray-100, #f3f4f6);
      }
    `,
  ],
  template: `
    @if (cc.visible()) {
      <div
        class="ck-banner"
        role="dialog"
        aria-modal="false"
        [attr.aria-label]="
          (cc.view() === 'manage'
            ? 'cookies.manageTitle'
            : 'cookies.thanksTitle'
          ) | translate
        "
      >
        <div class="ck-inner">
          @if (cc.view() === "consent") {
            <div class="ck-head">
              <span class="ck-title">
                <span class="ck-icon">
                  <hugeicons-icon [icon]="CookieIcon" [size]="22" />
                </span>
                {{ "cookies.title" | translate }}
              </span>
              <button
                type="button"
                class="ck-close"
                [attr.aria-label]="'cookies.close' | translate"
                (click)="cc.close()"
              >
                <hugeicons-icon [icon]="Cancel01Icon" [size]="20" />
              </button>
            </div>

            <p class="ck-intro">{{ "cookies.consentIntro" | translate }}</p>

            <button type="button" class="ck-policy" (click)="openPolicy()">
              {{ "cookies.privacyPolicy" | translate }}
            </button>

            <button type="button" class="ck-confirm" (click)="cc.acceptAll()">
              {{ "cookies.accept" | translate }}
            </button>
            <button
              type="button"
              class="ck-outline-btn"
              (click)="cc.declineAll()"
            >
              {{ "cookies.reject" | translate }}
            </button>
            <button type="button" class="ck-text-btn" (click)="cc.openManage()">
              {{ "cookies.manageLink" | translate }}
            </button>
          } @else if (cc.view() === "manage") {
            <div class="ck-head">
              <span class="ck-title">
                <span class="ck-icon">
                  <hugeicons-icon [icon]="CookieIcon" [size]="22" />
                </span>
                {{ "cookies.manageTitle" | translate }}
              </span>
              <button
                type="button"
                class="ck-close"
                [attr.aria-label]="'cookies.close' | translate"
                (click)="cc.close()"
              >
                <hugeicons-icon [icon]="Cancel01Icon" [size]="20" />
              </button>
            </div>

            <p class="ck-intro">{{ "cookies.intro" | translate }}</p>

            <div class="ck-list">
              <div class="ck-row">
                <button
                  type="button"
                  class="ck-switch on locked"
                  disabled
                  aria-disabled="true"
                  role="switch"
                  aria-checked="true"
                >
                  <span class="ck-knob"></span>
                </button>
                <span class="ck-row-label">{{
                  "cookies.necessary" | translate
                }}</span>
              </div>

              <div class="ck-row">
                <button
                  type="button"
                  class="ck-switch"
                  role="switch"
                  [class.on]="cc.prefs().performance"
                  [attr.aria-checked]="cc.prefs().performance"
                  (click)="cc.toggle('performance')"
                >
                  <span class="ck-knob"></span></button
                ><span class="ck-row-label">{{
                  "cookies.performance" | translate
                }}</span>
              </div>

              <div class="ck-row">
                <button
                  type="button"
                  class="ck-switch"
                  role="switch"
                  [class.on]="cc.prefs().functional"
                  [attr.aria-checked]="cc.prefs().functional"
                  (click)="cc.toggle('functional')"
                >
                  <span class="ck-knob"></span></button
                ><span class="ck-row-label">{{
                  "cookies.functional" | translate
                }}</span>
              </div>

              <div class="ck-row">
                <button
                  type="button"
                  class="ck-switch"
                  role="switch"
                  [class.on]="cc.prefs().targeting"
                  [attr.aria-checked]="cc.prefs().targeting"
                  (click)="cc.toggle('targeting')"
                >
                  <span class="ck-knob"></span></button
                ><span class="ck-row-label">{{
                  "cookies.targeting" | translate
                }}</span>
              </div>
            </div>

            <button type="button" class="ck-confirm" (click)="cc.confirm()">
              {{ "cookies.confirm" | translate }}
            </button>
            <button type="button" class="ck-text-btn" (click)="cc.rejectAll()">
              {{ "cookies.rejectAll" | translate }}
            </button>
          } @else {
            <div class="ck-head">
              <span class="ck-title">
                <span class="ck-icon">
                  <hugeicons-icon [icon]="CookieIcon" [size]="22" />
                </span>
                {{ "cookies.thanksTitle" | translate }}
              </span>
              <button
                type="button"
                class="ck-close"
                [attr.aria-label]="'cookies.close' | translate"
                (click)="cc.close()"
              >
                <hugeicons-icon [icon]="Cancel01Icon" [size]="20" />
              </button>
            </div>

            <p class="ck-thanks-msg">
              {{ "cookies.thanksMessage" | translate }}
            </p>

            <button type="button" class="ck-undo" (click)="cc.undo()">
              {{ "cookies.undo" | translate }}
            </button>
          }
        </div>
      </div>
    }

    @if (policyOpen()) {
      <app-content-modal
        [title]="policyTitle()"
        [html]="policyHtml()"
        [loading]="policyLoading()"
        (closed)="policyOpen.set(false)"
      />
    }
  `,
})
export class CookieConsentComponent {
  protected readonly cc = inject(CookieConsentService);
  protected readonly lang = inject(LangService).lang;
  private readonly footer = inject(FooterService);
  readonly CookieIcon = CookieIcon;
  readonly Cancel01Icon = Cancel01Icon;

  /* Privacy-policy modal state (content loaded from footer page id 409). */
  readonly policyOpen = signal(false);
  readonly policyLoading = signal(false);
  readonly policyTitle = signal("");
  readonly policyHtml = signal("");

  openPolicy(): void {
    this.policyOpen.set(true);
    if (this.policyHtml()) return; // already fetched
    this.policyLoading.set(true);
    this.footer.getFooterPageById("409", this.lang()).subscribe({
      next: (page) => {
        this.policyTitle.set(page?.title ?? "");
        this.policyHtml.set(page?.body ?? "");
        this.policyLoading.set(false);
      },
      error: () => this.policyLoading.set(false),
    });
  }
}
