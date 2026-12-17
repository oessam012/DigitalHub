import { Component, computed, input, output } from '@angular/core';

import { Booking } from '../../../core/models/booking.model';
import { timeOf, toMinutes, toTime } from '../../../core/utils/date-time';
import { BOOKING_RULES } from '../../../shared/utils/booking-rules';
import { freeGaps, TimeSlot } from '../../../shared/utils/time-slots';

const OPENING = toMinutes(BOOKING_RULES.openingTime);
const CLOSING = toMinutes(BOOKING_RULES.closingTime);

function position(start: string, end: string): { left: number; width: number } {
  const perMinute = 100 / (CLOSING - OPENING);
  return { left: (toMinutes(start) - OPENING) * perMinute, width: (toMinutes(end) - toMinutes(start)) * perMinute };
}

@Component({
  selector: 'app-day-timeline',
  templateUrl: './day-timeline.component.html',
  styleUrl: './day-timeline.component.css',
})
export class DayTimelineComponent {
  readonly date = input.required<string>();
  readonly bookings = input.required<Booking[]>();
  readonly picked = output<TimeSlot>();

  protected readonly gaps = computed(() =>
    freeGaps(this.date(), this.bookings()).map((gap) => ({ ...gap, ...position(gap.start, gap.end) })),
  );

  protected readonly booked = computed(() =>
    this.bookings().map((booking) => {
      const start = timeOf(booking.startTime);
      const end = timeOf(booking.endTime);
      return { id: booking.id, label: `${start} – ${end} ${booking.title}`, ...position(start, end) };
    }),
  );

  protected readonly hours = [8, 10, 12, 14, 16, 18, 20].map((hour) => {
    const label = toTime(hour * 60);
    return { label, left: position(BOOKING_RULES.openingTime, label).width };
  });
}
