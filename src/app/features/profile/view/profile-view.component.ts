import { Component, inject, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { AuthService } from '../../../core/services/auth.service';
import { Router } from '@angular/router';
import { LangService } from '../../../core/services/lang.service';

@Component({
  selector: 'app-profile-view',
  standalone: true,
  imports: [RouterLink, TranslatePipe],
  template: `
    <div class="rd-screen">
      <div class="rd-layout">
        <div class="rd-navbar-outer -auto">
          <div class="rd-tabbar-outer -auto">
            <div class="rd-container">
              @if (user()) {
                <div class="rd-profile">
                  <div class="rd-profile-avatar">
                    <img
                      [src]="user()!.field_image || 'assets/images/default-img.png'"
                      [alt]="user()!.full_name || user()!.name"
                      class="rd-avatar-img"
                    >
                  </div>
                  <h1 class="rd-profile-name">{{ user()!.full_name || user()!.name }}</h1>
                  <p class="rd-profile-email">{{ user()!.mail }}</p>
                  <div class="rd-profile-actions">
                    <a [routerLink]="['../edit']" class="rd-btn">{{ 'profile.edit' | translate }}</a>
                    <button (click)="logout()" class="rd-btn -secondary">{{ 'profile.logout' | translate }}</button>
                  </div>
                </div>
              } @else {
                <div class="rd-empty">
                  <p>{{ 'profile.notLoggedIn' | translate }}</p>
                  <a [routerLink]="['/', lang, 'login']" class="rd-btn -primary">{{ 'profile.login' | translate }}</a>
                </div>
              }
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class ProfileViewComponent {
  private authService = inject(AuthService);
  private router = inject(Router);
  private langService = inject(LangService);

  user = computed(() => this.authService.currentUser());
  get lang(): string { return this.langService.lang(); }

  logout(): void {
    this.authService.logout().subscribe({
      next: () => {
        this.router.navigate(['/', this.lang, 'login']);
      },
      error: () => {
        this.router.navigate(['/', this.lang, 'login']);
      },
    });
  }
}
