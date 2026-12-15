import { Injectable, inject } from '@angular/core';
import { Location } from '@angular/common';
import { PRIMARY_OUTLET, Router } from '@angular/router';

/**
 * An item's page address uses its readable link ("…/events/riyadh-season"), not its number
 * ("…/events/31773"). Lists build their links with `item.link || item.nid`; this covers the
 * other way a page is reached: an address that still carries the number (an old link, a
 * bookmark, a link typed by hand). Once the item is loaded, the number in the address bar is
 * replaced by the item's link — the page is not loaded again and no history entry is added.
 */
@Injectable({ providedIn: 'root' })
export class ItemLinkService {
  private readonly router = inject(Router);
  private readonly location = inject(Location);

  /**
   * @param openedWith what the page's address holds for the item (the route's id)
   * @param link the loaded item's readable link
   */
  show(openedWith: string | null | undefined, link: string | null | undefined): void {
    const id = (openedWith ?? '').trim();
    const readable = (link ?? '').trim();
    // Only a number is replaced, and only by something that is not a number itself.
    if (!/^\d+$/.test(id) || !readable || /^\d+$/.test(readable)) return;

    try {
      const tree = this.router.parseUrl(this.location.path(true));
      const segments = tree.root.children[PRIMARY_OUTLET]?.segments ?? [];
      for (let i = segments.length - 1; i >= 0; i--) {
        if (segments[i].path !== id) continue;
        segments[i].path = readable;
        // history.state is kept: the router and the pages read it.
        this.location.replaceState(this.router.serializeUrl(tree), '', history.state);
        return;
      }
    } catch {
      /* an address that cannot be read stays as it is */
    }
  }
}
