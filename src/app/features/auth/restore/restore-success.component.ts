import { Component, inject, signal, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-restore-success',
  standalone: true,
  imports: [TranslatePipe, RouterLink],
  template: `
    <div class="rd-page -restore-success">
      <div class="rd-page-content">
        <div class="rd-success-icon">
          <svg class="rd-svgsprite"><use href="/assets/img/sprites/svgsprites.svg#check-circle"></use></svg>
        </div>
        <h1 class="rd-page-title">{{ 'restoreSuccess.title' | translate }}</h1>
        <p class="rd-page-message">{{ 'restoreSuccess.message' | translate }}</p>
        <div class="rd-form-links">
          <a [routerLink]="['/', lang(), 'login']" class="rd-btn -primary">
            {{ 'restoreSuccess.backToLogin' | translate }}
          </a>
        </div>
      </div>
    </div>
  `,
})
export class RestoreSuccessComponent implements OnInit {
  private translateService = inject(TranslateService);

  lang = signal<string>('ar');

  ngOnInit(): void {
    const docLang = document.documentElement.lang;
    this.lang.set(docLang || this.translateService.currentLang || 'ar');
  }
}
