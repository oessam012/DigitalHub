import { Injectable, inject, signal } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Observable, catchError, filter, finalize, map, of, switchMap, tap } from 'rxjs';

import { Booking } from '../../core/models/booking.model';
import { BookingService } from '../../core/services/booking.service';
import { NotificationService } from '../../core/services/notification.service';
import { toErrorMessage } from '../../core/utils/api-error';
import { dateOf, formatDay, timeOf } from '../../core/utils/date-time';
import { ConfirmDialogComponent, ConfirmDialogData } from '../components/confirm-dialog/confirm-dialog.component';

@Injectable()
export class BookingCancellationService {
  private readonly bookingService = inject(BookingService);
  private readonly notifications = inject(NotificationService);
  private readonly dialog = inject(MatDialog);

  readonly cancellingId = signal<number | null>(null);

  cancel(booking: Booking): Observable<void> {
    return this.confirm(booking).pipe(
      filter(Boolean),
      tap(() => this.cancellingId.set(booking.id)),
      switchMap(() => this.bookingService.cancel(booking.id)),
      tap(() => this.notifications.success(`Cancelled "${booking.title}".`)),
      catchError((error) => of(this.notifications.error(toErrorMessage(error, "Couldn't cancel the booking.")))),
      finalize(() => this.cancellingId.set(null)),
    );
  }

  private confirm(booking: Booking): Observable<boolean> {
    const day = formatDay(dateOf(booking.startTime));
    const data: ConfirmDialogData = {
      title: 'Cancel this booking?',
      message: `"${booking.title}", ${day}, ${timeOf(booking.startTime)} to ${timeOf(booking.endTime)}. This can't be undone.`,
      confirmLabel: 'Cancel booking',
      dismissLabel: 'Keep it',
    };
    return this.dialog
      .open<ConfirmDialogComponent, ConfirmDialogData, boolean>(ConfirmDialogComponent, { data, maxWidth: 440 })
      .afterClosed()
      .pipe(map((confirmed) => confirmed === true));
  }
}
