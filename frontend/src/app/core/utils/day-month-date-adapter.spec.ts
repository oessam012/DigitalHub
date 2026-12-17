import { TestBed } from '@angular/core/testing';

import { DayMonthDateAdapter } from './day-month-date-adapter';

describe('DayMonthDateAdapter', () => {
  let adapter: DayMonthDateAdapter;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [DayMonthDateAdapter] });
    adapter = TestBed.inject(DayMonthDateAdapter);
  });

  it('reads the day before the month', () => {
    expect(adapter.parse('05/12/2026')).toEqual(new Date(2026, 11, 5));
  });

  it('marks dates that do not exist, or are not dates, as invalid', () => {
    expect(adapter.isValid(adapter.parse('31/02/2026')!)).toBe(false);
    expect(adapter.isValid(adapter.parse('soon')!)).toBe(false);
  });

  it('treats an empty field as no date', () => {
    expect(adapter.parse('')).toBeNull();
  });
});
