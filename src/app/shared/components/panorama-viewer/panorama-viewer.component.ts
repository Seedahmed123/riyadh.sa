/** @format */

import {
  Component,
  ElementRef,
  NgZone,
  ViewChild,
  inject,
  input,
  output,
  OnDestroy,
  AfterViewInit,
  HostListener,
} from '@angular/core';
import type { Viewer } from '@photo-sphere-viewer/core';
import { HugeiconsIconComponent, Cancel01Icon } from '../../icons';

@Component({
  selector: 'app-panorama-viewer',
  standalone: true,
  imports: [HugeiconsIconComponent],
  styles: [`
    .pv-overlay {
      position: fixed;
      inset: 0;
      z-index: 2000;
      background: rgba(0, 0, 0, 0.92);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      animation: pv-fade-in 0.2s ease;
    }
    @keyframes pv-fade-in { from { opacity: 0; } to { opacity: 1; } }

    .pv-header {
      width: 92vw;
      max-width: 1200px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 12px 0;
      flex-shrink: 0;
    }
    .pv-title {
      font-family: var(--IBMPlexSansAR-SB, sans-serif);
      font-size: 18px;
      font-weight: 600;
      color: #fff;
      margin: 0;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .pv-close-btn {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      border: 1px solid rgba(255, 255, 255, 0.3);
      background: rgba(255, 255, 255, 0.1);
      color: #fff;
      font-size: 20px;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      flex-shrink: 0;
      transition: background 0.15s;
    }
    .pv-close-btn:hover { background: rgba(255, 255, 255, 0.25); }

    .pv-container {
      width: 92vw;
      max-width: 1200px;
      height: 75vh;
      border-radius: 12px;
      overflow: hidden;
      flex-shrink: 0;
    }
  `],
  template: `
    <div class="pv-overlay" (click)="onOverlayClick($event)">
      <div class="pv-header">
        <h2 class="pv-title">{{ title() }}</h2>
        <button class="pv-close-btn" (click)="closed.emit()" aria-label="إغلاق">
          <hugeicons-icon [icon]="Cancel01Icon" [size]="20" />
        </button>
      </div>
      <div #viewerEl class="pv-container"></div>
    </div>
  `,
})
export class PanoramaViewerComponent implements AfterViewInit, OnDestroy {
  readonly Cancel01Icon = Cancel01Icon;

  @ViewChild('viewerEl') viewerEl!: ElementRef<HTMLDivElement>;

  src    = input.required<string>();
  title  = input<string>('');
  closed = output<void>();

  private readonly zone = inject(NgZone);
  private viewer: Viewer | null = null;
  private ro: ResizeObserver | null = null;

  ngAfterViewInit(): void {
    const el = this.viewerEl.nativeElement;
    // Wait until the container has real pixel dimensions before creating the
    // viewer — PSV reads the container size synchronously during construction
    // to draw the loading-progress arc; zero dimensions produce NaN SVG paths.
    this.zone.runOutsideAngular(() => {
      this.ro = new ResizeObserver(entries => {
        const { width, height } = entries[0].contentRect;
        if (width > 0 && height > 0) {
          this.ro!.disconnect();
          this.ro = null;
          import('@photo-sphere-viewer/core').then(({ Viewer }) => {
            this.viewer = new Viewer({
              container: el,
              panorama:  this.src(),
              navbar: ['zoom', 'move', 'fullscreen'],
              defaultZoomLvl:      50,
              minFov:              30,
              maxFov:             120,
              touchmoveTwoFingers: false,
              mousewheelCtrlKey:   false,
              moveSpeed:           1.2,
              zoomSpeed:           1,
            });
          });
        }
      });
      this.ro.observe(el);
    });
  }

  ngOnDestroy(): void {
    this.ro?.disconnect();
    this.ro = null;
    this.viewer?.destroy();
    this.viewer = null;
  }

  onOverlayClick(e: MouseEvent): void {
    if ((e.target as HTMLElement).classList.contains('pv-overlay')) {
      this.closed.emit();
    }
  }

  @HostListener('document:keydown.escape')
  onEsc(): void { this.closed.emit(); }
}
