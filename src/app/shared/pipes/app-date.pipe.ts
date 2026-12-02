import { inject, Pipe, PipeTransform } from '@angular/core';
import { LangService } from '../../core/services/lang.service';

/**
 * AppDatePipe
 *
 * Formats a date according to the active language:
 *   - Arabic  → Hijri (Umm al-Qura calendar), Arabic-Indic numerals
 *   - English → Gregorian, Latin numerals
 *
 * Accepted input:
 *   - number (Unix seconds < 1e10, or Unix milliseconds ≥ 1e10)
 *   - string  (ISO-8601 or any value parseable by `new Date()`)
 *   - Date object
 *   - null / undefined  → empty string
 *
 * Format argument:
 *   'short'  → abbreviated month name, e.g. "١٥ رجب ١٤٤٦" / "15 Apr 2025"
 *   'long'   → full month name + day + year (default)
 *              e.g. "١٥ ربيع الثاني ١٤٤٦ هـ" / "15 April 2025"
 *   'full'   → weekday + full month name + day + year
 *              e.g. "الثلاثاء، ١٥ ربيع الثاني ١٤٤٦ هـ" / "Tuesday, 15 April 2025"
 *
 * Usage in templates:
 *   {{ someTimestamp  | appDate }}
 *   {{ someTimestamp  | appDate:'short' }}
 *   {{ someTimestamp  | appDate:'full' }}
 *   {{ someDateString | appDate:'long' }}
 */
@Pipe({ name: 'appDate', standalone: true, pure: false })
export class AppDatePipe implements PipeTransform {
  private langService = inject(LangService);

  transform(
    value: number | string | Date | null | undefined,
    format: 'short' | 'long' | 'full' | 'both' = 'long'
  ): string {
    if (value == null || value === '') return '';

    const date = this.toDate(value);
    if (!date || isNaN(date.getTime())) return '';

    const lang = this.langService.lang();

    // 'both' → "Hijri - Gregorian", both rendered in the active language
    if (format === 'both') {
      return `${this.calendar(date, lang, 'hijri')} - ${this.calendar(
        date,
        lang,
        'gregory'
      )}`;
    }

    return lang === 'ar'
      ? this.formatHijri(date, format)
      : this.formatGregorian(date, format);
  }

  /* ── Helpers ───────────────────────────────────────────────────────── */

  /** Format a date in a single calendar, localised to the active language. */
  private calendar(date: Date, lang: string, cal: 'hijri' | 'gregory'): string {
    const opts: Intl.DateTimeFormatOptions = {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    };
    const locale =
      cal === 'hijri'
        ? lang === 'ar'
          ? 'ar-SA-u-ca-islamic-umalqura-nu-arab'
          : 'en-GB-u-ca-islamic-umalqura'
        : lang === 'ar'
          ? 'ar-u-ca-gregory-nu-arab'
          : 'en-GB';
    try {
      return new Intl.DateTimeFormat(locale, opts).format(date);
    } catch {
      return new Intl.DateTimeFormat(
        lang === 'ar' ? 'ar' : 'en-GB',
        opts
      ).format(date);
    }
  }

  private toDate(value: number | string | Date): Date {
    if (value instanceof Date) return value;

    if (typeof value === 'number') {
      // Seconds  → multiply × 1000   (Unix seconds are always < 1e10 for dates up to ~2286)
      // Milliseconds → use as-is    (current ms timestamps are ~1.748e12, well above 1e10)
      return new Date(value < 1e10 ? value * 1000 : value);
    }

    // String: first try as a recognised date format (ISO-8601, RFC 2822, etc.)
    const asDate = new Date(value);
    if (!isNaN(asDate.getTime())) return asDate;

    // String that is a raw numeric timestamp (e.g. "1748000000" or "1748000000000")
    // Apply the same seconds/ms threshold — never blindly multiply an ms string by 1000.
    const asNum = Number(value);
    if (!isNaN(asNum)) {
      return new Date(asNum < 1e10 ? asNum * 1000 : asNum);
    }

    return new Date(NaN);
  }

  private formatHijri(date: Date, format: 'short' | 'long' | 'full'): string {
    const locale = 'ar-SA-u-ca-islamic-umalqura-nu-arab';

    const options: Intl.DateTimeFormatOptions =
      format === 'short'
        ? { day: 'numeric', month: 'short', year: 'numeric' }
        : format === 'full'
          ? {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            }
          : { day: 'numeric', month: 'long', year: 'numeric' };

    try {
      return new Intl.DateTimeFormat(locale, options).format(date);
    } catch {
      // Fallback: Gregorian in Arabic if calendar extension unsupported
      return new Intl.DateTimeFormat('ar-SA', options).format(date);
    }
  }

  private formatGregorian(
    date: Date,
    format: 'short' | 'long' | 'full'
  ): string {
    const options: Intl.DateTimeFormatOptions =
      format === 'short'
        ? { day: 'numeric', month: 'short', year: 'numeric' }
        : format === 'full'
          ? {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            }
          : { day: 'numeric', month: 'long', year: 'numeric' };

    return new Intl.DateTimeFormat('en-GB', options).format(date);
  }
}
