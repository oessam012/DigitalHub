import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'rooms' },
  {
    path: 'rooms',
    title: 'Rooms',
    loadComponent: () => import('./features/rooms/rooms-page/rooms-page.component').then((m) => m.RoomsPageComponent),
  },
  {
    path: 'rooms/:roomId',
    title: 'Room schedule',
    loadComponent: () =>
      import('./features/room-schedule/room-schedule-page/room-schedule-page.component').then(
        (m) => m.RoomSchedulePageComponent,
      ),
  },
  {
    path: 'schedule',
    title: 'Schedule',
    loadComponent: () =>
      import('./features/schedule/schedule-page/schedule-page.component').then((m) => m.SchedulePageComponent),
  },
  {
    path: 'find',
    title: 'Find a room',
    loadComponent: () =>
      import('./features/find-room/find-room-page/find-room-page.component').then((m) => m.FindRoomPageComponent),
  },
  { path: '**', redirectTo: 'rooms' },
];
