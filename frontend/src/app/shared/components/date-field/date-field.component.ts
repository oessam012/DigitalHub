import { Component, computed, input, output } from '@angular/core';
import { MatDatepicker, MatDatepickerInput, MatDatepickerToggle } from '@angular/material/datepicker';
import { MatFormField, MatLabel, MatSuffix } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';

import { parseDate, toDateString } from '../../../core/utils/date-time';

@Component({
  selector: 'app-date-field',
  imports: [MatDatepicker, MatDatepickerInput, MatDatepickerToggle, MatFormField, MatInput, MatLabel, MatSuffix],
  templateUrl: './date-field.component.html',
  styleUrl: './date-field.component.css',
})
export class DateFieldComponent {
  readonly label = input('Date');
  readonly value = input.required<string>();
  readonly min = input<string>();
  readonly valueChange = output<string>();

  protected readonly date = computed(() => (this.value() ? parseDate(this.value()) : null));
  protected readonly minDate = computed(() => (this.min() ? parseDate(this.min()!) : null));

  protected select(date: Date | null): void {
    this.valueChange.emit(date ? toDateString(date) : '');
  }
}
