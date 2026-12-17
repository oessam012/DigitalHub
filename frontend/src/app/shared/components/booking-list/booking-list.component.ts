import { Component, computed, inject, input, output } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { RouterLink } from '@angular/router';

import { Booking } from '../../../core/models/booking.model';
import { Room } from '../../../core/models/room.model';
import { dateOf, isInPast, timeOf } from '../../../core/utils/date-time';
import { BookingCancellationService } from '../../services/booking-cancellation.service';

@Component({
  selector: 'app-booking-list',
  imports: [MatButton, RouterLink],
  providers: [BookingCancellationService],
  templateUrl: './booking-list.component.html',
  styleUrl: './booking-list.component.css',
})
export class BookingListComponent {
  private readonly cancellation = inject(BookingCancellationService);

  readonly bookings = input.required<Booking[]>();
  readonly rooms = input<Room[]>([]);
  readonly changed = output<void>();

  protected readonly cancellingId = this.cancellation.cancellingId;
  protected readonly roomNames = computed(() => new Map(this.rooms().map((room) => [room.id, room.name])));

  protected readonly timeOf = timeOf;
  protected readonly dateOf = dateOf;
  protected readonly isInPast = isInPast;

  protected cancel(booking: Booking): void {
    this.cancellation.cancel(booking).subscribe(() => this.changed.emit());
  }
}
