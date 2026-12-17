import { Injectable, computed, effect, inject } from '@angular/core';
import { rxResource, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Params, Router } from '@angular/router';

import { Booking, BookingFilters } from '../../core/models/booking.model';
import { BookingService } from '../../core/services/booking.service';
import { RoomService } from '../../core/services/room.service';
import { toErrorMessage } from '../../core/utils/api-error';
import { dateOf, formatDay } from '../../core/utils/date-time';
import { readFilters } from './schedule-filters';

interface DayBookings {
  date: string;
  label: string;
  bookings: Booking[];
}

@Injectable()
export class ScheduleService {
  private readonly bookingService = inject(BookingService);
  private readonly roomService = inject(RoomService);
  private readonly router = inject(Router);
  private readonly queryParams = toSignal(inject(ActivatedRoute).queryParamMap, { requireSync: true });

  readonly filters = computed<BookingFilters>(() => readFilters(this.queryParams()));

  private readonly roomList = rxResource({ stream: () => this.roomService.getRooms(), defaultValue: [] });
  private readonly bookingPage = rxResource({
    params: () => this.filters(),
    stream: ({ params }) => this.bookingService.getPage(params),
  });

  readonly rooms = computed(() => (this.roomList.hasValue() ? this.roomList.value() : []));
  readonly loading = this.bookingPage.isLoading;
  readonly error = computed(() => {
    const error = this.bookingPage.error() ?? this.roomList.error();
    return error ? toErrorMessage(error, "Couldn't load the schedule.") : null;
  });
  readonly page = computed(() => (this.bookingPage.hasValue() ? this.bookingPage.value() : null));
  readonly days = computed(() => groupByDay(this.page()?.items ?? []));

  constructor() {
    effect(() => this.leaveEmptyLastPage());
  }

  showDates(from: string, to: string): void {
    this.updateUrl({ from, to, page: null });
  }

  showRoom(roomId: number | null): void {
    this.updateUrl({ room: roomId, page: null });
  }

  showPage(page: number, pageSize: number): void {
    this.updateUrl({ page, size: pageSize });
  }

  reload(): void {
    this.bookingPage.reload();
    if (this.roomList.error()) {
      this.roomList.reload();
    }
  }

  private leaveEmptyLastPage(): void {
    const page = this.page();
    if (page && page.items.length === 0 && page.totalCount > 0) {
      this.updateUrl({ page: Math.ceil(page.totalCount / page.pageSize) }, true);
    }
  }

  private updateUrl(queryParams: Params, replaceUrl = false): void {
    this.router.navigate([], { queryParams, queryParamsHandling: 'merge', replaceUrl });
  }
}

function groupByDay(bookings: Booking[]): DayBookings[] {
  const days = new Map<string, Booking[]>();
  for (const booking of bookings) {
    const date = dateOf(booking.startTime);
    days.set(date, [...(days.get(date) ?? []), booking]);
  }
  return [...days].map(([date, bookings]) => ({ date, label: formatDay(date), bookings }));
}
