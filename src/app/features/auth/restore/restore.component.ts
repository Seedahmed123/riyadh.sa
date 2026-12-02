/** @format */

import { Component, inject, signal, OnInit } from "@angular/core";
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from "@angular/forms";
import { RouterLink } from "@angular/router";
import { TranslatePipe, TranslateService } from "@ngx-translate/core";
import { AuthService } from "../../../core/services/auth.service";
import { LoaderService } from "../../../core/services/loader.service";
import {
  HugeiconsIconComponent,
  AlertCircleIcon,
  CheckmarkCircle01Icon,
  ArrowRight01Icon,
  Loading02Icon,
} from "../../../shared/icons";

@Component({
  selector: "app-restore",
  standalone: true,
  imports: [
    ReactiveFormsModule,
    TranslatePipe,
    RouterLink,
    HugeiconsIconComponent,
  ],
  styles: [
    `
      .auth-page {
        min-height: calc(100vh - 200px);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: var(--spacing-5xl, 40px) var(--spacing-xl, 16px);
      }
      .auth-card {
        width: 100%;
        max-width: 480px;
        background: var(--colors-white, #fff);
        border: 1px solid var(--colors-gray-200, #e5e7eb);
        border-radius: 16px;
        padding: var(--spacing-5xl, 40px);
      }
      @media (max-width: 480px) {
        .auth-card {
          padding: var(--spacing-3xl, 24px) var(--spacing-xl, 16px);
        }
      }
      .auth-title {
        font-family: var(--IBMPlexSansAR-B);
        font-size: var(--Display-xsF, 24px);
        font-weight: 700;
        color: var(--colors-gray-900, #111827);
        margin: 0 0 var(--spacing-sm, 6px);
        text-align: center;
      }
      .auth-subtitle {
        font-family: var(--IBMPlexSansAR-R);
        font-size: var(--Text-smF, 14px);
        color: var(--colors-gray-500, #6b7280);
        text-align: center;
        margin: 0 0 var(--spacing-4xl, 32px);
      }
      .auth-logo {
        display: flex;
        justify-content: center;
        margin-bottom: var(--spacing-3xl, 24px);
      }
      .auth-logo img {
        height: 56px;
        width: auto;
      }
      .form-group {
        margin-bottom: var(--spacing-2xl, 20px);
        display: flex;
        flex-direction: column;
        gap: var(--spacing-sm, 6px);
      }
      .auth-actions {
        margin-top: var(--spacing-3xl, 24px);
        display: flex;
        flex-direction: column;
        gap: var(--spacing-lg, 12px);
      }
      .auth-links {
        display: flex;
        justify-content: center;
        margin-top: var(--spacing-xl, 16px);
      }
      .auth-links a {
        font-family: var(--IBMPlexSansAR-R);
        font-size: var(--Text-smF, 14px);
        color: var(--colors-brand-600, #1b8354);
        text-decoration: none;
        display: inline-flex;
        align-items: center;
        gap: var(--spacing-sm, 6px);
      }
      .auth-links a:hover {
        text-decoration: underline;
      }
      .alert-error {
        background: var(--colors-error-50, #fef2f2);
        border: 1px solid var(--colors-error-200, #fecaca);
        border-radius: 8px;
        padding: var(--spacing-lg, 12px) var(--spacing-xl, 16px);
        font-family: var(--IBMPlexSansAR-R);
        font-size: var(--Text-smF, 14px);
        color: var(--colors-error-700, #b91c1c);
        margin-bottom: var(--spacing-2xl, 20px);
        display: flex;
        align-items: center;
        gap: var(--spacing-md, 8px);
      }
      .alert-success {
        background: var(--colors-success-50, #ecfdf5);
        border: 1px solid var(--colors-success-200, #a7f3d0);
        border-radius: 8px;
        padding: var(--spacing-3xl, 24px) var(--spacing-xl, 16px);
        font-family: var(--IBMPlexSansAR-R);
        font-size: var(--Text-smF, 14px);
        color: var(--colors-success-700, #047857);
        text-align: center;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: var(--spacing-lg, 12px);
      }
      .alert-success i {
        font-size: 40px;
      }
      .auth-card .form-control {
        height: 48px !important;
      }
    `,
  ],
  template: `
    <div class="auth-page">
      <div class="auth-card">
        <div class="auth-logo">
          <img
            src="assets/images/riyadh-logo.svg"
            alt="الرياض"
            width="56"
            height="56"
          />
        </div>

        <h1 class="auth-title">{{ "restore.title" | translate }}</h1>
        <p class="auth-subtitle">{{ "restore.email" | translate }}</p>

        @if (successMessage()) {
          <div class="alert-success">
            <hugeicons-icon [icon]="CheckmarkCircle01Icon" [size]="40" />
            <span>{{ successMessage() }}</span>
            <a
              [routerLink]="['/', lang(), 'login']"
              class="RCRC_SecondaryBTN"
              style="margin-top:8px"
            >
              {{ "login.title" | translate }}
            </a>
          </div>
        } @else {
          @if (errorMessage()) {
            <div class="alert-error">
              <hugeicons-icon [icon]="AlertCircleIcon" [size]="18" />
              {{ errorMessage() }}
            </div>
          }

          <form [formGroup]="restoreForm" (ngSubmit)="onSubmit()">
            <div class="form-group">
              <label class="control-label" for="restore-email">
                {{ "restore.email" | translate }}
              </label>
              <div class="input-BAborder">
                <input
                  id="restore-email"
                  type="email"
                  class="form-control"
                  [class.input-error]="
                    restoreForm.get('email')?.invalid &&
                    restoreForm.get('email')?.touched
                  "
                  formControlName="email"
                  [placeholder]="'restore.email' | translate"
                  autocomplete="email"
                />
              </div>
              @if (
                restoreForm.get("email")?.touched &&
                restoreForm.get("email")?.hasError("required")
              ) {
                <span class="control-req">{{
                  "restore.emailRequired" | translate
                }}</span>
              } @else if (
                restoreForm.get("email")?.touched &&
                restoreForm.get("email")?.hasError("email")
              ) {
                <span class="control-req">{{
                  "restore.emailInvalid" | translate
                }}</span>
              }
            </div>

            <div class="auth-actions">
              <button
                type="submit"
                class="RCRC_primaryBTN"
                [disabled]="restoreForm.invalid || loading()"
                style="width:100%;justify-content:center"
              >
                @if (loading()) {
                  <hugeicons-icon
                    [icon]="Loading02Icon"
                    [size]="18"
                    style="animation:spin 1s linear infinite"
                  />
                }
                {{ "restore.submit" | translate }}
              </button>
            </div>

            <div class="auth-links">
              <a [routerLink]="['/', lang(), 'login']">
                <hugeicons-icon
                  [icon]="ArrowRight01Icon"
                  [size]="16"
                  class="flip-rtl"
                />
                {{ "login.title" | translate }}
              </a>
            </div>
          </form>
        }
      </div>
    </div>
  `,
})
export class RestoreComponent implements OnInit {
  private authService = inject(AuthService);
  private loaderService = inject(LoaderService);
  private translateService = inject(TranslateService);

  readonly AlertCircleIcon = AlertCircleIcon;
  readonly CheckmarkCircle01Icon = CheckmarkCircle01Icon;
  readonly ArrowRight01Icon = ArrowRight01Icon;
  readonly Loading02Icon = Loading02Icon;

  lang = signal<string>("ar");
  successMessage = signal<string>("");
  errorMessage = signal<string>("");
  loading = signal<boolean>(false);

  restoreForm = new FormGroup({
    email: new FormControl("", [Validators.required, Validators.email]),
  });

  ngOnInit(): void {
    this.lang.set(
      document.documentElement.lang ||
        this.translateService.currentLang ||
        "ar",
    );
    this.loaderService.hide();
  }

  onSubmit(): void {
    if (this.restoreForm.invalid) return;
    this.loading.set(true);
    this.errorMessage.set("");

    this.authService.resetPassword(this.restoreForm.value.email!).subscribe({
      next: () => {
        this.loading.set(false);
        this.successMessage.set(
          this.translateService.instant("restore.success"),
        );
      },
      error: (err) => {
        this.loading.set(false);
        this.errorMessage.set(
          err?.error?.message || this.translateService.instant("common.error"),
        );
      },
    });
  }
}
