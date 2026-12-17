import { Component, computed, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';

import { RoomService } from '../../../core/services/room.service';
import { toErrorMessage } from '../../../core/utils/api-error';
import { today } from '../../../core/utils/date-time';
import { LoadStateComponent } from '../../../shared/components/load-state/load-state.component';
import { RoomCardComponent } from '../../../shared/components/room-card/room-card.component';

@Component({
  selector: 'app-rooms-page',
  imports: [LoadStateComponent, RoomCardComponent],
  templateUrl: './rooms-page.component.html',
})
export class RoomsPageComponent {
  private readonly roomService = inject(RoomService);

  protected readonly rooms = rxResource({ stream: () => this.roomService.getRooms() });
  protected readonly error = computed(() => {
    const error = this.rooms.error();
    return error ? toErrorMessage(error, "Couldn't load the rooms.") : null;
  });
  protected readonly scheduleParams = { date: today() };
}
