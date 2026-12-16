using Microsoft.EntityFrameworkCore;
using RoomBooking.Api.Common;
using RoomBooking.Api.Contracts;
using RoomBooking.Api.Data;
using RoomBooking.Api.Domain;

namespace RoomBooking.Api.Services;

public sealed class RoomService(AppDbContext db, OfficeClock clock) : IRoomService
{
    public async Task<IReadOnlyList<RoomResponse>> GetAllAsync(CancellationToken cancellationToken = default)
    {
        var rooms = await db.Rooms
            .AsNoTracking()
            .OrderBy(r => r.Floor).ThenBy(r => r.Name)
            .ToListAsync(cancellationToken);

        return rooms.Select(r => r.ToResponse()).ToList();
    }

    public async Task<Result<IReadOnlyList<RoomResponse>>> FindAvailableAsync(
        DateTime start, DateTime end, int minCapacity, CancellationToken cancellationToken = default)
    {
        start = clock.ToOfficeTime(start);
        end = clock.ToOfficeTime(end);

        var error = BookingRules.ValidateTimeSlot(start, end) ?? BookingRules.ValidateNotInPast(start, clock.Now);
        if (error is not null)
            return error;

        var rooms = await db.Rooms
            .AsNoTracking()
            .Where(r => r.Capacity >= minCapacity)
            .Where(r => !r.Bookings.Any(b => b.StartTime < end && start < b.EndTime))
            .OrderBy(r => r.Capacity).ThenBy(r => r.Name)
            .ToListAsync(cancellationToken);

        return rooms.Select(r => r.ToResponse()).ToList();
    }
}
