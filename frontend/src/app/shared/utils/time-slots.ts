import { Booking } from '../../core/models/booking.model';
import { isInPast, timeOf, toLocalDateTime, toMinutes, toTime } from '../../core/utils/date-time';
import { BOOKING_RULES } from './booking-rules';

export interface TimeSlot {
  start: string;
  end: string;
}

export const STEP_MINUTES = 15;
const DEFAULT_LENGTH_MINUTES = 60;

const OPENING = toMinutes(BOOKING_RULES.openingTime);
const CLOSING = toMinutes(BOOKING_RULES.closingTime);

function timesBetween(first: number, last: number): string[] {
  const times: string[] = [];
  for (let minutes = first; minutes <= last; minutes += STEP_MINUTES) {
    times.push(toTime(minutes));
  }
  return times;
}

export function startTimes(date: string): string[] {
  return timesBetween(OPENING, CLOSING - STEP_MINUTES).filter((time) => !isInPast(toLocalDateTime(date, time)));
}

export function endTimes(start: string): string[] {
  const from = toMinutes(start);
  return timesBetween(from + STEP_MINUTES, Math.min(from + BOOKING_RULES.maxDurationMinutes, CLOSING));
}

export function defaultEnd(start: string, latest: string = BOOKING_RULES.closingTime): string {
  return toTime(Math.min(toMinutes(start) + DEFAULT_LENGTH_MINUTES, toMinutes(latest)));
}

export function durationLabel(start: string, end: string): string {
  const total = toMinutes(end) - toMinutes(start);
  const hours = Math.floor(total / 60);
  const minutes = total % 60;
  return [hours ? `${hours} h` : '', minutes ? `${minutes} min` : ''].filter(Boolean).join(' ');
}

export function freeGaps(date: string, bookings: Booking[]): TimeSlot[] {
  const starts = startTimes(date);
  if (starts.length === 0) return [];

  const gaps: TimeSlot[] = [];
  let free = toMinutes(starts[0]);
  const addGap = (end: number) => {
    const start = Math.ceil(free / STEP_MINUTES) * STEP_MINUTES;
    if (end - start >= STEP_MINUTES) gaps.push({ start: toTime(start), end: toTime(end) });
  };

  for (const booking of bookings) {
    addGap(toMinutes(timeOf(booking.startTime)));
    free = Math.max(free, toMinutes(timeOf(booking.endTime)));
  }
  addGap(CLOSING);
  return gaps;
}
