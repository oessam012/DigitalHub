export interface Room {
  id: number;
  name: string;
  capacity: number;
  floor: number;
}

export interface RoomSearch {
  date: string;
  startTime: string;
  endTime: string;
  minCapacity: number;
}
