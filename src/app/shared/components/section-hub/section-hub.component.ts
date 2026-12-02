/** @format */

import { Component, input } from "@angular/core";
import { RouterLink } from "@angular/router";
import { ArrowLeft01Icon } from "../../icons";

export interface HubCard {
  label: string;
  route: string[];
  queryParams?: Record<string, string>;
}

/**
 * Reusable hub card grid — rendered on every section's index/landing page.
 * Mirrors the design in the reference screenshot:
 *   - White card, subtle border, rounded corners
 *   - Title at top (text-align: start — correct in both RTL and LTR)
 *   - Arrow button at the logical END of the inline axis
 *     (LEFT in RTL Arabic, RIGHT in LTR English)
 */
@Component({
  selector: "app-section-hub",
  standalone: true,
  imports: [RouterLink],
  styles: [
    `
      :host {
        display: block;
      }

      /* ── Card grid ─────────────────────────────────────────────────────── */
      .hub-grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 20px;
        padding-top: 8px;
      }
      @media (max-width: 900px) {
        .hub-grid {
          grid-template-columns: repeat(2, 1fr);
        }
      }
      @media (max-width: 500px) {
        .hub-grid {
          grid-template-columns: 1fr;
        }
      }

      /* ── Card ──────────────────────────────────────────────────────────── */
      .hub-card {
        background: var(--colors-white, #fff);
        border: 1px solid var(--colors-gray-200, #e5e7eb);
        border-radius: 12px;
        padding: var(--spacing-xl);
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        max-height: 125px;
        text-decoration: none;
        color: inherit;
        transition:
          box-shadow 0.2s,
          border-color 0.2s,
          transform 0.15s;
      }
      .hub-card:hover,
      .hub-card:focus,
      .hub-card:active {
        text-decoration: none;
        color: inherit;
      }

      .hub-card:active .hub-arrow {
        background: #e5e7eb;
      }

      /* Title — text-align:start is RTL-aware */
      .hub-card-title {
        font-family: var(--IBMPlexSansAR-SB);
        font-size: 18px;
        color: var(--colors-gray-900, #111827);
        line-height: 1.6;
        margin: 0;
        text-align: start;
      }

      /* Footer — arrow pushed to the logical END (LEFT in RTL, RIGHT in LTR) */
      .hub-card-footer {
        display: flex;
      }
      .hub-arrow {
        border-radius: 4px;
        display: inline-flex;
        padding: var(--spacing-none) var(--spacing-xl);
        height: 40px;
        min-height: 40px;
        max-height: 40px;
        align-items: center;
        justify-content: center;
        color: var(--colors-gray-500, #6b7280);
        font-size: 16px;
        margin-inline-start: auto;
        background: #fff;
        border: 1px solid #d2d6db;
        transition:
          background 0.15s,
          border-color 0.15s,
          color 0.15s;
      }
      .hub-card:hover .hub-arrow {
        background: #f3f4f6;
        color: #161616;
      }
      .hub-arrow i.hgi-stroke {
        font-size: 20px;
        color: var(--colors-title-Default);
      }

      /* Flip arrow for LTR — "forward" is right-pointing in English */
      :host-context(html[lang="en"]) .hub-arrow-icon {
        transform: scaleX(-1);
      }

      /* ── Loading skeleton ───────────────────────────────────────────────── */
      .hub-sk {
        border: 1px solid var(--colors-gray-100, #f3f4f6);
        border-radius: 12px;
        padding: 20px 20px 16px;
        min-height: 130px;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
      }
      .sk-bar {
        height: 14px;
        border-radius: 4px;
        width: 65%;
        background: linear-gradient(
          90deg,
          #f3f4f6 25%,
          #f9fafb 50%,
          #f3f4f6 75%
        );
        background-size: 400% 100%;
        animation: sk 1.4s ease infinite;
      }
      .sk-sq {
        width: 34px;
        height: 34px;
        border-radius: 8px;
        background: linear-gradient(
          90deg,
          #f3f4f6 25%,
          #f9fafb 50%,
          #f3f4f6 75%
        );
        background-size: 400% 100%;
        animation: sk 1.4s ease infinite;
        margin-inline-start: auto;
      }
      @keyframes sk {
        0% {
          background-position: 100% 0;
        }
        100% {
          background-position: -100% 0;
        }
      }
    `,
  ],
  template: `
    <div class="hub-grid">
      @if (loading()) {
        @for (i of skeletons; track i) {
          <div class="hub-sk">
            <div class="sk-bar"></div>
            <div class="hub-card-footer">
              <div class="sk-sq"></div>
            </div>
          </div>
        }
      } @else {
        @for (card of cards(); track card.label) {
          <div class="hub-card">
            <p class="hub-card-title">{{ card.label }}</p>
            <div class="hub-card-footer">
              <a
                class="hub-arrow"
                [routerLink]="card.route"
                [queryParams]="card.queryParams ?? null"
              >
                <i class="hgi-stroke hgi-arrow-left-02"></i>
              </a>
            </div>
          </div>
        }
      }
    </div>
  `,
})
export class SectionHubComponent {
  readonly ArrowLeft01Icon = ArrowLeft01Icon;

  cards = input<HubCard[]>([]);
  loading = input(false);
  readonly skeletons = [1, 2, 3, 4, 5, 6];
}
