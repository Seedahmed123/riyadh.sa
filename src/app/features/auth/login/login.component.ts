/** @format */

import { Component, inject, signal } from "@angular/core";
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from "@angular/forms";
import { Router, RouterLink } from "@angular/router";
import { TranslatePipe, TranslateService } from "@ngx-translate/core";
import { AuthService } from "../../../core/services/auth.service";
import { LoaderService } from "../../../core/services/loader.service";
import { LangService } from "../../../core/services/lang.service";
import {
  HugeiconsIconComponent,
  AlertCircleIcon,
  Loading02Icon,
} from "../../../shared/icons";

@Component({
  selector: "app-login",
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
        margin: 0 0 var(--spacing-4xl, 32px);
        text-align: center;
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
        justify-content: space-between;
        flex-wrap: wrap;
        gap: var(--spacing-md, 8px);
        margin-top: var(--spacing-xl, 16px);
      }
      .auth-links a {
        font-family: var(--IBMPlexSansAR-R);
        font-size: var(--Text-smF, 14px);
        color: var(--colors-brand-600, #1b8354);
        text-decoration: none;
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

        <h1 class="auth-title">{{ "login.title" | translate }}</h1>

        @if (errorMessage()) {
          <div class="alert-error">
            <hugeicons-icon [icon]="AlertCircleIcon" [size]="18" />
            {{ errorMessage() }}
          </div>
        }

        <form [formGroup]="loginForm" (ngSubmit)="onSubmit()">
          <div class="form-group">
            <label class="control-label" for="login-email">
              {{ "login.email" | translate }}
            </label>
            <div class="input-BAborder">
              <input
                id="login-email"
                type="email"
                class="form-control"
                [class.input-error]="
                  loginForm.get('email')?.invalid &&
                  loginForm.get('email')?.touched
                "
                formControlName="email"
                [placeholder]="'login.email' | translate"
                autocomplete="email"
              />
            </div>
            @if (
              loginForm.get("email")?.touched &&
              loginForm.get("email")?.hasError("required")
            ) {
              <span class="control-req">{{
                "login.emailRequired" | translate
              }}</span>
            } @else if (
              loginForm.get("email")?.touched &&
              loginForm.get("email")?.hasError("email")
            ) {
              <span class="control-req">{{
                "login.emailInvalid" | translate
              }}</span>
            }
          </div>

          <div class="form-group">
            <label class="control-label" for="login-password">
              {{ "login.password" | translate }}
            </label>
            <div class="input-BAborder">
              <input
                id="login-password"
                type="password"
                class="form-control"
                [class.input-error]="
                  loginForm.get('password')?.invalid &&
                  loginForm.get('password')?.touched
                "
                formControlName="password"
                [placeholder]="'login.password' | translate"
                autocomplete="current-password"
              />
            </div>
            @if (
              loginForm.get("password")?.touched &&
              loginForm.get("password")?.hasError("required")
            ) {
              <span class="control-req">{{
                "login.passwordRequired" | translate
              }}</span>
            } @else if (
              loginForm.get("password")?.touched &&
              loginForm.get("password")?.hasError("minlength")
            ) {
              <span class="control-req">{{
                "login.passwordMinLength" | translate
              }}</span>
            }
          </div>

          <div class="auth-actions">
            <button
              type="submit"
              class="RCRC_primaryBTN"
              [disabled]="loginForm.invalid || loading()"
              style="width:100%;justify-content:center"
            >
              @if (loading()) {
                <hugeicons-icon
                  [icon]="Loading02Icon"
                  [size]="18"
                  style="animation:spin 1s linear infinite"
                />
              }
              {{ "login.submit" | translate }}
            </button>
          </div>

          <div class="auth-links">
            <a [routerLink]="['/', lang, 'restore']">{{
              "login.forgot" | translate
            }}</a>
            <a [routerLink]="['/', lang, 'register']">{{
              "login.register" | translate
            }}</a>
          </div>
        </form>
      </div>
    </div>
  `,
})
export class LoginComponent {
  private authService = inject(AuthService);
  private router = inject(Router);
  private loaderService = inject(LoaderService);
  private translateService = inject(TranslateService);
  private langService = inject(LangService);

  get lang(): string {
    return this.langService.lang();
  }
  readonly AlertCircleIcon = AlertCircleIcon;
  readonly Loading02Icon = Loading02Icon;

  errorMessage = signal<string>("");
  loading = signal<boolean>(false);

  loginForm = new FormGroup({
    email: new FormControl("", [Validators.required, Validators.email]),
    password: new FormControl("", [
      Validators.required,
      Validators.minLength(6),
    ]),
  });

  constructor() {
    this.loaderService.hide();
  }

  onSubmit(): void {
    if (this.loginForm.invalid) return;
    this.loading.set(true);
    this.errorMessage.set("");
    this.loaderService.show();

    const { email, password } = this.loginForm.value;
    this.authService.login(email!, password!).subscribe({
      next: () => {
        this.loading.set(false);
        this.loaderService.hide();
        this.router.navigate(["/", this.lang, "profile"]);
      },
      error: (err) => {
        this.loading.set(false);
        this.loaderService.hide();
        this.errorMessage.set(
          err?.error?.message || this.translateService.instant("login.error"),
        );
      },
    });
  }
}
