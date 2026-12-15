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
import { RouterLink } from "@angular/router";
import { AppDatePipe } from "../../../shared/pipes/app-date.pipe";
import { TranslatePipe } from "@ngx-translate/core";
import { Subject } from "rxjs";
import { switchMap, takeUntil } from "rxjs/operators";
import { forkJoin } from "rxjs";
import { AuthorsService } from "../../../core/services/authors.service";
import { PostsService } from "../../../core/services/posts.service";
import { Author } from "../../../core/models/author.model";
import { Post } from "../../../core/models/post.model";
import { BreadcrumbComponent } from "../../../shared/components/breadcrumb/breadcrumb.component";
import { LangService } from "../../../core/services/lang.service";
import {
  HugeiconsIconComponent,
  UserCircleIcon,
  QuillWrite01Icon,
  TwitterIcon,
  NewsIcon,
  Calendar03Icon,
  EyeIcon,
} from "../../../shared/icons";

@Component({
  selector: "app-author-detail",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    TranslatePipe,
    AppDatePipe,
    BreadcrumbComponent,
    HugeiconsIconComponent,
  ],
  styles: [
    `
      :host {
        display: block;
      }

      /* ── Wrap ───────────────────────────────────────────────────────────── */
      .detail-wrap {
        max-width: var(--dga-container-max, 1280px);
        margin-inline: auto;
        padding-block: var(--spacing-5xl, 40px);
        padding-inline: var(--spacing-8xl, 80px);
      }
      /* Gutters — none on extra-large (max-width centers), padding below */
      @media (max-width: 1280px) {
        .detail-wrap {
          padding-inline: var(--spacing-8xl, 80px);
        }
      }
      @media (max-width: 992px) {
        .detail-wrap {
          padding-inline: var(--spacing-3xl, 24px);
        }
      }
      @media (max-width: 768px) {
        .detail-wrap {
          padding-inline: var(--spacing-2xl, 20px);
          padding-block: var(--spacing-3xl, 24px);
        }
      }
      @media (max-width: 600px) {
        .detail-wrap {
          padding-inline: var(--spacing-xl, 16px);
        }
      }

      /* ── Author hero card ────────────────────────────────────────────────── */
      .author-hero {
        display: flex;
        align-items: flex-start;
        gap: var(--spacing-4xl, 32px);
        background: var(--colors-white);
        border: 1px solid var(--colors-gray-200);
        border-radius: var(--radius-2xl, 16px);
        padding: var(--spacing-4xl, 32px);
        margin-bottom: var(--spacing-4xl, 32px);
      }
      @media (max-width: 600px) {
        .author-hero {
          flex-direction: column;
          align-items: center;
          text-align: center;
        }
      }

      .author-avatar {
        width: 120px;
        height: 120px;
        flex-shrink: 0;
        border-radius: 50%;
        object-fit: cover;
        border: 4px solid var(--colors-brand-100);
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
      }
      .author-avatar-ph {
        width: 120px;
        height: 120px;
        flex-shrink: 0;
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
        font-size: 48px;
      }

      .author-meta {
        flex: 1;
        min-width: 0;
      }
      .author-name {
        font-family: var(--IBMPlexSansAR-SB);
        font-size: clamp(22px, 2.5vw, 28px);
        font-weight: 700;
        color: var(--colors-title-Default);
        margin: 0 0 var(--spacing-xl, 16px);
      }
      .author-bio {
        font-family: var(--IBMPlexSansAR-R);
        font-size: var(--Text-mdF, 16px);
        color: var(--colors-gray-600);
        line-height: 1.8;
        margin: 0 0 var(--spacing-xl, 16px);
      }
      .author-badges {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: var(--spacing-xl, 16px);
      }
      .posts-badge {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        background: var(--colors-brand-50);
        color: var(--colors-brand-700);
        border: 1px solid var(--colors-brand-200);
        border-radius: 9999px;
        padding: 5px 14px;
        font-family: var(--IBMPlexSansAR-M);
        font-size: var(--Text-smF, 14px);
        font-weight: 600;
      }
      .twitter-link {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        background: #e7f5ff;
        color: #1d9bf0;
        border-radius: 9999px;
        padding: 5px 14px;
        font-family: var(--IBMPlexSansAR-M);
        font-size: var(--Text-smF, 14px);
        text-decoration: none;
      }
      .twitter-link:hover {
        background: #d0ebff;
      }

      /* ── Section head ────────────────────────────────────────────────────── */
      .section-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: var(--spacing-3xl, 24px);
        padding-bottom: var(--spacing-xl, 16px);
        border-bottom: 2px solid var(--colors-brand-600);
      }
      .section-title {
        font-family: var(--IBMPlexSansAR-SB);
        font-size: var(--Text-xlF, 20px);
        font-weight: 600;
        color: var(--colors-title-Default);
        margin: 0;
      }

      /* ── Posts grid ──────────────────────────────────────────────────────── */
      .posts-grid {
        display: flex;
        flex-direction: column;
        gap: var(--spacing-3xl, 24px);
      }
      .post-card {
        display: flex;
        gap: var(--spacing-3xl, 24px);
        border: 1px solid var(--colors-gray-200);
        border-radius: var(--radius-2xl, 16px);
        overflow: hidden;
        background: var(--colors-white);
        text-decoration: none;
        color: inherit;
        transition:
          box-shadow 0.25s,
          transform 0.25s;
      }
      .post-card:hover,
      .post-card:focus,
      .post-card:active {
        text-decoration: none;
        color: inherit;
      }
      .post-card:hover {
        box-shadow: 0 6px 28px rgba(17, 24, 39, 0.1);
        transform: translateY(-2px);
      }
      @media (max-width: 576px) {
        .post-card {
          flex-direction: column;
        }
      }

      .post-img-wrap {
        width: 200px;
        flex-shrink: 0;
        overflow: hidden;
        background: var(--colors-gray-100);
      }
      @media (max-width: 768px) {
        .post-img-wrap {
          width: 140px;
        }
      }
      @media (max-width: 576px) {
        .post-img-wrap {
          width: 100%;
          height: 180px;
        }
      }
      .post-img {
        width: 100%;
        height: 100%;
        min-height: 150px;
        object-fit: cover;
        display: block;
        transition: transform 0.4s ease;
      }
      .post-card:hover .post-img {
        transform: scale(1.04);
      }
      .post-img-ph {
        width: 100%;
        height: 100%;
        min-height: 150px;
        display: flex;
        align-items: center;
        justify-content: center;
        color: var(--colors-gray-300);
        font-size: 36px;
      }

      .post-body {
        flex: 1;
        padding: var(--spacing-3xl, 24px);
        display: flex;
        flex-direction: column;
        gap: var(--spacing-md, 8px);
        min-width: 0;
      }
      .post-cat {
        display: inline-block;
        padding: 3px 12px;
        background: var(--colors-brand-50);
        color: var(--colors-brand-700);
        border-radius: 9999px;
        font-family: var(--IBMPlexSansAR-M);
        font-size: 11px;
        font-weight: 700;
        border: 1px solid var(--colors-brand-200);
        align-self: flex-start;
      }
      .post-title {
        font-family: var(--IBMPlexSansAR-SB);
        font-size: var(--Text-mdF, 16px);
        font-weight: 600;
        color: var(--colors-title-Default);
        line-height: 1.5;
        margin: 0;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }
      .post-summary {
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
      .post-meta {
        display: flex;
        align-items: center;
        gap: var(--spacing-xl, 16px);
        flex-wrap: wrap;
        margin-top: auto;
        padding-top: var(--spacing-xl, 16px);
        border-top: 1px solid var(--colors-gray-100);
      }
      .post-date {
        display: flex;
        align-items: center;
        gap: 5px;
        font-family: var(--IBMPlexSansAR-R);
        font-size: 12px;
        color: var(--colors-gray-400);
      }
      .post-stats {
        margin-inline-start: auto;
        display: flex;
        align-items: center;
        gap: 10px;
      }
      .p-stat {
        display: flex;
        align-items: center;
        gap: 4px;
        font-size: 12px;
        color: var(--colors-gray-400);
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

      .sk-hero {
        display: flex;
        gap: 32px;
        border: 1px solid var(--colors-gray-100);
        border-radius: 16px;
        padding: 32px;
        margin-bottom: 32px;
      }
      .sk-post {
        display: flex;
        gap: 24px;
        border: 1px solid var(--colors-gray-100);
        border-radius: 16px;
        overflow: hidden;
        height: 150px;
        margin-bottom: 24px;
      }

      /* ── Empty ───────────────────────────────────────────────────────────── */
      .empty-posts {
        text-align: center;
        padding: var(--spacing-5xl, 40px);
        color: var(--colors-gray-400);
        font-family: var(--IBMPlexSansAR-R);
        font-size: var(--Text-mdF, 16px);
        border: 1px dashed var(--colors-gray-200);
        border-radius: var(--radius-2xl, 16px);
      }
      .empty-posts i {
        font-size: 36px;
        display: block;
        margin-bottom: var(--spacing-xl);
      }
    `,
  ],
  template: `
    <app-breadcrumb
      [items]="[
        { label: ('navbar.home' | translate), route: ['/', lang] },
        { label: ('talk.title' | translate), route: ['/', lang, 'talk'] },
        {
          label: ('talk.viewAuthors' | translate),
          route: ['/', lang, 'talk', 'authors'],
        },
        { label: author()?.full_name || author()?.name || '' },
      ]"
      [pageTitle]="
        author()?.full_name ||
        author()?.name ||
        ('talk.viewAuthors' | translate)
      "
    />

    <div class="detail-wrap">
      @if (loading()) {
        <!-- Hero skeleton -->
        <div class="sk-hero">
          <div
            class="skel"
            style="width:120px;height:120px;border-radius:50%;flex-shrink:0"
          ></div>
          <div
            style="flex:1;display:flex;flex-direction:column;gap:12px;padding-top:8px"
          >
            <div
              class="skel"
              style="height:24px;width:40%;border-radius:6px"
            ></div>
            <div
              class="skel"
              style="height:14px;width:90%;border-radius:6px"
            ></div>
            <div
              class="skel"
              style="height:14px;width:75%;border-radius:6px"
            ></div>
            <div
              class="skel"
              style="height:24px;width:20%;border-radius:9999px;margin-top:8px"
            ></div>
          </div>
        </div>
        <!-- Posts skeleton -->
        @for (n of [1, 2, 3]; track n) {
          <div class="sk-post">
            <div class="skel" style="width:200px;flex-shrink:0"></div>
            <div
              style="flex:1;padding:24px;display:flex;flex-direction:column;gap:12px"
            >
              <div
                class="skel"
                style="height:12px;width:30%;border-radius:6px"
              ></div>
              <div
                class="skel"
                style="height:18px;width:85%;border-radius:6px"
              ></div>
              <div
                class="skel"
                style="height:13px;width:70%;border-radius:6px"
              ></div>
            </div>
          </div>
        }
      } @else if (author()) {
        <!-- Author hero -->
        <div class="author-hero">
          @if (author()!.field_image) {
            <img
              class="author-avatar"
              [src]="author()!.field_image"
              [alt]="author()!.full_name || author()!.name"
              loading="lazy"
            />
          } @else {
            <div class="author-avatar-ph">
              <hugeicons-icon [icon]="UserCircleIcon" [size]="48" />
            </div>
          }
          <div class="author-meta">
            <h1 class="author-name">
              {{ author()!.full_name || author()!.name }}
            </h1>
            @if (author()!.field_bio) {
              <p class="author-bio">{{ author()!.field_bio }}</p>
            }
            <div class="author-badges">
              @if (author()!.posts_count !== undefined) {
                <span class="posts-badge">
                  <hugeicons-icon [icon]="QuillWrite01Icon" [size]="16" />
                  {{ author()!.posts_count }} {{ "talk.posts" | translate }}
                </span>
              }
              @if (author()!.twitter) {
                <a
                  class="twitter-link"
                  [href]="author()!.twitter"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <hugeicons-icon [icon]="TwitterIcon" [size]="16" />
                  {{ "talk.twitter" | translate }}
                </a>
              }
            </div>
          </div>
        </div>

        <!-- Author posts -->
        <div class="section-head">
          <h2 class="section-title">{{ "talk.authorPosts" | translate }}</h2>
        </div>

        @if (posts().length === 0) {
          <div class="empty-posts">
            <hugeicons-icon [icon]="NewsIcon" [size]="48" />
            {{ "talk.noPosts" | translate }}
          </div>
        } @else {
          <div class="posts-grid">
            @for (post of posts(); track post.nid) {
              <a class="post-card" [routerLink]="['/', lang, 'post', post.link || post.nid]">
                <div class="post-img-wrap">
                  @if (post.field_image) {
                    <img
                      class="post-img"
                      [src]="post.field_image"
                      [alt]="post.title"
                      loading="lazy"
                    />
                  } @else {
                    <div class="post-img-ph">
                      <hugeicons-icon [icon]="NewsIcon" [size]="48" />
                    </div>
                  }
                </div>
                <div class="post-body">
                  @if (post.categoryName) {
                    <span class="post-cat">{{ post.categoryName }}</span>
                  }
                  <h3 class="post-title">{{ post.title }}</h3>
                  @if (post.body_summary) {
                    <p class="post-summary">{{ post.body_summary }}</p>
                  }
                  <div class="post-meta">
                    @if (post.created) {
                      <span class="post-date">
                        <hugeicons-icon [icon]="Calendar03Icon" [size]="14" />
                        {{ +post.created | appDate: "both" }}
                      </span>
                    }
                    <div class="post-stats">
                      @if (post.views) {
                        <span class="p-stat"
                          ><hugeicons-icon [icon]="EyeIcon" [size]="14" />{{
                            post.views
                          }}</span
                        >
                      }
                    </div>
                  </div>
                </div>
              </a>
            }
          </div>
        }
      }
    </div>
  `,
})
export class AuthorDetailComponent implements OnDestroy {
  readonly UserCircleIcon = UserCircleIcon;
  readonly QuillWrite01Icon = QuillWrite01Icon;
  readonly TwitterIcon = TwitterIcon;
  readonly NewsIcon = NewsIcon;
  readonly Calendar03Icon = Calendar03Icon;
  readonly EyeIcon = EyeIcon;

  id = input<string>("");

  private authorsService = inject(AuthorsService);
  private postsService = inject(PostsService);

  private langService = inject(LangService);
  get lang(): string {
    return this.langService.lang();
  }

  author = signal<Author | null>(null);
  posts = signal<Post[]>([]);
  loading = signal(true);

  private destroy$ = new Subject<void>();

  constructor() {
    // Re-load when EITHER the author id OR the language changes
    effect((onCleanup) => {
      const id = this.id();
      const lang = this.langService.lang();
      if (!id) return;
      this.loading.set(true);
      const sub = forkJoin({
        author: this.authorsService.getAuthorById(id, lang),
        posts: this.postsService.getPosts({ lang }),
      }).subscribe({
        next: ({ author, posts }) => {
          this.author.set(author);
          this.posts.set(posts.filter((p) => p.author_uid === id));
          this.loading.set(false);
        },
        error: () => {
          this.loading.set(false);
        },
      });
      onCleanup(() => sub.unsubscribe());
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
