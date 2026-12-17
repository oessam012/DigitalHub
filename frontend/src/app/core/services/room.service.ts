import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { Booking } from '../models/booking.model';
import { Room, RoomSearch } from '../models/room.model';
import { toLocalDateTime } from '../utils/date-time';

@Injectable({ providedIn: 'root' })
export class RoomService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/rooms`;

  getRooms(): Observable<Room[]> {
    return this.http.get<Room[]>(this.baseUrl);
  }

  getBookings(roomId: number, date: string): Observable<Booking[]> {
    return this.http.get<Booking[]>(`${this.baseUrl}/${roomId}/bookings`, { params: { date } });
  }

  findAvailable({ date, startTime, endTime, minCapacity }: RoomSearch): Observable<Room[]> {
    const params = {
      start: toLocalDateTime(date, startTime),
      end: toLocalDateTime(date, endTime),
      minCapacity,
    };
    return this.http.get<Room[]>(`${this.baseUrl}/available`, { params });
  }
}
