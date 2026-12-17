using Microsoft.EntityFrameworkCore;
using RoomBooking.Api.Common;
using RoomBooking.Api.Contracts;
using RoomBooking.Api.Data;
using RoomBooking.Api.Domain;
using RoomBooking.Api.Entities;

namespace RoomBooking.Api.Services;

public sealed class BookingService(AppDbContext db, OfficeClock clock) : IBookingService
{
    public async Task<Result<IReadOnlyList<BookingResponse>>> GetForRoomAsync(
        int roomId, DateOnly date, CancellationToken cancellationToken = default)
    {
        if (!await db.Rooms.AnyAsync(r => r.Id == roomId, cancellationToken))
            return Error.NotFound($"Room {roomId} was not found.");

        var dayStart = date.ToDateTime(TimeOnly.MinValue);
        var dayEnd = dayStart.AddDays(1);

        var bookings = await db.Bookings
            .AsNoTracking()
            .Where(b => b.RoomId == roomId && b.StartTime >= dayStart && b.StartTime < dayEnd)
            .OrderBy(b => b.StartTime)
            .ToListAsync(cancellationToken);

        return bookings.Select(b => b.ToResponse()).ToList();
    }

    public async Task<Result<PagedResponse<BookingResponse>>> SearchAsync(
        BookingsQuery query, CancellationToken cancellationToken = default)
    {
        var from = query.From!.Value;
        var to = query.To!.Value;

        if (to < from)
            return Error.Validation("The to date can't be before the from date.");

        if (query.RoomId is { } id && !await db.Rooms.AnyAsync(r => r.Id == id, cancellationToken))
            return Error.Validation($"Room {id} does not exist.");

        var rangeStart = from.ToDateTime(TimeOnly.MinValue);
        var rangeEnd = to.ToDateTime(TimeOnly.MaxValue);

        var matches = db.Bookings
            .AsNoTracking()
            .Where(b => b.StartTime >= rangeStart && b.StartTime <= rangeEnd)
            .Where(b => query.RoomId == null || b.RoomId == query.RoomId);

        var totalCount = await matches.CountAsync(cancellationToken);

        var bookings = await matches
            .OrderBy(b => b.StartTime).ThenBy(b => b.RoomId)
            .Skip((query.Page - 1) * query.PageSize)
            .Take(query.PageSize)
            .ToListAsync(cancellationToken);

        return new PagedResponse<BookingResponse>(
            bookings.Select(b => b.ToResponse()).ToList(), query.Page, query.PageSize, totalCount);
    }

    public async Task<Result<BookingResponse>> CreateAsync(
        CreateBookingRequest request, CancellationToken cancellationToken = default)
    {
        var roomId = request.RoomId!.Value;
        var start = clock.ToOfficeTime(request.StartTime!.Value);
        var end = clock.ToOfficeTime(request.EndTime!.Value);
        var title = request.Title!.Trim();
        var bookedBy = request.BookedBy!.Trim();

        if (title.Length == 0)
            return Error.Validation("Enter a title.");
        if (bookedBy.Length == 0)
            return Error.Validation("Enter who the booking is for.");

        var ruleError = BookingRules.ValidateTimeSlot(start, end) ?? BookingRules.ValidateNotInPast(start, clock.Now);
        if (ruleError is not null)
            return ruleError;

        if (!await db.Rooms.AnyAsync(r => r.Id == roomId, cancellationToken))
            return Error.Validation($"Room {roomId} does not exist.");

        await using var transaction = await db.Database.BeginTransactionAsync(cancellationToken);

        var clash = await db.Bookings
            .AsNoTracking()
            .Where(b => b.RoomId == roomId && b.StartTime < end && start < b.EndTime)
            .OrderBy(b => b.StartTime)
            .FirstOrDefaultAsync(cancellationToken);

        if (clash is not null)
            return Error.Conflict(
                $"The room is already booked from {clash.StartTime:HH:mm} to {clash.EndTime:HH:mm} (\"{clash.Title}\").");

        var booking = new Booking
        {
            RoomId = roomId,
            Title = title,
            BookedBy = bookedBy,
            StartTime = start,
            EndTime = end,
            CreatedAt = clock.UtcNow,
        };

        db.Bookings.Add(booking);
        await db.SaveChangesAsync(cancellationToken);
        await transaction.CommitAsync(cancellationToken);

        return booking.ToResponse();
    }

    public async Task<Result> CancelAsync(int bookingId, CancellationToken cancellationToken = default)
    {
        var booking = await db.Bookings.FindAsync([bookingId], cancellationToken);
        if (booking is null)
            return Error.NotFound($"Booking {bookingId} was not found.");

        if (booking.EndTime <= clock.Now)
            return Error.Validation("This booking has already ended and can't be cancelled.");

        db.Bookings.Remove(booking);

        try
        {
            await db.SaveChangesAsync(cancellationToken);
        }
        catch (DbUpdateConcurrencyException)
        {
            return Error.NotFound($"Booking {bookingId} was not found.");
        }

        return Result.Success();
    }
}
