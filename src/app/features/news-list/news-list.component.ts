/** @format */

import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  signal,
} from "@angular/core";
import { TranslatePipe, TranslateService } from "@ngx-translate/core";
import { NewsService } from "../../core/services/news.service";
import { LangService } from "../../core/services/lang.service";
import { LoaderService } from "../../core/services/loader.service";
import { MetaService } from "../../core/services/meta.service";
import { NewsItem } from "../../core/models/news.model";
import { AppDatePipe } from "../../shared/pipes/app-date.pipe";
import { BreadcrumbComponent } from "../../shared/components/breadcrumb/breadcrumb.component";
import { NewsCardComponent } from "../../shared/components/news-card/news-card.component";
import {
  HugeiconsIconComponent,
  ArrowLeft01Icon,
  ArrowRight01Icon,
} from "../../shared/icons";

/**
 * All news — /{lang}/news.
 *
 * A secondary page like the other lists of the site: the page header with its breadcrumb
 * (Home › Riyadh City › News), the news as cards, and numbered pages. "View all" of the home
 * page's news section and the "News" entry of the Riyadh City menu open it.
 */
@Component({
  selector: "app-news-list",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    TranslatePipe,
    AppDatePipe,
    BreadcrumbComponent,
    NewsCardComponent,
    HugeiconsIconComponent,
  ],
  styles: [
    `
      .nl-fade {
        opacity: 0.55;
        pointer-events: none;
        transition: opacity 0.15s ease;
      }
      .nl-empty {
        grid-column: 1 / -1;
        text-align: center;
        color: var(--colors-gray-500);
        padding: 40px 0;
      }

      /* Loading skeleton (as on the other list pages) */
      .nl-skeleton {
        background: var(--colors-white, #fff);
        border: 1px solid var(--colors-gray-200, #e5e7eb);
        border-radius: 16px;
        padding: var(--spacing-xl, 16px);
        display: flex;
        flex-direction: column;
        gap: var(--spacing-3xl, 24px);
        height: 100%;
      }
      .nl-sk-img,
      .nl-sk-line {
        border-radius: 8px;
        background: linear-gradient(
          90deg,
          var(--colors-gray-100) 25%,
          var(--colors-gray-50) 50%,
          var(--colors-gray-100) 75%
        );
        background-size: 400% 100%;
        animation: nl-shimmer 1.4s ease infinite;
      }
      .nl-sk-img {
        height: 180px;
      }
      .nl-sk-line {
        height: 13px;
        border-radius: 4px;
      }
      @keyframes nl-shimmer {
        0% {
          background-position: 100% 0;
        }
        100% {
          background-position: -100% 0;
        }
      }
      @media (prefers-reduced-motion: reduce) {
        .nl-sk-img,
        .nl-sk-line {
          animation: none;
        }
      }

      /* Numbered pages (as on the other list pages) */
      .nl-pages-row {
        display: flex;
        justify-content: center;
        padding: 40px 0 16px;
      }
      .nl-pages {
        display: inline-flex;
        align-items: center;
        gap: 2px;
        flex-wrap: wrap;
        justify-content: center;
      }
      .nl-page {
        min-width: 36px;
        height: 36px;
        padding: 0 8px;
        border: none;
        background: transparent;
        color: #161616;
        font-family: var(--IBMPlexSansAR-R);
        font-size: 16px;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        position: relative;
        border-radius: 6px;
      }
      .nl-page:hover:not(:disabled):not(.active) {
        background-color: #f4f5f7;
      }
      .nl-page:focus-visible {
        outline: 2px solid var(--colors-gray-950);
        border-radius: 4px;
      }
      .nl-page.active::after {
        content: "";
        position: absolute;
        bottom: 2px;
        left: 50%;
        transform: translateX(-50%);
        width: 20px;
        height: 3px;
        background: var(--colors-brand-600, #1b8354);
        border-radius: 2px;
      }
      .nl-page:disabled {
        opacity: 0.4;
        cursor: not-allowed;
      }
      .nl-gap {
        min-width: 28px;
        text-align: center;
        color: var(--colors-gray-400, #9ca3af);
        user-select: none;
      }
    `,
  ],
  template: `
    <app-breadcrumb [items]="breadcrumbs()" [pageTitle]="pageTitle()" />

    <section class="InnerContent">
      <div class="RCRCcontainer" style="flex-direction:column">
        <div class="News-List" [class.nl-fade]="paging()">
          @if (loading()) {
            @for (i of skeletons; track i) {
              <div class="News-Item">
                <div class="nl-skeleton">
                  <div class="nl-sk-img"></div>
                  <div class="nl-sk-line" style="width:40%"></div>
                  <div class="nl-sk-line" style="width:80%"></div>
                  <div class="nl-sk-line" style="width:60%"></div>
                </div>
              </div>
            }
          } @else if (items().length === 0) {
            <p class="nl-empty">{{ "search.noResults" | translate }}</p>
          } @else {
            @for (item of items(); track item.nid) {
              <div class="News-Item">
                <app-news-card
                  [title]="item.title"
                  [imageUrl]="
                    item.field_image || 'assets/images/default-img.png'
                  "
                  [date]="(item.created | appDate: 'both') ?? ''"
                  actionLabel="talk.readMore"
                  [actionRoute]="['/', lang, 'article', item.link || item.nid]"
                />
              </div>
            }
          }
        </div>

        @if (!loading() && totalPages() > 1) {
          <div class="nl-pages-row">
            <nav class="nl-pages" [attr.aria-label]="pageTitle()">
              <button
                type="button"
                class="nl-page"
                [disabled]="paging() || page() === 1"
                (click)="goTo(page() - 1)"
                [attr.aria-label]="'homeV2.previous' | translate"
              >
                <hugeicons-icon
                  [icon]="lang === 'en' ? ArrowLeft01Icon : ArrowRight01Icon"
                  [size]="16"
                />
              </button>

              @for (p of pageList(); track $index) {
                @if (p === 0) {
                  <span class="nl-gap">…</span>
                } @else {
                  <button
                    type="button"
                    class="nl-page"
                    [class.active]="p === page()"
                    [attr.aria-current]="p === page() ? 'page' : null"
                    [disabled]="paging()"
                    (click)="goTo(p)"
                  >
                    {{ p }}
                  </button>
                }
              }

              <button
                type="button"
                class="nl-page"
                [disabled]="paging() || page() === totalPages()"
                (click)="goTo(page() + 1)"
                [attr.aria-label]="'homeV2.next' | translate"
              >
                <hugeicons-icon
                  [icon]="lang === 'en' ? ArrowRight01Icon : ArrowLeft01Icon"
                  [size]="16"
                />
              </button>
            </nav>
          </div>
        }
      </div>
    </section>
  `,
})
export class NewsListComponent {
  static readonly PAGE_SIZE = 12;

