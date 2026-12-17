import { Component, input } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { Params, RouterLink } from '@angular/router';

import { Room } from '../../../core/models/room.model';
import { IconComponent } from '../icon/icon.component';

@Component({
  selector: 'app-room-card',
  imports: [IconComponent, MatButton, RouterLink],
  templateUrl: './room-card.component.html',
  styleUrl: './room-card.component.css',
  host: { class: 'card' },
})
export class RoomCardComponent {
  readonly room = input.required<Room>();
  readonly actionLabel = input.required<string>();
  readonly params = input<Params>({});
}
