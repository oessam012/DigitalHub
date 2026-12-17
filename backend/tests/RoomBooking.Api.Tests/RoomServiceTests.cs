using Microsoft.Extensions.Time.Testing;
using RoomBooking.Api.Common;
using RoomBooking.Api.Contracts;
using RoomBooking.Api.Domain;
using RoomBooking.Api.Services;

namespace RoomBooking.Api.Tests;

public sealed class RoomServiceTests : IDisposable
{
    private static readonly DateTime Today = new(2030, 1, 15);

    private readonly TestDatabase _database = new();
    private readonly OfficeClock _clock;

    public RoomServiceTests()
    {
        var time = new FakeTimeProvider(new DateTimeOffset(Today.AddHours(7), TimeSpan.Zero));
        time.SetLocalTimeZone(TimeZoneInfo.Utc);
        _clock = new OfficeClock(time);
    }

    public void Dispose() => _database.Dispose();

    private RoomService CreateService() => new(_database.CreateContext(), _clock);

    [Fact]
    public async Task GetAllAsync_returns_the_seeded_rooms()
    {
        var rooms = await CreateService().GetAllAsync();

        Assert.Equal(5, rooms.Count);
    }

    [Fact]
    public async Task FindAvailableAsync_excludes_booked_and_too_small_rooms()
    {
        var bookings = new BookingService(_database.CreateContext(), _clock);
        await bookings.CreateAsync(new CreateBookingRequest
        {
            RoomId = 2, Title = "Busy", BookedBy = "omar",
            StartTime = Today.AddHours(9), EndTime = Today.AddHours(10),
        });

        var result = await CreateService().FindAvailableAsync(Today.AddHours(9).AddMinutes(30), Today.AddHours(11), 6);

        Assert.Equal(["Aswan", "Luxor", "Siwa"], result.Value.Select(r => r.Name));
    }

    [Fact]
    public async Task FindAvailableAsync_treats_back_to_back_as_free()
    {
        var bookings = new BookingService(_database.CreateContext(), _clock);
        await bookings.CreateAsync(new CreateBookingRequest
        {
            RoomId = 1, Title = "Busy", BookedBy = "omar",
            StartTime = Today.AddHours(9), EndTime = Today.AddHours(10),
        });

        var result = await CreateService().FindAvailableAsync(Today.AddHours(10), Today.AddHours(11), 1);

        Assert.Contains(result.Value, r => r.Id == 1);
    }

    [Fact]
    public async Task FindAvailableAsync_applies_the_booking_rules_to_the_slot()
    {
        var result = await CreateService().FindAvailableAsync(Today.AddHours(18), Today.AddHours(21), 1);

        Assert.Equal(ErrorType.Validation, result.Error?.Type);
    }
}
