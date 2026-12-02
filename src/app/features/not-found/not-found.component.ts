/** @format */

import { Component, inject} from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { LangService } from '../../core/services/lang.service';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [RouterLink, TranslatePipe],
  styles: [`
    :host { display: block; }

    .nf-page {
      min-height: calc(100vh - 200px);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 48px 16px 64px;
      background: var(--colors-white, #ffffff);
    }

    .nf-content {
      max-width: 560px;
      width: 100%;
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
    }

    /* Hero artwork — the SVG already contains the 404 number and the
       scattered decorative icons around it. */
    .nf-art {
      width: 100%;
      max-width: 458px;
      height: auto;
      display: block;
      margin: 0 auto 40px;
    }

    .nf-title {
      font-family: var(--IBMPlexSansAR-B, var(--IBMPlexSansAR-SB), sans-serif);
      font-size: clamp(20px, 2.5vw, 26px);
      font-weight: 700;
      color: var(--colors-gray-900, #111827);
      margin: 0 0 12px;
      line-height: 1.4;
    }

    .nf-message {
      font-family: var(--IBMPlexSansAR-R, sans-serif);
      font-size: clamp(14px, 1.6vw, 16px);
      color: var(--colors-gray-500, #6b7280);
      margin: 0 0 32px;
      line-height: 1.7;
      max-width: 440px;
    }

    .nf-btn {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      margin-top: 24px;
      padding: 12px 28px;
      background: var(--colors-brand-600, #1b8354);
      color: var(--colors-white, #ffffff);
      font-family: var(--IBMPlexSansAR-M, var(--IBMPlexSansAR-SB), sans-serif);
      font-size: 15px;
      font-weight: 500;
      border-radius: 8px;
      text-decoration: none;
      transition: background .18s ease, transform .15s ease, box-shadow .18s ease;
      box-shadow: 0 1px 2px rgba(16, 24, 40, .05);
    }
    .nf-btn:hover,
    .nf-btn:focus,
    .nf-btn:visited {
      color: var(--colors-white, #ffffff);
      text-decoration: none;
    }
    .nf-btn:hover {
      background: var(--colors-brand-700, #166c46);
      transform: translateY(-1px);
      box-shadow: 0 4px 14px rgba(27, 131, 84, .25);
    }
    .nf-btn:active {
      transform: translateY(0);
      background: var(--colors-brand-800, #115a3a);
    }
    .nf-btn:focus-visible {
      outline: 3px solid rgba(27, 131, 84, .35);
      outline-offset: 2px;
    }

    @media (max-width: 600px) {
      .nf-page { padding: 32px 16px 48px; min-height: calc(100vh - 160px); }
      .nf-art { margin-bottom: 28px; }
      .nf-message { margin-bottom: 24px; }
      .nf-btn { margin-top: 16px; }
    }
  `],
  template: `
    <section class="nf-page">
      <div class="nf-content">
        <img
          src="assets/images/not-found.svg"
          alt="404 - Page Not Found"
          class="nf-art"
          width="458"
          height="324"
        />
        <h1 class="nf-title">{{ 'notFound.title' | translate }}</h1>
        <p class="nf-message">{{ 'notFound.message' | translate }}</p>
        <a [routerLink]="['/', lang]" class="nf-btn">
          {{ 'notFound.home' | translate }}
        </a>
      </div>
    </section>
  `,
})
export class NotFoundComponent {
  private langService = inject(LangService);
  get lang(): string { return this.langService.lang(); }
}
