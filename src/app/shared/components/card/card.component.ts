/** @format */

import { Component, Input, Output, EventEmitter } from "@angular/core";
import {
  HugeiconsIconComponent,
  ArrowUp01Icon,
  ArrowDown01Icon,
} from "../../icons";

export type CardVariant = "default" | "shadow" | "stroke";
export type CardType = "default" | "expandable" | "selectable";

@Component({
  selector: "app-card",
  standalone: true,
  imports: [HugeiconsIconComponent],
  template: `
    <div
      [class]="hostClass"
      [style.minHeight]="minHeight"
      [attr.aria-disabled]="disabled || null"
    >
      @if (type === "selectable") {
        <div class="rcrc-card__select">
          <input
            type="checkbox"
            class="rcrc-card__checkbox"
            [checked]="selected"
            [disabled]="disabled"
            (change)="toggleSelect()"
            aria-label="تحديد البطاقة"
          />
        </div>
      }
      @if (type === "expandable") {
        <div class="rcrc-card__expand-header">
          <button
            type="button"
            class="rcrc-card__expand-btn"
            (click)="toggleExpand()"
            [attr.aria-expanded]="expanded"
            aria-label="توسيع البطاقة"
          >
            <hugeicons-icon
              [icon]="expanded ? ArrowUp01Icon : ArrowDown01Icon"
              [size]="18"
            />
          </button>
        </div>
      }
      <div
        class="rcrc-card__body"
        [class.rcrc-card__body--collapsed]="type === 'expandable' && !expanded"
      >
        <ng-content />
      </div>
    </div>
  `,
})
export class CardComponent {
  readonly ArrowUp01Icon = ArrowUp01Icon;
  readonly ArrowDown01Icon = ArrowDown01Icon;

  @Input() variant: CardVariant = "default";
  @Input() type: CardType = "default";
  /** Optional fixed card height (any CSS length, e.g. "100%" or "220px"). */
  @Input() minHeight: string | null = null;
  @Input() disabled = false;
  @Input() selected = false;
  @Output() selectedChange = new EventEmitter<boolean>();
  @Input() expanded = true;
  @Output() expandedChange = new EventEmitter<boolean>();

  get hostClass(): string {
    return [
      "rcrc-card",
      `rcrc-card--${this.variant}`,
      this.disabled ? "rcrc-card--disabled" : "",
      this.type === "selectable" && this.selected ? "rcrc-card--selected" : "",
    ]
      .filter(Boolean)
      .join(" ");
  }

  toggleExpand(): void {
    this.expanded = !this.expanded;
    this.expandedChange.emit(this.expanded);
  }

  toggleSelect(): void {
    this.selected = !this.selected;
    this.selectedChange.emit(this.selected);
  }
}
