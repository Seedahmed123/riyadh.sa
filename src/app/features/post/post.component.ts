/** @format */

import {
  Component,
  inject,
  signal,
  input,
  effect,
  OnDestroy,
  ChangeDetectionStrategy,
} from "@angular/core";
import { AppDatePipe } from "../../shared/pipes/app-date.pipe";
import { TranslatePipe } from "@ngx-translate/core";
import { Subject } from "rxjs";
import { takeUntil } from "rxjs/operators";
import { PostsService } from "../../core/services/posts.service";
import { CommentsComponent } from "../../shared/components/comments/comments.component";
import { LoaderService } from "../../core/services/loader.service";
import { SafeHtmlPipe } from "../../shared/pipes/safe-html.pipe";
import { Post } from "../../core/models/post.model";
import { BreadcrumbComponent } from "../../shared/components/breadcrumb/breadcrumb.component";
import { LangService } from "../../core/services/lang.service";
import {
  HugeiconsIconComponent,
  NewsIcon,
  UserCircleIcon,
  Calendar03Icon,
  EyeIcon,
  Comment01Icon,
} from "../../shared/icons";
import { ItemLinkService } from "../../core/services/item-link.service";

@Component({
  selector: "app-post",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    TranslatePipe,
    AppDatePipe,
    SafeHtmlPipe,
    BreadcrumbComponent,
    CommentsComponent,
    HugeiconsIconComponent,
  ],
  styles: [
    `
      :host {
        display: block;
      }

      /* ── Wrap ───────────────────────────────────────────────────────────── */
      .post-wrap {
        max-width: var(--dga-container-max, 1280px);
        margin-inline: auto;
        padding-block: var(--spacing-5xl, 40px);
        padding-inline: var(--spacing-8xl, 80px);
      }
      /* Gutters — none on extra-large (max-width centers), padding below */
      @media (max-width: 1280px) {
        .post-wrap {
          padding-inline: var(--spacing-8xl, 80px);
        }
      }
      @media (max-width: 992px) {
        .post-wrap {
          padding-inline: var(--spacing-3xl, 24px);
        }
      }
      @media (max-width: 768px) {
        .post-wrap {
          padding-inline: var(--spacing-2xl, 20px);
          padding-block: var(--spacing-3xl, 24px);
        }
      }
      @media (max-width: 600px) {
        .post-wrap {
          padding-inline: var(--spacing-xl, 16px);
        }
      }

      /* ── Two-column layout ───────────────────────────────────────────────── */

      @media (max-width: 991px) {
        .post-grid {
          grid-template-columns: 1fr;
        }
      }

      /* ── Hero image ──────────────────────────────────────────────────────── */
      .post-hero {
        width: 100%;
        aspect-ratio: 16/9;
        max-height: 460px;
        object-fit: contain;
        border-radius: var(--radius-2xl, 16px);
        margin-bottom: var(--spacing-4xl, 32px);
        display: block;
      }

      /* ── Category badge ──────────────────────────────────────────────────── */
      .post-cat {
        display: inline-block;
        padding: 4px 14px;
        background: var(--colors-brand-50);
        color: var(--colors-brand-700);
        border-radius: 9999px;
        font-family: var(--IBMPlexSansAR-M);
        font-size: 12px;
        font-weight: 700;
        border: 1px solid var(--colors-brand-200);
        margin-bottom: var(--spacing-xl, 16px);
      }

      /* ── Title ───────────────────────────────────────────────────────────── */
      .post-title {
        font-family: var(--IBMPlexSansAR-SB);
        font-size: clamp(22px, 3vw, 32px);
        font-weight: 700;
        color: var(--colors-title-Default);
        line-height: 1.4;
        margin: 0 0 var(--spacing-3xl, 24px);
      }

      /* ── Author bar ──────────────────────────────────────────────────────── */
      .author-bar {
        display: flex;
        align-items: center;
        gap: var(--spacing-xl, 16px);
        padding: 16px;
        background: var(--colors-gray-50);
        border-radius: var(--radius-xl, 12px);
        margin-bottom: var(--spacing-4xl, 32px);
        flex-wrap: wrap;
      }
      .author-avatar {
        width: 44px;
        height: 44px;
        border-radius: 50%;
        object-fit: cover;
        border: 2px solid var(--colors-brand-100);
        flex-shrink: 0;
      }
      .author-avatar-ph {
        width: 44px;
        height: 44px;
        border-radius: 50%;
        background: var(--colors-brand-100);
        display: flex;
        align-items: center;
        justify-content: center;
        color: var(--colors-brand-600);
        font-size: 18px;
        flex-shrink: 0;
      }
      .author-info {
        flex: 1;
        min-width: 0;
      }
      .author-name {
        font-family: var(--IBMPlexSansAR-SB);
        font-size: var(--Text-smF, 14px);
        font-weight: 700;
        color: var(--colors-title-Default);
        margin-bottom: 2px;
      }
      .post-date {
        display: flex;
        align-items: center;
        gap: 4px;
        font-family: var(--IBMPlexSansAR-R);
        font-size: 12px;
        color: var(--colors-gray-400);
      }
      .meta-stats {
        display: flex;
        align-items: center;
        gap: var(--spacing-xl, 16px);
        margin-inline-start: auto;
      }
      .m-stat {
        display: flex;
        align-items: center;
        gap: 5px;
        font-size: 13px;
        color: var(--colors-gray-500);
      }
      .m-stat i {
        font-size: 14px;
      }

      /* ── Article body ────────────────────────────────────────────────────── */
      .post-article {
        background: var(--colors-white);
        /* border: 1px solid var(--colors-gray-200); */
        border-radius: var(--radius-2xl, 16px);
        /* padding: var(--spacing-4xl, 32px); */
        margin-bottom: var(--spacing-4xl, 32px);
      }

      /* ── Tags row ────────────────────────────────────────────────────────── */
      .tags-row {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        padding-top: var(--spacing-3xl, 24px);
        border-top: 1px solid var(--colors-gray-100);
        margin-top: var(--spacing-3xl, 24px);
      }
      .tag-chip {
        padding: 4px 12px;
        background: var(--colors-gray-100);
        border-radius: 4px;
        font-size: 12px;
        color: var(--colors-gray-600);
        font-family: var(--IBMPlexSansAR-R);
      }

      /* ── Sidebar ─────────────────────────────────────────────────────────── */
      .sidebar {
        display: flex;
        flex-direction: column;
        gap: var(--spacing-3xl, 24px);
      }
      .sidebar-card {
        background: var(--colors-white);
        border: 1px solid var(--colors-gray-200);
        border-radius: var(--radius-2xl, 16px);
        padding: var(--spacing-3xl, 24px);
      }
      .widget-title {
        font-family: var(--IBMPlexSansAR-SB);
        font-size: var(--Text-mdF, 16px);
        font-weight: 600;
        color: var(--colors-title-Default);
        padding-bottom: var(--spacing-xl, 16px);
        display: block;
      }

      /* Author card in sidebar */
      .sb-author {
        display: flex;
        flex-direction: column;
        align-items: center;
        text-align: center;
        gap: var(--spacing-xl, 16px);
        text-decoration: none;
        color: inherit;
      }
      .sb-avatar {
        width: 72px;
        height: 72px;
        border-radius: 50%;
        object-fit: cover;
        border: 3px solid var(--colors-brand-100);
      }
      .sb-avatar-ph {
        width: 72px;
        height: 72px;
        border-radius: 50%;
        background: var(--colors-brand-100);
        display: flex;
        align-items: center;
        justify-content: center;
        color: var(--colors-brand-500);
        font-size: 28px;
      }
      .sb-name {
        font-family: var(--IBMPlexSansAR-SB);
        font-size: var(--Text-smF, 14px);
        font-weight: 700;
        color: var(--colors-title-Default);
      }
      .sb-bio {
        font-family: var(--IBMPlexSansAR-R);
        font-size: 12px;
        color: var(--colors-gray-500);
        line-height: 1.6;
        display: -webkit-box;
        -webkit-line-clamp: 3;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }

      /* Back link */
      .back-link {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 9px 18px;
        border: 1.5px solid var(--colors-gray-300);
        border-radius: var(--radius-xl, 12px);
        background: var(--colors-white);
        color: var(--colors-gray-700);
        font-family: var(--IBMPlexSansAR-M);
        font-size: var(--Text-smF, 14px);
        text-decoration: none;
        width: 100%;
        justify-content: center;
        transition:
          border-color 0.2s,
          color 0.2s;
      }
      .back-link:hover {
        border-color: var(--colors-brand-500);
        color: var(--colors-brand-600);
      }

      /* ── Skeletons ───────────────────────────────────────────────────────── */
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

      /* ── Not found ───────────────────────────────────────────────────────── */
      .not-found {
        text-align: center;
        padding: var(--spacing-7xl, 64px) var(--spacing-xl);
        color: var(--colors-gray-400);
      }
      .not-found i {
        font-size: 56px;
        display: block;
        margin-bottom: var(--spacing-3xl);
      }
      .not-found h2 {
        font-family: var(--IBMPlexSansAR-SB);
        color: var(--colors-gray-500);
      }

      /* Body content */
      :host ::ng-deep .post-body-content img,
      :host ::ng-deep .post-body-content video,
      :host ::ng-deep .post-body-content iframe {
        max-width: 100% !important;
        width: 100% !important;
        height: auto;
        border-radius: 8px;
      }
      :host ::ng-deep .post-body-content p {
        line-height: 1.8;
        margin-bottom: 1em;
      }
      :host ::ng-deep .post-body-content h2,
      :host ::ng-deep .post-body-content h3 {
        font-family: var(--IBMPlexSansAR-SB);
        margin-block: 1.4em 0.6em;
        color: var(--colors-title-Default);
      }
    `,
  ],
  template: `
    <app-breadcrumb
      [items]="[
        { label: ('navbar.home' | translate), route: ['/', lang] },
        { label: ('talk.title' | translate), route: ['/', lang, 'talk'] },
        { label: post()?.title || '' },
      ]"
      [pageTitle]="post()?.title || ('talk.title' | translate)"
    />

    <div class="post-wrap">
      @if (loading()) {
        <!-- Skeleton -->
        <div style="max-width:800px">
          <div
            class="skel"
            style="width:100%;aspect-ratio:16/9;border-radius:16px;margin-bottom:32px"
          ></div>
          <div
            class="skel"
            style="height:12px;width:20%;border-radius:6px;margin-bottom:12px"
          ></div>
          <div
            class="skel"
            style="height:28px;width:80%;border-radius:6px;margin-bottom:8px"
          ></div>
          <div
            class="skel"
            style="height:28px;width:60%;border-radius:6px;margin-bottom:32px"
          ></div>
          @for (n of [1, 2, 3, 4, 5]; track n) {
            <div
              class="skel"
              style="height:14px;width:100%;border-radius:6px;margin-bottom:10px"
            ></div>
          }
        </div>
      } @else if (!post()) {
        <div class="not-found">
          <hugeicons-icon [icon]="NewsIcon" [size]="48" />
          <h2>{{ "post.notFound" | translate }}</h2>
        </div>
      } @else {
        <div class="post-grid">
          <!-- Main content -->
          <div>
            <!-- Hero image -->
            @if (post()!.field_image) {
              <img
                class="post-hero"
                [src]="post()!.field_image"
                [alt]="post()!.title"
                loading="eager"
              />
            }

            <!-- Category -->
            <!-- @if (post()!.categoryName) {
              <span class="post-cat">{{ post()!.categoryName }}</span>
            } -->

            <!-- Title -->
            <!-- <h1 class="post-title">{{ post()!.title }}</h1> -->

            <!-- Author bar -->
            <div class="author-bar">
              @if (post()!.author_image) {
                <img
                  class="author-avatar"
                  [src]="post()!.author_image"
                  [alt]="post()!.author"
                  loading="lazy"
                />
              } @else {
                <div class="author-avatar-ph">
                  <hugeicons-icon [icon]="UserCircleIcon" [size]="36" />
                </div>
              }
              <div class="author-info">
                @if (post()!.author) {
                  <div class="author-name">{{ post()!.author }}</div>
                }
                @if (post()!.created) {
                  <div class="post-date">
                    <hugeicons-icon [icon]="Calendar03Icon" [size]="16" />
                    {{ +post()!.created | appDate: "both" }}
                  </div>
                }
              </div>
              <div class="meta-stats">
                @if (post()!.views) {
                  <span class="m-stat"
                    ><hugeicons-icon [icon]="EyeIcon" [size]="16" />{{
                      post()!.views
                    }}</span
                  >
                }
                <!-- @if (post()!.likes) {
                  <span class="m-stat"
                    ><i class="hgi-stroke hgi-favourite"></i
                    >{{ post()!.likes }}</span
                  >
                } -->
                <!-- @if (post()!.comments_count !== undefined) {
                  <span class="m-stat"
                    ><i class="hgi-stroke hgi-comment-01"></i
                    >{{ post()!.comments_count }}</span
                  >
                } -->
              </div>
            </div>

            <!-- Body -->
            <div class="post-article">
              <div
                class="post-body-content"
                [innerHTML]="post()!.body | safeHtml"
              ></div>

              @if (post()!.tags?.length) {
                <div class="tags-row">
                  @for (tag of post()!.tags!; track tag) {
                    <span class="tag-chip"># {{ tag }}</span>
                  }
                </div>
              }
            </div>

            <!-- Comments -->
            <app-comments [nid]="post()!.nid" mode="post" />
          </div>
        </div>
      }
    </div>
  `,
})
export class PostComponent implements OnDestroy {
  readonly NewsIcon = NewsIcon;
  readonly UserCircleIcon = UserCircleIcon;
  readonly Calendar03Icon = Calendar03Icon;
  readonly EyeIcon = EyeIcon;
  readonly Comment01Icon = Comment01Icon;

  private postsService = inject(PostsService);
  private itemLink = inject(ItemLinkService);
  private loaderService = inject(LoaderService);

  id = input<string>("");

  private langService = inject(LangService);
  get lang(): string {
    return this.langService.lang();
  }

  post = signal<Post | null>(null);
  loading = signal(true);

  private destroy$ = new Subject<void>();

  constructor() {
    effect(() => {
      const postId = this.id();
      const lang = this.langService.lang();
      if (postId) this.loadPost(postId, lang);
    });
  }

  private loadPost(id: string, lang?: string): void {
    this.loading.set(true);
    this.loaderService.show();

    this.postsService
      .getPostById(id, lang)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (data) => {
          this.post.set(data);
          this.itemLink.show(id, data?.link);
          this.loading.set(false);
          this.loaderService.hide();
        },
        error: () => {
          this.post.set(null);
          this.loading.set(false);
          this.loaderService.hide();
        },
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
