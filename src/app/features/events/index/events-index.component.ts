/** @format */

import { Component, inject, signal, effect } from '@angular/core';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { LoaderService } from '../../../core/services/loader.service';
import { NavbarApiService, NavSubItem } from '../../../core/services/navbar-api.service';
import { BreadcrumbComponent } from '../../../shared/components/breadcrumb/breadcrumb.component';
import { SectionHubComponent, HubCard } from '../../../shared/components/section-hub/section-hub.component';
import { LangService } from '../../../core/services/lang.service';

/**
 * Events hub — first card is the static "All Events" entry that goes to
 * /events/all, followed by up to 5 dynamic category cards from the API.
 * Total: 6 cards, matching the legacy project's events landing page.
 */
@Component({
  selector: 'app-events-index',
  standalone: true,
  imports: [TranslatePipe, BreadcrumbComponent, SectionHubComponent],
  template: `
    <app-breadcrumb
      [items]="[
        { label: ('navbar.home' | translate), route: ['/', lang] },
        { label: ('events.title' | translate) }
      ]"
      [pageTitle]="'events.title' | translate"
    />

    <section class="InnerContent">
      <div class="RCRCcontainer" style="flex-direction:column">
        <app-section-hub [cards]="cards()" [loading]="loading()" />
      </div>
    </section>
  `,
})
export class EventsIndexComponent {
  private navbarApi     = inject(NavbarApiService);
  private loaderService = inject(LoaderService);
  private translate     = inject(TranslateService);

  private langService = inject(LangService);
  get lang(): string { return this.langService.lang(); }

  cards   = signal<HubCard[]>([]);
  loading = signal(true);

  constructor() {
    effect((onCleanup) => {
      const lang = this.langService.lang();
      this.loading.set(true);
      this.loaderService.show();

      // Always-present "All Events" card prepended ahead of API categories
      const allCard: HubCard = {
        label: this.translate.instant('events.all'),
        route: ['/', lang, 'events', 'all'],
      };
      this.cards.set([allCard]);

      const sub = this.navbarApi.getNavSections(lang).subscribe({
        next: (sections) => {
          const apiCards = (sections.events ?? []).map((c) => this.toCard(c));
          this.cards.set([allCard, ...apiCards]);
          this.loading.set(false);
          this.loaderService.hide();
        },
        error: () => {
          this.loading.set(false);
          this.loaderService.hide();
        },
      });
      onCleanup(() => sub.unsubscribe());
    });
  }

  private toCard(c: NavSubItem): HubCard {
    return {
      label: c.label,
      route: ['/', this.lang, ...c.route.split('/')],
      queryParams: c.queryParams,
    };
  }
}
