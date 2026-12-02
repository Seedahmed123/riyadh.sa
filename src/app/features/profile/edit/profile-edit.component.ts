import { Component, inject, signal, OnInit } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { AuthService } from '../../../core/services/auth.service';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-profile-edit',
  standalone: true,
  imports: [ReactiveFormsModule, TranslatePipe, RouterLink],
  template: `
    <div class="rd-screen">
      <div class="rd-layout">
        <div class="rd-navbar-outer -auto">
          <div class="rd-tabbar-outer -auto">
            <div class="rd-container">
              <h1 class="rd-page-title">{{ 'profileEdit.title' | translate }}</h1>
              <form [formGroup]="editForm" (ngSubmit)="onSubmit()" class="rd-form">
                @if (errorMessage()) {
                  <div class="rd-alert -error">{{ errorMessage() }}</div>
                }
                @if (successMessage()) {
                  <div class="rd-alert -success">{{ successMessage() }}</div>
                }
                <div class="rd-form-group">
                  <label class="rd-label">{{ 'profileEdit.fullName' | translate }}</label>
                  <input
                    formControlName="full_name"
                    type="text"
                    class="rd-input"
                    [placeholder]="'profileEdit.fullNamePlaceholder' | translate"
                  >
                </div>
                <div class="rd-form-group">
                  <label class="rd-label">{{ 'profileEdit.email' | translate }}</label>
                  <input
                    formControlName="email"
                    type="email"
                    class="rd-input"
                    [placeholder]="'profileEdit.emailPlaceholder' | translate"
                  >
                  @if (editForm.get('email')?.invalid && editForm.get('email')?.touched) {
                    <span class="rd-form-error">{{ 'profileEdit.emailInvalid' | translate }}</span>
                  }
                </div>
                <div class="rd-profile-actions">
                  <button type="submit" [disabled]="editForm.invalid || loading()" class="rd-btn -primary">
                    {{ 'profileEdit.save' | translate }}
                  </button>
                  <a [routerLink]="['../view']" class="rd-btn -secondary">
                    {{ 'profileEdit.cancel' | translate }}
                  </a>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class ProfileEditComponent implements OnInit {
  private authService = inject(AuthService);
  private router = inject(Router);
  private translateService = inject(TranslateService);
  private http = inject(HttpClient);

  loading = signal<boolean>(false);
  errorMessage = signal<string>('');
  successMessage = signal<string>('');

  editForm = new FormGroup({
    full_name: new FormControl(''),
    email: new FormControl('', [Validators.required, Validators.email]),
  });

  ngOnInit(): void {
    const user = this.authService.currentUser();
    if (user) {
      this.editForm.patchValue({
        full_name: user.full_name || '',
        email: user.mail || '',
      });
    }
  }

  onSubmit(): void {
    if (this.editForm.invalid) return;

    const user = this.authService.currentUser();
    if (!user?.uid) return;

    this.loading.set(true);
    this.errorMessage.set('');
    this.successMessage.set('');

    const payload = {
      full_name: this.editForm.value.full_name,
      mail: this.editForm.value.email,
    };

    this.http
      .post<any>(`https://api.riyadh.sa/api/user/${user.uid}?_format=json`, payload, {
        withCredentials: true,
      })
      .subscribe({
        next: () => {
          this.loading.set(false);
          this.successMessage.set(this.translateService.instant('profileEdit.saveSuccess'));
        },
        error: (err) => {
          this.loading.set(false);
          const msg = err?.error?.message || err?.message || 'Failed to save profile.';
          this.errorMessage.set(msg);
        },
      });
  }
}
