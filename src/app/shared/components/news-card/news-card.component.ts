/** @format */

import { Component, Input, Output, EventEmitter } from "@angular/core";
import { RouterLink } from "@angular/router";
import { TranslatePipe } from "@ngx-translate/core";
import { CardComponent, CardVariant } from "../card/card.component";
import { HugeiconsIconComponent, Calendar03Icon } from "../../icons";

@Component({
  selector: "app-news-card",
  standalone: true,
  imports: [CardComponent, RouterLink, TranslatePipe, HugeiconsIconComponent],
  template: `
    <app-card [variant]="variant" [disabled]="disabled" [minHeight]="minHeight">
      @if (showImage) {
        <div class="News-IMG">
          <div class="News-IMG-c">
            <img [src]="imageUrl" [alt]="imageAlt || title" loading="lazy" />
          </div>
        </div>
      }
      <!-- <div class="flex-fill"> -->
      <div class="News-title-wrap">
        <!-- @if (tag) {
      <div class="RcrcGreenTags">{{ tag }}</div>
    } -->
        <h3 class="News-title">{{ title }}</h3>
        @if (description) {
          <p class="News-Desc">{{ description }}</p>
        }
      </div>
      @if (date) {
        <div class="News-Date">
          <div class="NewsInner InnerNews-Date">
            <hugeicons-icon [icon]="Calendar03Icon" [size]="16" />
            <span>{{ date }}</span>
          </div>
        </div>
      }
      @if (showAction) {
        @if (actionRoute.length) {
          <a
            class="RCRC_primaryBTN"
            [routerLink]="actionRoute"
            [state]="linkState ?? undefined"
            (click)="actionClick.emit()"
          >
            <span>{{ actionLabel | translate }}</span>
          </a>
        } @else {
          <button
            class="RCRC_primaryBTN"
            type="button"
            (click)="actionClick.emit()"
          >
            <span>{{ actionLabel | translate }}</span>
          </button>
        }
      }
    </app-card>
  `,
  styles: [`
    :host      { display: block; height: 100%; }
    app-card   { display: block; height: 100%; }

    .News-IMG-c      { aspect-ratio: 16 / 9; border-radius: 8px; overflow: hidden; }
    .News-IMG-c img  { width: 100%; height: 100%; object-fit: cover; display: block; }

    .News-title-wrap { flex: 1 1 auto; }

    .News-title,
    .News-Desc {
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
  `],
})
export class NewsCardComponent {
  readonly Calendar03Icon = Calendar03Icon;

  @Input() title = "";
  @Input() description = "";
  @Input() imageUrl = "assets/images/default-img.png";
  @Input() imageAlt = "";
  /** Toggle the card image on/off (e.g. station cards render without an image). */
  @Input() showImage = true;
  /** Optional fixed card height — passed through to the base card. */
  @Input() minHeight: string | null = null;
  @Input() date = "";
  @Input() tag = "";
  @Input() actionLabel = "talk.readMore";
  /** Toggle the CTA button/link on or off. */
  @Input() showAction = true;
  @Input() actionRoute: any[] = [];
  /** Optional router navigation state passed on the action link — used to carry
   *  the breadcrumb trail (e.g. the originating list crumb) to the detail page. */
  @Input() linkState: Record<string, unknown> | null = null;
  @Input() variant: CardVariant = "default";
  @Input() disabled = false;

  @Output() actionClick = new EventEmitter<void>();
}
