using RoomBooking.Api.Domain;

namespace RoomBooking.Api.Tests;

public class BookingRulesTests
{
    private static readonly DateTime Day = new(2030, 1, 15);

    private static DateTime At(int hour, int minute = 0) => Day.AddHours(hour).AddMinutes(minute);

    [Theory]
    [InlineData(9, 0, 10, 0)]
    [InlineData(8, 0, 12, 0)]
    [InlineData(16, 0, 20, 0)]
    [InlineData(9, 0, 9, 15)]
    public void ValidateTimeSlot_accepts_valid_slots(int startHour, int startMinute, int endHour, int endMinute)
    {
        Assert.Null(BookingRules.ValidateTimeSlot(At(startHour, startMinute), At(endHour, endMinute)));
    }

    [Fact]
    public void ValidateTimeSlot_rejects_end_equal_to_start()
    {
        var error = BookingRules.ValidateTimeSlot(At(9), At(9));
        Assert.Equal("The end time must be after the start time.", error?.Message);
    }

    [Fact]
    public void ValidateTimeSlot_rejects_end_before_start()
    {
        var error = BookingRules.ValidateTimeSlot(At(10), At(9));
        Assert.Equal("The end time must be after the start time.", error?.Message);
    }

    [Theory]
    [InlineData(7, 59, 9, 0)]
    [InlineData(7, 0, 8, 0)]
    [InlineData(19, 0, 20, 1)]
    [InlineData(20, 0, 21, 0)]
    public void ValidateTimeSlot_rejects_slots_outside_working_hours(
        int startHour, int startMinute, int endHour, int endMinute)
    {
        var error = BookingRules.ValidateTimeSlot(At(startHour, startMinute), At(endHour, endMinute));
        Assert.Equal("Bookings must be within working hours, 08:00 to 20:00.", error?.Message);
    }

    [Fact]
    public void ValidateTimeSlot_rejects_slot_that_crosses_midnight()
    {
        var error = BookingRules.ValidateTimeSlot(At(19), Day.AddDays(1).AddHours(9));
        Assert.Equal("A booking must start and end on the same day.", error?.Message);
    }

    [Fact]
    public void ValidateTimeSlot_rejects_slot_longer_than_four_hours()
    {
        var error = BookingRules.ValidateTimeSlot(At(9), At(13, 1));
        Assert.Equal("A booking can't be longer than 4 hours.", error?.Message);
    }

    [Fact]
    public void ValidateNotInPast_rejects_start_before_now()
    {
        Assert.NotNull(BookingRules.ValidateNotInPast(At(9), now: At(9, 1)));
    }

    [Fact]
    public void ValidateNotInPast_accepts_start_equal_to_now()
    {
        Assert.Null(BookingRules.ValidateNotInPast(At(9), now: At(9)));
    }

    [Theory]
    [InlineData(10, 0, 11, 0, true)]
    [InlineData(9, 30, 10, 30, true)]
    [InlineData(10, 30, 11, 30, true)]
    [InlineData(10, 15, 10, 45, true)]
    [InlineData(9, 0, 12, 0, true)]
    [InlineData(9, 0, 10, 0, false)]
    [InlineData(11, 0, 12, 0, false)]
    [InlineData(8, 0, 9, 0, false)]
    [InlineData(12, 0, 13, 0, false)]
    public void Overlaps_treats_slots_as_half_open(
        int startHour, int startMinute, int endHour, int endMinute, bool expected)
    {
        var overlaps = BookingRules.Overlaps(At(startHour, startMinute), At(endHour, endMinute), At(10), At(11));
        Assert.Equal(expected, overlaps);
    }
}
