/** @format */

import { Injectable, signal } from "@angular/core";

/** Optional (toggleable) cookie categories. `necessary` is always on. */
export type CookieCategory = "performance" | "functional" | "targeting";

export interface CookiePrefs {
  necessary: true;
  performance: boolean;
  functional: boolean;
  targeting: boolean;
}

type BannerView = "consent" | "manage" | "thanks";

const STORAGE_KEY = "rcrc-cookie-consent";

/**
 * Holds the cookie-consent state and persists the user's choices.
 *
 * Flow: first visit (no stored choice) opens the compact "consent" banner
 * (accept / reject / manage). "manage" exposes the per-category toggles, and
 * any choice lands on the "thanks" view. Once a choice exists the banner stays
 * hidden until `open()` is called again (e.g. a "cookie settings" link).
 */
@Injectable({ providedIn: "root" })
export class CookieConsentService {
  /** Whether the banner is on screen. */
  readonly visible = signal(false);
  /** Which panel is shown. */
  readonly view = signal<BannerView>("consent");

  /** Current toggle state. Optional categories default to ON (opt-out). */
  readonly prefs = signal<CookiePrefs>({
    necessary: true,
    performance: true,
    functional: true,
    targeting: true,
  });

  constructor() {
    const saved = this.read();
    if (saved) {
      this.prefs.set(saved);
    } else {
      this.view.set("consent");
      this.visible.set(true);
    }
  }

  /** Open the compact consent banner (re-consent entry point). */
  open(): void {
    this.view.set("consent");
    this.visible.set(true);
  }

  /** Switch to the detailed manage panel. */
  openManage(): void {
    this.view.set("manage");
  }

  /** Consent banner "Accept": accept every category, persist, and close. */
  acceptAll(): void {
    const accepted: CookiePrefs = {
      necessary: true,
      performance: true,
      functional: true,
      targeting: true,
    };
    this.prefs.set(accepted);
    this.persist(accepted);
    this.close();
  }

  /** Consent banner "Reject": reject all optional categories, persist, close. */
  declineAll(): void {
    const rejected: CookiePrefs = {
      necessary: true,
      performance: false,
      functional: false,
      targeting: false,
    };
    this.prefs.set(rejected);
    this.persist(rejected);
    this.close();
  }

  /** Flip a single optional category. */
  toggle(key: CookieCategory): void {
    this.prefs.update((p) => ({ ...p, [key]: !p[key] }));
  }

  /** Persist the current toggle selection and show the thank-you view. */
  confirm(): void {
    this.persist(this.prefs());
    this.view.set("thanks");
  }

  /** Reject every optional category, persist, then show the thank-you view. */
  rejectAll(): void {
    const rejected: CookiePrefs = {
      necessary: true,
      performance: false,
      functional: false,
      targeting: false,
    };
    this.prefs.set(rejected);
    this.persist(rejected);
    this.view.set("thanks");
  }

  /** Go back from the thank-you view to the compact consent banner. */
  undo(): void {
    this.view.set("consent");
  }

  /** Dismiss the banner for this session. */
  close(): void {
    this.visible.set(false);
  }

  private persist(prefs: CookiePrefs): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      /* storage unavailable (private mode) — choice just isn't remembered */
    }
  }

  private read(): CookiePrefs | null {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const p = JSON.parse(raw);
      return {
        necessary: true,
        performance: !!p.performance,
        functional: !!p.functional,
        targeting: !!p.targeting,
      };
    } catch {
      return null;
    }
  }
}
