# Meeting Room Booking

A small app for booking meeting rooms in an office.

## How to run

You need the .NET 10 SDK and Node.js 22.22 or later.

### Backend

```bash
cd backend
dotnet run --project src/RoomBooking.Api
```

The API runs on http://localhost:5080, and Swagger is at http://localhost:5080/swagger.

The SQLite database (`roombooking.db`) is created on first run, with 5 rooms already added.

### Frontend

```bash
cd frontend
npm install
npm start
```

Open http://localhost:4200. The API needs to be running too.

### Tests

```bash
cd backend
dotnet test
```

```bash
cd frontend
npm test
```

### Docker

```bash
docker compose up --build
```

This runs the app on http://localhost:4200 and the API on http://localhost:5080. Swagger is at http://localhost:5080/swagger.

- In Docker, nginx serves the Angular app and sends `/api` requests to the API container.
- The database is kept in a Docker volume called `booking-data`, so bookings are kept when the containers restart. Run `docker compose down -v` to start with an empty database.


## Pages

- **Rooms:** all rooms, with their capacity and floor.
- **Room page:** a room's bookings for one day. You can book the room or cancel a booking here.
- **Schedule:** all bookings for a date range, which you can filter by room.
- **Find a room:** shows the rooms that are free for a time slot and have enough seats.

## API

| Method | URL | What it does |
| --- | --- | --- |
| GET | `/api/rooms` | List rooms |
| GET | `/api/rooms/{id}/bookings` | A room's bookings |
| GET | `/api/rooms/available` | Free rooms for a time slot and number of people |
| GET | `/api/bookings` | Bookings between two dates, with paging and an optional room filter |
| POST | `/api/bookings` | Book a room |
| DELETE | `/api/bookings/{id}` | Cancel a booking |

Errors are returned as ProblemDetails:
- **400:** the request is invalid.
- **404:** the room or booking doesn't exist.
- **409:** the room is already booked at that time.

## Booking rules and assumptions

- Bookings must be between 08:00 and 20:00, and start and end on the same day.
- A booking can be at most 4 hours long.
- Bookings can't start in the past.
- Two bookings for the same room can't overlap.
- Past bookings can't be cancelled.
- All times use the office's local time. 
- A room that has bookings can't be deleted, so nobody's booking disappears without them knowing.
- If two people cancel the same booking at the same time, the second gets a 404 instead of an error.

## What I'd change with more time

- Use migrations instead of `EnsureCreated`.
