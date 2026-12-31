/** @format */

import {
  AfterViewInit,
  Component,
  DestroyRef,
  ElementRef,
  HostListener,
  NgZone,
  ViewEncapsulation,
  effect,
  inject,
  input,
  signal,
  viewChild,
} from "@angular/core";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { Router, RouterLink, NavigationEnd } from "@angular/router";
import {
  filter,
  debounceTime,
  distinctUntilChanged,
  switchMap,
  map,
} from "rxjs/operators";
import { TranslatePipe, TranslateService } from "@ngx-translate/core";
import { forkJoin, Subject, of } from "rxjs";
import { DigitalStampComponent } from "../digital-stamp/digital-stamp.component";
import { AuthService } from "../../../core/services/auth.service";
import {
  SearchService,
  SearchResult,
} from "../../../core/services/search.service";
import {
  NavbarApiService,
  NavSubItem,
  NavSections,
} from "../../../core/services/navbar-api.service";
import {
  HugeiconsIconComponent,
  Menu01Icon,
  Search01Icon,
  Mail01Icon,
  TranslationIcon,
  UserCircleIcon,
  UserIcon,
  Cancel01Icon,
} from "../../icons";

interface NavItem {
  label: string;
  route: string;
  apiSection?: keyof NavSections;
  children?: NavSubItem[];
}

