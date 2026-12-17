import { Component, computed, inject } from '@angular/core';
import { MatIconButton } from '@angular/material/button';
import { MatOption } from '@angular/material/core';
import { MatFormField, MatLabel } from '@angular/material/form-field';
import { MatSelect } from '@angular/material/select';
import { RouterLink } from '@angular/router';

import { formatDay } from '../../../core/utils/date-time';
import { BookingListComponent } from '../../../shared/components/booking-list/booking-list.component';
import { DateFieldComponent } from '../../../shared/components/date-field/date-field.component';
import { IconComponent } from '../../../shared/components/icon/icon.component';
import { LoadStateComponent } from '../../../shared/components/load-state/load-state.component';
import { FORM_PROVIDERS } from '../../../shared/form.providers';
import { BookingFormComponent } from '../booking-form/booking-form.component';
import { DayTimelineComponent } from '../day-timeline/day-timeline.component';
import { RoomScheduleService } from '../room-schedule.service';

@Component({
  selector: 'app-room-schedule-page',
  imports: [
    BookingFormComponent,
    BookingListComponent,
    DateFieldComponent,
    DayTimelineComponent,
    IconComponent,
    LoadStateComponent,
    MatFormField,
    MatIconButton,
    MatLabel,
    MatOption,
    MatSelect,
    RouterLink,
  ],
  providers: [RoomScheduleService, FORM_PROVIDERS],
  templateUrl: './room-schedule-page.component.html',
  styleUrl: './room-schedule-page.component.css',
})
export class RoomSchedulePageComponent {
  protected readonly schedule = inject(RoomScheduleService);
  protected readonly dayLabel = computed(() => formatDay(this.schedule.date()));
}
