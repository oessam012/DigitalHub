import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButton } from '@angular/material/button';
import { MatError, MatFormField, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';

import { formatDay, today } from '../../../core/utils/date-time';
import { DateFieldComponent } from '../../../shared/components/date-field/date-field.component';
import { RoomCardComponent } from '../../../shared/components/room-card/room-card.component';
import { TimeSlotFieldsComponent } from '../../../shared/components/time-slot-fields/time-slot-fields.component';
import { FORM_PROVIDERS } from '../../../shared/form.providers';
import { bookingSlotValidator, slotErrorMessage } from '../../../shared/utils/booking-rules';
import { FindRoomService } from '../find-room.service';

@Component({
  selector: 'app-find-room-page',
  imports: [
    DateFieldComponent,
    MatButton,
    MatError,
    MatFormField,
    MatInput,
    MatLabel,
    ReactiveFormsModule,
    RoomCardComponent,
    TimeSlotFieldsComponent,
  ],
  providers: [FindRoomService, FORM_PROVIDERS],
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './find-room-page.component.html',
  styleUrl: './find-room-page.component.css',
})
export class FindRoomPageComponent {
  private readonly findRoom = inject(FindRoomService);

  protected readonly rooms = this.findRoom.rooms;
  protected readonly slot = this.findRoom.slot;
  protected readonly loading = this.findRoom.loading;
  protected readonly error = this.findRoom.error;

  protected readonly today = today();
  protected readonly formatDay = formatDay;

  protected readonly form = inject(NonNullableFormBuilder).group(
    {
      date: [today(), Validators.required],
      startTime: ['', Validators.required],
      endTime: ['', Validators.required],
      minCapacity: [1, [Validators.required, Validators.min(1)]],
    },
    { validators: bookingSlotValidator((group) => group.get('date')?.value ?? today()) },
  );

  protected get formError(): string | null {
    return this.form.controls.date.invalid ? 'Choose a date, as dd/mm/yyyy.' : slotErrorMessage(this.form.errors);
  }

  protected search(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.findRoom.search(this.form.getRawValue());
  }
}
