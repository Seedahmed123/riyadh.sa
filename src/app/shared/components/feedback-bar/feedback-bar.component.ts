/** @format */

import {
  Component,
  Input,
  Output,
  EventEmitter,
  inject,
  signal,
  computed,
  OnChanges,
  SimpleChanges,
} from "@angular/core";
import { RouterLink } from "@angular/router";
import { TranslatePipe } from "@ngx-translate/core";
import { LangService } from "../../../core/services/lang.service";

/** Payload emitted when the user submits the detailed feedback form. */
export interface FeedbackSubmission {
  positive: boolean;
  reasons: string[];
  gender: "male" | "female" | null;
  comment: string;
}

@Component({
  selector: "app-feedback-bar",
  standalone: true,
  imports: [TranslatePipe, RouterLink],
  styles: [
    `
      /* ── Feedback bar shell ───────────────────────────────────── */
      .feedback-bar {
        background: var(--colors-white, #fff);
        border-top: 2px solid var(--colors-brand-700, #166a45);
      }
      .feedback-bar::after {
        content: "";
        display: block;
        height: 4px;
        background: var(--colors-brand-700, #166a45);
      }
      .feedback-bar-inner {
        max-width: var(--dga-container-max, 1280px);
        margin-inline: auto;
        padding-block: var(--spacing-2xl, 20px);
      }
      @media (max-width: 768px) {
        .feedback-bar-inner {
          padding-inline: var(--spacing-2xl, 20px);
        }
      }

      /* ── Top row: question on one side, stats OR close on the other ── */
      .fb-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--spacing-3xl, 24px);
        flex-wrap: wrap;
      }
      .fb-question {
        display: flex;
        align-items: center;
        gap: var(--spacing-xl, 16px);
        flex-wrap: wrap;
      }
      .fb-question-label {
        font-family: var(--IBMPlexSansAR-SB);
        font-size: var(--Text-smF, 14px);
        font-weight: 600;
        color: var(--colors-title-Default, #161616);
      }

      /* ── Stats line ───────────────────────────────────────────── */
      .fb-stats {
        margin: 0;
        font-family: var(--IBMPlexSansAR-R);
        font-size: var(--Text-smF, 14px);
        color: var(--colors-gray-500, #6b7280);
        margin-bottom: 0 !important;
      }
      .fb-stats strong {
        font-family: var(--IBMPlexSansAR-SB);
        color: var(--colors-title-Default, #161616);
      }

      /* ── Expanded detail form ─────────────────────────────────── */
      .fb-detail {
        margin-top: var(--spacing-3xl, 24px);
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: var(--spacing-5xl, 40px);
        align-items: start;
      }
      @media (max-width: 860px) {
        .fb-detail {
          grid-template-columns: 1fr;
          gap: var(--spacing-3xl, 24px);
        }
      }

      .fb-reason-title {
        font-family: var(--IBMPlexSansAR-SB);
        font-size: var(--Text-smF, 14px);
        font-weight: 600;
        color: var(--colors-title-Default, #161616);
        margin: 0 0 var(--spacing-xl, 16px);
      }
      .fb-options {
        display: flex;
        flex-direction: column;
        margin-bottom: var(--spacing-lg, 12px);
      }

      /* ── DGA-style checkbox / radio options (form-check) ──────── */
      .form-check {
        display: flex;
        align-items: center;
        gap: 1rem;
        margin-block-end: 1rem;
        position: relative;
        cursor: pointer;
      }
      .form-check .form-check-input {
        position: relative;
      }
      .form-check.form-check-md .form-check-input {
        width: 24px;
        height: 24px;
        border-color: #6c737f;
      }
      .form-check.form-check-md .form-check-input:focus-visible,
      .form-check.form-check-md .form-check-input:focus {
        outline: 2px solid #161616;
        outline-offset: 4px;
        box-shadow: none;
      }
      .form-check.form-check-md .form-check-label {
        font-size: 1rem;
        font-weight: 500;
        color: #1f2a37;
        line-height: 24px;
        margin: 0;
      }
      /* hover ripple behind the input */
      .form-check.form-check-md::before {
        content: "";
        background: #f3f4f6;
        position: absolute;
        inset-inline-start: -12px;
        top: 50%;
        margin-top: -24px;
        border-radius: 50%;
        width: 48px;
        height: 48px;
        transform: scale(0);
        transition: transform 0.3s ease-in-out;
        pointer-events: none;
      }
      .form-check:hover::before {
        transform: scale(1);
      }

      .form-check .form-check-input[type="checkbox"],
      .form-check .form-check-input[type="radio"] {
        appearance: none;
        -webkit-appearance: none;
        width: 24px;
        height: 24px;
        margin: 0;
        border: 1px solid #6c737f;
        border-radius: 2px;
        position: relative;
        flex-shrink: 0;
        cursor: pointer;
      }
      .form-check .form-check-input[type="checkbox"]:active {
        background: #c5c9ce;
      }
      .form-check .form-check-input[type="checkbox"]:checked {
        background-color: #1b8354;
        border-color: #1b8354;
      }
      .form-check .form-check-input[type="checkbox"]:checked::before {
        content: "";
        position: absolute;
        top: 4px;
        inset-inline-start: 8px;
        width: 6px;
        height: 12px;
        border: solid #fff;
        border-width: 0 3px 3px 0;
        transform: rotate(45deg);
        background: transparent;
        z-index: 1;
      }
      .form-check .form-check-input[type="radio"] {
        border-radius: 50%;
      }
      .form-check .form-check-input[type="radio"]:checked {
        background-color: #1b8354;
        background-image: none;
        box-shadow: 0 0 0 1px #1b8354;
        border: 5px solid #fff;
      }
      .form-check .form-check-input[type="radio"]:checked:hover {
        background-color: #14573a;
        box-shadow: 0 0 0 1px #14573a;
      }
      .form-check .form-check-input[type="radio"]:focus-visible,
      .form-check .form-check-input[type="radio"]:focus {
        outline: 2px solid #161616;
        outline-offset: 4px;
        box-shadow: none;
        border-radius: 0px;
      }

      /* Gender row */
      .fb-gender {
        display: flex;
        align-items: center;
        gap: var(--spacing-xl, 16px);
        flex-wrap: wrap;
        margin-bottom: var(--spacing-xl, 16px);
      }
      .fb-gender .form-check {
        margin-block-end: 0;
      }
      .fb-gender-label {
        font-family: var(--IBMPlexSansAR-SB);
        font-size: var(--Text-smF, 14px);
        color: var(--colors-title-Default, #161616);
      }

      /* Info links */
      .fb-links {
        font-family: var(--IBMPlexSansAR-R);
        font-size: var(--Text-smF, 13px);
        color: var(--colors-gray-500, #6b7280);
        line-height: 1.8;
        margin-bottom: 0;
      }
      .fb-links a {
        color: var(--colors-brand-600, #1b8354);
        text-decoration: none;
      }
      .fb-links a:hover {
        text-decoration: underline;
      }

      /* Comment panel */
      .fb-comment {
        display: flex;
        flex-direction: column;
      }
      .fb-comment-label {
        display: block;
        margin-bottom: var(--spacing-md, 8px);
        font-family: var(--IBMPlexSansAR-SB);
        font-size: var(--Text-smF, 14px);
        color: var(--colors-title-Default, #161616);
      }
      .fb-close {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        background: transparent;
        border: 0;
        cursor: pointer;
        color: var(--colors-title-Default);
        font-family: var(--IBMPlexSansAR-M);
        font-size: var(--Text-smF, 13px);
      }

      /* Comment textarea — same styling/behaviour/validation as the contacts
         form: global .form-control + .input-BAborder animated underline, with
         the red invalid state mirrored here (these rules are component-scoped,
         so the contacts ones don't reach this textarea). */
      .form-control {
        font-family: var(--IBMPlexSansAR-R);
      }
      .form-textarea {
        resize: both;
        min-height: 140px;
      }
      .form-control.invalid,
      .form-control.invalid:hover {
        border-color: #b42318 !important;
      }
      .input-BAborder:has(.form-control.invalid)::after,
      .input-BAborder:has(.form-control.invalid:focus)::after {
        background-color: var(--colors-error-700);
      }
      .field-error {
        display: block;
        margin-top: 8px;
        font-size: 12px;
        color: #b42318;
        font-family: var(--IBMPlexSansAR-R);
      }

      /* Bottom row: info links on one side, submit on the other. */
      .fb-bottom {
        margin-top: var(--spacing-3xl, 24px);
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--spacing-3xl, 24px);
        flex-wrap: wrap;
      }
      .fb-actions .RCRC_primaryBTN:disabled {
        opacity: 0.6;
        cursor: not-allowed;
        background-color: var(--colors-gray-200) !important;
      }

      .fb-actions .RCRC_primaryBTN:disabled span {
        color: var(--colors-gray-400) !important;
      }

      /* Thanks state */
      .fb-thanks {
        display: flex;
        align-items: center;
        gap: var(--spacing-md, 8px);
        font-family: var(--IBMPlexSansAR-R);
        font-size: var(--Text-mdF, 16px);
        color: var(--colors-title-Default, #161616);
      }
      /* Keep the success icon green even though the text is now dark. */
      .fb-thanks svg {
        flex-shrink: 0;
        color: var(--colors-brand-600, #1b8354);
      }
    `,
  ],
  template: `
    <div class="feedback-bar">
      <div class="RCRCcontainer">
        <div class="feedback-bar-inner">
          @if (submitted()) {
            <!-- ── Thanks state (stats shown on the side) ───── -->
            <div class="fb-top">
              <div class="fb-thanks">
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 22 22"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  <path
                    d="M1.5 10.75C1.5 15.8586 5.64137 20 10.75 20C15.8586 20 20 15.8586 20 10.75C20 9.7819 19.8515 8.8499 19.5767 7.97474C19.4525 7.57956 19.6723 7.15858 20.0675 7.03446C20.4626 6.91034 20.8836 7.13008 21.0077 7.52526C21.3278 8.54419 21.5 9.62769 21.5 10.75C21.5 16.6871 16.6871 21.5 10.75 21.5C4.81294 21.5 0 16.6871 0 10.75C0 4.81294 4.81294 0 10.75 0C11.8723 0 12.9558 0.172239 13.9747 0.492266C14.3699 0.616385 14.5897 1.03736 14.4655 1.43254C14.3414 1.82772 13.9204 2.04746 13.5253 1.92334C12.6501 1.64847 11.7181 1.5 10.75 1.5C5.64137 1.5 1.5 5.64137 1.5 10.75Z"
                    fill="currentColor"
                  />
                  <path
                    d="M20.3077 2.25174C20.5848 1.94386 20.5599 1.46964 20.252 1.19254C19.9441 0.915444 19.4699 0.940396 19.1928 1.24828L10.7214 10.6607L7.78033 7.71968C7.48744 7.42678 7.01256 7.42678 6.71967 7.71968C6.42678 8.01257 6.42678 8.48744 6.71967 8.78034L10.2197 12.2803C10.3652 12.4258 10.564 12.5052 10.7697 12.4997C10.9754 12.4943 11.1698 12.4047 11.3075 12.2517L20.3077 2.25174Z"
                    fill="currentColor"
                  />
                </svg>
                <span>{{ "feedback.submittedThanks" | translate }}</span>
              </div>
              @if (likes != null || views != null) {
                <p
                  class="fb-stats"
                  [innerHTML]="
                    'feedback.stats'
                      | translate: { likes: likes ?? 0, views: views ?? 0 }
                  "
                ></p>
              }
            </div>
          } @else {
            <!-- ── Question + Yes/No, with stats OR close on the side ── -->
            <div class="fb-top">
              <div class="fb-question">
                <span class="fb-question-label">{{
                  "feedback.question" | translate
                }}</span>
                <button
                  type="button"
                  class="RCRC_primaryBTN"
                  (click)="giveFeedback(true)"
                >
                  <span>{{ "feedback.yes" | translate }}</span>
                </button>
                <button
                  type="button"
                  class="RCRC_primaryBTN"
                  (click)="giveFeedback(false)"
                >
                  <span>{{ "feedback.no" | translate }}</span>
                </button>
              </div>

              @if (feedbackGiven() !== null) {
                <button type="button" class="fb-close" (click)="close()">
                  <span>{{ "common.close" | translate }}</span>
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 22 22"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-hidden="true"
                  >
                    <path
                      d="M8.28036 7.2197C7.98748 6.92679 7.51261 6.92676 7.2197 7.21964C6.92679 7.51252 6.92676 7.98739 7.21964 8.2803L9.6894 10.7503L7.22028 13.2197C6.9274 13.5126 6.92743 13.9875 7.22034 14.2804C7.51325 14.5732 7.98812 14.5732 8.281 14.2803L10.75 11.811L13.219 14.2803C13.5119 14.5732 13.9868 14.5732 14.2797 14.2804C14.5726 13.9875 14.5726 13.5126 14.2797 13.2197L11.8106 10.7503L14.2804 8.2803C14.5732 7.98739 14.5732 7.51252 14.2803 7.21964C13.9874 6.92676 13.5125 6.92679 13.2196 7.2197L10.75 9.6896L8.28036 7.2197Z"
                      fill="currentColor"
                    />
                    <path
                      fill-rule="evenodd"
                      clip-rule="evenodd"
                      d="M10.75 21.5C4.81294 21.5 0 16.6871 0 10.75C0 4.81294 4.81294 0 10.75 0C16.6871 0 21.5 4.81294 21.5 10.75C21.5 16.6871 16.6871 21.5 10.75 21.5ZM1.5 10.75C1.5 15.8586 5.64137 20 10.75 20C15.8586 20 20 15.8586 20 10.75C20 5.64137 15.8586 1.5 10.75 1.5C5.64137 1.5 1.5 5.64137 1.5 10.75Z"
                      fill="currentColor"
                    />
                  </svg>
                </button>
              } @else if (likes != null || views != null) {
                <p
                  class="fb-stats"
                  [innerHTML]="
                    'feedback.stats'
                      | translate: { likes: likes ?? 0, views: views ?? 0 }
                  "
                ></p>
              }
            </div>

            <!-- ── Detail form (after a choice) ───────────────── -->
            @if (feedbackGiven() !== null) {
              <div class="fb-detail">
                <!-- Reasons + gender + links -->
                <div class="fb-main">
                  <h4 class="fb-reason-title">
                    {{ "feedback.reasonTitle" | translate }}
                  </h4>
                  <div class="fb-options">
                    @for (r of reasons(); track r.key) {
                      <label class="form-check form-check-md">
                        <input
                          type="checkbox"
                          class="form-check-input"
                          [checked]="selectedReasons().has(r.key)"
                          (change)="toggleReason(r.key)"
                        />
                        <span class="form-check-label">{{
                          r.label | translate
                        }}</span>
                      </label>
                    }
                  </div>

                  <div class="fb-gender">
                    <span class="fb-gender-label">{{
                      "feedback.genderLabel" | translate
                    }}</span>
                    <label class="form-check form-check-md">
                      <input
                        type="radio"
                        class="form-check-input"
                        name="fb-gender"
                        [checked]="gender() === 'male'"
                        (change)="gender.set('male')"
                      />
                      <span class="form-check-label">{{
                        "feedback.male" | translate
                      }}</span>
                    </label>
                    <label class="form-check form-check-md">
                      <input
                        type="radio"
                        class="form-check-input"
                        name="fb-gender"
                        [checked]="gender() === 'female'"
                        (change)="gender.set('female')"
                      />
                      <span class="form-check-label">{{
                        "feedback.female" | translate
                      }}</span>
                    </label>
                  </div>
                </div>

                <!-- Comment -->
                <div class="fb-comment">
                  <span class="fb-comment-label">{{
                    "feedback.commentLabel" | translate
                  }}</span>
                  <div class="input-BAborder">
                    <textarea
                      class="form-control form-textarea"
                      [class.invalid]="commentInvalid()"
                      [placeholder]="'feedback.commentPlaceholder' | translate"
                      [value]="comment()"
                      (input)="comment.set($any($event.target).value)"
                      (blur)="commentTouched.set(true)"
                    ></textarea>
                  </div>
                  @if (commentInvalid()) {
                    <span class="field-error">{{
                      "validation.required" | translate
                    }}</span>
                  }
                </div>
              </div>

              <div class="fb-bottom">
                <p class="fb-links">
                  {{ "feedback.moreInfo" | translate }}
                  <a [routerLink]="['/', lang, 'pages', '409']">{{
                    "feedback.participationStatement" | translate
                  }}</a>
                  {{ "feedback.and" | translate }}
                  <a [routerLink]="['/', lang, 'pages', '409']">{{
                    "feedback.subscriptionRules" | translate
                  }}</a>
                </p>
                <div class="fb-actions">
                  <button
                    type="button"
                    class="RCRC_primaryBTN"
                    [disabled]="!canSubmit()"
                    (click)="submit()"
                  >
                    <span>{{ "feedback.submit" | translate }}</span>
                  </button>
                </div>
              </div>
            }
          }
        </div>
      </div>
    </div>
  `,
})
export class FeedbackBarComponent implements OnChanges {
  /** Number of likes for the stats line. Pass null/undefined to hide stats. */
  @Input() likes: number | null | undefined = undefined;
  /** Number of views for the stats line. Pass null/undefined to hide stats. */
  @Input() views: number | null | undefined = undefined;
  /**
   * When this value changes the whole form resets. Pass the current route/url
   * for a single shared instance (e.g. in the layout) so each page starts fresh.
   */
  @Input() resetKey: unknown = undefined;

