/** @format */

import { Component, inject, signal, computed, effect } from "@angular/core";
import { RouterLink } from "@angular/router";
import { TranslatePipe, TranslateService } from "@ngx-translate/core";
import { BreadcrumbComponent } from "../../shared/components/breadcrumb/breadcrumb.component";
import { LangService } from "../../core/services/lang.service";
import {
  NavbarApiService,
  NavSections,
} from "../../core/services/navbar-api.service";

interface SitemapChild {
  label: string;
  route: string[];
  children?: SitemapChild[];
}

interface SitemapSection {
  label: string;
  route: string[];
  children?: SitemapChild[];
}

@Component({
  selector: "app-sitemap",
  standalone: true,
  imports: [RouterLink, TranslatePipe, BreadcrumbComponent],
  styles: [
    `
      .sitemap-page {
        background: var(--colors-white, #fff);
        min-height: 60vh;
      }

      .sitemap-body {
        max-width: var(--dga-container-max, 1280px);
        margin-inline: auto;
        padding-block: var(--spacing-7xl, 64px);
        padding-inline: var(--spacing-8xl, 80px);
      }

      /* Gutters — none on extra-large (max-width centers), padding below */
      @media (max-width: 1280px) {
        .sitemap-body {
          padding-inline: var(--spacing-8xl, 80px);
        }
      }

      @media (max-width: 992px) {
        .sitemap-body {
          padding-inline: var(--spacing-3xl, 24px);
        }
      }

      @media (max-width: 768px) {
        .sitemap-body {
          padding-inline: var(--spacing-2xl, 20px);
          padding-block: var(--spacing-5xl, 40px);
        }
      }

      @media (max-width: 600px) {
        .sitemap-body {
          padding-inline: var(--spacing-xl, 16px);
        }
      }

      /* ── Root list ─────────────────────────────────────────────── */
      .sitemap-root {
        list-style: none;
        padding: 0;
        margin: 0;
        display: flex;
        flex-direction: column;
        gap: 4px;
      }

      .sitemap-root > li {
        display: flex;
        flex-direction: column;
      }

      /* ── Level 0: main section ─────────────────────────────────── */
      .sitemap-section-link {
        display: inline-flex;
        align-items: baseline;
        gap: 6px;
        color: var(--colors-brand-700, #166a45);
        font-family: var(--IBMPlexSansAR-SB);
        font-size: var(--Text-mdF, 16px);
        font-weight: 600;
        line-height: 2;
        text-decoration: none;
        transition: color 0.15s;
      }
      .sitemap-section-link:hover {
        text-decoration: underline;
      }
      .sitemap-section-link::before {
        content: "•";
        font-size: 18px;
        color: var(--colors-brand-600, #1b8354);
        line-height: 1;
        flex-shrink: 0;
      }

      /* ── Level 1 ───────────────────────────────────────────────── */
      .sitemap-children {
        list-style: none;
        padding: 0;
        margin: 0;
        padding-inline-start: 20px;
        display: flex;
        flex-direction: column;
      }

      .sitemap-children > li {
        display: flex;
        flex-direction: column;
      }

      .sitemap-child-link {
        display: inline-flex;
        align-items: baseline;
        gap: 6px;
        color: var(--colors-brand-600, #1b8354);
        font-family: var(--IBMPlexSansAR-R);
        font-size: var(--Text-smF, 14px);
        font-weight: 400;
        line-height: 2;
        text-decoration: none;
        transition: color 0.15s;
      }
      .sitemap-child-link:hover {
        text-decoration: underline;
      }
      .sitemap-child-link::before {
        content: "◦";
        font-size: 15px;
        color: var(--colors-brand-500, #22a06b);
        line-height: 1;
        flex-shrink: 0;
      }

      /* ── Level 2 ───────────────────────────────────────────────── */
      .sitemap-grandchildren {
        list-style: none;
        padding: 0;
        margin: 0;
        padding-inline-start: 20px;
        display: flex;
        flex-direction: column;
      }

      .sitemap-grand-link {
        display: inline-flex;
        align-items: baseline;
        gap: 6px;
        color: var(--colors-brand-500, #22a06b);
        font-family: var(--IBMPlexSansAR-R);
        font-size: var(--Text-smF, 14px);
        font-weight: 400;
        line-height: 2;
        text-decoration: none;
        transition: color 0.15s;
      }
      .sitemap-grand-link:hover {
        text-decoration: underline;
      }
      .sitemap-grand-link::before {
        content: "◦";
        font-size: 13px;
        color: var(--colors-brand-400, #4ade80);
        line-height: 1;
        flex-shrink: 0;
      }
    `,
  ],
  template: `
    <div class="sitemap-page">
      <app-breadcrumb
        [items]="breadcrumbs()"
        [pageTitle]="'footer.sitemap' | translate"
      />

      <div class="sitemap-body">
        <ul class="sitemap-root">
          @for (section of sections(); track section.route.join("/")) {
            <li>
              <!-- Level 0 — main section -->
              <a class="sitemap-section-link" [routerLink]="section.route">
                {{ section.label }}
              </a>

              @if (section.children?.length) {
                <ul class="sitemap-children">
                  @for (
                    child of section.children!;
                    track child.route.join("/")
                  ) {
                    <li>
                      <!-- Level 1 -->
                      <a class="sitemap-child-link" [routerLink]="child.route">
                        {{ child.label }}
                      </a>

                      @if (child.children?.length) {
                        <ul class="sitemap-grandchildren">
                          @for (
                            grand of child.children!;
                            track grand.route.join("/")
                          ) {
                            <li>
                              <a
                                class="sitemap-grand-link"
                                [routerLink]="grand.route"
                              >
                                {{ grand.label }}
                              </a>
                            </li>
                          }
                        </ul>
                      }
                    </li>
                  }
                </ul>
              }
            </li>
          }
        </ul>
      </div>
    </div>
  `,
})
export class SitemapComponent {
  private langService = inject(LangService);
  private translate = inject(TranslateService);
  private navbarApi = inject(NavbarApiService);

