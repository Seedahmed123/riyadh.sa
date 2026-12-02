/** @format */

import { Component, Input, inject, signal, computed } from "@angular/core";
import { TranslatePipe } from "@ngx-translate/core";
import { LangService } from "../../../core/services/lang.service";

/**
 * Last-updated stamp.
 * Renders e.g. "تاريخ آخر تعديل: 04/12/2020 - 4:13 م بتوقيت السعودية" (ar)
 * or "Last Modified Date: 04/12/2020 - 4:13 PM Saudi Arabia Time" (en).
 *
 * The time is always shown in Saudi Arabia time (Asia/Riyadh). Defaults to the
 * current date/time; pass a `date` to override it.
 */
@Component({
  selector: "app-last-updated",
  standalone: true,
  imports: [TranslatePipe],
  styles: [
    `
      :host {
        display: block;
      }
      .last-updated {
        margin: 0;
        font-family: var(--IBMPlexSansAR-R);
        font-size: var(--Text-smF, 14px);
        color: var(--text-default, #161616);
        direction: rtl;
      }
    `,
  ],
  template: `
    <div class="RCRCcontainer">
      <p class="last-updated">
        {{ "lastUpdated.label" | translate }}: {{ dateTime() }}
        {{ "lastUpdated.timezone" | translate }}
      </p>
    </div>
  `,
})
export class LastUpdatedComponent {
  private readonly defaultDate = new Date();
  private readonly _date = signal<Date | string | number>(this.defaultDate);

  /** Last-modified timestamp. Defaults to the current date/time. */
  @Input() set date(value: Date | string | number | null | undefined) {
    this._date.set(value ?? this.defaultDate);
  }

  private readonly langService = inject(LangService);

  /** Date + time + AM/PM, formatted in Saudi Arabia time for the current lang. */
  readonly dateTime = computed(() => {
    const lang = this.langService.lang();
    const d = new Date(this._date());
    if (isNaN(d.getTime())) return "";

    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Riyadh",
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    }).formatToParts(d);

    const get = (type: string) =>
      parts.find((p) => p.type === type)?.value ?? "";
    const period = get("dayPeriod").toUpperCase(); // AM / PM
    const ampm = lang === "ar" ? (period.includes("AM") ? "ص" : "م") : period;

    return `${get("day")}/${get("month")}/${get("year")} - ${get("hour")}:${get(
      "minute",
    )} ${ampm}`;
  });
}
