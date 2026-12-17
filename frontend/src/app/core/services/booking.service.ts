import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { Booking, BookingFilters, NewBooking } from '../models/booking.model';
import { Paged } from '../models/paged.model';
import { toLocalDateTime } from '../utils/date-time';

@Injectable({ providedIn: 'root' })
export class BookingService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/bookings`;

  getPage({ roomId, ...filters }: BookingFilters): Observable<Paged<Booking>> {
    let params = new HttpParams({ fromObject: filters });
    if (roomId !== null) {
      params = params.set('roomId', roomId);
    }
    return this.http.get<Paged<Booking>>(this.baseUrl, { params });
  }

  create({ roomId, title, bookedBy, date, startTime, endTime }: NewBooking): Observable<Booking> {
    return this.http.post<Booking>(this.baseUrl, {
      roomId,
      title: title.trim(),
      bookedBy: bookedBy.trim(),
      startTime: toLocalDateTime(date, startTime),
      endTime: toLocalDateTime(date, endTime),
    });
  }

  cancel(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
