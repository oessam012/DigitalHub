import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

import { isInPast, toLocalDateTime, toMinutes } from '../../core/utils/date-time';

export const BOOKING_RULES = {
  openingTime: '08:00',
  closingTime: '20:00',
  maxDurationMinutes: 4 * 60,
  titleMaxLength: 100,
  bookedByMaxLength: 100,
} as const;

export function bookingSlotValidator(getDate: (group: AbstractControl) => string): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const start: string | null = group.get('startTime')?.value;
    const end: string | null = group.get('endTime')?.value;
    if (!start || !end) {
      return null;
    }

    const startMinutes = toMinutes(start);
    const endMinutes = toMinutes(end);

    if (endMinutes <= startMinutes) {
      return { endBeforeStart: true };
    }
    if (start < BOOKING_RULES.openingTime || end > BOOKING_RULES.closingTime) {
      return { outsideWorkingHours: true };
    }
    if (endMinutes - startMinutes > BOOKING_RULES.maxDurationMinutes) {
      return { tooLong: true };
    }
    if (isInPast(toLocalDateTime(getDate(group), start))) {
      return { inPast: true };
    }
    return null;
  };
}

export function slotErrorMessage(errors: ValidationErrors | null): string | null {
  if (!errors) return null;
  if (errors['endBeforeStart']) return 'The end time must be after the start time.';
  if (errors['outsideWorkingHours'])
    return `Bookings must be within working hours, ${BOOKING_RULES.openingTime} to ${BOOKING_RULES.closingTime}.`;
  if (errors['tooLong']) return `A booking can't be longer than ${BOOKING_RULES.maxDurationMinutes / 60} hours.`;
  if (errors['inPast']) return "A booking can't be made in the past.";
  return null;
}
