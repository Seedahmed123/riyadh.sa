/** @format */

import {
  Component,
  ChangeDetectionStrategy,
  HostListener,
  inject,
  signal,
} from "@angular/core";
import { input } from "@angular/core";
import { LangService } from "../../../core/services/lang.service";
import {
  HugeiconsIconComponent,
  ArrowRight01Icon,
  ArrowLeft01Icon,
  Cancel01Icon,
  ArrowExpandDiagonalIcon,
} from "../../icons";

/**
 * Full-size image viewer overlay.
 *
 * Usage in a parent template:
 *   <img [src]="img" class="zoomable" (click)="lb.open(i)" />
 *   ...
 *   <app-image-lightbox #lb [images]="imagesArray" [alt]="title" />
 *
 * The parent keeps ownership of the thumbnails; this component only renders the
 * overlay when opened. Supports keyboard (Esc / ←/→), prev/next, native
 * fullscreen and a position counter. RTL-aware arrow direction.
 */
@Component({
  selector: "app-image-lightbox",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HugeiconsIconComponent],
  template: `
    @if (isOpen()) {
      <div #lb class="lightbox" (click)="close()">
        <button
          type="button"
          class="lb-btn lb-close"
          (click)="close()"
          aria-label="إغلاق"
        >
          <hugeicons-icon [icon]="Cancel01Icon" [size]="22" />
        </button>
        <button
          type="button"
          class="lb-btn lb-fs"
          (click)="toggleFullscreen(lb); $event.stopPropagation()"
          aria-label="Fullscreen"
        >
          <hugeicons-icon [icon]="ArrowExpandDiagonalIcon" [size]="20" />
        </button>

        @if (images().length > 1) {
          <button
            type="button"
            class="lb-btn lb-nav lb-prev"
            (click)="prev(); $event.stopPropagation()"
            aria-label="السابق"
          >
            <hugeicons-icon
              [icon]="lang === 'en' ? ArrowLeft01Icon : ArrowRight01Icon"
              [size]="24"
            />
          </button>
        }

        <img
          class="lb-img"
          [src]="images()[index()]"
          [alt]="alt()"
          (click)="$event.stopPropagation()"
        />

        @if (images().length > 1) {
          <button
            type="button"
            class="lb-btn lb-nav lb-next"
            (click)="next(); $event.stopPropagation()"
            aria-label="التالي"
          >
            <hugeicons-icon
              [icon]="lang === 'en' ? ArrowRight01Icon : ArrowLeft01Icon"
              [size]="24"
            />
          </button>

          <div class="lb-counter">
            {{ index() + 1 }} / {{ images().length }}
          </div>
        }
      </div>
    }
  `,
  styles: [
    `
      .lightbox {
        position: fixed;
        inset: 0;
        z-index: 9999;
        display: flex;
        align-items: center;
        justify-content: center;
        background: rgba(0, 0, 0, 0.92);
        animation: lb-fade 0.2s ease;
      }
      @keyframes lb-fade {
        from {
          opacity: 0;
        }
        to {
          opacity: 1;
        }
      }
      .lb-img {
        max-width: 92vw;
        max-height: 88vh;
        object-fit: contain;
        border-radius: 6px;
        box-shadow: 0 10px 40px rgba(0, 0, 0, 0.5);
      }
      .lightbox:fullscreen {
        background: #000;
      }
      .lightbox:fullscreen .lb-img {
        max-width: 100vw;
        max-height: 100vh;
      }
      .lb-btn {
        position: absolute;
        display: flex;
        align-items: center;
        justify-content: center;
        border: none;
        cursor: pointer;
        color: #fff;
        background: rgba(255, 255, 255, 0.12);
        border-radius: 50%;
        width: 44px;
        height: 44px;
        transition: background 0.2s;
      }
      .lb-btn:hover {
        background: rgba(255, 255, 255, 0.28);
      }
      .lb-close {
        top: 18px;
        inset-inline-end: 18px;
      }
      .lb-fs {
        top: 18px;
        inset-inline-end: 72px;
      }
      .lb-nav {
        top: 50%;
        transform: translateY(-50%);
      }
      .lb-prev {
        inset-inline-start: 18px;
      }
      .lb-next {
        inset-inline-end: 18px;
      }
      .lb-counter {
        position: absolute;
        bottom: 22px;
        left: 50%;
        transform: translateX(-50%);
        color: #fff;
        font-family: var(--IBMPlexSansAR-R);
        font-size: 14px;
        background: rgba(0, 0, 0, 0.4);
        padding: 4px 14px;
        border-radius: 20px;
        direction: ltr;
      }
    `,
  ],
})
export class ImageLightboxComponent {
  readonly images = input<string[]>([]);
  readonly alt = input<string>("");

  private readonly langService = inject(LangService);
  get lang(): string {
    return this.langService.lang();
  }

  readonly ArrowRight01Icon = ArrowRight01Icon;
  readonly ArrowLeft01Icon = ArrowLeft01Icon;
  readonly Cancel01Icon = Cancel01Icon;
  readonly ArrowExpandDiagonalIcon = ArrowExpandDiagonalIcon;

  isOpen = signal(false);
  index = signal(0);

  /** Open the viewer at the given image index. */
  open(i: number): void {
    if (!this.images().length) return;
    this.index.set(Math.max(0, Math.min(i, this.images().length - 1)));
    this.isOpen.set(true);
  }

  close(): void {
    this.isOpen.set(false);
    if (typeof document !== "undefined" && document.fullscreenElement) {
      document.exitFullscreen?.();
    }
  }

  prev(): void {
    const len = this.images().length;
    if (len) this.index.set((this.index() - 1 + len) % len);
  }

  next(): void {
    const len = this.images().length;
    if (len) this.index.set((this.index() + 1) % len);
  }

  /** Toggle native fullscreen for the overlay element. */
  toggleFullscreen(el: HTMLElement): void {
    if (typeof document === "undefined") return;
    if (document.fullscreenElement) {
      document.exitFullscreen?.();
    } else {
      el.requestFullscreen?.();
    }
  }

  @HostListener("document:keydown", ["$event"])
  onKeydown(e: KeyboardEvent): void {
    if (!this.isOpen()) return;
    if (e.key === "Escape") this.close();
    else if (e.key === "ArrowLeft") this.prev();
    else if (e.key === "ArrowRight") this.next();
  }
}
