import { Component, ViewEncapsulation, inject } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { LoaderService } from '../../../core/services/loader.service';

@Component({
  selector: 'app-loader',
  standalone: true,
  imports: [TranslatePipe],
  encapsulation: ViewEncapsulation.None,
  styles: [`
    .rcrc-loader-overlay {
      position: fixed;
      inset: 0;
      z-index: 9999;
      display: flex;
      align-items: center;
      justify-content: center;
      background: rgba(255, 255, 255, 0.85);
      backdrop-filter: blur(2px);
    }
    .rcrc-loader-box {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: var(--spacing-xl, 16px);
    }
    .RCRC-loader {
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='48' height='48' viewBox='0 0 32 32' fill='none'%3E%3Cg clip-path='url(%23clip0_5698_32494)'%3E%3Cpath d='M32 16C32 24.8366 24.8366 32 16 32C7.16344 32 0 24.8366 0 16C0 7.16344 7.16344 0 16 0C24.8366 0 32 7.16344 32 16ZM3.04 16C3.04 23.1576 8.84239 28.96 16 28.96C23.1576 28.96 28.96 23.1576 28.96 16C28.96 8.84239 23.1576 3.04 16 3.04C8.84239 3.04 3.04 8.84239 3.04 16Z' fill='%23F3F4F6'/%3E%3Cpath d='M30.48 16C31.3195 16 32.0075 15.318 31.9279 14.4823C31.7772 12.9016 31.3919 11.3492 30.7821 9.87707C29.978 7.93586 28.7994 6.17203 27.3137 4.68629C25.828 3.20055 24.0641 2.022 22.1229 1.21793C20.6508 0.60813 19.0984 0.222767 17.5177 0.0721455C16.682 -0.00748444 16 0.680527 16 1.52C16 2.35947 16.6828 3.0308 17.5165 3.12903C18.6976 3.2682 19.8564 3.56956 20.9596 4.02652C22.532 4.67782 23.9607 5.63245 25.1641 6.8359C26.3676 8.03934 27.3222 9.46804 27.9735 11.0404C28.4304 12.1436 28.7318 13.3024 28.871 14.4835C28.9692 15.3172 29.6405 16 30.48 16Z' fill='%231B8354'/%3E%3C/g%3E%3Cdefs%3E%3CclipPath id='clip0_5698_32494'%3E%3Crect width='32' height='32' rx='16' fill='white'/%3E%3C/clipPath%3E%3C/defs%3E%3C/svg%3E");
      background-repeat: no-repeat;
      background-size: contain;
      animation: spin 0.6s linear infinite;
      height: 48px;
      width: 48px;
    }
    .rcrc-loader-label {
      font-family: var(--IBMPlexSansAR-R);
      font-size: var(--Text-smF, 14px);
      color: var(--colors-gray-600, #4B5563);
    }
    @keyframes spin {
      100% { transform: rotate(360deg); }
    }
  `],
  template: `
    @if (loaderService.visible()) {
      <div class="rcrc-loader-overlay" role="status" aria-live="polite">
        <div class="rcrc-loader-box">
          <div class="RCRC-loader" aria-hidden="true"></div>
          <span class="rcrc-loader-label">{{ 'common.loading' | translate }}</span>
        </div>
      </div>
    }
  `,
})
export class LoaderComponent {
  protected loaderService = inject(LoaderService);
}
