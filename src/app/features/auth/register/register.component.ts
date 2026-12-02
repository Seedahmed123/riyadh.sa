/** @format */

import {
  Component,
  inject,
  signal,
  AfterViewInit,
  ViewChild,
  ElementRef,
  OnDestroy,
  PLATFORM_ID,
} from "@angular/core";
import { isPlatformBrowser } from "@angular/common";
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from "@angular/forms";
import { Router, RouterLink } from "@angular/router";
import { HttpClient } from "@angular/common/http";
import { TranslatePipe, TranslateService } from "@ngx-translate/core";
import { AuthService } from "../../../core/services/auth.service";
import { LoaderService } from "../../../core/services/loader.service";
import { LangService } from "../../../core/services/lang.service";
import { SafeHtmlPipe } from "../../../shared/pipes/safe-html.pipe";
import { environment } from "../../../../environments/environment";
import {
  HugeiconsIconComponent,
  AlertCircleIcon,
  CheckmarkCircle01Icon,
  Cancel01Icon,
  Loading02Icon,
} from "../../../shared/icons";

/** Cross-field validator: confirmEmail must equal email */
const emailsMatchValidator: ValidatorFn = (
  group: AbstractControl,
): ValidationErrors | null => {
  const email = group.get("email")?.value ?? "";
  const confirmEmail = group.get("confirmEmail")?.value ?? "";
  return email && confirmEmail && email !== confirmEmail
    ? { emailsMismatch: true }
    : null;
};

interface TermsResponse {
  result: { success: boolean; item: { title: string; body: string } };
}