  private t(key: string): string {
    return this.translate.instant(key);
  }

  breadcrumbs = computed(() => [
    { label: this.t("navbar.home"), route: ["/", this.langService.lang()] },
    { label: this.t("footer.sitemap") },
  ]);

  /** Cached nav sections from the API (keyed by lang) */
  private navSections = signal<NavSections | null>(null);

  constructor() {
    // Re-fetch nav sections whenever language changes
    effect((onCleanup) => {
      const lang = this.langService.lang();
      const sub = this.navbarApi
        .getNavSections(lang)
        .subscribe((s) => this.navSections.set(s));
      onCleanup(() => sub.unsubscribe());
    });
  }

  sections = computed((): SitemapSection[] => {
    const lang = this.langService.lang();
    const nav = this.navSections();
    const l = (path: string) => ["/", lang, ...path.split("/").filter(Boolean)];
    const home = ["/", lang];

    /** Convert NavSubItem[] → SitemapChild[], prefixing relative routes with /:lang/ */
    const fromNav = (
      items: { label: string; route: string }[] = [],
    ): SitemapChild[] =>
      items.map((i) => ({ label: i.label, route: l(i.route) }));

    return [
      // ── Home ──────────────────────────────────────────────────────
      {
        label: this.t("navbar.home"),
        route: home,
        children: [
          { label: this.t("home.news"), route: home },
          { label: this.t("search.title"), route: l("search") },
          { label: this.t("footer.sitemap"), route: l("sitemap") },
        ],
      },

      // ── عن الرياض ─────────────────────────────────────────────────
      {
        label: this.t("city.title"),
        route: l("city"),
        children: [...fromNav(nav?.city)],
      },

      // ── مشاريع الرياض (direct link, no sub-items) ─────────────────
      {
        label: this.t("navbar.projects"),
        route: l("moment/projects"),
      },

      // ── الفعاليات ─────────────────────────────────────────────────
      {
        label: this.t("events.title"),
        route: l("events"),
        children: [
          { label: this.t("events.all"), route: l("events/all") },
          ...fromNav(nav?.events),
        ],
      },

      // ── السياحة ───────────────────────────────────────────────────
      {
        label: this.t("tourism.title"),
        route: l("tourism"),
        children: [
          { label: this.t("tourism.guide"), route: l("tourism/guide") },
          ...fromNav(nav?.tourism),
        ],
      },

      // ── الثقافة والفنون ────────────────────────────────────────────
      {
        label: this.t("culture.title"),
        route: l("culture"),
        children: [
          { label: this.t("culture.gallery"), route: l("culture/gallery") },
          { label: this.t("culture.book"), route: l("culture/book") },
          { label: this.t("culture.add"), route: l("add/art") },
          ...fromNav(nav?.culture),
        ],
      },

      // ── منتدى الرياض ──────────────────────────────────────────────
      {
        label: this.t("talk.title"),
        route: l("talk"),
        children: [
          { label: this.t("talk.viewAuthors"), route: l("talk/authors") },
          { label: this.t("talk.addPost"), route: l("add/post") },
        ],
      },

      // ── جهات الاتصال المفيدة ───────────────────────────────────────
      {
        label: this.t("usefulContacts.title"),
        route: l("useful-contacts"),
      },

      // ── الحساب ────────────────────────────────────────────────────
      {
        label: this.t("login.title"),
        route: l("login"),
        children: [
          { label: this.t("register.title"), route: l("register") },
          { label: this.t("restore.title"), route: l("restore") },
          {
            label: this.t("profile.title"),
            route: l("profile"),
            children: [
              { label: this.t("profile.edit"), route: l("profile/edit") },
            ],
          },
        ],
      },
    ];
  });
}
