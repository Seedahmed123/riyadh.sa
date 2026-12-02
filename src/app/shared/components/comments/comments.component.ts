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
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from "@angular/forms";
import { TranslatePipe, TranslateService } from "@ngx-translate/core";
import { Subject } from "rxjs";
import { map, takeUntil } from "rxjs/operators";
import { AppDatePipe } from "../../pipes/app-date.pipe";
import { PostsService } from "../../../core/services/posts.service";
import { NewsService } from "../../../core/services/news.service";
import { AuthService } from "../../../core/services/auth.service";
import { LangService } from "../../../core/services/lang.service";
import {
  HugeiconsIconComponent,
  CommentBlockIcon,
  Calendar03Icon,
  Loading02Icon,
  TelegramIcon,
  UserLock01Icon,
} from "../../icons";

interface DisplayComment {
  cid: string;
  subject?: string;
  body: string;
  author: string;
  created: string;
}

@Component({
  selector: "app-comments",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    TranslatePipe,
    AppDatePipe,
    ReactiveFormsModule,
    HugeiconsIconComponent,
  ],
  styles: [
    `
      :host {
        display: block;
      }

      .comments-section {
        background: var(--colors-white);
        border: 1px solid var(--colors-gray-200);
        border-radius: var(--radius-2xl, 16px);
        padding: 16px;
        margin-top: var(--spacing-4xl, 32px);
      }
      .comments-title {
        font-family: var(--IBMPlexSansAR-SB);
        font-size: var(--Text-xlF, 20px);
        font-weight: 600;
        color: var(--colors-title-Default);
        margin: 0 0 var(--spacing-3xl, 24px);
        padding-bottom: var(--spacing-xl, 16px);
        border-bottom: 2px solid var(--colors-brand-600);
      }
      .comment-item {
        padding: var(--spacing-3xl, 24px) 0;
        border-bottom: 1px solid var(--colors-gray-100);
      }
      .comment-item:last-child {
        border-bottom: none;
      }
      .comment-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: var(--spacing-md, 8px);
      }
      .comment-name {
        font-family: var(--IBMPlexSansAR-SB);
        font-size: var(--Text-smF, 14px);
        font-weight: 700;
        color: var(--colors-title-Default);
      }
      .comment-date {
        font-family: var(--IBMPlexSansAR-R);
        font-size: 12px;
        color: var(--colors-gray-400);
        display: flex;
        align-items: center;
        gap: 4px;
      }
      .comment-subject {
        font-family: var(--IBMPlexSansAR-M);
        font-size: var(--Text-smF, 14px);
        color: var(--colors-brand-700);
        margin-bottom: var(--spacing-md, 8px);
      }
      .comment-body {
        font-family: var(--IBMPlexSansAR-R);
        font-size: var(--Text-smF, 14px);
        color: var(--colors-gray-600);
        line-height: 1.7;
        margin: 0;
      }
      .no-comments {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: var(--spacing-md, 8px);
        padding: var(--spacing-3xl, 24px);
        color: var(--colors-gray-400);
        font-family: var(--IBMPlexSansAR-R);
        font-size: var(--Text-smF, 14px);
        text-align: center;
      }

      .comment-form-section {
        margin-top: var(--spacing-4xl, 32px);
        padding-top: var(--spacing-4xl, 32px);
        border-top: 1px solid var(--colors-gray-100);
      }
      .form-title {
        font-family: var(--IBMPlexSansAR-SB);
        font-size: var(--Text-mdF, 16px);
        font-weight: 700;
        color: var(--colors-title-Default);
        margin: 0 0 var(--spacing-3xl, 24px);
      }
      .form-row {
        margin-bottom: var(--spacing-xl, 16px);
      }
      .form-input,
      .form-textarea {
        width: 100%;
        padding: 10px 14px;
        border: 1px solid var(--colors-gray-300);
        border-radius: var(--radius-lg, 10px);
        font-family: var(--IBMPlexSansAR-R);
        font-size: var(--Text-smF, 14px);
        color: var(--colors-gray-800);
        background: var(--colors-white);
        transition: border-color 0.2s;
        box-sizing: border-box;
        outline: none;
      }
      .form-input:focus,
      .form-textarea:focus {
        border-color: var(--colors-brand-500);
      }
      .form-textarea {
        min-height: 120px;
        resize: both;
      }
      .form-submit {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 11px 28px;
        background: var(--colors-brand-600);
        color: #fff;
        border: none;
        border-radius: var(--radius-xl, 12px);
        font-family: var(--IBMPlexSansAR-SB);
        font-size: var(--Text-smF, 14px);
        cursor: pointer;
        transition: background 0.2s;
      }
      .form-submit:hover {
        background: var(--colors-brand-700);
      }
      .form-submit:disabled {
        opacity: 0.6;
        cursor: not-allowed;
      }
      .alert-success,
      .alert-error {
        padding: 10px 16px;
        border-radius: var(--radius-lg, 10px);
        font-family: var(--IBMPlexSansAR-R);
        font-size: var(--Text-smF, 14px);
        margin-bottom: var(--spacing-xl, 16px);
      }
      .alert-success {
        background: #ecfdf5;
        color: #065f46;
        border: 1px solid #a7f3d0;
      }
      .alert-error {
        background: #fef2f2;
        color: #991b1b;
        border: 1px solid #fecaca;
      }
      .login-prompt {
        padding: var(--spacing-3xl, 24px);
        border-radius: var(--radius-xl, 12px);
        text-align: center;
        font-family: var(--IBMPlexSansAR-R);
        font-size: var(--Text-smF, 14px);
        color: var(--colors-gray-500);
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: var(--spacing-md, 8px);
      }
      .login-link {
        color: var(--colors-brand-600);
        font-family: var(--IBMPlexSansAR-M);
        text-decoration: none;
        display: inline-flex;
        align-items: center;
        gap: 6px;
      }
      .login-link:hover {
        text-decoration: underline;
      }
    `,
  ],
  template: `
    <div class="comments-section">
      <h2 class="comments-title">
        {{ "post.comments" | translate }}
        @if (comments().length) {
          ({{ comments().length }})
        }
      </h2>

      @if (loading()) {
        <div class="no-comments">
          <hugeicons-icon
            [icon]="Loading02Icon"
            [size]="24"
            style="animation:spin .8s linear infinite"
          />
          {{ "common.loading" | translate }}
        </div>
      } @else if (comments().length === 0) {
        <div class="no-comments">
          <hugeicons-icon [icon]="CommentBlockIcon" [size]="32" />
          {{ "post.noComments" | translate }}
        </div>
      } @else {
        @for (c of comments(); track c.cid) {
          <div class="comment-item">
            <div class="comment-header">
              <span class="comment-name">{{ c.author }}</span>
              <span class="comment-date">
                <hugeicons-icon [icon]="Calendar03Icon" [size]="14" />
                {{ +c.created | appDate: "short" }}
              </span>
            </div>
            @if (c.subject) {
              <div class="comment-subject">{{ c.subject }}</div>
            }
            <p class="comment-body">{{ c.body }}</p>
          </div>
        }
      }

      <div class="comment-form-section">
        @if (authService.isAuthenticated()) {
          <h3 class="form-title">{{ "post.addComment" | translate }}</h3>

          @if (errorMsg()) {
            <div class="alert-error">{{ errorMsg() }}</div>
          }
          @if (successMsg()) {
            <div class="alert-success">{{ successMsg() }}</div>
          }

          <form [formGroup]="commentForm" (ngSubmit)="submitComment()">
            <div class="form-row">
              <input
                class="form-input"
                formControlName="subject"
                [placeholder]="'post.commentSubject' | translate"
              />
            </div>
            <div class="form-row">
              <textarea
                class="form-textarea"
                formControlName="body"
                [placeholder]="'post.commentBody' | translate"
              ></textarea>
            </div>
            <button
              type="submit"
              class="form-submit"
              [disabled]="commentForm.invalid || submitting()"
            >
              @if (submitting()) {
                <hugeicons-icon
                  [icon]="Loading02Icon"
                  [size]="18"
                  style="animation:spin .8s linear infinite"
                />
              } @else {
                <hugeicons-icon [icon]="TelegramIcon" [size]="18" />
              }
              {{ "post.submitComment" | translate }}
            </button>
          </form>
        } @else {
          <div class="login-prompt">
            <hugeicons-icon [icon]="UserLock01Icon" [size]="32" />
            <span>{{ "post.loginToComment" | translate }}</span>
            <a class="login-link" [routerLink]="['/', lang, 'login']">
              {{ "login.title" | translate }}
            </a>
          </div>
        }
      </div>
    </div>

    <style>
      @keyframes spin {
        to {
          transform: rotate(360deg);
        }
      }
    </style>
  `,
})
export class CommentsComponent implements OnDestroy {
  readonly CommentBlockIcon = CommentBlockIcon;
  readonly Calendar03Icon = Calendar03Icon;
  readonly Loading02Icon = Loading02Icon;
  readonly TelegramIcon = TelegramIcon;
  readonly UserLock01Icon = UserLock01Icon;

