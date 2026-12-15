/** @format */

import { ApplicationConfig, importProvidersFrom } from "@angular/core";
import {
  provideRouter,
  withComponentInputBinding,
  withRouterConfig,
  withPreloading,
  withInMemoryScrolling,
} from "@angular/router";
import { provideHttpClient, withInterceptors } from "@angular/common/http";
import { provideAnimations } from "@angular/platform-browser/animations";
import { TranslateModule, TranslateLoader } from "@ngx-translate/core";

import { routes } from "./app.routes";
import { IdlePreloadingStrategy } from "./core/idle-preloading.strategy";
import { csrfInterceptor } from "./core/interceptors/csrf.interceptor";
import { authInterceptor } from "./core/interceptors/auth.interceptor";
import { langInterceptor } from "./core/interceptors/lang.interceptor";
import { RemoteTranslateLoader } from "./core/loaders/remote-translate.loader";
import { previewInterceptor } from "./core/interceptors/preview.interceptor";

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(
      routes,
      withComponentInputBinding(),
      withRouterConfig({ paramsInheritanceStrategy: "always" }),
      // Other pages' code is fetched once the opened page is loaded and idle.
      withPreloading(IdlePreloadingStrategy),
      withInMemoryScrolling({ scrollPositionRestoration: "top" }),
    ),
    provideHttpClient(
      withInterceptors([langInterceptor, csrfInterceptor, authInterceptor, previewInterceptor]),
    ),
    provideAnimations(),
    importProvidersFrom(
      TranslateModule.forRoot({
        defaultLanguage: "ar",
        loader: {
          provide: TranslateLoader,
          useClass: RemoteTranslateLoader,
        },
      }),
    ),
  ],
};
