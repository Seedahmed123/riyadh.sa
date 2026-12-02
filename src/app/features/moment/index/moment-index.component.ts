/** @format */

import { Component, inject, signal, effect } from '@angular/core';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { BreadcrumbComponent } from '../../../shared/components/breadcrumb/breadcrumb.component';
import { SectionHubComponent, HubCard } from '../../../shared/components/section-hub/section-hub.component';
import { LangService } from '../../../core/services/lang.service';

@Component({
  selector: 'app-moment-index',
  standalone: true,
  imports: [TranslatePipe, BreadcrumbComponent, SectionHubComponent],
  template: `
    <app-breadcrumb
      [items]="[
        { label: ('navbar.home' | translate), route: ['/', lang] },
        { label: ('moment.title' | translate) }
      ]"
      [pageTitle]="'moment.title' | translate"
    />

    <section class="InnerContent">
      <div class="RCRCcontainer" style="flex-direction:column">
        <app-section-hub [cards]="cards()" />
      </div>
    </section>
  `,
})
export class MomentIndexComponent {
  private translate = inject(TranslateService);

  private langService = inject(LangService);
  get lang(): string { return this.langService.lang(); }

  cards = signal<HubCard[]>([]);

  constructor() {
    effect(() => {
      const lang = this.langService.lang();
      this.cards.set([
        {
          label: this.translate.instant('moment.projects'),
          route: ['/', lang, 'moment', 'projects'],
        },
        {
          label: this.translate.instant('moment.panoramic'),
          route: ['/', lang, 'moment', 'panoramic'],
        },
        {
          label: this.translate.instant('moment.services'),
          route: ['/', lang, 'moment', 'services'],
        },
      ]);
    });
  }
}
