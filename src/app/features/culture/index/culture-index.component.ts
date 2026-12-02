/** @format */

import { Component, inject, signal, effect } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { LoaderService } from '../../../core/services/loader.service';
import { NavbarApiService, NavSubItem } from '../../../core/services/navbar-api.service';
import { BreadcrumbComponent } from '../../../shared/components/breadcrumb/breadcrumb.component';
import { SectionHubComponent, HubCard } from '../../../shared/components/section-hub/section-hub.component';
import { LangService } from '../../../core/services/lang.service';

@Component({
  selector: 'app-culture-index',
  standalone: true,
  imports: [TranslatePipe, BreadcrumbComponent, SectionHubComponent],
  template: `
    <app-breadcrumb
      [items]="[
        { label: ('navbar.home' | translate), route: ['/', lang] },
        { label: ('culture.title' | translate) }
      ]"
      [pageTitle]="'culture.title' | translate"
    />

    <section class="InnerContent">
      <div class="RCRCcontainer" style="flex-direction:column">
        <app-section-hub [cards]="cards()" [loading]="loading()" />
      </div>
    </section>
  `,
})
export class CultureIndexComponent {
  private navbarApi     = inject(NavbarApiService);
  private loaderService = inject(LoaderService);

  private langService = inject(LangService);
  get lang(): string { return this.langService.lang(); }

  cards   = signal<HubCard[]>([]);
  loading = signal(true);

  constructor() {
    effect((onCleanup) => {
      const lang = this.langService.lang();
      this.loading.set(true);
      this.loaderService.show();
      const sub = this.navbarApi.getNavSections(lang).subscribe({
        next: (sections) => {
          this.cards.set((sections.culture ?? []).map(c => this.toCard(c)));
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
