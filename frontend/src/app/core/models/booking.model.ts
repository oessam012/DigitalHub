export interface Booking {
  id: number;
  roomId: number;
  title: string;
  bookedBy: string;
  startTime: string;
  endTime: string;
  createdAt: string;
}

export interface NewBooking {
  roomId: number;
  title: string;
  bookedBy: string;
  date: string;
  startTime: string;
  endTime: string;
}

export interface BookingFilters {
  from: string;
  to: string;
  roomId: number | null;
  page: number;
  pageSize: number;
}
