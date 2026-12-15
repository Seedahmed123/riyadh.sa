/** @format */

import {
  Component,
  DestroyRef,
  NgZone,
  OnInit,
  inject,
  signal,
  computed,
} from "@angular/core";
import {
  RouterOutlet,
  Router,
  ActivatedRoute,
  NavigationEnd,
} from "@angular/router";
import { TranslateService } from "@ngx-translate/core";
import { Title } from "@angular/platform-browser";
import { filter } from "rxjs/operators";

import { NavbarComponent } from "../shared/components/navbar/navbar.component";
import { FooterComponent } from "../shared/components/footer/footer.component";
import { FeedbackBarComponent } from "../shared/components/feedback-bar/feedback-bar.component";
import { HugeiconsIconComponent, ArrowUp01Icon } from "../shared/icons";
import { AuthService } from "../core/services/auth.service";
import { LangService } from "../core/services/lang.service";
import { LastUpdatedComponent } from "../shared/components/last-updated/last-updated.component";

@Component({
  selector: "app-root-layout",
  standalone: true,
  imports: [
    RouterOutlet,
    NavbarComponent,
    FooterComponent,
    FeedbackBarComponent,
    HugeiconsIconComponent,
    LastUpdatedComponent,
  ],
  styles: [
    `
      :host {
        display: flex;
        flex-direction: column;
        min-height: 100vh;
      }
      router-outlet + * {
        flex: 1;
      }

      .last-updated-row {
        max-width: var(--dga-container-max, 1280px);
        margin-inline: auto;
      }
    `,
  ],
  template: `
    <div class="RCRC-bodyDiv">
      <app-navbar [lang]="lang()" />
      <router-outlet />
      @if (showFeedbackBar()) {
        <div class="last-updated-row">
          <app-last-updated />
        </div>
        <app-feedback-bar [resetKey]="currentUrl()" />
      }
      <app-footer />
    </div>
    <a
      class="scrollToTop h-bar-m"
      [class.showScroll]="showScrollTop()"
      href="#"
      onclick="window.scrollTo({top:0,behavior:'smooth'});return false;"
      aria-label="Scroll to top"
    >
      <hugeicons-icon [icon]="ArrowUp01Icon" [size]="20" [color]="'white'" />
    </a>
  `,
})
export class RootLayoutComponent implements OnInit {
  readonly ArrowUp01Icon = ArrowUp01Icon;

  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly translateService = inject(TranslateService);
  private readonly titleService = inject(Title);
  private readonly authService = inject(AuthService);
  private readonly langService = inject(LangService);

  lang = signal<string>("ar");

  protected readonly currentUrl = signal<string>("");

  /** The "back to top" button: shown once the page is scrolled down, hidden
   *  again at the very top. */
  protected readonly showScrollTop = signal(false);

  private readonly zone = inject(NgZone);
  private readonly destroyRef = inject(DestroyRef);

  /** Follows the page's scrolling without making Angular re-check the whole
   *  page on every scroll step: only a change of the button's state does. */
  private watchScroll(): void {
    const onScroll = () => {
      const y = window.scrollY;
      if (y > 200) this.showScrollTop.set(true);
      else if (y === 0) this.showScrollTop.set(false);
    };
    this.zone.runOutsideAngular(() =>
      window.addEventListener("scroll", onScroll, { passive: true }),
    );
    this.destroyRef.onDestroy(() =>
      window.removeEventListener("scroll", onScroll),
    );
  }

  /**
   * Show the global feedback bar on every page EXCEPT:
   *   - the home page (`/{lang}`)
   *   - article pages (`.../article/:id`) — they render their own bar with stats
   *   - event detail pages (`/{lang}/events/:numericId`) — same reason
   */
  readonly showFeedbackBar = computed(() => {
    const path = this.currentUrl().split(/[?#]/)[0].replace(/\/+$/, "");
    const segments = path.split("/").filter(Boolean); // [lang, ...rest]
    if (segments.length <= 1) return false; // home
    if (path.includes("/article/")) return false; // article (own bar)
    if (
      segments[1] === "events" &&
      segments.length === 3 &&
      /^\d+$/.test(segments[2])
    ) {
      return false; // event detail (own bar)
    }
    return true;
  });

  readonly navbarColor = computed(() => {
    const url = this.currentUrl();
    if (url.includes("/talk")) return "-senary";
    if (url.includes("/culture")) return "-quinary";
    if (url.includes("/tourism")) return "-quaternary";
    if (url.includes("/events")) return "-tertiary";
    if (url.includes("/moment")) return "-secondary";
    if (url.includes("/city")) return "-primary";
    return "-primary";
  });

  ngOnInit(): void {
    this.watchScroll();
    // Restore session: call /api/user?_format=json to check if a server session is active
    // (mirrors the old AngularJS project's user API call on app init)
    this.authService.getCurrentUser().subscribe({
      next: () => {
        /* session restored — currentUser signal updated inside AuthService */
      },
      error: () => {
        /* no active session — load from localStorage fallback */
        this.authService.loadUserFromStorage();
      },
    });

    this.route.paramMap.subscribe((params) => {
      const lang = params.get("lang") ?? "ar";
      if (!["ar", "en"].includes(lang)) return;

      // Update DOM direction immediately so layout flips without flash
      document.documentElement.lang = lang;
      document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";

      // Swap Bootstrap RTL ↔ LTR stylesheet
      const bootstrapLink = document.getElementById(
        "bootstrap-css",
      ) as HTMLLinkElement | null;
      if (bootstrapLink) {
        bootstrapLink.href =
          lang === "ar"
            ? "assets/css/bootstrap.rtl.css"
            : "assets/css/bootstrap.css";
      }

      // Update the active-language signal IMMEDIATELY (synchronously) so that
      // data-fetching components which read it on route change use the new
      // language on the FIRST switch. (Previously this ran inside the
      // translateService.use() callback — i.e. only after the i18n file loaded —
      // so dynamic/API content lagged a language behind and needed a 2nd click.)
      // Translations load in parallel; the translate pipe updates reactively.
      this.lang.set(lang);
      this.langService.setLang(lang);
      this.translateService.use(lang).subscribe();
    });

    this.router.events
      .pipe(filter((e) => e instanceof NavigationEnd))
      .subscribe((e: NavigationEnd) =>
        this.currentUrl.set(e.urlAfterRedirects),
      );

    this.currentUrl.set(this.router.url);
  }
}
