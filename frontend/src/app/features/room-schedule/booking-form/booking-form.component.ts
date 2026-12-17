import {
  ChangeDetectionStrategy,
  Component,
  effect,
  inject,
  input,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormGroupDirective, NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButton } from '@angular/material/button';
import { MatError, MatFormField, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { finalize } from 'rxjs';

import { Booking } from '../../../core/models/booking.model';
import { BookingService } from '../../../core/services/booking.service';
import { NotificationService } from '../../../core/services/notification.service';
import { isConflict, toErrorMessage } from '../../../core/utils/api-error';
import { formatDay, timeOf } from '../../../core/utils/date-time';
import { TimeSlotFieldsComponent } from '../../../shared/components/time-slot-fields/time-slot-fields.component';
import { BOOKING_RULES, bookingSlotValidator, slotErrorMessage } from '../../../shared/utils/booking-rules';
import { TimeSlot, startTimes } from '../../../shared/utils/time-slots';

@Component({
  selector: 'app-booking-form',
  imports: [MatButton, MatError, MatFormField, MatInput, MatLabel, ReactiveFormsModule, TimeSlotFieldsComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './booking-form.component.html',
  styleUrl: './booking-form.component.css',
})
export class BookingFormComponent {
  private readonly bookingService = inject(BookingService);
  private readonly notifications = inject(NotificationService);
  private readonly formDirective = viewChild(FormGroupDirective);

  readonly roomId = input.required<number>();
  readonly date = input.required<string>();
  readonly slot = input<TimeSlot | null>(null);
  readonly booked = output<void>();
  readonly slotTaken = output<void>();

  protected readonly rules = BOOKING_RULES;
  protected readonly saving = signal(false);
  protected readonly serverError = signal<string | null>(null);

  protected readonly formatDay = formatDay;
  protected readonly startTimes = startTimes;
  protected readonly slotErrorMessage = slotErrorMessage;

  protected readonly form = inject(NonNullableFormBuilder).group(
    {
      title: ['', [Validators.required, Validators.maxLength(BOOKING_RULES.titleMaxLength)]],
      bookedBy: ['', [Validators.required, Validators.maxLength(BOOKING_RULES.bookedByMaxLength)]],
      startTime: ['', Validators.required],
      endTime: ['', Validators.required],
    },
    { validators: bookingSlotValidator(() => this.date()) },
  );

  constructor() {
    effect(() => {
      const slot = this.slot();
      untracked(() => this.fillIn(slot));
    });
    effect(() => {
      this.date();
      this.form.updateValueAndValidity();
    });
    this.form.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => this.serverError.set(null));
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    this.serverError.set(null);
    this.bookingService
      .create({ ...this.form.getRawValue(), roomId: this.roomId(), date: this.date() })
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: (booking) => this.onBooked(booking),
        error: (error) => this.onFailed(error),
      });
  }

  private onBooked(booking: Booking): void {
    const times = `${timeOf(booking.startTime)} to ${timeOf(booking.endTime)}`;
    this.notifications.success(`Booked "${booking.title}" from ${times}.`);
    this.formDirective()?.resetForm({ bookedBy: booking.bookedBy });
    this.booked.emit();
  }

  private onFailed(error: unknown): void {
    this.serverError.set(toErrorMessage(error, "Couldn't create the booking."));
    if (isConflict(error)) {
      this.slotTaken.emit();
    }
  }

  private fillIn(slot: TimeSlot | null): void {
    if (slot) {
      this.form.patchValue({ startTime: slot.start, endTime: slot.end });
    }
  }
}
