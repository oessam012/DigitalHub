import { convertToParamMap } from '@angular/router';

import { today } from '../../core/utils/date-time';
import { readFilters } from './schedule-filters';

describe('readFilters', () => {
  it('reads the filters from the query string', () => {
    const params = convertToParamMap({ from: '2030-01-14', to: '2030-01-20', room: '3', page: '2', size: '50' });

    expect(readFilters(params)).toEqual({ from: '2030-01-14', to: '2030-01-20', roomId: 3, page: 2, pageSize: 50 });
  });

  it('shows today for all rooms when there are no filters', () => {
    expect(readFilters(convertToParamMap({}))).toEqual({
      from: today(),
      to: today(),
      roomId: null,
      page: 1,
      pageSize: 20,
    });
  });

  it('shows a single day when only the from date is given', () => {
    expect(readFilters(convertToParamMap({ from: '2030-01-14' })).to).toBe('2030-01-14');
  });

  it('falls back to the defaults for malformed values', () => {
    const params = convertToParamMap({ from: 'soon', to: 'later', room: 'x', page: '-1', size: '7' });

    expect(readFilters(params)).toEqual(readFilters(convertToParamMap({})));
  });
});
