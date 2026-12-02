import { Component, inject } from '@angular/core';
import { RouterLink, Router } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { GalleryService } from '../../../core/services/gallery.service';
import { AuthService } from '../../../core/services/auth.service';
import { GalleryCategory } from '../../../core/models/gallery.model';
import { signal, OnInit } from '@angular/core';

@Component({
  selector: 'app-add-gallery',
  standalone: true,
  imports: [RouterLink, ReactiveFormsModule, TranslatePipe],
  template: `
    <div class="rd-screen">
      <div class="rd-layout">
        <div class="rd-navbar-outer -auto">
          <div class="rd-tabbar-outer -auto">
            <div class="rd-container">
              <h1>{{ 'gallery.addArt' | translate }}</h1>
              <form [formGroup]="addForm" (ngSubmit)="onSubmit()" class="rd-form">
                <div class="rd-form-field">
                  <label class="rd-label" for="title">{{ 'common.title' | translate }}</label>
                  <input
                    id="title"
                    type="text"
                    class="rd-input"
                    formControlName="title"
                    [placeholder]="'common.titlePlaceholder' | translate"
                  />
                  @if (addForm.get('title')?.invalid && addForm.get('title')?.touched) {
                    <span class="rd-error">{{ 'validation.required' | translate }}</span>
                  }
                </div>

                <div class="rd-form-field">
                  <label class="rd-label" for="body">{{ 'common.description' | translate }}</label>
                  <textarea
                    id="body"
                    class="rd-textarea"
                    formControlName="body"
                    rows="6"
                    [placeholder]="'common.descriptionPlaceholder' | translate"
                  ></textarea>
                </div>

                <div class="rd-form-field">
                  <label class="rd-label" for="category">{{ 'common.category' | translate }}</label>
                  <select id="category" class="rd-select" formControlName="category">
                    <option value="">{{ 'common.selectCategory' | translate }}</option>
                    @for (cat of categories(); track cat.tid) {
                      <option [value]="cat.tid">{{ cat.name }}</option>
                    }
                  </select>
                </div>

                @if (errorMessage()) {
                  <div class="rd-alert -error">{{ errorMessage() }}</div>
                }
                @if (successMessage()) {
                  <div class="rd-alert -success">{{ successMessage() }}</div>
                }

                <div class="rd-form-actions">
                  <button
                    type="submit"
                    class="rd-btn -primary"
                    [disabled]="addForm.invalid || submitting()"
                  >
                    {{ submitting() ? ('common.submitting' | translate) : ('common.submit' | translate) }}
                  </button>
                  <a [routerLink]="['../']" class="rd-btn -secondary">{{ 'common.cancel' | translate }}</a>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class AddGalleryComponent implements OnInit {
  private galleryService = inject(GalleryService);
  private router = inject(Router);
  private authService = inject(AuthService);
  private translateService = inject(TranslateService);
  private fb = inject(FormBuilder);

  categories = signal<GalleryCategory[]>([]);
  submitting = signal<boolean>(false);
  errorMessage = signal<string>('');
  successMessage = signal<string>('');

  addForm: FormGroup = this.fb.group({
    title: ['', Validators.required],
    body: [''],
    category: [''],
  });

  ngOnInit(): void {
    this.galleryService.getGalleryCategories().subscribe((cats) => {
      this.categories.set(cats);
    });
  }

  onSubmit(): void {
    if (this.addForm.invalid) {
      this.addForm.markAllAsTouched();
      return;
    }

    this.submitting.set(true);
    this.errorMessage.set('');
    this.successMessage.set('');

    this.galleryService.addArt(this.addForm.value).subscribe({
      next: () => {
        this.submitting.set(false);
        this.successMessage.set(this.translateService.instant('gallery.addSuccess'));
        this.addForm.reset();
        setTimeout(() => {
          this.router.navigate(['../']);
        }, 1500);
      },
      error: () => {
        this.submitting.set(false);
        this.errorMessage.set(this.translateService.instant('common.errorOccurred'));
      },
    });
  }
}
