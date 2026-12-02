/** @format */

import {
  Component,
  inject,
  signal,
  effect,
  ChangeDetectionStrategy,
} from "@angular/core";
import { RouterLink } from "@angular/router";
import { TranslatePipe } from "@ngx-translate/core";
import { AuthorsService } from "../../../core/services/authors.service";
import { Author } from "../../../core/models/author.model";
import { BreadcrumbComponent } from "../../../shared/components/breadcrumb/breadcrumb.component";
import { LangService } from "../../../core/services/lang.service";
import {
  HugeiconsIconComponent,
  UserGroupIcon,
  UserCircleIcon,
  QuillWrite01Icon,
} from "../../../shared/icons";

@Component({
  selector: "app-authors",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    TranslatePipe,
    BreadcrumbComponent,
    HugeiconsIconComponent,
  ],
  styles: [
    `
      :host {
        display: block;
      }

      /* ── Layout ─────────────────────────────────────────────────────────── */
      .authors-wrap {
        max-width: var(--dga-container-max, 1280px);
        margin-inline: auto;
        padding-block: var(--spacing-5xl, 40px);
        padding-inline: var(--spacing-8xl, 80px);
      }
      /* Gutters — none on extra-large (max-width centers), padding below */
      @media (max-width: 1280px) {
        .authors-wrap {
          padding-inline: var(--spacing-8xl, 80px);
        }
      }
      @media (max-width: 992px) {
        .authors-wrap {
          padding-inline: var(--spacing-3xl, 24px);
        }
      }
      @media (max-width: 768px) {
        .authors-wrap {
          padding-inline: var(--spacing-2xl, 20px);
          padding-block: var(--spacing-3xl, 24px);
        }
      }
      @media (max-width: 600px) {
        .authors-wrap {
          padding-inline: var(--spacing-xl, 16px);
        }
      }

      /* ── Page header ─────────────────────────────────────────────────────── */
      .page-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: var(--spacing-4xl, 32px);
        padding-bottom: var(--spacing-xl, 16px);
        border-bottom: 2px solid var(--colors-brand-600);
      }
      .page-title {
        font-family: var(--IBMPlexSansAR-SB);
        font-size: clamp(20px, 2.5vw, 26px);
        font-weight: 700;
        color: var(--colors-title-Default);
        margin: 0;
      }
      .page-count {
        font-family: var(--IBMPlexSansAR-R);
        font-size: var(--Text-smF, 14px);
        color: var(--colors-gray-500);
        background: var(--colors-gray-100);
        padding: 4px 12px;
        border-radius: 9999px;
      }

      /* ── Authors grid ────────────────────────────────────────────────────── */
      .authors-grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: var(--spacing-3xl, 24px);
        margin-bottom: var(--spacing-4xl, 32px);
      }
      @media (max-width: 991px) {
        .authors-grid {
          grid-template-columns: repeat(2, 1fr);
        }
      }
      @media (max-width: 576px) {
        .authors-grid {
          grid-template-columns: 1fr;
        }
      }

      /* ── Author card ─────────────────────────────────────────────────────── */
      .author-card {
        display: flex;
        flex-direction: column;
        align-items: center;
        text-align: center;
        background: var(--colors-white);
        border: 1px solid var(--colors-gray-200);
        border-radius: var(--radius-2xl, 16px);
        padding: var(--spacing-4xl, 32px) var(--spacing-3xl, 24px);
        text-decoration: none;
        color: inherit;
        transition:
          box-shadow 0.25s,
          transform 0.25s;
        gap: var(--spacing-xl, 16px);
      }
      .author-card:hover,
      .author-card:focus,
      .author-card:active {
        text-decoration: none;
        color: inherit;
      }

      .author-avatar {
        width: 88px;
        height: 88px;
        border-radius: 50%;
        object-fit: cover;
        border: 3px solid var(--colors-brand-100);
        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
        flex-shrink: 0;
      }
      .author-avatar-ph {
        width: 88px;
        height: 88px;
        border-radius: 50%;
        background: linear-gradient(
          135deg,
          var(--colors-brand-100),
          var(--colors-brand-50)
        );
        display: flex;
        align-items: center;
        justify-content: center;
        color: var(--colors-brand-500);
        font-size: 36px;
        flex-shrink: 0;
      }

      .author-info {
        flex: 1;
        display: flex;
        flex-direction: column;
        gap: var(--spacing-md, 8px);
      }
      .author-name {
        font-family: var(--IBMPlexSansAR-SB);
        font-size: var(--Text-mdF, 16px);
        font-weight: 700;
        color: var(--colors-title-Default);
        margin: 0;
      }
      .author-bio {
        font-family: var(--IBMPlexSansAR-R);
        font-size: var(--Text-smF, 14px);
        color: var(--colors-gray-500);
        line-height: 1.7;
        margin: 0;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }
      .posts-badge {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        background: var(--colors-brand-50);
        color: var(--colors-brand-700);
        border: 1px solid var(--colors-brand-200);
        border-radius: 9999px;
        padding: 3px 12px;
        font-family: var(--IBMPlexSansAR-M);
        font-size: 12px;
        font-weight: 600;
        align-self: center;
      }
      .posts-badge i {
        font-size: 13px;
      }

      /* ── Skeleton ────────────────────────────────────────────────────────── */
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
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 16px;
        padding: 32px 24px;
        border: 1px solid var(--colors-gray-100);
        border-radius: 16px;
      }

      /* ── Empty ───────────────────────────────────────────────────────────── */
      .empty-state {
        text-align: center;
        padding: var(--spacing-7xl, 64px) var(--spacing-xl);
        color: var(--colors-gray-400);
        font-family: var(--IBMPlexSansAR-R);
        font-size: var(--Text-mdF, 16px);
      }
      .empty-state i {
        font-size: 48px;
        margin-bottom: var(--spacing-xl, 16px);
        display: block;
      }
    `,
  ],
  template: `
    <app-breadcrumb
      [items]="[
        { label: ('navbar.home' | translate), route: ['/', lang] },
        { label: ('talk.title' | translate), route: ['/', lang, 'talk'] },
        { label: ('talk.viewAuthors' | translate) },
      ]"
      [pageTitle]="'talk.viewAuthors' | translate"
    />

    <div class="authors-wrap">
      <!-- <div class="page-header">
        <h1 class="page-title">{{ 'talk.viewAuthors' | translate }}</h1>
        @if (!loading() && authors().length) {
          <span class="page-count">{{ authors().length }}</span>
        }
      </div> -->

      <!-- Skeleton -->
      @if (loading()) {
        <div class="authors-grid">
          @for (n of [1, 2, 3, 4, 5, 6]; track n) {
            <div class="sk-card">
              <div
                class="skel"
                style="width:88px;height:88px;border-radius:50%"
              ></div>
              <div
                class="skel"
                style="height:16px;width:60%;border-radius:6px"
              ></div>
              <div
                class="skel"
                style="height:12px;width:85%;border-radius:6px"
              ></div>
              <div
                class="skel"
                style="height:12px;width:70%;border-radius:6px"
              ></div>
              <div
                class="skel"
                style="height:22px;width:40%;border-radius:9999px"
              ></div>
            </div>
          }
        </div>
      } @else if (authors().length === 0) {
        <div class="empty-state">
          <hugeicons-icon [icon]="UserGroupIcon" [size]="48" />
          {{ "common.noItems" | translate }}
        </div>
      } @else {
        <div class="authors-grid">
          @for (author of authors(); track author.uid) {
            <a class="author-card" [routerLink]="[author.uid]">
              @if (author.field_image) {
                <img
                  class="author-avatar"
                  [src]="author.field_image"
                  [alt]="author.full_name || author.name"
                  loading="lazy"
                />
              } @else {
                <div class="author-avatar-ph">
                  <hugeicons-icon [icon]="UserCircleIcon" [size]="36" />
                </div>
              }
              <div class="author-info">
                <h3 class="author-name">
                  {{ author.full_name || author.name }}
                </h3>
                @if (author.field_bio) {
                  <p class="author-bio">{{ author.field_bio }}</p>
                }
              </div>
              @if (author.posts_count !== undefined) {
                <span class="posts-badge">
                  <hugeicons-icon [icon]="QuillWrite01Icon" [size]="16" />
                  {{ author.posts_count }} {{ "talk.posts" | translate }}
                </span>
              }
            </a>
          }
        </div>
      }
    </div>
  `,
})
export class AuthorsComponent {
  readonly UserGroupIcon = UserGroupIcon;
  readonly UserCircleIcon = UserCircleIcon;
  readonly QuillWrite01Icon = QuillWrite01Icon;

  private authorsService = inject(AuthorsService);

  private langService = inject(LangService);
  get lang(): string {
    return this.langService.lang();
  }

  authors = signal<Author[]>([]);
  loading = signal(true);

  constructor() {
    effect((onCleanup) => {
      const lang = this.langService.lang();
      this.loading.set(true);
      this.authors.set([]);
      const sub = this.authorsService.getAuthors(0, lang).subscribe({
        next: (data) => {
          this.authors.set(data);
          this.loading.set(false);
        },
        error: () => {
          this.loading.set(false);
        },
      });
      onCleanup(() => sub.unsubscribe());
    });
  }
}