  /** Emits `true` (yes) or `false` (no) when the user picks an initial answer. */
  @Output() vote = new EventEmitter<boolean>();
  /** Emits the full payload when the user submits the detailed form. */
  @Output() submitFeedback = new EventEmitter<FeedbackSubmission>();

  private langService = inject(LangService);
  get lang(): string {
    return this.langService.lang();
  }

  /* ── State ─────────────────────────────────────────────────────────── */
  feedbackGiven = signal<boolean | null>(null);
  selectedReasons = signal<Set<string>>(new Set());
  gender = signal<"male" | "female" | null>(null);
  comment = signal("");
  /** Marked once the textarea is blurred — gates the required-field error. */
  commentTouched = signal(false);
  submitted = signal(false);

  /** Comment is required (same as the contacts message field). */
  commentInvalid = computed(
    () => this.commentTouched() && this.comment().trim().length === 0,
  );

  /**
   * Submit stays disabled until the form is filled: at least one reason picked
   * and a non-empty comment.
   */
  canSubmit = computed(
    () => this.selectedReasons().size > 0 && this.comment().trim().length > 0,
  );

  /** Reason options switch between positive (yes) and negative (no) sets. */
  reasons = computed(() => {
    const positive = this.feedbackGiven() === true;
    return positive
      ? [
          { key: "relevant", label: "feedback.reasonsYes.relevant" },
          { key: "wellWritten", label: "feedback.reasonsYes.wellWritten" },
          { key: "easyToRead", label: "feedback.reasonsYes.easyToRead" },
          { key: "other", label: "feedback.reasonsYes.other" },
        ]
      : [
          { key: "irrelevant", label: "feedback.reasonsNo.irrelevant" },
          { key: "poorlyWritten", label: "feedback.reasonsNo.poorlyWritten" },
          { key: "hardToRead", label: "feedback.reasonsNo.hardToRead" },
          { key: "other", label: "feedback.reasonsNo.other" },
        ];
  });

