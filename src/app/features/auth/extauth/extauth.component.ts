import { Component, inject, signal, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-extauth',
  standalone: true,
  imports: [TranslatePipe],
  template: `
    <div class="rd-page -extauth">
      <div class="rd-page-content rd-page-content--centered">
        @if (processing()) {
          <div class="rd-loading-spinner">
            <svg class="rd-spinner" viewBox="0 0 50 50">
              <circle class="rd-spinner-path" cx="25" cy="25" r="20" fill="none" stroke-width="4"></circle>
            </svg>
            <p class="rd-loading-text">{{ 'extauth.processing' | translate }}</p>
            <p class="rd-loading-provider">{{ socialName() }}</p>
          </div>
        }
        @if (errorMessage()) {
          <div class="rd-alert -error">{{ errorMessage() }}</div>
        }
      </div>
    </div>
  `,
})
export class ExtAuthComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private authService = inject(AuthService);
  private router = inject(Router);
  private translateService = inject(TranslateService);

  processing = signal<boolean>(true);
  errorMessage = signal<string>('');
  socialName = signal<string>('');

  ngOnInit(): void {
    const social = this.route.snapshot.paramMap.get('socialName') || '';
    this.socialName.set(social);

    const lang = document.documentElement.lang || this.translateService.currentLang || 'ar';

    this.route.queryParams.subscribe((params) => {
      const code = params['code'];
      const token = params['token'];
      const uid = params['uid'];

      if (token && uid) {
        this.authService.getCurrentUser().subscribe({
          next: () => {
            this.processing.set(false);
            this.router.navigate(['/', lang, 'profile']);
          },
          error: () => {
            this.processing.set(false);
            this.errorMessage.set(this.translateService.instant('extauth.error'));
            setTimeout(() => {
              this.router.navigate(['/', lang, 'login']);
            }, 3000);
          },
        });
      } else if (code) {
        this.processing.set(true);
      } else {
        this.processing.set(false);
        this.errorMessage.set(this.translateService.instant('extauth.error'));
        setTimeout(() => {
          this.router.navigate(['/', lang, 'login']);
        }, 3000);
      }
    });
  }
}
