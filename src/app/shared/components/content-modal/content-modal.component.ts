/** @format */

import { Component, Input, Output, EventEmitter } from "@angular/core";
import { TranslatePipe } from "@ngx-translate/core";
import { SafeHtmlPipe } from "../../pipes/safe-html.pipe";
import {
  HugeiconsIconComponent,
  Cancel01Icon,
  Loading02Icon,
} from "../../icons";

/**
 * Reusable content modal (centered dialog) — shared styling used by the auth
 * Terms modal and the cookie privacy-policy modal.
 *
 * Shows a loading state, then a title + HTML body. An optional footer is
 * projected via `<ng-content>` (enable with `[showFooter]="true"`).
 */
@Component({
  selector: "app-content-modal",
  standalone: true,
  imports: [TranslatePipe, SafeHtmlPipe, HugeiconsIconComponent],
  styles: [
    `
      .modal-backdrop {
        position: fixed;
        inset: 0;
        background: rgba(0, 0, 0, 0.55);
        z-index: 1100;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: var(--spacing-xl, 16px);
        animation: cm-fade-in 0.15s ease;
      }
      @keyframes cm-fade-in {
        from {
          opacity: 0;
        }
        to {
          opacity: 1;
        }
      }
      .modal-box {
        background: var(--colors-white, #fff);
        border-radius: 8px;
        width: 100%;
        max-width: 680px;
        max-height: 80vh;
        display: flex;
        flex-direction: column;
        box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
        animation: cm-slide-up 0.2s ease;
        overflow: hidden;
      }
      @keyframes cm-slide-up {
        from {
          opacity: 0;
          transform: translateY(24px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }
      .modal-header {
        display: flex;
        align-items: center;
        justify-content: end;
        padding: 14px;
        flex-shrink: 0;
      }
      .modal-close {
        width: 32px;
        height: 32px;
        background: transparent;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        color: var(--colors-gray-500, #161616);
        font-size: 18px;
        transition: all 0.15s;
        flex-shrink: 0;
        border-color: transparent;
      }
      .modal-close:hover {
        background: var(--colors-gray-50, #f9fafb);
        color: var(--colors-gray-800, #1f2937);
      }
      .modal-body {
        flex: 1;
        overflow-y: auto;
        padding: var(--spacing-4xl, 32px);
        padding-top: 0;
      }
      .modal-body .modal-title {
        font-family: var(--IBMPlexSansAR-SB);
        font-size: 18px !important;
        font-weight: 600;
        color: var(--colors-gray-900, #111827);
        margin: 0;
        margin-bottom: var(--spacing-xl, 8px);
      }
      ::ng-deep .modal-body-content p {
        font-size: 14px !important;
      }
      .modal-body-loading {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: var(--spacing-xl, 16px);
        padding: var(--spacing-7xl, 64px) var(--spacing-4xl, 32px);
        color: var(--colors-gray-400, #9ca3af);
        font-family: var(--IBMPlexSansAR-R);
        font-size: var(--Text-smF, 14px);
      }
      .modal-body-content {
        font-family: var(--IBMPlexSansAR-R);
        font-size: var(--Text-smF, 14px);
        line-height: 1.9;
        color: var(--colors-gray-700, #374151);
      }
      .modal-body-content p {
        margin-bottom: var(--spacing-xl, 16px);
      }
      .modal-body-content b,
      .modal-body-content strong {
        font-family: var(--IBMPlexSansAR-SB);
        font-weight: 600;
      }
      .modal-footer {
        padding: var(--spacing-2xl, 20px) var(--spacing-4xl, 32px);
        display: flex;
        justify-content: flex-end;
        flex-shrink: 0;
      }
      @keyframes cm-spin {
        to {
          transform: rotate(360deg);
        }
      }
      .cm-spin {
        animation: cm-spin 1s linear infinite;
      }
    `,
  ],
  template: `
    <div class="modal-backdrop" (click)="onBackdrop($event)">
      <div
        class="modal-box"
        role="dialog"
        aria-modal="true"
        [attr.aria-label]="ariaLabel || title"
      >
        <div class="modal-header">
          <button
            class="modal-close"
            type="button"
            (click)="closed.emit()"
            [attr.aria-label]="'common.close' | translate"
          >
            <hugeicons-icon
              [icon]="Cancel01Icon"
              [size]="20"
              [color]="'#161616'"
            />
          </button>
        </div>

        <div class="modal-body">
          @if (loading) {
            <div class="modal-body-loading">
              <hugeicons-icon
                [icon]="Loading02Icon"
                [size]="20"
                class="cm-spin"
              />
              {{ "common.loading" | translate }}
            </div>
          } @else {
            @if (title) {
              <h3 class="modal-title" [innerHTML]="title"></h3>
            }
            <div class="modal-body-content" [innerHTML]="html | safeHtml"></div>
          }
        </div>

        @if (showFooter) {
          <div class="modal-footer"><ng-content></ng-content></div>
        }
      </div>
    </div>
  `,
})
export class ContentModalComponent {
  /** Heading shown above the body (HTML allowed). */
  @Input() title = "";
  /** Body HTML (rendered via SafeHtml). */
  @Input() html = "";
  /** Show the loading spinner instead of the body. */
  @Input() loading = false;
  /** Accessible label for the dialog (defaults to `title`). */
  @Input() ariaLabel = "";
  /** Render the projected footer slot. */
  @Input() showFooter = false;

  /** Emitted on backdrop click or close-button press. */
  @Output() closed = new EventEmitter<void>();

  readonly Cancel01Icon = Cancel01Icon;
  readonly Loading02Icon = Loading02Icon;

  onBackdrop(event: MouseEvent): void {
    if ((event.target as HTMLElement).classList.contains("modal-backdrop")) {
      this.closed.emit();
    }
  }
}
