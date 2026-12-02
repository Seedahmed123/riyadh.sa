import {
  Component,
  inject,
  signal,
  OnInit,
} from '@angular/core';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { AuthService } from '../../../core/services/auth.service';
import { LangService } from '../../../core/services/lang.service';
import {
  HugeiconsIconComponent,
  AlertCircleIcon,
  CheckmarkCircle01Icon,
  ArrowRight01Icon,
  Loading02Icon,
} from '../../../shared/icons';

function passwordMatchValidator(): ValidatorFn {
  return (control: AbstractControl) => {
    const group = control as FormGroup;
    const newPass = group.get('newPassword')?.value;
    const confirmPass = group.get('confirmPassword')?.value;
    return newPass && confirmPass && newPass !== confirmPass
      ? { passwordMismatch: true }
      : null;
  };
}

@Component({
  selector: 'app-restore-password',
  standalone: true,
  imports: [ReactiveFormsModule, TranslatePipe, RouterLink, HugeiconsIconComponent],
  styles: [
    `
      .auth-page {
        min-height: calc(100vh - 200px);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: var(--spacing-5xl, 40px) var(--spacing-xl, 16px);
        background: var(--colors-gray-50, #f9fafb);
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
      .auth-card .form-control {
        height: 48px !important;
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

        <h1 class="auth-title">{{ 'restorePassword.title' | translate }}</h1>
        <p class="auth-subtitle">{{ 'restorePassword.newPassword' | translate }}</p>

        @if (successMessage()) {
          <div class="alert-success">
            <hugeicons-icon [icon]="CheckmarkCircle01Icon" [size]="40" />
            <span>{{ successMessage() }}</span>
            <a
              [routerLink]="['/', lang(), 'login']"
              class="RCRC_SecondaryBTN"
              style="margin-top:8px"
            >
              {{ 'restorePassword.backToLogin' | translate }}
            </a>
          </div>
        } @else {
          @if (errorMessage()) {
            <div class="alert-error">
              <hugeicons-icon [icon]="AlertCircleIcon" [size]="18" />
              {{ errorMessage() }}
            </div>
          }

          <form [formGroup]="resetForm" (ngSubmit)="onSubmit()">
            <!-- New password -->
            <div class="form-group">
              <label class="control-label" for="rp-new">
                {{ 'restorePassword.newPassword' | translate }}
              </label>
              <div class="input-BAborder">
                <input
                  id="rp-new"
                  formControlName="newPassword"
                  type="password"
                  class="form-control"
                  [class.input-error]="
                    resetForm.get('newPassword')?.invalid &&
                    resetForm.get('newPassword')?.touched
                  "
                  [placeholder]="'restorePassword.newPassword' | translate"
                  autocomplete="new-password"
                />
              </div>
              @if (
                resetForm.get('newPassword')?.touched &&
                resetForm.get('newPassword')?.hasError('required')
              ) {
                <span class="control-req">{{
                  'restorePassword.passwordRequired' | translate
                }}</span>
              } @else if (
                resetForm.get('newPassword')?.touched &&
                resetForm.get('newPassword')?.hasError('minlength')
              ) {
                <span class="control-req">{{
                  'restorePassword.passwordMinLength' | translate
                }}</span>
              }
            </div>

            <!-- Confirm password -->
            <div class="form-group">
              <label class="control-label" for="rp-confirm">
                {{ 'restorePassword.confirmPassword' | translate }}
              </label>
              <div class="input-BAborder">
                <input
                  id="rp-confirm"
                  formControlName="confirmPassword"
                  type="password"
                  class="form-control"
                  [class.input-error]="
                    (resetForm.get('confirmPassword')?.invalid &&
                      resetForm.get('confirmPassword')?.touched) ||
                    (resetForm.errors?.['passwordMismatch'] &&
                      resetForm.get('confirmPassword')?.touched)
                  "
                  [placeholder]="'restorePassword.confirmPassword' | translate"
                  autocomplete="new-password"
                />
              </div>
              @if (
                resetForm.get('confirmPassword')?.touched &&
                resetForm.get('confirmPassword')?.hasError('required')
              ) {
                <span class="control-req">{{
                  'restorePassword.confirmRequired' | translate
                }}</span>
              } @else if (
                resetForm.errors?.['passwordMismatch'] &&
                resetForm.get('confirmPassword')?.touched
              ) {
                <span class="control-req">{{
                  'restorePassword.passwordMismatch' | translate
                }}</span>
              }
            </div>

            <div class="auth-actions">
              <button
                type="submit"
                class="RCRC_primaryBTN"
                [disabled]="resetForm.invalid || loading()"
                style="width:100%;justify-content:center"
              >
                @if (loading()) {
                  <hugeicons-icon [icon]="Loading02Icon" [size]="18" style="animation:spin 1s linear infinite" />
                }
                {{ 'restorePassword.submit' | translate }}
              </button>
            </div>

            <div class="auth-links">
              <a [routerLink]="['/', lang(), 'login']">
                <hugeicons-icon [icon]="ArrowRight01Icon" [size]="16" class="flip-rtl" />
                {{ 'restorePassword.backToLogin' | translate }}
              </a>
            </div>
          </form>
        }
      </div>
    </div>
  `,
})
export class RestorePasswordComponent implements OnInit {
  private authService = inject(AuthService);
  private route = inject(ActivatedRoute);
  private translateService = inject(TranslateService);
  private langService = inject(LangService);

  readonly AlertCircleIcon       = AlertCircleIcon;
  readonly CheckmarkCircle01Icon = CheckmarkCircle01Icon;
  readonly ArrowRight01Icon      = ArrowRight01Icon;
  readonly Loading02Icon         = Loading02Icon;

  lang = signal<string>('ar');
  successMessage = signal<string>('');
  errorMessage = signal<string>('');
  loading = signal<boolean>(false);

  private time = signal<string>('');
  private key = signal<string>('');

  resetForm = new FormGroup(
    {
      newPassword: new FormControl('', [
        Validators.required,
        Validators.minLength(6),
      ]),
      confirmPassword: new FormControl('', [Validators.required]),
    },
    { validators: passwordMatchValidator() }
  );

  ngOnInit(): void {
    this.lang.set(this.langService.lang() || 'ar');
    this.route.queryParams.subscribe((params) => {
      this.time.set(params['time'] || '');
      this.key.set(params['key'] || '');
    });
  }

  onSubmit(): void {
    if (this.resetForm.invalid) {
      this.resetForm.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.errorMessage.set('');

    const { newPassword } = this.resetForm.value;

    this.authService
      .resetPasswordConfirm(this.time(), this.key(), newPassword!)
      .subscribe({
        next: () => {
          this.loading.set(false);
          this.successMessage.set(
            this.translateService.instant('restorePassword.successMessage')
          );
        },
        error: (err: unknown) => {
          this.loading.set(false);
          const e = err as { error?: { message?: string }; message?: string };
          this.errorMessage.set(
            e?.error?.message ||
              e?.message ||
              this.translateService.instant('common.error')
          );
        },
      });
  }
}
