using RoomBooking.Api.Common;

namespace RoomBooking.Api.Domain;

public static class BookingRules
{
    public static readonly TimeSpan OpeningTime = TimeSpan.FromHours(8);
    public static readonly TimeSpan ClosingTime = TimeSpan.FromHours(20);
    public static readonly TimeSpan MaxDuration = TimeSpan.FromHours(4);

    public static Error? ValidateTimeSlot(DateTime start, DateTime end)
    {
        if (end <= start)
            return Error.Validation("The end time must be after the start time.");

        if (end.Date != start.Date)
            return Error.Validation("A booking must start and end on the same day.");

        if (start.TimeOfDay < OpeningTime || end.TimeOfDay > ClosingTime)
            return Error.Validation(
                $"Bookings must be within working hours, {OpeningTime:hh\\:mm} to {ClosingTime:hh\\:mm}.");

        if (end - start > MaxDuration)
            return Error.Validation($"A booking can't be longer than {MaxDuration.TotalHours:0} hours.");

        return null;
    }

    public static Error? ValidateNotInPast(DateTime start, DateTime now) =>
        start < now ? Error.Validation("A booking can't be made in the past.") : null;

    public static bool Overlaps(DateTime startA, DateTime endA, DateTime startB, DateTime endB) =>
        startA < endB && startB < endA;
}
