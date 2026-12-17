import { Component, computed, effect, input, output } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatOption } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelect } from '@angular/material/select';

import { BookingFilters } from '../../../core/models/booking.model';
import { Room } from '../../../core/models/room.model';
import { parseDate, toDateString } from '../../../core/utils/date-time';
import { datePresets } from '../schedule-filters';

const ALL_ROOMS = 'all';

@Component({
  selector: 'app-schedule-filter-bar',
  imports: [MatButtonToggleModule, MatDatepickerModule, MatFormFieldModule, MatOption, MatSelect, ReactiveFormsModule],
  templateUrl: './schedule-filter-bar.component.html',
  styleUrl: './schedule-filter-bar.component.css',
})
export class ScheduleFilterBarComponent {
  readonly filters = input.required<BookingFilters>();
  readonly rooms = input.required<Room[]>();
  readonly datesChange = output<{ from: string; to: string }>();
  readonly roomChange = output<number | null>();

  protected readonly allRooms = ALL_ROOMS;
  protected readonly presets = datePresets();
  protected readonly activePreset = computed(() => {
    const { from, to } = this.filters();
    return this.presets.find((preset) => preset.from === from && preset.to === to)?.label ?? null;
  });

  protected readonly range = new FormGroup({
    from: new FormControl<Date | null>(null),
    to: new FormControl<Date | null>(null),
  });

  constructor() {
    effect(() => {
      const { from, to } = this.filters();
      this.range.setValue({ from: parseDate(from), to: parseDate(to) });
    });
  }

  protected applyRange(): void {
    const { from, to } = this.range.value;
    if (this.range.invalid || !from) return;

    const dates = { from: toDateString(from), to: toDateString(to ?? from) };
    if (dates.from !== this.filters().from || dates.to !== this.filters().to) {
      this.datesChange.emit(dates);
    }
  }

  protected selectRoom(value: number | typeof ALL_ROOMS): void {
    this.roomChange.emit(value === ALL_ROOMS ? null : value);
  }
}
