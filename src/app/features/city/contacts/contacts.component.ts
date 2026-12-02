/** @format */

import { Component, inject, signal } from "@angular/core";
import {
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  Validators,
} from "@angular/forms";
import { TranslatePipe, TranslateService } from "@ngx-translate/core";
import { FooterService } from "../../../core/services/footer.service";
import { LangService } from "../../../core/services/lang.service";
import { BreadcrumbComponent } from "../../../shared/components/breadcrumb/breadcrumb.component";
import { FileUploaderComponent } from "../../../shared/components/file-uploader/file-uploader.component";
import {
  HugeiconsIconComponent,
  Mail01Icon,
  Loading02Icon,
  CallIcon,
  TelephoneIcon,
  Message01Icon,
  Location01Icon,
  Copy01Icon,
  NewTwitterIcon,
  Linkedin02Icon,
  InstagramIcon,
  AlertCircleIcon,
  CheckmarkCircle01Icon,
  MapPinpoint01Icon,
} from "../../../shared/icons";

@Component({
  selector: "app-contacts",
  standalone: true,
  imports: [
    ReactiveFormsModule,
    TranslatePipe,
    BreadcrumbComponent,
    HugeiconsIconComponent,
    FileUploaderComponent,
  ],
  styles: [
    `
      :host {
        display: block;
      }

      /* ── Page layout ───────────────────────────────────────────────── */
      .contacts-page {
        padding-block: var(--spacing-5xl, 40px);
        max-width: var(--contentMaxWidth);
        margin-inline: auto;
        padding-inline: var(--spacing-8xl, 80px);
      }
      .contacts-grid {
        display: grid;
        grid-template-columns: 1fr 410px;
        gap: var(--spacing-5xl, 40px);
        align-items: start;
      }
      /* Gutters — none on extra-large (max-width centers), padding below */
      @media (max-width: 1280px) {
        .contacts-page {
          padding-inline: var(--spacing-8xl, 80px);
        }
      }
      @media (max-width: 992px) {
        .contacts-page {
          padding-inline: var(--spacing-3xl, 24px);
        }
        .contacts-grid {
          grid-template-columns: 1fr;
        }
      }
      @media (max-width: 768px) {
        .contacts-page {
          padding-inline: var(--spacing-2xl, 20px);
        }
      }
      @media (max-width: 640px) {
        .contacts-page {
          padding-inline: var(--spacing-xl, 16px);
          padding-block: var(--spacing-3xl, 24px);
        }
      }

      @media (max-width: 640px) {
        .form-panel {
          padding: var(--spacing-3xl, 24px) var(--spacing-xl, 16px);
        }
      }
      .panel-title {
        font-family: var(--IBMPlexSansAR-SB);
        font-size: var(--Text-xl, 20px);
        font-weight: 700;
        color: var(--colors-gray-900, #111827);
        margin: 0 0 8px;
      }
      .panel-desc {
        font-family: var(--IBMPlexSansAR-R);
        font-size: var(--Text-smF, 14px);
        color: var(--colors-gray-500, #6b7280);
        margin: 0 0 var(--spacing-4xl, 32px);
        line-height: 1.6;
      }

      /* ── Form ───────────────────────────────────────────────────────── */
      .form-row {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 16px;
        margin-bottom: 20px;
      }
      @media (max-width: 576px) {
        .form-row {
          grid-template-columns: 1fr;
        }
      }
      .form-field {
        display: flex;
        flex-direction: column;
        gap: 0;
        margin-bottom: 20px;
      }
      .form-field.no-mb {
        margin-bottom: 0;
      }
      .form-label {
        font-family: var(--IBMPlexSansAR-R);
        font-size: var(--Text-smF, 14px);
        font-weight: 500;
        color: #161616;
        padding-right: 0;
      }
      .req {
        color: var(--colors-error-500, #ef4444);
        margin-inline-start: 2px;
      }

      .form-textarea {
        resize: both;
        min-height: 140px;
      }
      .form-control {
        font-family: var(--IBMPlexSansAR-R);
      }
      .form-control.invalid,
      .form-control.invalid:hover {
        border-color: #b42318 !important;
      }
      /* Animated underline follows the invalid state too. The global
         .input-BAborder underline only turns red for the .input-error
         class, but this form marks fields with .invalid — so without
         these rules the underline stays gray (black) on focus. */
      .input-BAborder:has(.form-control.invalid)::after,
      .input-BAborder:has(.form-control.invalid:focus)::after {
        background-color: var(--colors-error-700);
      }
      .field-error {
        font-size: 12px;
        color: #b42318;
        font-family: var(--IBMPlexSansAR-R);
        margin-top: 8px;
      }

      /* ── Phone prefix (uses global .input-BAborder animated underline) ── */
      .phone-input {
        border: 1px solid var(--colors-gray-400);
        border-radius: var(--spacing-xs, 4px);
        transition: border-color 0.15s;
      }
      .phone-input:hover {
        border-color: var(--colors-gray-700);
      }
      .phone-input .phone-prefix {
        display: flex;
        align-items: center;
        padding: 0 16px;
        align-self: stretch;
        background: #f3f4f6;
        border-inline-end: 1px solid var(--colors-gray-300, #d1d5db);
        font-family: var(--IBMPlexSansAR-M);
        font-size: var(--Text-smF, 14px);
        color: #6c737f;
        white-space: nowrap;
        user-select: none;
      }
      .phone-input .form-control,
      .phone-input .form-control:hover,
      .phone-input .form-control:focus,
      .phone-input .form-control:focus-visible {
        flex: 1;
        border: none !important;
        border-radius: 0 !important;
        box-shadow: none !important;
      }

      /* ── Alerts ─────────────────────────────────────────────────────── */
      .alert {
        display: flex;
        align-items: flex-start;
        gap: 10px;
        padding: 12px 16px;
        border-radius: var(--radius-lg, 10px);
        font-family: var(--IBMPlexSansAR-R);
        font-size: var(--Text-smF, 14px);
        margin-bottom: 20px;
      }
      .alert-success {
        background: #ecfdf5;
        color: #047857;
        border: 1px solid #a7f3d0;
      }
      .alert-error {
        background: #fef2f2;
        color: #b91c1c;
        border: 1px solid #fecaca;
      }

      /* ── Submit btn ─────────────────────────────────────────────────── */
      .submit-btn {
        width: 100%;
        justify-content: center;
        margin-top: 8px;
      }
      @keyframes spin {
        to {
          transform: rotate(360deg);
        }
      }
      .spin {
        animation: spin 0.8s linear infinite;
      }

      /* ── Sidebar ────────────────────────────────────────────────────── */
      .contacts-sidebar {
        display: flex;
        flex-direction: column;
        gap: 24px;
        position: relative;
        bottom: 17.5%;
      }
      .sidebar-card {
        background: var(--colors-white, #fff);
        border: 1px solid var(--colors-gray-200, #e5e7eb);
        border-radius: var(--radius-2xl, 16px);
        padding: 40px;
      }
      .sidebar-title {
        font-family: var(--IBMPlexSansAR-SB);
        font-size: 18px;
        font-weight: bold;
        color: #1f2a37;
        margin: 0;
        padding-bottom: 16px;
      }

      /* ── Contact items ──────────────────────────────────────────────── */
      .contact-list {
        display: flex;
        flex-direction: column;
        gap: 16px;
      }
      .contact-item {
        display: flex;
        align-items: flex-start;
        gap: 8px;
        padding: 0;
      }
      .contact-item:last-child {
        border-bottom: none;
      }
      .contact-icon {
        padding-top: 2px;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        color: var(--colors-brand-600, #1b8354);
      }
      .contact-info {
        flex: 1;
        min-width: 0;
      }
      .contact-label {
        font-size: 16px;
        font-family: var(--IBMPlexSansAR-R);
        color: #1f2a37;
        margin: 0 0 2px;
        text-transform: uppercase;
        letter-spacing: 0.04em;
        text-align: start;
        line-height: 24px;
        font-weight: bold;
        margin-bottom: 4px !important;
      }
      .contact-value {
        font-family: var(--IBMPlexSansAR-R);
        font-size: 16px;
        color: var(--link-primary, #1b8354);
        margin: 0;
        text-align: start;
        margin-bottom: 0 !important;
        direction: ltr;
      }
      .copy-btn {
        background: none;
        border: none;
        padding: 6px;
        cursor: pointer;
        border-radius: var(--radius-md, 8px);
        color: var(--colors-gray-400, #9ca3af);
        transition:
          color 0.15s,
          background 0.15s;
        flex-shrink: 0;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .copy-btn:hover {
        color: var(--colors-brand-600, #1b8354);
        background: var(--colors-brand-50, #ecfdf5);
      }
      .copy-btn.copied {
        color: var(--colors-brand-600, #1b8354);
      }

      /* ── Social ─────────────────────────────────────────────────────── */
      .social-label {
        font-family: var(--IBMPlexSansAR-M);
        font-size: 18px;
        font-weight: bold;
        color: #1f2a37;
        margin: 16px 0 8px;
      }
      .social-links {
        display: flex;
        gap: 10px;
        flex-wrap: wrap;
      }
      .social-link {
        width: 36px;
        height: 36px;
        border: 1px solid var(--colors-gray-300);
        border-radius: 4px;
        background: var(--colors-white);
        display: flex;
        align-items: center;
        justify-content: center;
        color: var(--colors-gray-600);
        font-size: 16px;
        cursor: pointer;
        text-decoration: none;
        transition: all 0.15s;
      }
      .social-link:hover {
        background: #f3f4f6 !important;
        color: #161616;
        border-color: #efe7eb;
      }

      /* ── Emergency ──────────────────────────────────────────────────── */
      .divider {
        height: 1px;
        background: #d2d6db;
        margin: 24px 0;
      }
      .emergency-title {
        font-family: var(--IBMPlexSansAR-SB);
        font-size: 18px;
        font-weight: bold;
        color: #1f2937;
        margin: 0 0 14px;
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .emergency-badge {
        display: inline-block;
        padding: 2px 8px;
        border-radius: 99px;
        background: #fef2f2;
        color: #1b8354;
        font-size: 16px;
        font-family: var(--IBMPlexSansAR-R);
      }
      .emergency-list {
        display: flex;
        flex-direction: column;
        gap: 0;
      }
      .emergency-item {
        display: flex;
        align-items: center;
        padding: 8px 0;
        gap: 8px;
      }
      .emergency-item:last-child {
        border-bottom: none;
      }
      .emergency-name {
        font-family: var(--IBMPlexSansAR-SB);
        font-size: 16px;
        color: #161616;
      }
      .emergency-num-wrap {
        display: flex;
        align-items: center;
        gap: 6px;
      }
      .emergency-num {
        color: #1b8354;
        font-size: 16px;
        font-family: var(--IBMPlexSansAR-R);
        font-weight: normal;
        direction: ltr;
      }
    `,
  ],
  template: `
    <app-breadcrumb
      [items]="[
        { label: ('navbar.home' | translate), route: ['/', lang] },
        { label: ('city.title' | translate), route: ['/', lang, 'city'] },
        { label: ('supports.title' | translate) },
      ]"
      [pageTitle]="'supports.title' | translate"
    />

    <div class="contacts-page">
      <div class="contacts-grid">
        <!-- ── Form Column ─────────────────────────────────────────── -->
        <div class="form-panel">
          <p class="panel-desc">{{ "contacts.description" | translate }}</p>

          @if (successMessage()) {
            <div class="alert alert-success">
              <hugeicons-icon
                [icon]="CheckIcon"
                [size]="18"
                style="flex-shrink:0;margin-top:1px"
              />
              <span>{{ successMessage() }}</span>
            </div>
          }
          @if (errorMessage()) {
            <div class="alert alert-error">
              <hugeicons-icon
                [icon]="AlertIcon"
                [size]="18"
                style="flex-shrink:0;margin-top:1px"
              />
              <span>{{ errorMessage() }}</span>
            </div>
          }

          <form [formGroup]="form" (ngSubmit)="onSubmit()">
            <!-- Row 1: First Name + Last Name -->
            <div class="form-row">
              <div class="form-field no-mb">
                <label class="form-label" for="cu-fname">
                  {{ "contacts.firstName" | translate
                  }}<span class="req">*</span>
                </label>
                <div class="input-BAborder">
                  <input
                    id="cu-fname"
                    type="text"
                    class="form-control"
                    [class.invalid]="
                      f['firstName'].invalid && f['firstName'].touched
                    "
                    formControlName="firstName"
                    [placeholder]="'contacts.firstNamePlaceholder' | translate"
                  />
                </div>
                @if (f["firstName"].invalid && f["firstName"].touched) {
                  <span class="field-error">{{
                    "validation.required" | translate
                  }}</span>
                }
              </div>
              <div class="form-field no-mb">
                <label class="form-label" for="cu-lname">
                  {{ "contacts.lastName" | translate
                  }}<span class="req">*</span>
                </label>
                <div class="input-BAborder">
                  <input
                    id="cu-lname"
                    type="text"
                    class="form-control"
                    [class.invalid]="
                      f['lastName'].invalid && f['lastName'].touched
                    "
                    formControlName="lastName"
                    [placeholder]="'contacts.lastNamePlaceholder' | translate"
                  />
                </div>
                @if (f["lastName"].invalid && f["lastName"].touched) {
                  <span class="field-error">{{
                    "validation.required" | translate
                  }}</span>
                }
              </div>
            </div>

            <!-- Row 2: Email + Phone -->
            <div class="form-row">
              <div class="form-field no-mb">
                <label class="form-label" for="cu-email">
                  {{ "contacts.email" | translate }}<span class="req">*</span>
                </label>
                <div class="input-BAborder">
                  <input
                    id="cu-email"
                    type="email"
                    class="form-control"
                    [class.invalid]="f['email'].invalid && f['email'].touched"
                    formControlName="email"
                    [placeholder]="'contacts.emailPlaceholder' | translate"
                  />
                </div>
                @if (f["email"].invalid && f["email"].touched) {
                  <span class="field-error">{{
                    "validation.emailInvalid" | translate
                  }}</span>
                }
              </div>
              <div class="form-field no-mb">
                <label class="form-label" for="cu-phone">
                  {{ "contacts.phone" | translate }}
                </label>
                <div class="input-BAborder phone-input">
                  <span class="phone-prefix">+966</span>
                  <input
                    id="cu-phone"
                    type="tel"
                    class="form-control"
                    formControlName="phone"
                    [placeholder]="'contacts.phonePlaceholder' | translate"
                  />
                </div>
              </div>
            </div>

            <!-- Row 3: Subject + Category -->
            <div class="form-row">
              <div class="form-field no-mb">
                <label class="form-label" for="cu-subject">
                  {{ "contacts.subject" | translate }}<span class="req">*</span>
                </label>
                <div class="input-BAborder">
                  <input
                    id="cu-subject"
                    type="text"
                    class="form-control"
                    [class.invalid]="
                      f['subject'].invalid && f['subject'].touched
                    "
                    formControlName="subject"
                    [placeholder]="'contacts.subjectPlaceholder' | translate"
                  />
                </div>
                @if (f["subject"].invalid && f["subject"].touched) {
                  <span class="field-error">{{
                    "validation.required" | translate
                  }}</span>
                }
              </div>
              <div class="form-field no-mb">
                <label class="form-label" for="cu-category">
                  {{ "contacts.category" | translate
                  }}<span class="req">*</span>
                </label>
                <select
                  id="cu-category"
                  class="form-control"
                  [class.invalid]="
                    f['category'].invalid && f['category'].touched
                  "
                  formControlName="category"
                >
                  <option value="" disabled>
                    {{ "contacts.categoryPlaceholder" | translate }}
                  </option>
                  @for (opt of categories; track opt) {
                    <option [value]="opt">{{ opt }}</option>
                  }
                </select>
                @if (f["category"].invalid && f["category"].touched) {
                  <span class="field-error">{{
                    "validation.required" | translate
                  }}</span>
                }
              </div>
            </div>

            <div class="form-row">
              <!-- How Can We Help -->
              <div class="form-field">
                <label class="form-label" for="cu-msg">
                  {{ "contacts.howCanWeHelp" | translate
                  }}<span class="req">*</span>
                </label>
                <div class="input-BAborder">
                  <textarea
                    id="cu-msg"
                    class="form-control form-textarea"
                    [class.invalid]="
                      f['message'].invalid && f['message'].touched
                    "
                    formControlName="message"
                    [placeholder]="
                      'contacts.howCanWeHelpPlaceholder' | translate
                    "
                  ></textarea>
                </div>
                @if (f["message"].invalid && f["message"].touched) {
                  <span class="field-error">{{
                    "validation.required" | translate
                  }}</span>
                }
              </div>

              <!-- Upload Files -->
              <div class="form-field">
                <span class="form-label">{{
                  "contacts.uploadFiles" | translate
                }}</span>
                <app-file-uploader
                  accept=".jpg,.jpeg,.png,.pdf"
                  [maxSizeMB]="2"
                  (fileSelected)="onFileSelected($event)"
                />
              </div>
            </div>

            <!-- Submit -->
            <button
              type="submit"
              class="RCRC_primaryBTN submit-btn"
              [disabled]="submitting()"
            >
              @if (submitting()) {
                <hugeicons-icon [icon]="LoadingIcon" [size]="18" class="spin" />
                {{ "contacts.submitting" | translate }}
              } @else {
                {{ "contacts.submitRequest" | translate }}
              }
            </button>
          </form>
        </div>

        <!-- ── Sidebar ─────────────────────────────────────────────── -->
        <aside class="contacts-sidebar">
          <div class="sidebar-card">
            <h3 class="sidebar-title">
              {{ "contacts.contactTitle" | translate }}
            </h3>

            <div class="contact-list">
              <!-- Phone -->
              <div class="contact-item">
                <div class="contact-icon">
                  <hugeicons-icon [icon]="PhoneIcon" [size]="24" />
                </div>
                <div class="contact-info">
                  <p class="contact-label">
                    {{ "contacts.phoneLabel" | translate }}
                  </p>
                  <div style="display: flex; align-items: center">
                    <p class="contact-value">19998</p>
                    <button
                      class="copy-btn"
                      type="button"
                      [class.copied]="copiedKey() === 'phone'"
                      (click)="copyToClipboard('9200343222', 'phone')"
                    >
                      <hugeicons-icon
                        [color]="'#1b8354'"
                        [icon]="CopyIcon"
                        [size]="16"
                      />
                    </button>
                  </div>
                </div>
              </div>

              <!-- Email -->
              <div class="contact-item">
                <div class="contact-icon">
                  <hugeicons-icon [icon]="MailIcon" [size]="24" />
                </div>
                <div class="contact-info">
                  <p class="contact-label">
                    {{ "contacts.emailSection" | translate }}
                  </p>
                  <div style="display: flex; align-items: center">
                    <p class="contact-value">info&#64;rcrc.gov.sa</p>
                    <button
                      class="copy-btn"
                      type="button"
                      [class.copied]="copiedKey() === 'email'"
                      (click)="copyToClipboard('contact@riyadh.sa', 'email')"
                    >
                      <hugeicons-icon
                        [color]="'#1b8354'"
                        [icon]="CopyIcon"
                        [size]="16"
                      />
                    </button>
                  </div>
                </div>
              </div>

              <!-- Location -->
              <div class="contact-item">
                <div class="contact-icon">
                  <hugeicons-icon [icon]="LocationIcon" [size]="24" />
                </div>
                <div class="contact-info">
                  <p class="contact-label">
                    {{ "contacts.locationLabel" | translate }}
                  </p>
                  <div style="display: flex; align-items: center">
                    <p class="contact-value">
                      {{ "contacts.locationValue" | translate }}
                    </p>
                    <a
                      href="https://maps.google.com/?q=Royal+Commission+for+Riyadh+City"
                      target="_blank"
                      rel="noopener"
                      class="copy-btn"
                      style="text-decoration:none"
                    >
                      <hugeicons-icon
                        [icon]="MapPinIcon"
                        [color]="'#1b8354'"
                        [size]="16"
                      />
                    </a>
                  </div>
                </div>
              </div>
            </div>

            <!-- Follow Us -->
            <p class="social-label">{{ "contacts.followUs" | translate }}</p>
            <div class="social-links">
              <a
                href="https://twitter.com/rcriyadhcity"
                target="_blank"
                rel="noopener"
                class="social-link"
              >
                <hugeicons-icon [icon]="XIcon" [size]="18" />
              </a>
              <a
                href="https://www.linkedin.com/company/rcriyadhcity"
                target="_blank"
                rel="noopener"
                class="social-link"
              >
                <hugeicons-icon [icon]="LinkedinIcon" [size]="18" />
              </a>
              <a
                href="https://www.instagram.com/rcriyadhcity"
                target="_blank"
                rel="noopener"
                class="social-link"
              >
                <hugeicons-icon [icon]="InstaIcon" [size]="18" />
              </a>
            </div>

            <!-- Divider -->
            <div class="divider"></div>

            <!-- Emergency Contacts -->
            <p class="emergency-title">
              {{ "contacts.emergencyContacts" | translate }}
            </p>
            <div class="emergency-list">
              <div class="emergency-item">
                <span class="emergency-name">{{
                  "contacts.civilDefence" | translate
                }}</span>
                <div class="emergency-num-wrap">
                  <span class="emergency-num">998</span>
                  <button
                    class="copy-btn"
                    type="button"
                    [class.copied]="copiedKey() === 'civil'"
                    (click)="copyToClipboard('998', 'civil')"
                  >
                    <hugeicons-icon
                      [color]="'#1b8354'"
                      [icon]="CopyIcon"
                      [size]="14"
                    />
                  </button>
                </div>
              </div>
              <div class="emergency-item">
                <span class="emergency-name">{{
                  "contacts.police" | translate
                }}</span>
                <div class="emergency-num-wrap">
                  <span class="emergency-num">999</span>
                  <button
                    class="copy-btn"
                    type="button"
                    [class.copied]="copiedKey() === 'police'"
                    (click)="copyToClipboard('999', 'police')"
                  >
                    <hugeicons-icon
                      [color]="'#1b8354'"
                      [icon]="CopyIcon"
                      [size]="14"
                    />
                  </button>
                </div>
              </div>
              <div class="emergency-item">
                <span class="emergency-name">{{
                  "contacts.ambulance" | translate
                }}</span>
                <div class="emergency-num-wrap">
                  <span class="emergency-num">911</span>
                  <button
                    class="copy-btn"
                    type="button"
                    [class.copied]="copiedKey() === 'ambulance'"
                    (click)="copyToClipboard('911', 'ambulance')"
                  >
                    <hugeicons-icon
                      [color]="'#1b8354'"
                      [icon]="CopyIcon"
                      [size]="14"
                    />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  `,
})
export class ContactsComponent {
  readonly MailIcon = Mail01Icon;
  readonly LoadingIcon = Loading02Icon;
  readonly PhoneIcon = CallIcon;
  readonly FaxIcon = TelephoneIcon;
  readonly SmsIcon = Message01Icon;
  readonly LocationIcon = Location01Icon;
  readonly CopyIcon = Copy01Icon;
  readonly XIcon = NewTwitterIcon;
  readonly LinkedinIcon = Linkedin02Icon;
  readonly InstaIcon = InstagramIcon;
  readonly AlertIcon = AlertCircleIcon;
  readonly CheckIcon = CheckmarkCircle01Icon;
  readonly MapPinIcon = MapPinpoint01Icon;