  readonly ArrowLeft01Icon = ArrowLeft01Icon;
  readonly ArrowRight01Icon = ArrowRight01Icon;
  readonly skeletons = [1, 2, 3, 4, 5, 6];

  private readonly newsService = inject(NewsService);
  private readonly langService = inject(LangService);
  private readonly loaderService = inject(LoaderService);
  private readonly metaService = inject(MetaService);
  private readonly translate = inject(TranslateService);

  get lang(): string {
    return this.langService.lang();
  }

  readonly items = signal<NewsItem[]>([]);
  readonly total = signal(0);
  readonly page = signal(1);
  /** First load of the page (skeleton + page loader). */
  readonly loading = signal(true);
  /** Moving to another page of the list (the list is dimmed, not replaced by a skeleton). */
  readonly paging = signal(false);

  readonly pageTitle = signal("");
  readonly breadcrumbs = signal<{ label: string; route?: any[] }[]>([]);

  readonly totalPages = computed(() =>
    Math.max(1, Math.ceil(this.total() / NewsListComponent.PAGE_SIZE)),
  );

  /** The page numbers to show: first, last and the ones around the current page; 0 = a gap. */
  readonly pageList = computed(() => {
    const last = this.totalPages();
    const current = this.page();
    const wanted = new Set<number>([1, last]);
    for (let p = current - 1; p <= current + 1; p++) {
      if (p >= 1 && p <= last) wanted.add(p);
    }
    const sorted = [...wanted].sort((a, b) => a - b);
    const out: number[] = [];
    sorted.forEach((p, i) => {
      if (i > 0 && p - sorted[i - 1] > 1) out.push(0);
      out.push(p);
    });
    return out;
  });

  constructor() {
    // The first page, and again whenever the language changes.
    effect((onCleanup) => {
      const lang = this.langService.lang();
      this.page.set(1);
      this.loading.set(true);
      this.loaderService.show();
      const texts = this.translate
        .get(["navbar.home", "tabbar.5", "nav.news"])
        .subscribe((t) => {
          this.pageTitle.set(t["nav.news"]);
          this.metaService.setTitle(t["nav.news"]);
          this.breadcrumbs.set([
            { label: t["navbar.home"], route: ["/", lang] },
            { label: t["tabbar.5"], route: ["/", lang, "city"] },
            { label: t["nav.news"] },
          ]);
        });
      const sub = this.load(1, lang, true);
      onCleanup(() => {
        texts.unsubscribe();
        sub.unsubscribe();
      });
    });
  }

  goTo(page: number): void {
    if (page < 1 || page > this.totalPages() || page === this.page()) return;
    this.paging.set(true);
    this.load(page, this.lang, false);
  }

  private load(page: number, lang: string, first: boolean) {
    return this.newsService
      .getNewsWithTotal({
        page: page - 1, // the API's pages start at 0
        items: NewsListComponent.PAGE_SIZE,
        lang,
      })
      .subscribe({
        next: ({ items, total }) => {
          this.items.set(items);
          // Without a total from the API, a full page means there may be a next one.
          this.total.set(
            total ||
              (page - 1) * NewsListComponent.PAGE_SIZE +
                items.length +
                (items.length === NewsListComponent.PAGE_SIZE ? 1 : 0),
          );
          this.page.set(page);
          this.done(first);
        },
        error: () => {
          if (first) this.items.set([]);
          this.done(first);
        },
      });
  }

  private done(first: boolean): void {
    if (first) {
      this.loading.set(false);
      this.loaderService.hide();
    } else {
      this.paging.set(false);
      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    }
  }
}
