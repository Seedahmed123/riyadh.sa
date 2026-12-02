import { Component, inject, signal } from '@angular/core';
import { RouterLink, Router } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { PostsService } from '../../../core/services/posts.service';
import { AuthService } from '../../../core/services/auth.service';
import { PostCategory } from '../../../core/models/post.model';
import { OnInit } from '@angular/core';

@Component({
  selector: 'app-add-post',
  standalone: true,
  imports: [RouterLink, ReactiveFormsModule, TranslatePipe],
  template: `
    <div class="rd-screen">
      <div class="rd-layout">
        <div class="rd-navbar-outer -auto">
          <div class="rd-tabbar-outer -auto">
            <div class="rd-container">
              <h1>{{ 'talk.addPost' | translate }}</h1>
              <form [formGroup]="postForm" (ngSubmit)="onSubmit()" class="rd-form">
                <div class="rd-form-field">
                  <label class="rd-label" for="title">{{ 'common.title' | translate }}</label>
                  <input
                    id="title"
                    type="text"
                    class="rd-input"
                    formControlName="title"
                    [placeholder]="'common.titlePlaceholder' | translate"
                  />
                  @if (postForm.get('title')?.invalid && postForm.get('title')?.touched) {
                    <span class="rd-error">{{ 'validation.required' | translate }}</span>
                  }
                </div>

                <div class="rd-form-field">
                  <label class="rd-label" for="body">{{ 'common.body' | translate }}</label>
                  <textarea
                    id="body"
                    class="rd-textarea"
                    formControlName="body"
                    rows="10"
                    [placeholder]="'common.bodyPlaceholder' | translate"
                  ></textarea>
                  @if (postForm.get('body')?.invalid && postForm.get('body')?.touched) {
                    <span class="rd-error">{{ 'validation.required' | translate }}</span>
                  }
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
                    [disabled]="postForm.invalid || submitting()"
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
export class AddPostComponent implements OnInit {
  private postsService = inject(PostsService);
  private router = inject(Router);
  private authService = inject(AuthService);
  private translateService = inject(TranslateService);
  private fb = inject(FormBuilder);

  categories = signal<PostCategory[]>([]);
  submitting = signal<boolean>(false);
  errorMessage = signal<string>('');
  successMessage = signal<string>('');

  postForm: FormGroup = this.fb.group({
    title: ['', Validators.required],
    body: ['', Validators.required],
    category: [''],
  });

  ngOnInit(): void {
    this.postsService.getPostCategories().subscribe((cats) => {
      this.categories.set(cats);
    });
  }

  onSubmit(): void {
    if (this.postForm.invalid) {
      this.postForm.markAllAsTouched();
      return;
    }

    this.submitting.set(true);
    this.errorMessage.set('');
    this.successMessage.set('');

    this.postsService.createPost(this.postForm.value).subscribe({
      next: () => {
        this.submitting.set(false);
        this.successMessage.set(this.translateService.instant('talk.postSuccess'));
        this.postForm.reset();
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