  private langService = inject(LangService);
  private translateService = inject(TranslateService);
  private footerService = inject(FooterService);
  private fb = inject(FormBuilder);

  get lang(): string {
    return this.langService.lang();
  }

  get categories(): string[] {
    const cats = this.translateService.instant("contacts.categories");
    return Array.isArray(cats)
      ? cats
      : ["Suggestion", "Inquiry", "Complaint", "Other"];
  }

  submitting = signal(false);
  errorMessage = signal("");
  successMessage = signal("");
  copiedKey = signal("");
  selectedFile = signal<File | null>(null);

  form: FormGroup = this.fb.group({
    firstName: ["", Validators.required],
    lastName: ["", Validators.required],
    email: ["", [Validators.required, Validators.email]],
    phone: [""],
    subject: ["", Validators.required],
    category: ["", Validators.required],
    message: ["", Validators.required],
  });

  get f() {
    return this.form.controls;
  }

  onFileSelected(file: File | null): void {
    this.selectedFile.set(file);
  }

  copyToClipboard(text: string, key: string): void {
    navigator.clipboard.writeText(text).then(() => {
      this.copiedKey.set(key);
      setTimeout(() => {
        if (this.copiedKey() === key) this.copiedKey.set("");
      }, 2000);
    });
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.submitting.set(true);
    this.errorMessage.set("");
    this.successMessage.set("");

    const { firstName, lastName, email, phone, subject, category, message } =
      this.form.value;
    const name = `${firstName} ${lastName}`.trim();

    this.footerService
      .sendContactForm({
        name,
        mail: email,
        subject: `[${category}] ${subject}`,
        message,
      })
      .subscribe({
        next: () => {
          this.submitting.set(false);
          this.successMessage.set(
            this.translateService.instant("contacts.sendSuccess"),
          );
          this.form.reset();
          this.selectedFile.set(null);
        },
        error: () => {
          this.submitting.set(false);
          this.errorMessage.set(
            this.translateService.instant("common.errorOccurred"),
          );
        },
      });
  }
}
