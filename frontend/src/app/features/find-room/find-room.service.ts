import { Injectable, computed, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';

import { RoomSearch } from '../../core/models/room.model';
import { RoomService } from '../../core/services/room.service';
import { toErrorMessage } from '../../core/utils/api-error';

@Injectable()
export class FindRoomService {
  private readonly roomService = inject(RoomService);

  private readonly criteria = signal<RoomSearch | undefined>(undefined);
  private readonly available = rxResource({
    params: () => this.criteria(),
    stream: ({ params }) => this.roomService.findAvailable(params),
  });

  readonly loading = this.available.isLoading;
  readonly rooms = computed(() => (this.available.hasValue() ? this.available.value() : null));
  readonly error = computed(() => {
    const error = this.available.error();
    return error ? toErrorMessage(error, "Couldn't search for rooms.") : null;
  });

  readonly slot = computed(() => {
    const criteria = this.criteria();
    return criteria && { date: criteria.date, start: criteria.startTime, end: criteria.endTime };
  });

  search(criteria: RoomSearch): void {
    this.criteria.set(criteria);
  }
}