@Component({
  selector: "app-navbar",
  standalone: true,
  imports: [
    RouterLink,
    TranslatePipe,
    DigitalStampComponent,
    HugeiconsIconComponent,
  ],
  styleUrl: "./navbar.component.css",
  encapsulation: ViewEncapsulation.None,
  template: `
    <!-- Top bar: gov stamp + nav actions -->
    <app-digital-stamp
      [digitalStampNumber]="20260330562"
      [digitalStampIdentificationLink]="
        'https://raqmi.dga.gov.sa/platforms/platforms/b406e11b-d1a3-4774-59d3-08dd8161a290/platform-license'
      "
    />

    <!-- Main header: logo + nav. The slot keeps the header's place in the page when the header
         itself is fixed to the top of the screen (see watchScroll). -->
    <div #headerSlot class="header-slot" [class.header-slot--stuck]="stuck()">
    <header class="header" [class.header--stuck]="stuck()">
      <div class="Logo-MenuItems">
        <!-- Logo -->
        <div id="logoRCRC" class="header-logo">
          <a
            [routerLink]="['/', lang()]"
            [title]="'header.logo.title' | translate"
            class="rd-navbar-logo"
          >
            <div class="rd-navbar-logo-icon">
              <svg
                style="width:36px;height:36px;display:block; fill:rgb(25 126 80) !important"
                aria-hidden="true"
              >
                <use href="assets/images/riyadh-sprites.svg#logo-icon" />
              </svg>
            </div>
            <div class="rd-navbar-logo-text">
              <div class="rd-navbar-logo-text-ar">
                <svg
                  class="rd-svgsprite -brand-ar"
                  style="width:54px;height:17px;display:block;"
                  aria-label="الرياض"
                >
                  <use href="assets/images/riyadh-sprites.svg#brand-ar" />
                </svg>
              </div>
              <div class="rd-navbar-logo-text-en">
                <svg
                  class="rd-svgsprite -brand-en"
                  style="width:53px;height:12px;display:block"
                  aria-label="Riyadh"
                >
                  <use href="assets/images/riyadh-sprites.svg#brand-en" />
                </svg>
              </div>
            </div>
          </a>
        </div>

        <!-- Desktop + Mobile nav -->
        <div class="Menu-Items">
          <nav
            class="navbar navbar-expand-lg navbar-light justify-content-md-end"
          >
            <!-- Mobile toggler -->
            <button
              id="menuButton"
              class="navbar-toggler"
              type="button"
              data-bs-toggle="collapse"
              data-bs-target="#navbarNavDropdown"
              aria-controls="navbarNavDropdown"
              aria-expanded="false"
              aria-label="Toggle navigation"
            >
              <hugeicons-icon [icon]="Menu01Icon" [size]="24" />
            </button>

            <div class="collapse navbar-collapse" id="navbarNavDropdown">
              <!-- Desktop menu -->
              <div class="menuBg">
                <nav
                  class="navbar navbarCustom navbar-expand-lg navbar-light bg-light sticky"
                >
                  <div
                    class="collapse navbar-collapse"
                    id="navbarSupportedContent"
                  >
                    <ul class="navbar-nav mr-auto" id="menu">
                      @for (
                        item of navItems();
                        track item.route;
                        let i = $index
                      ) {
                        <li
                          class="nav-item RCRCnav-item"
                          [class.dropdown]="isParentMenu(item.route)"
                          [class.open]="openDropdown() === i"
                          [class.show]="hoveredDropdown() === i"
                          [class.parent-active]="isActive(item.route)"
                          (mouseenter)="onMenuEnter(i, item.route)"
                          (mouseleave)="onMenuLeave(i)"
                        >
                          @if (isParentMenu(item.route)) {
                            <a
                              class="nav-link has-arrow"
                              [class.parent-active]="isActive(item.route)"
                              role="button"
                              aria-haspopup="true"
                              [attr.aria-expanded]="openDropdown() === i"
                              style="cursor: pointer"
                              (click)="toggleDropdown(i)"
                              >{{ item.label }}</a
                            >
                            @if (item.children?.length) {
                              <div class="dropdown-menuTop">
                                <ul class="RCRCcontainer">
                                  @for (
                                    child of item.children!;
                                    track child.label
                                  ) {
                                    <li>
                                      <a
                                        [routerLink]="childRoute(child.route)"
                                        [queryParams]="
                                          child.queryParams ?? null
                                        "
                                        (click)="closeMenus()"
                                      >
                                        {{ child.label }}
                                      </a>
                                    </li>
                                  }
                                </ul>
                              </div>
                            }
                          } @else {
                            <a
                              class="nav-link"
                              [class.parent-active]="isActive(item.route)"
                              role="button"
                              [routerLink]="childRoute(item.route)"
                              >{{ item.label }}</a
                            >
                          }
                        </li>
                      }
                    </ul>
                  </div>
                </nav>
              </div>

              <!-- Mobile menu -->
              <ul id="mobileMenu" class="root ms-core-listMenu-root static">
                @for (item of navItems(); track item.route; let i = $index) {
                  <li class="nav-item">
                    @if (isParentMenu(item.route)) {
                      <span
                        class="mobileMenuDropDown collapsed"
                        aria-label="Toggle navigation"
                        data-bs-toggle="collapse"
                        [attr.data-bs-target]="'#mobileCollapse' + i"
                        role="button"
                        aria-expanded="false"
                        [attr.aria-controls]="'mobileCollapse' + i"
                      ></span>
                      <a
                        class="nav-link"
                        role="button"
                        data-bs-toggle="collapse"
                        [attr.data-bs-target]="'#mobileCollapse' + i"
                        [attr.aria-controls]="'mobileCollapse' + i"
                        style="cursor: pointer"
                      >
                        <span
                          aria-haspopup="true"
                          class="additional-background ms-navedit-flyoutArrow dynamic-children"
                        >
                          <span class="menu-item-text">{{ item.label }}</span>
                        </span>
                      </a>
                      @if (item.children?.length) {
                        <ul
                          aria-hidden="true"
                          class="dropdown-menu collapse"
                          [id]="'mobileCollapse' + i"
                        >
                          @for (child of item.children!; track child.label) {
                            <li class="nav-item">
                              <a
                                class="nav-link"
                                [routerLink]="childRoute(child.route)"
                                [queryParams]="child.queryParams ?? null"
                              >
                                <span
                                  class="additional-background ms-navedit-flyoutArrow"
                                >
                                  <span class="menu-item-text">{{
                                    child.label
                                  }}</span>
                                </span>
                              </a>
                            </li>
                          }
                        </ul>
                      }
                    } @else {
                      <a class="nav-link" [routerLink]="childRoute(item.route)">
                        <span
                          class="additional-background ms-navedit-flyoutArrow"
                        >
                          <span class="menu-item-text">{{ item.label }}</span>
                        </span>
                      </a>
                    }
                  </li>
                }
              </ul>

              <!-- Header actions: search, email, language -->
              <div class="header-action">
                <button
                  id="header-searchBTN"
                  class="text-muted-link search"
                  [class.active]="searchBoxOpen()"
                  type="button"
                  [attr.aria-expanded]="searchBoxOpen()"
                  aria-controls="searchBox"
                  (click)="toggleSearchBox()"
                  [title]="'header.search.title' | translate"
                >
                  <hugeicons-icon [icon]="Search01Icon" [size]="20" />
                  <span>{{ "header.search.label" | translate }}</span>
                </button>
                <a
                  class="text-muted-link email s2"
                  href="#"
                  target="_blank"
                  rel="noopener noreferrer"
                  [attr.aria-label]="'header.email' | translate"
                  [title]="'header.email' | translate"
                >
                  <hugeicons-icon [icon]="Mail01Icon" [size]="20" />
                  <span>{{ "header.email" | translate }}</span>
                </a>
                <a
                  href="#"
                  class="text-muted-link language"
                  [title]="'header.language' | translate"
                  (click)="onToggleLang(); $event.preventDefault()"
                >
                  <hugeicons-icon [icon]="TranslationIcon" [size]="20" />
                  <span>{{ lang() === "ar" ? "English" : "عربي" }}</span>
                </a>
                @if (authService.isAuthenticated()) {
                  <a
                    class="text-muted-link"
                    [routerLink]="['/', lang(), 'profile']"
                    [title]="'profile.title' | translate"
                  >
                    <hugeicons-icon [icon]="UserCircleIcon" [size]="20" />
                    <span>{{ "profile.title" | translate }}</span>
                  </a>
                } @else {
                  <a
                    class="text-muted-link"
                    [routerLink]="['/', lang(), 'login']"
                    [title]="'login.title' | translate"
                  >
                    <hugeicons-icon [icon]="UserIcon" [size]="20" />
                    <span>{{ "login.title" | translate }}</span>
                  </a>
                }
              </div>
            </div>
          </nav>
        </div>
      </div>

      <!-- Search box: opened by the header's search button, closed by its own button -->
      <div
        id="searchBox"
        class="searchBoxDiv"
        [style.display]="searchBoxOpen() ? 'block' : 'none'"
      >
        <div class="RCRCcontainer">
          <button
            type="button"
            class="RCRC_SecondaryBTN p-0"
            id="closeSearch"
            [attr.aria-label]="'search.close' | translate"
            [title]="'search.close' | translate"
            (click)="closeSearchBox(true)"
          >
            <hugeicons-icon [icon]="Cancel01Icon" [size]="20" />
          </button>
          <div class="searchDiv">
            <div class="search-typeahead">
              <div class="input-BAborder has-clear">
                <input
                  #searchInput
                  type="search"
                  class="form-control"
                  title="Search"
                  autocomplete="off"
                  role="combobox"
                  aria-autocomplete="list"
                  aria-controls="search-suggest-list"
                  [attr.aria-expanded]="searchTerm().trim().length >= 2"
                  [attr.aria-activedescendant]="activeSuggestion() >= 0 ? 'search-suggest-' + activeSuggestion() : null"
                  [placeholder]="'header.search.placeholder' | translate"
                  id="search-input-ar"
                  (input)="onSearchInput(searchInput.value)"
                  (keydown.enter)="onSearchEnter($event, searchInput.value)"
                  (keydown.arrowdown)="moveSuggestion(1, $event)"
                  (keydown.arrowup)="moveSuggestion(-1, $event)"
                />
                @if (searchTerm().length) {
                  <button
                    type="button"
                    class="search-clear"
                    [attr.aria-label]="'search.clear' | translate"
                    [title]="'search.clear' | translate"
                    (click)="clearSearchInput()"
                  >
                    <hugeicons-icon [icon]="Cancel01Icon" [size]="16" />
                  </button>
                }
              </div>

              <!-- Live suggestions -->
              @if (searchTerm().trim().length >= 2) {
                <div class="search-suggest" id="search-suggest-list" role="listbox">
                  @if (suggestLoading()) {
                    <div class="search-suggest__msg">
                      {{ "common.loading" | translate }}
                    </div>
                  } @else if (suggestions().length) {
                    @for (s of suggestions(); track s.type + '/' + (s.link || s.nid); let i = $index) {
                      <button
                        type="button"
                        role="option"
                        class="search-suggest__item"
                        [id]="'search-suggest-' + i"
                        [class.active]="activeSuggestion() === i"
                        [attr.aria-selected]="activeSuggestion() === i"
                        (click)="pickSuggestion(s)"
                      >
                        <hugeicons-icon [icon]="Search01Icon" [size]="16" />
                        <span class="search-suggest__title">{{ s.title }}</span>
                      </button>
                    }
                    <button
                      type="button"
                      class="search-suggest__item search-suggest__all"
                      (click)="navigateToSearch(searchInput.value)"
                    >
                      {{ "search.viewAll" | translate }}
                    </button>
                  } @else {
                    <div class="search-suggest__msg">
                      {{ "search.noResults" | translate }}
                    </div>
                  }
                </div>
              }
            </div>
            <button
              type="button"
              class="btn-large waves-effect waves-light RCRC_primaryBTN"
              id="search-submit-ar"
              (click)="navigateToSearch(searchInput.value)"
            >
              {{ "header.search.btn" | translate }}
            </button>
          </div>
          <div class="Suggestions">
            <h6>{{ "header.suggestions.title" | translate }}</h6>
            <div class="SuggestionsTags">
              <!-- <a tabindex="1" class="RCRC_SecondaryBTN" style="cursor:pointer"
                 (click)="searchSuggestion('header.search.services')">
                <img
                  src="assets/images/plus.svg"
                  height="18"
                  width="18"
                  [alt]="'header.search.suggest.services' | translate"
                  loading="lazy"
                />
                <span>{{ "header.search.services" | translate }}</span>
              </a> -->
              <a
                tabindex="1"
                class="RCRC_SecondaryBTN"
                style="cursor:pointer"
                (click)="searchSuggestion('nav.news')"
              >
                <img
                  src="assets/images/plus.svg"
                  height="18"
                  width="18"
                  [alt]="'header.search.suggest.news' | translate"
                  loading="lazy"
                />
                <span>{{ "nav.news" | translate }}</span>
              </a>
              <a
                tabindex="1"
                class="RCRC_SecondaryBTN"
                style="cursor:pointer"
                (click)="searchSuggestion('nav.events')"
              >
                <img
                  src="assets/images/plus.svg"
                  height="18"
                  width="18"
                  [alt]="'header.search.suggest.events' | translate"
                  loading="lazy"
                />
                <span>{{ "nav.events" | translate }}</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </header>
    </div>
  `,
})
export class NavbarComponent implements AfterViewInit {
  readonly Menu01Icon = Menu01Icon;
  readonly Search01Icon = Search01Icon;
  readonly Mail01Icon = Mail01Icon;
  readonly TranslationIcon = TranslationIcon;
  readonly UserCircleIcon = UserCircleIcon;
  readonly UserIcon = UserIcon;
  readonly Cancel01Icon = Cancel01Icon;