  ngOnChanges(changes: SimpleChanges): void {
    const rk = changes["resetKey"];
    if (rk && !rk.firstChange) this.reset();
  }

  giveFeedback(positive: boolean): void {
    if (this.feedbackGiven() === positive) return;
    this.feedbackGiven.set(positive);
    // Reasons differ between yes/no — clear any prior selection on switch.
    this.selectedReasons.set(new Set());
    this.vote.emit(positive);
  }

  toggleReason(key: string): void {
    this.selectedReasons.update((set) => {
      const next = new Set(set);
      next.has(key) ? next.delete(key) : next.add(key);
      return next;
    });
  }

  submit(): void {
    // Comment is required — mirror the contacts form: mark touched to reveal
    // the validation error and abort if it's empty.
    if (this.comment().trim().length === 0) {
      this.commentTouched.set(true);
      return;
    }
    this.submitFeedback.emit({
      positive: this.feedbackGiven() === true,
      reasons: [...this.selectedReasons()],
      gender: this.gender(),
      comment: this.comment().trim(),
    });
    this.submitted.set(true);
  }

  /** Collapse the detail form back to just the question. */
  close(): void {
    this.feedbackGiven.set(null);
    this.selectedReasons.set(new Set());
    this.gender.set(null);
    this.comment.set("");
    this.commentTouched.set(false);
  }

  private reset(): void {
    this.close();
    this.submitted.set(false);
  }
}
