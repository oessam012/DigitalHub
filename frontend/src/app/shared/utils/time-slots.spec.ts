import { Booking } from '../../core/models/booking.model';
import { defaultEnd, durationLabel, endTimes, freeGaps, startTimes } from './time-slots';

const DAY = '2030-01-15';

function booking(start: string, end: string): Booking {
  return {
    id: 1,
    roomId: 1,
    title: 'Planning',
    bookedBy: 'Omar',
    startTime: `${DAY}T${start}:00`,
    endTime: `${DAY}T${end}:00`,
    createdAt: `${DAY}T07:00:00Z`,
  };
}

describe('time slots', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2030, 0, 15, 7, 0));
  });
  afterEach(() => vi.useRealTimers());

  it('lists start times for the whole working day, leaving room for a booking before closing', () => {
    const times = startTimes(DAY);
    expect(times[0]).toBe('08:00');
    expect(times.at(-1)).toBe('19:45');
  });

  it('leaves out start times that have passed', () => {
    vi.setSystemTime(new Date(2030, 0, 15, 10, 5));
    expect(startTimes(DAY)[0]).toBe('10:15');
    expect(startTimes('2030-01-14')).toEqual([]);
  });

  it('limits end times to four hours and to closing time', () => {
    expect(endTimes('09:00')[0]).toBe('09:15');
    expect(endTimes('09:00').at(-1)).toBe('13:00');
    expect(endTimes('19:00').at(-1)).toBe('20:00');
  });

  it('suggests an hour, or less when something comes first', () => {
    expect(defaultEnd('09:00')).toBe('10:00');
    expect(defaultEnd('19:30')).toBe('20:00');
    expect(defaultEnd('09:00', '09:30')).toBe('09:30');
  });

  it('describes durations', () => {
    expect(durationLabel('09:00', '09:45')).toBe('45 min');
    expect(durationLabel('09:00', '11:00')).toBe('2 h');
    expect(durationLabel('09:00', '10:30')).toBe('1 h 30 min');
  });

  it('finds the free time around bookings, with no gap between back-to-back ones', () => {
    expect(freeGaps(DAY, [booking('09:00', '10:00'), booking('10:00', '11:00')])).toEqual([
      { start: '08:00', end: '09:00' },
      { start: '11:00', end: '20:00' },
    ]);
  });

  it('starts a gap at the next quarter hour when a booking ends in between', () => {
    expect(freeGaps(DAY, [booking('08:00', '10:07')])).toEqual([{ start: '10:15', end: '20:00' }]);
  });

  it('offers no free time that has passed', () => {
    vi.setSystemTime(new Date(2030, 0, 15, 12, 0));
    expect(freeGaps(DAY, [booking('09:00', '10:00')])).toEqual([{ start: '12:00', end: '20:00' }]);
    expect(freeGaps('2030-01-14', [])).toEqual([]);
  });
});
