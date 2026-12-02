/** @format */

import {
  Component,
  Input,
  Output,
  EventEmitter,
  inject,
  signal,
  computed,
} from "@angular/core";
import { TranslatePipe, TranslateService } from "@ngx-translate/core";
import { LangService } from "../../../core/services/lang.service";
import { HugeiconsIconComponent, Cancel01Icon, Tick02Icon } from "../../icons";

/**
 * Single file uploader — DGA design-system style.
 * A short hint line followed by an outlined "Browse Files" button, with a
 * removable file chip shown once a file is chosen.
 *
 * Emits the chosen File (or null when removed/invalid) via `fileSelected`.
 */
@Component({
  selector: "app-file-uploader",
  standalone: true,
  imports: [TranslatePipe, HugeiconsIconComponent],
  styles: [
    `
      :host {
        display: block;
      }

      .uploader {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
      }

      .uploader-hint {
        margin: 0;
        font-family: var(--IBMPlexSansAR-R);
        font-size: var(--Text-smF, 12px);
        line-height: 1.6;
        color: #64748b;
        text-align: start;
      }

      /* ── Outlined browse button ─────────────────────────────────────── */
      .uploader-browse {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        padding: 6px var(--spacing-2xl, 12px);
        border: 1px solid var(--colors-gray-300, #d2d6db);
        border-radius: var(--radius-md, 4px);
        background: var(--colors-white, #fff);
        font-family: var(--IBMPlexSansAR-M);
        font-size: var(--Text-smF, 14px);
        font-weight: 500;
        color: var(--colors-title-Default, #161616);
        cursor: pointer;
        transition:
          border-color 0.15s ease,
          background 0.15s ease;
      }
      .uploader-browse:hover {
        border-color: var(--colors-gray-500, #6c737f);
        background: var(--colors-gray-50, #f9fafb);
      }

      input[type="file"] {
        display: none;
      }

      /* ── Error message ──────────────────────────────────────────────── */
      .uploader-error {
        margin: 0;
        font-family: var(--IBMPlexSansAR-R);
        font-size: 12px;
        color: var(--colors-error-500, #ef4444);
        text-align: start;
      }

      /* ── File chip ──────────────────────────────────────────────────── */
      .file-chip {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--spacing-lg, 8px);
        width: 100%;
        padding: var(--spacing-md, 8px) var(--spacing-lg, 8px);
        border: 1px solid var(--colors-gray-300, #d2d6db);
        border-radius: var(--radius-md, 4px);
        background: #f3f4f6;
      }
      .file-chip-check {
        flex-shrink: 0;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 20px;
        height: 20px;
        border-radius: 50%;
        background: #067647;
        color: #fff;
        line-height: 0;
      }
      .file-chip-name {
        flex: 1;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        font-family: var(--IBMPlexSansAR-M);
        font-size: var(--Text-smF, 14px);
        color: var(--colors-title-Default, #161616);
        text-align: start;
      }
      .file-chip-remove {
        flex-shrink: 0;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 28px;
        height: 28px;
        border: none;
        background: none;
        border-radius: var(--radius-sm, 6px);
        color: var(--colors-gray-500, #6c737f);
        cursor: pointer;
        transition:
          background 0.15s ease,
          color 0.15s ease;
      }
      .file-chip-remove:hover {
        background: var(--colors-gray-100, #f3f4f6);
        color: var(--colors-title-Default, #161616);
      }
    `,
  ],
  template: `
    <div class="uploader">
      <p class="uploader-hint">
        {{
          "fileUploader.hint"
            | translate: { size: maxSizeMB, formats: formats() }
        }}
      </p>

      @if (!fileName()) {
        <button
          type="button"
          class="uploader-browse"
          (click)="fileInput.click()"
        >
          {{ "fileUploader.browse" | translate }}
        </button>
      }

      <input
        #fileInput
        type="file"
        [accept]="accept"
        (change)="onFileInput($event)"
      />

      @if (error()) {
        <p class="uploader-error">{{ error() }}</p>
      }

      @if (fileName()) {
        <div class="file-chip">
          <span class="file-chip-check">
            <hugeicons-icon
              [icon]="Tick02Icon"
              [strokeWidth]="3.5"
              [size]="14"
              [color]="'#fff'"
            />
          </span>
          <span class="file-chip-name" [title]="fileName()">{{
            fileName()
          }}</span>
          <button
            type="button"
            class="file-chip-remove"
            [attr.aria-label]="'fileUploader.remove' | translate"
            (click)="removeFile()"
          >
            <hugeicons-icon [icon]="Cancel01Icon" [size]="18" />
          </button>
        </div>
      }
    </div>
  `,
})
export class FileUploaderComponent {
  /** Comma-separated list of accepted extensions, e.g. ".jpg,.png,.pdf". */
  @Input() accept = ".jpg,.jpeg,.png,.pdf";
  /** Maximum allowed file size in megabytes. */
  @Input() maxSizeMB = 2;

  /** Emits the chosen File, or `null` when removed or invalid. */
  @Output() fileSelected = new EventEmitter<File | null>();

  readonly Cancel01Icon = Cancel01Icon;
  readonly Tick02Icon = Tick02Icon;

  private readonly langService = inject(LangService);
  private readonly translate = inject(TranslateService);

  readonly fileName = signal<string>("");
  readonly error = signal<string>("");

  /** Localised, human-readable list of accepted formats for the hint text. */
  readonly formats = computed(() => {
    const exts = this.accept
      .split(",")
      .map((e) => e.trim().toLowerCase())
      .filter((e) => e && e !== ".jpeg"); // collapse jpeg → jpg
    if (this.langService.lang() === "ar") return exts.join(" و ");
    if (exts.length <= 1) return exts.join("");
    if (exts.length === 2) return exts.join(" and ");
    return `${exts.slice(0, -1).join(", ")}, and ${exts[exts.length - 1]}`;
  });

  onFileInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (file) this.setFile(file);
  }

  removeFile(): void {
    this.fileName.set("");
    this.error.set("");
    this.fileSelected.emit(null);
  }

  /** Validate and accept a file (single-file: replaces any previous one). */
  private setFile(file: File): void {
    if (file.size > this.maxSizeMB * 1024 * 1024) {
      this.error.set(
        this.translate.instant("fileUploader.tooLarge", {
          size: this.maxSizeMB,
        }),
      );
      this.fileName.set("");
      this.fileSelected.emit(null);
      return;
    }
    if (!this.isAccepted(file)) {
      this.error.set(
        this.translate.instant("fileUploader.invalidType", {
          formats: this.formats(),
        }),
      );
      this.fileName.set("");
      this.fileSelected.emit(null);
      return;
    }
    this.error.set("");
    this.fileName.set(file.name);
    this.fileSelected.emit(file);
  }

  private isAccepted(file: File): boolean {
    const allowed = this.accept
      .split(",")
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean);
    if (!allowed.length) return true;
    const name = file.name.toLowerCase();
    return allowed.some((ext) => name.endsWith(ext));
  }
}