  private postsService = inject(PostsService);
  private newsService = inject(NewsService);
  authService = inject(AuthService);
  private langService = inject(LangService);
  private translateSvc = inject(TranslateService);

  nid = input<string>("");
  /** 'post' uses PostsService; 'news' uses NewsService (articles & events) */
  mode = input<"post" | "news">("news");

  get lang(): string {
    return this.langService.lang();
  }

  comments = signal<DisplayComment[]>([]);
  loading = signal(false);
  submitting = signal(false);
  errorMsg = signal("");
  successMsg = signal("");

  private destroy$ = new Subject<void>();

  commentForm = new FormGroup({
    subject: new FormControl("", [Validators.required]),
    body: new FormControl("", [Validators.required]),
  });

  constructor() {
    effect(() => {
      const id = this.nid();
      const _lang = this.langService.lang();
      if (id) this.fetchComments(id);
    });
  }

  private fetchComments(nid: string): void {
    this.loading.set(true);
    const lang = this.langService.lang();

    const src$ =
      this.mode() === "post"
        ? this.postsService.getComments(nid).pipe(
            map((items) =>
              items.map(
                (c) =>
                  ({
                    cid: c.cid,
                    subject: c.subject,
                    body: c.comment_body,
                    author: c.name,
                    created: c.created,
                  }) as DisplayComment,
              ),
            ),
          )
        : this.newsService.getComments(nid, lang).pipe(
            map((items) =>
              items.map(
                (c) =>
                  ({
                    cid: c.cid,
                    subject: c.subject,
                    body: c.body,
                    author: c.author,
                    created: c.created,
                  }) as DisplayComment,
              ),
            ),
          );

    src$.pipe(takeUntil(this.destroy$)).subscribe({
      next: (items) => {
        this.comments.set(items);
        this.loading.set(false);
      },
      error: () => {
        this.comments.set([]);
        this.loading.set(false);
      },
    });
  }

  submitComment(): void {
    if (this.commentForm.invalid) return;
    const id = this.nid();
    if (!id) return;

    this.submitting.set(true);
    this.errorMsg.set("");
    this.successMsg.set("");

    const { subject, body } = this.commentForm.value;
    const submit$ =
      this.mode() === "post"
        ? this.postsService.addComment(id, subject!, body!)
        : this.newsService.submitComment(id, subject!, body!);

    submit$.pipe(takeUntil(this.destroy$)).subscribe({
      next: () => {
        this.submitting.set(false);
        this.successMsg.set(this.translateSvc.instant("post.commentSubmitted"));
        this.commentForm.reset();
        this.fetchComments(id);
      },
      error: (err) => {
        this.submitting.set(false);
        this.errorMsg.set(
          err?.error?.message || err?.message || "Failed to submit comment.",
        );
      },
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
