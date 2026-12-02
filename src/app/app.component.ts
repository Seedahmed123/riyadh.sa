import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';

import { LoaderService } from './core/services/loader.service';
import { LoaderComponent } from './shared/components/loader/loader.component';
import { CookieConsentComponent } from './shared/components/cookie-consent/cookie-consent.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, LoaderComponent, CookieConsentComponent],
  templateUrl: './app.component.html',
})
export class AppComponent {
  protected readonly loaderService = inject(LoaderService);

  constructor() {
    const translate = inject(TranslateService);
    translate.addLangs(['ar', 'en']);
    translate.setDefaultLang('ar');
    translate.use('ar');
    // Language switching is handled by RootLayoutComponent which reads
    // the :lang route param via paramMap and calls translateService.use().
  }
}