@Component({
  selector: "app-register",
  standalone: true,
  imports: [
    ReactiveFormsModule,
    TranslatePipe,
    RouterLink,
    SafeHtmlPipe,
    HugeiconsIconComponent,
  ],
  styles: [
    `
      /* ── Auth page shell ─────────────────────────────────── */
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
      .auth-logo {
        display: flex;
        justify-content: center;
        margin-bottom: var(--spacing-3xl, 24px);
      }
      .auth-logo img {
        height: 56px;
        width: auto;
      }
      .auth-title {
        font-family: var(--IBMPlexSansAR-B);
        font-size: var(--Display-xsF, 24px);
        font-weight: 700;
        color: var(--colors-gray-900, #111827);
        margin: 0 0 var(--spacing-4xl, 32px);
        text-align: center;
      }
      .auth-card .form-control {
        height: 48px !important;
      }

      /* ── Form groups ─────────────────────────────────────── */
      .form-group {
        margin-bottom: var(--spacing-2xl, 20px);
        display: flex;
        flex-direction: column;
        gap: var(--spacing-sm, 6px);
      }

      /* ── Alerts ──────────────────────────────────────────── */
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
        padding: var(--spacing-lg, 12px) var(--spacing-xl, 16px);
        font-family: var(--IBMPlexSansAR-R);
        font-size: var(--Text-smF, 14px);
        color: var(--colors-success-700, #047857);
        margin-bottom: var(--spacing-2xl, 20px);
        display: flex;
        align-items: center;
        gap: var(--spacing-md, 8px);
      }

      /* ── Actions / links ─────────────────────────────────── */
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
      }
      .auth-links a:hover {
        text-decoration: underline;
      }

      /* ── Terms checkbox row ──────────────────────────────── */
      .terms-row {
        display: flex;
        align-items: center;
        gap: var(--spacing-md, 8px);
        margin-top: var(--spacing-xl, 16px);
        flex-wrap: wrap;
      }
      /* ── DGA-style checkbox (same as the feedback bar) ─────────── */
      .terms-row.form-check {
        gap: 1rem;
        margin-block-end: 0;
        position: relative;
      }
      .form-check.form-check-md .form-check-input {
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
      .form-check.form-check-md .form-check-input:active {
        background: #c5c9ce;
      }
      .form-check.form-check-md .form-check-input:focus-visible,
      .form-check.form-check-md .form-check-input:focus {
        outline: 2px solid #161616;
        outline-offset: 4px;
        box-shadow: none;
      }
      .form-check.form-check-md .form-check-input:checked {
        background-color: #1b8354;
        border-color: #1b8354;
      }
      .form-check.form-check-md .form-check-input:checked::before {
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
      /* hover ripple behind the checkbox */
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
      .form-check.form-check-md:hover::before {
        transform: scale(1);
      }
      .terms-row label {
        font-family: var(--IBMPlexSansAR-R);
        font-size: var(--Text-smF, 14px);
        color: var(--colors-gray-700, #374151);
        cursor: pointer;
        display: flex;
        align-items: center;
        gap: 4px;
        flex-wrap: wrap;
      }
      .terms-link {
        color: var(--colors-brand-600, #1b8354);
        text-decoration: underline;
        cursor: pointer;
        background: none;
        border: none;
        padding: 0;
        font-family: var(--IBMPlexSansAR-R);
        font-size: var(--Text-smF, 14px);
        font-weight: 600;
      }
      .terms-link:hover {
        color: var(--colors-brand-700, #166a45);
      }
      .terms-error {
        font-family: var(--IBMPlexSansAR-R);
        font-size: var(--Text-xsF, 12px);
        color: var(--colors-error-600, #dc2626);
        margin-top: 4px;
      }

      /* ── Modal backdrop ──────────────────────────────────── */
      .modal-backdrop {
        position: fixed;
        inset: 0;
        background: rgba(0, 0, 0, 0.55);
        z-index: 1050;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: var(--spacing-xl, 16px);
        animation: fade-in 0.15s ease;
      }
      @keyframes fade-in {
        from {
          opacity: 0;
        }
        to {
          opacity: 1;
        }
      }

      /* ── Modal box ───────────────────────────────────────── */
      .modal-box {
        background: var(--colors-white, #fff);
        border-radius: 8px;
        width: 100%;
        max-width: 680px;
        max-height: 80vh;
        display: flex;
        flex-direction: column;
        box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
        animation: slide-up 0.2s ease;
        overflow: hidden;
      }
      @keyframes slide-up {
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

      /* ── reCAPTCHA wrapper ───────────────────────────────── */
      .captcha-wrap {
        margin-top: var(--spacing-2xl, 20px);
        display: flex;
        flex-direction: column;
        gap: var(--spacing-sm, 6px);
      }
      .captcha-error {
        font-family: var(--IBMPlexSansAR-R);
        font-size: var(--Text-xsF, 12px);
        color: var(--colors-error-600, #dc2626);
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

        <h1 class="auth-title">{{ "register.title" | translate }}</h1>

        @if (errorMessage()) {
          <div class="alert-error">
            <hugeicons-icon [icon]="AlertCircleIcon" [size]="18" />
            {{ errorMessage() }}
          </div>
        }
        @if (successMessage()) {
          <div class="alert-success">
            <hugeicons-icon [icon]="CheckmarkCircle01Icon" [size]="18" />
            {{ successMessage() }}
          </div>
        }

        <form [formGroup]="registerForm" (ngSubmit)="onSubmit()">
          <!-- Full name -->
          <div class="form-group">
            <label class="control-label" for="reg-name">
              {{ "register.name" | translate }}
            </label>
            <div class="input-BAborder">
              <input
                id="reg-name"
                type="text"
                class="form-control"
                [class.input-error]="f('name').invalid && f('name').touched"
                formControlName="name"
                [placeholder]="'register.name' | translate"
                autocomplete="name"
              />
            </div>
            @if (f("name").touched && f("name").hasError("required")) {
              <span class="control-req">{{
                "register.nameRequired" | translate
              }}</span>
            }
          </div>

          <!-- Email -->
          <div class="form-group">
            <label class="control-label" for="reg-email">
              {{ "register.email" | translate }}
            </label>
            <div class="input-BAborder">
              <input
                id="reg-email"
                type="email"
                class="form-control"
                [class.input-error]="f('email').invalid && f('email').touched"
                formControlName="email"
                [placeholder]="'register.email' | translate"
                autocomplete="email"
              />
            </div>
            @if (f("email").touched && f("email").hasError("required")) {
              <span class="control-req">{{
                "register.emailRequired" | translate
              }}</span>
            } @else if (f("email").touched && f("email").hasError("email")) {
              <span class="control-req">{{
                "register.emailInvalid" | translate
              }}</span>
            }
          </div>

          <!-- Confirm email -->
          <div class="form-group">
            <label class="control-label" for="reg-confirm-email">
              {{ "register.confirmEmail" | translate }}
            </label>
            <div class="input-BAborder">
              <input
                id="reg-confirm-email"
                type="email"
                class="form-control"
                [class.input-error]="
                  (f('confirmEmail').invalid && f('confirmEmail').touched) ||
                  (registerForm.hasError('emailsMismatch') &&
                    f('confirmEmail').touched)
                "
                formControlName="confirmEmail"
                [placeholder]="'register.confirmEmailPlaceholder' | translate"
                autocomplete="email"
              />
            </div>
            @if (
              f("confirmEmail").touched &&
              registerForm.hasError("emailsMismatch")
            ) {
              <span class="control-req">{{
                "register.emailMismatch" | translate
              }}</span>
            } @else if (
              f("confirmEmail").touched &&
              f("confirmEmail").hasError("required")
            ) {
              <span class="control-req">{{
                "register.confirmEmailRequired" | translate
              }}</span>
            } @else if (
              f("confirmEmail").touched && f("confirmEmail").hasError("email")
            ) {
              <span class="control-req">{{
                "register.emailInvalid" | translate
              }}</span>
            }
          </div>

          <!-- Password -->
          <div class="form-group">
            <label class="control-label" for="reg-password">
              {{ "register.password" | translate }}
            </label>
            <div class="input-BAborder">
              <input
                id="reg-password"
                type="password"
                class="form-control"
                [class.input-error]="
                  f('password').invalid && f('password').touched
                "
                formControlName="password"
                [placeholder]="'register.password' | translate"
                autocomplete="new-password"
              />
            </div>
            @if (f("password").touched && f("password").hasError("required")) {
              <span class="control-req">{{
                "register.passwordRequired" | translate
              }}</span>
            } @else if (
              f("password").touched && f("password").hasError("minlength")
            ) {
              <span class="control-req">{{
                "register.passwordMinLength" | translate
              }}</span>
            }
          </div>

          <!-- Terms checkbox -->
          <div>
            <div class="terms-row form-check form-check-md">
              <input
                type="checkbox"
                class="form-check-input"
                id="reg-terms"
                formControlName="termsAccepted"
              />
              <label for="reg-terms">
                {{ "register.termsAgree" | translate }}&nbsp;
                <button type="button" class="terms-link" (click)="openTerms()">
                  {{ "register.termsLink" | translate }}
                </button>
              </label>
            </div>
            @if (f("termsAccepted").invalid && f("termsAccepted").touched) {
              <div class="terms-error">
                {{ "register.termsRequired" | translate }}
              </div>
            }
          </div>

          <!-- reCAPTCHA -->
          <div class="captcha-wrap">
            <div #captchaContainer></div>
            @if (captchaError()) {
              <span class="captcha-error">{{
                "register.captchaRequired" | translate
              }}</span>
            }
          </div>

          <!-- Submit -->
          <div class="auth-actions">
            <button
              type="submit"
              class="RCRC_primaryBTN"
              [disabled]="registerForm.invalid || loading()"
              style="width:100%;justify-content:center"
            >
              @if (loading()) {
                <hugeicons-icon
                  [icon]="Loading02Icon"
                  [size]="18"
                  style="animation:spin 1s linear infinite"
                />
              }
              {{ "register.submit" | translate }}
            </button>
          </div>

          <div class="auth-links">
            <a [routerLink]="['/', lang, 'login']">{{
              "register.login" | translate
            }}</a>
          </div>
        </form>
      </div>
    </div>

    <!-- ── Terms & Conditions modal ─────────────────────────────────────────── -->
    @if (termsOpen()) {
      <div class="modal-backdrop" (click)="closeTerms($event)">
        <div
          class="modal-box"
          role="dialog"
          aria-modal="true"
          [attr.aria-label]="termsTitle()"
        >
          <!-- Header -->
          <div class="modal-header">
            <button
              class="modal-close"
              type="button"
              (click)="termsOpen.set(false)"
              [attr.aria-label]="'register.termsClose' | translate"
            >
              <hugeicons-icon
                [icon]="Cancel01Icon"
                [size]="20"
                [color]="'#161616'"
              />
            </button>
          </div>

          <!-- Body -->
          <div class="modal-body">
            @if (termsLoading()) {
              <div class="modal-body-loading">
                <hugeicons-icon
                  [icon]="Loading02Icon"
                  [size]="20"
                  style="animation:spin 1s linear infinite"
                />
                {{ "register.termsLoading" | translate }}
              </div>
            } @else {
              <h3 class="modal-title" [innerHTML]="termsTitle()"></h3>
              <div
                class="modal-body-content"
                [innerHTML]="termsHtml() | safeHtml"
              ></div>
            }
          </div>

          <!-- Footer -->
          <div class="modal-footer">
            <button
              type="button"
              class="RCRC_primaryBTN"
              (click)="acceptAndClose()"
            >
              {{ "register.termsClose" | translate }}
            </button>
          </div>
        </div>
      </div>
    }
  `,
})
export class RegisterComponent implements AfterViewInit, OnDestroy {
  private authService = inject(AuthService);
  private router = inject(Router);
  private loaderService = inject(LoaderService);
  private translateService = inject(TranslateService);
  private langService = inject(LangService);
  private http = inject(HttpClient);
  private platformId = inject(PLATFORM_ID);

  @ViewChild("captchaContainer")
  private captchaContainer!: ElementRef<HTMLDivElement>;

  get lang(): string {
    return this.langService.lang();
  }

  readonly AlertCircleIcon = AlertCircleIcon;
  readonly CheckmarkCircle01Icon = CheckmarkCircle01Icon;
  readonly Cancel01Icon = Cancel01Icon;
  readonly Loading02Icon = Loading02Icon;

  errorMessage = signal("");
  successMessage = signal("");
  loading = signal(false);

  captchaToken = signal("");
  captchaError = signal(false);
  private widgetId: number | null = null;

  /* Terms modal state */
  termsOpen = signal(false);
  termsLoading = signal(false);
  termsTitle = signal("");
  termsHtml = signal("");

  registerForm = new FormGroup(
    {
      name: new FormControl("", [Validators.required]),
      email: new FormControl("", [Validators.required, Validators.email]),
      confirmEmail: new FormControl("", [
        Validators.required,
        Validators.email,
      ]),
      password: new FormControl("", [
        Validators.required,
        Validators.minLength(6),
      ]),
      termsAccepted: new FormControl(false, [Validators.requiredTrue]),
    },
    { validators: emailsMatchValidator },
  );

  constructor() {
    this.loaderService.hide();
  }

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    this.loadRecaptchaScript().then(() => this.renderWidget());
  }

  ngOnDestroy(): void {
    // Clean up global callback to avoid leaks on revisit
    const w = window as any;
    if (w.__recaptchaOnLoad) delete w.__recaptchaOnLoad;
  }

  private loadRecaptchaScript(): Promise<void> {
    const w = window as any;
    if (w.grecaptcha?.render) return Promise.resolve();

    return new Promise((resolve) => {
      if (document.querySelector("#recaptcha-sdk")) {
        // Script tag already exists — wait for grecaptcha to be ready
        const poll = setInterval(() => {
          if (w.grecaptcha?.render) {
            clearInterval(poll);
            resolve();
          }
        }, 100);
        return;
      }
      w.__recaptchaOnLoad = () => resolve();
      const script = document.createElement("script");
      script.id = "recaptcha-sdk";
      script.src =
        "https://www.google.com/recaptcha/api.js?onload=__recaptchaOnLoad&render=explicit";
      script.async = true;
      script.defer = true;
      document.head.appendChild(script);
    });
  }

  private renderWidget(): void {
    const w = window as any;
    if (!w.grecaptcha?.render || !this.captchaContainer?.nativeElement) return;
    this.widgetId = w.grecaptcha.render(this.captchaContainer.nativeElement, {
      sitekey: environment.recaptchaSiteKey,
      hl: this.lang,
      callback: (token: string) => {
        this.captchaToken.set(token);
        this.captchaError.set(false);
      },
      "expired-callback": () => this.captchaToken.set(""),
      "error-callback": () => this.captchaToken.set(""),
    });
  }

  private resetCaptcha(): void {
    const w = window as any;
    if (w.grecaptcha && this.widgetId !== null) {
      w.grecaptcha.reset(this.widgetId);
    }
    this.captchaToken.set("");
  }

  /** Shorthand for template access */
  f(name: string) {
    return this.registerForm.get(name)!;
  }

  /* ── Terms modal ──────────────────────────────────────── */
  openTerms(): void {
    this.termsOpen.set(true);
    if (this.termsHtml()) return; // already fetched
    this.termsLoading.set(true);
    const lang = this.langService.lang();
    this.http
      .get<TermsResponse>(
        `${environment.apiUrl}/api/Terms?_format=json&langcode=${lang}`,
      )
      .subscribe({
        next: (res) => {
          this.termsTitle.set(res.result?.item?.title ?? "");
          this.termsHtml.set(res.result?.item?.body ?? "");
          this.termsLoading.set(false);
        },
        error: () => this.termsLoading.set(false),
      });
  }

  closeTerms(event: MouseEvent): void {
    if ((event.target as HTMLElement).classList.contains("modal-backdrop")) {
      this.termsOpen.set(false);
    }
  }

  acceptAndClose(): void {
    this.registerForm.get("termsAccepted")!.setValue(true);
    this.termsOpen.set(false);
  }

  /* ── Submit ───────────────────────────────────────────── */
  onSubmit(): void {
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    if (!this.captchaToken()) {
      this.captchaError.set(true);
      return;
    }

    this.loading.set(true);
    this.errorMessage.set("");
    this.successMessage.set("");
    this.loaderService.show();

    const { name, email, password } = this.registerForm.value;
    this.authService
      .register(email!, name!, password!, this.captchaToken(), this.lang)
      .subscribe({
        next: () => {
          this.loading.set(false);
          this.loaderService.hide();
          this.successMessage.set(
            this.translateService.instant("register.success"),
          );
          setTimeout(
            () => this.router.navigate(["/", this.lang, "login"]),
            1500,
          );
        },
        error: (err) => {
          this.loading.set(false);
          this.loaderService.hide();
          this.resetCaptcha();
          this.errorMessage.set(
            err?.error?.message ||
              this.translateService.instant("common.error"),
          );
        },
      });
  }
}
