import { Injectable, computed, inject, linkedSignal } from '@angular/core';
import { rxResource, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';

import { RoomService } from '../../core/services/room.service';
import { toErrorMessage } from '../../core/utils/api-error';
import { addDays, isValidDateString, today } from '../../core/utils/date-time';
import { TimeSlot, defaultEnd } from '../../shared/utils/time-slots';

@Injectable()
export class RoomScheduleService {
  private readonly roomService = inject(RoomService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly params = toSignal(this.route.paramMap, { requireSync: true });
  private readonly queryParams = toSignal(this.route.queryParamMap, { requireSync: true });

  readonly roomId = computed(() => Number(this.params().get('roomId')));
  readonly date = computed(() => {
    const date = this.queryParams().get('date');
    return isValidDateString(date) ? date : today();
  });

  private readonly start = computed(() => this.queryParams().get('start'));
  private readonly end = computed(() => this.queryParams().get('end'));
  private readonly pickedSlot = linkedSignal<TimeSlot | null>(() => {
    const start = this.start();
    const end = this.end();
    return start && end ? { start, end } : null;
  });
  readonly slot = this.pickedSlot.asReadonly();

  private readonly roomList = rxResource({ stream: () => this.roomService.getRooms(), defaultValue: [] });
  private readonly dayBookings = rxResource({
    params: () => ({ roomId: this.roomId(), date: this.date() }),
    stream: ({ params }) => this.roomService.getBookings(params.roomId, params.date),
  });

  readonly rooms = computed(() => (this.roomList.hasValue() ? this.roomList.value() : []));
  readonly room = computed(() => this.rooms().find((room) => room.id === this.roomId()));
  readonly bookings = computed(() => (this.dayBookings.hasValue() ? this.dayBookings.value() : null));
  readonly loading = this.dayBookings.isLoading;
  readonly error = computed(() => {
    const error = this.dayBookings.error() ?? this.roomList.error();
    return error ? toErrorMessage(error, "Couldn't load the bookings.") : null;
  });

  showRoom(roomId: number): void {
    this.router.navigate(['/rooms', roomId], { queryParams: { date: this.date() } });
  }

  showDate(date: string): void {
    if (isValidDateString(date)) {
      this.router.navigate([], { queryParams: { date } });
    }
  }

  moveDay(days: number): void {
    this.showDate(addDays(this.date(), days));
  }

  pickFreeTime({ start, end }: TimeSlot): void {
    this.pickedSlot.set({ start, end: defaultEnd(start, end) });
  }

  reload(): void {
    this.dayBookings.reload();
    if (this.roomList.error()) {
      this.roomList.reload();
    }
  }
}
