import { Component, inject } from '@angular/core';
import { MatPaginator } from '@angular/material/paginator';

import { BookingListComponent } from '../../../shared/components/booking-list/booking-list.component';
import { LoadStateComponent } from '../../../shared/components/load-state/load-state.component';
import { FORM_PROVIDERS } from '../../../shared/form.providers';
import { ScheduleFilterBarComponent } from '../schedule-filter-bar/schedule-filter-bar.component';
import { PAGE_SIZES } from '../schedule-filters';
import { ScheduleService } from '../schedule.service';

@Component({
  selector: 'app-schedule-page',
  imports: [BookingListComponent, LoadStateComponent, MatPaginator, ScheduleFilterBarComponent],
  providers: [ScheduleService, FORM_PROVIDERS],
  templateUrl: './schedule-page.component.html',
  styleUrl: './schedule-page.component.css',
})
export class SchedulePageComponent {
  protected readonly schedule = inject(ScheduleService);
  protected readonly pageSizes = PAGE_SIZES;
}