  private router = inject(Router);
  private navbarApi = inject(NavbarApiService);
  private translate = inject(TranslateService);
  private searchService = inject(SearchService);
  authService = inject(AuthService);

  /* ── Live search suggestions ─────────────────────────────────────────── */
  private suggestTerm$ = new Subject<string>();
  /** Top matches shown under the search box while the user types. */
  suggestions = signal<SearchResult[]>([]);
  suggestLoading = signal(false);
  /** Mirrors the current input so the template can show/clear the dropdown. */
  searchTerm = signal("");
  /** The suggestion the arrow keys are on (-1 = none: Enter searches for the typed text). */
  activeSuggestion = signal(-1);
  private searchInputEl = viewChild<ElementRef<HTMLInputElement>>("searchInput");

  lang = input<string>("ar");
  navbarColor = input<string>("-primary");

  openDropdown = signal<number | null>(null);

  /* ── The header stays in view while the page is scrolled ──
     Once its place in the page has been scrolled past, the header is fixed to the top of the
     screen (wide screens only — see the styles); its slot keeps the page from jumping. */
  stuck = signal(false);
  private headerSlot = viewChild<ElementRef<HTMLElement>>("headerSlot");
  private zone = inject(NgZone);
  private destroyRef = inject(DestroyRef);

  ngAfterViewInit(): void {
    const onScroll = () => {
      const slot = this.headerSlot()?.nativeElement;
      if (!slot) return;
      const past = slot.getBoundingClientRect().top < 0;
      if (past !== this.stuck()) this.stuck.set(past);
    };
    // Outside Angular's zone: the page is re-checked only when the state changes.
    this.zone.runOutsideAngular(() => {
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onScroll, { passive: true });
    });
    this.destroyRef.onDestroy(() => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    });
    onScroll();
  }
  /** The top menu the pointer is on (its panel is the one shown). */
  hoveredDropdown = signal<number | null>(null);
  private menuCloseTimer: ReturnType<typeof setTimeout> | undefined;
  /** Whether the search box under the header is open. */
  searchBoxOpen = signal(false);

  navItems = signal<NavItem[]>([
    { label: "", route: "city", apiSection: "city" },
    { label: "", route: "moment/projects" },
    { label: "", route: "events", apiSection: "events" },
    { label: "", route: "tourism", apiSection: "tourism" },
    { label: "", route: "culture", apiSection: "culture" },
    { label: "", route: "talk" },
  ]);

  constructor() {
    // Re-fetch nav labels + sub-items whenever the language input signal changes
    effect((onCleanup) => {
      const lang = this.lang();
      const labelKeys = [
        "tabbar.5",
        "navbar.projects",
        "tabbar.2",
        "tabbar.3",
        "tabbar.1",
        "tabbar.0",
        "nav.news",
      ];
      const sub = forkJoin({
        labels: this.translate.get(labelKeys),
        sections: this.navbarApi.getNavSections(lang),
      }).subscribe(({ labels, sections }) => {
        this.navItems.set([
          {
            label: labels["tabbar.5"],
            route: "city",
            apiSection: "city",
            // "News" comes first: the list of all news is part of this menu.
            children: [
              { label: labels["nav.news"], route: "news" },
              ...(sections["city"] ?? []),
            ],
          },
          {
            label: labels["navbar.projects"],
            route: "moment/projects",
          },
          {
            label: labels["tabbar.2"],
            route: "events",
            apiSection: "events",
            children: [
              {
                label: lang === "ar" ? "جميع الفعاليات" : "All Events",
                route: "events/all",
              },
              ...(sections["events"] ?? []),
            ],
          },
          {
            label: labels["tabbar.3"],
            route: "tourism",
            apiSection: "tourism",
            children: sections["tourism"] ?? [],
          },
          {
            label: labels["tabbar.1"],
            route: "culture",
            apiSection: "culture",
            children: sections["culture"] ?? [],
          },
          { label: labels["tabbar.0"], route: "talk" },
        ]);
      });
      onCleanup(() => sub.unsubscribe());
    });

    // Close the mobile navbar whenever the user navigates to a new route
    this.router.events
      .pipe(
        filter((e) => e instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => {
        this.closeMobileNav();
        this.closeSearchBox(); // the visitor went to another page: the search box is done
      });

    // Live search suggestions — debounced typeahead against the Search API.
    this.suggestTerm$
      .pipe(
        debounceTime(300),
        distinctUntilChanged(),
        switchMap((term) => {
          const q = term.trim();
          if (q.length < 2) {
            this.suggestLoading.set(false);
            return of([] as SearchResult[]);
          }
          this.suggestLoading.set(true);
          return this.searchService
            .search(q, this.lang(), 1)
            .pipe(map((res) => res.results.slice(0, 6)));
        }),
        takeUntilDestroyed(),
      )
      .subscribe((results) => {
        this.suggestions.set(results);
        this.activeSuggestion.set(-1);
        this.suggestLoading.set(false);
      });
  }

  /* ── Search typeahead handlers ───────────────────────────────────────── */
  onSearchInput(value: string): void {
    this.searchTerm.set(value);
    this.activeSuggestion.set(-1);
    this.suggestTerm$.next(value);
  }

  /** The ✕ inside the field: empties it and leaves the visitor ready to type again. */
  clearSearchInput(): void {
    const input = this.searchInputEl()?.nativeElement;
    if (input) input.value = "";
    this.onSearchInput("");
    this.suggestions.set([]);
    input?.focus();
  }

  /** ↓ / ↑ walk through the suggestions (and back to the typed text). */
  moveSuggestion(step: number, event: Event): void {
    const count = this.suggestions().length;
    if (!count || this.searchTerm().trim().length < 2) return;
    event.preventDefault();
    let next = this.activeSuggestion() + step;
    if (next >= count) next = -1;
    if (next < -1) next = count - 1;
    this.activeSuggestion.set(next);
  }

  /** Enter opens the suggestion the arrows are on; with none, it searches for the typed text. */
  onSearchEnter(event: Event, value: string): void {
    event.preventDefault();
    const picked = this.suggestions()[this.activeSuggestion()];
    if (picked) this.pickSuggestion(picked);
    else this.navigateToSearch(value);
  }

  /** Clear the suggestions dropdown (e.g. on blur or after navigating). */
  clearSuggestions(): void {
    this.suggestions.set([]);
    this.searchTerm.set("");
    this.activeSuggestion.set(-1);
    this.suggestTerm$.next("");
  }

  /** Navigate straight to a picked suggestion's detail page. */
  pickSuggestion(item: SearchResult): void {
    this.closeSearchBox();
    this.clearSuggestions();
    this.router.navigate(this.routeForResult(item));
  }

  /** Map a search result to its detail route (mirrors the search page). */
  private routeForResult(item: SearchResult): string[] {
    const lang = this.lang();
    switch (item.type) {
      case "about_city_article":
        return ["/", lang, "city", "article", item.link || item.nid];
      case "tourism_article":
        return ["/", lang, "tourism", "article", item.link || item.nid];
      case "guide":
        return ["/", lang, "tourism", "guide", item.link || item.nid];
      case "event":
        return ["/", lang, "events", item.link || item.nid];
      case "art_culture_article":
        return ["/", lang, "culture", "article", item.link || item.nid];
      case "project":
        return ["/", lang, "moment", "projects", item.link || item.nid];
      case "post":
        return ["/", lang, "post", item.link || item.nid];
      default:
        return ["/", lang, "article", item.link || item.nid];
    }
  }

  /** Top-level routes that act purely as dropdown parents: clicking them never
   *  navigates — the user must pick a sub-item. (Riyadh Talk is excluded; it is
   *  a real destination with no sub-menu.) */
  private readonly parentMenuRoutes = new Set([
    "city",
    "culture",
    "events",
    "tourism",
  ]);

  isParentMenu(route: string): boolean {
    return this.parentMenuRoutes.has(route);
  }

  isActive(route: string): boolean {
    const urlTree = this.router.createUrlTree([
      "/",
      this.lang(),
      ...route.split("/"),
    ]);
    if (
      this.router.isActive(urlTree, {
        paths: "subset",
        queryParams: "ignored",
        fragment: "ignored",
        matrixParams: "ignored",
      })
    ) {
      return true;
    }

    // /:lang/post/:id lives under Riyadh Talk — keep that item highlighted.
    const url = this.router.url.split("?")[0].split("#")[0];
    const lang = this.lang();
    if (route === "talk" && url.startsWith(`/${lang}/post/`)) return true;
    // The list of all news is an entry of the Riyadh City menu.
    if (route === "city" && (url === `/${lang}/news` || url.startsWith(`/${lang}/news/`)))
      return true;
    // The Projects item points at /moment/projects but represents the whole
    // moment section — keep it highlighted across /moment/*.
    if (route.startsWith("moment") && url.startsWith(`/${lang}/moment`))
      return true;
    return false;
  }

  private closeMobileNav(): void {
    this.openDropdown.set(null);
    const navEl = document.getElementById("navbarNavDropdown");
    if (!navEl?.classList.contains("show")) return;
    const bsCollapse = (window as any).bootstrap?.Collapse?.getInstance(navEl);
    bsCollapse ? bsCollapse.hide() : navEl.classList.remove("show");
  }

  /** Build a routerLink array from a child route string that may contain slashes.
   *  e.g. "city/l/AboutRiyadh" → ['/', 'en', 'city', 'l', 'AboutRiyadh']
   *  Passing the whole string as one element causes Angular to URL-encode the slashes. */
  childRoute(route: string): string[] {
    return ["/", this.lang(), ...route.split("/")];
  }

  toggleDropdown(i: number): void {
    this.openDropdown.set(this.openDropdown() === i ? null : i);
  }

  /* ── Top menus: a menu's panel is shown while the pointer is on the menu ──
     (the styles show the panel of the item that has the class "show"). */

  /** The pointer entered a top menu: show its panel, and only its panel. */
  onMenuEnter(i: number, route: string): void {
    if (!this.isParentMenu(route)) return;
    clearTimeout(this.menuCloseTimer);
    this.hoveredDropdown.set(i);
  }

  /** The pointer left a top menu: its panel closes a moment later, so that
   *  crossing the small gap between the menu and its panel does not close it. */
  onMenuLeave(i: number): void {
    clearTimeout(this.menuCloseTimer);
    this.menuCloseTimer = setTimeout(() => {
      if (this.hoveredDropdown() === i) this.hoveredDropdown.set(null);
    }, 150);
  }

  /** A link of a panel was chosen: close every menu. */
  closeMenus(): void {
    clearTimeout(this.menuCloseTimer);
    this.openDropdown.set(null);
    this.hoveredDropdown.set(null);
  }

  /* ── Search box under the header ── */

  openSearchBox(): void {
    this.searchBoxOpen.set(true);
    this.closeMobileNav();
    // ready to type as soon as it is open
    setTimeout(() => this.searchInputEl()?.nativeElement.focus(), 0);
  }

  toggleSearchBox(): void {
    if (this.searchBoxOpen()) this.closeSearchBox(true);
    else this.openSearchBox();
  }

  /**
   * Closes the box and empties it, so it opens clean the next time.
   * `returnFocus`: the visitor closed it by hand (✕, Esc, the header button) — the keyboard goes
   * back to the header's search button.
   */
  closeSearchBox(returnFocus = false): void {
    if (!this.searchBoxOpen()) return;
    this.searchBoxOpen.set(false);
    const input = this.searchInputEl()?.nativeElement;
    if (input) input.value = "";
    this.clearSuggestions();
    if (returnFocus) document.getElementById("header-searchBTN")?.focus();
  }

  @HostListener("document:keydown.escape")
  onEscape(): void {
    if (!this.searchBoxOpen()) return;
    // first Esc empties a field that has text; the next one closes the box
    if (this.searchTerm().length) this.clearSearchInput();
    else this.closeSearchBox(true);
  }

  /** Called by suggestion tag clicks — resolves the i18n key to the current-language
   *  string and fires a search navigation with that text as the query. */
  searchSuggestion(i18nKey: string): void {
    const term = this.translate.instant(i18nKey);
    this.navigateToSearch(term);
  }

  navigateToSearch(q: string): void {
    if (!q?.trim()) return;
    this.clearSuggestions();
    this.closeSearchBox();
    this.router.navigate(["/", this.lang(), "search"], {
      queryParams: { q: q.trim(), page: 1 },
    });
  }

  onToggleLang(): void {
    const newLang = this.lang() === "ar" ? "en" : "ar";
    const segments = this.router.url.split("/").filter(Boolean);
    if (segments.length > 0) segments[0] = newLang;
    this.router.navigate(["/", ...segments]);
  }

  @HostListener("document:click", ["$event"])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    if (!target.closest(".nav-item.dropdown")) {
      this.openDropdown.set(null);
    }
    // a click anywhere else on the page closes the search box
    if (
      this.searchBoxOpen() &&
      target.isConnected &&
      !target.closest("#searchBox") &&
      !target.closest("#header-searchBTN")
    ) {
      this.closeSearchBox();
    }
  }
}
