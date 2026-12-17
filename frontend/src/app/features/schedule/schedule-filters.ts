import { ParamMap } from '@angular/router';

import { BookingFilters } from '../../core/models/booking.model';
import { addDays, isValidDateString, today } from '../../core/utils/date-time';

export const PAGE_SIZES = [10, 20, 50];
const DEFAULT_PAGE_SIZE = 20;

export interface DatePreset {
  label: string;
  from: string;
  to: string;
}

export function datePresets(): DatePreset[] {
  const start = today();
  return [
    { label: 'Today', from: start, to: start },
    { label: 'Tomorrow', from: addDays(start, 1), to: addDays(start, 1) },
    { label: 'Next 7 days', from: start, to: addDays(start, 6) },
    { label: 'Next 30 days', from: start, to: addDays(start, 29) },
  ];
}

export function readFilters(params: ParamMap): BookingFilters {
  const from = readDate(params.get('from')) ?? today();
  const pageSize = Number(params.get('size'));
  return {
    from,
    to: readDate(params.get('to')) ?? from,
    roomId: readPositiveInt(params.get('room')),
    page: readPositiveInt(params.get('page')) ?? 1,
    pageSize: PAGE_SIZES.includes(pageSize) ? pageSize : DEFAULT_PAGE_SIZE,
  };
}

function readDate(value: string | null): string | null {
  return isValidDateString(value) ? value : null;
}

function readPositiveInt(value: string | null): number | null {
  const number = Number(value);
  return Number.isInteger(number) && number > 0 ? number : null;
}
