using Microsoft.Extensions.Time.Testing;
using RoomBooking.Api.Common;
using RoomBooking.Api.Contracts;
using RoomBooking.Api.Domain;
using RoomBooking.Api.Services;

namespace RoomBooking.Api.Tests;

public sealed class BookingServiceTests : IDisposable
{
    private static readonly DateTime Today = new(2030, 1, 15);

    private readonly TestDatabase _database = new();
    private readonly FakeTimeProvider _time = new(new DateTimeOffset(Today.AddHours(7), TimeSpan.Zero));
    private readonly OfficeClock _clock;

    public BookingServiceTests()
    {
        _time.SetLocalTimeZone(TimeZoneInfo.Utc);
        _clock = new OfficeClock(_time);
    }

    public void Dispose() => _database.Dispose();

    private BookingService CreateService() => new(_database.CreateContext(), _clock);

    private static CreateBookingRequest Request(
        int startHour, int startMinute, int endHour, int endMinute, int roomId = 1, string title = "Planning") =>
        new()
        {
            RoomId = roomId,
            Title = title,
            BookedBy = "omar@example.com",
            StartTime = Today.AddHours(startHour).AddMinutes(startMinute),
            EndTime = Today.AddHours(endHour).AddMinutes(endMinute),
        };

    [Fact]
    public async Task CreateAsync_saves_a_valid_booking()
    {
        var result = await CreateService().CreateAsync(Request(9, 0, 10, 0));

        Assert.True(result.IsSuccess);
        Assert.Equal(Today.AddHours(9), result.Value.StartTime);
        Assert.Equal(_time.GetUtcNow().UtcDateTime, result.Value.CreatedAt);
    }

    [Fact]
    public async Task CreateAsync_returns_conflict_when_slot_overlaps_an_existing_booking()
    {
        await CreateService().CreateAsync(Request(9, 0, 10, 0, title: "Standup"));

        var result = await CreateService().CreateAsync(Request(9, 30, 10, 30));

        Assert.Equal(ErrorType.Conflict, result.Error?.Type);
        Assert.Equal("The room is already booked from 09:00 to 10:00 (\"Standup\").", result.Error?.Message);
    }

    [Fact]
    public async Task CreateAsync_returns_conflict_for_a_slot_inside_an_existing_booking()
    {
        await CreateService().CreateAsync(Request(9, 0, 12, 0));

        var result = await CreateService().CreateAsync(Request(10, 0, 11, 0));

        Assert.Equal(ErrorType.Conflict, result.Error?.Type);
    }

    [Fact]
    public async Task CreateAsync_allows_back_to_back_bookings()
    {
        await CreateService().CreateAsync(Request(9, 0, 10, 0));

        var after = await CreateService().CreateAsync(Request(10, 0, 11, 0));
        var before = await CreateService().CreateAsync(Request(8, 0, 9, 0));

        Assert.True(after.IsSuccess);
        Assert.True(before.IsSuccess);
    }

    [Fact]
    public async Task CreateAsync_allows_the_same_slot_in_a_different_room()
    {
        await CreateService().CreateAsync(Request(9, 0, 10, 0, roomId: 1));

        var result = await CreateService().CreateAsync(Request(9, 0, 10, 0, roomId: 2));

        Assert.True(result.IsSuccess);
    }

    [Fact]
    public async Task CreateAsync_allows_a_slot_freed_by_a_cancellation()
    {
        var first = await CreateService().CreateAsync(Request(9, 0, 10, 0));
        await CreateService().CancelAsync(first.Value.Id);

        var result = await CreateService().CreateAsync(Request(9, 0, 10, 0));

        Assert.True(result.IsSuccess);
    }

    [Fact]
    public async Task CreateAsync_rejects_a_booking_in_the_past()
    {
        _time.SetUtcNow(new DateTimeOffset(Today.AddHours(9).AddMinutes(30), TimeSpan.Zero));

        var result = await CreateService().CreateAsync(Request(9, 0, 10, 0));

        Assert.Equal(ErrorType.Validation, result.Error?.Type);
        Assert.Equal("A booking can't be made in the past.", result.Error?.Message);
    }

    [Theory]
    [InlineData(7, 0, 9, 0)]
    [InlineData(9, 0, 14, 0)]
    [InlineData(10, 0, 9, 0)]
    public async Task CreateAsync_returns_validation_error_when_a_rule_is_broken(
        int startHour, int startMinute, int endHour, int endMinute)
    {
        var result = await CreateService().CreateAsync(Request(startHour, startMinute, endHour, endMinute));

        Assert.Equal(ErrorType.Validation, result.Error?.Type);
    }

    [Fact]
    public async Task CreateAsync_rejects_an_unknown_room()
    {
        var result = await CreateService().CreateAsync(Request(9, 0, 10, 0, roomId: 99));

        Assert.Equal(ErrorType.Validation, result.Error?.Type);
    }

    [Fact]
    public async Task CreateAsync_rejects_a_title_of_only_spaces()
    {
        var result = await CreateService().CreateAsync(Request(9, 0, 10, 0, title: "   "));

        Assert.Equal("Enter a title.", result.Error?.Message);
    }

    [Fact]
    public async Task CreateAsync_converts_utc_times_to_office_time()
    {
        _time.SetLocalTimeZone(TimeZoneInfo.CreateCustomTimeZone("UTC+2", TimeSpan.FromHours(2), "UTC+2", "UTC+2"));
        var request = new CreateBookingRequest
        {
            RoomId = 1,
            Title = "Planning",
            BookedBy = "omar",
            StartTime = DateTime.SpecifyKind(Today.AddHours(8), DateTimeKind.Utc),
            EndTime = DateTime.SpecifyKind(Today.AddHours(9), DateTimeKind.Utc),
        };

        var result = await CreateService().CreateAsync(request);

        Assert.Equal(Today.AddHours(10), result.Value.StartTime);
    }

    [Fact]
    public async Task GetForRoomAsync_returns_that_days_bookings_ordered_by_start_time()
    {
        await CreateService().CreateAsync(Request(14, 0, 15, 0, title: "Afternoon"));
        await CreateService().CreateAsync(Request(9, 0, 10, 0, title: "Morning"));
        await CreateService().CreateAsync(Request(9, 0, 10, 0, roomId: 2, title: "Other room"));
        var tomorrow = Request(9, 0, 10, 0, title: "Tomorrow");
        await CreateService().CreateAsync(new CreateBookingRequest
        {
            RoomId = 1, Title = "Tomorrow", BookedBy = "omar",
            StartTime = tomorrow.StartTime!.Value.AddDays(1), EndTime = tomorrow.EndTime!.Value.AddDays(1),
        });

        var result = await CreateService().GetForRoomAsync(1, DateOnly.FromDateTime(Today));

        Assert.Equal(["Morning", "Afternoon"], result.Value.Select(b => b.Title));
    }

    [Fact]
    public async Task GetForRoomAsync_returns_not_found_for_an_unknown_room()
    {
        var result = await CreateService().GetForRoomAsync(99, DateOnly.FromDateTime(Today));

        Assert.Equal(ErrorType.NotFound, result.Error?.Type);
    }

    [Fact]
    public async Task CancelAsync_removes_the_booking()
    {
        var booking = await CreateService().CreateAsync(Request(9, 0, 10, 0));

        var result = await CreateService().CancelAsync(booking.Value.Id);

        Assert.True(result.IsSuccess);
        var remaining = await CreateService().GetForRoomAsync(1, DateOnly.FromDateTime(Today));
        Assert.Empty(remaining.Value);
    }

    [Fact]
    public async Task CancelAsync_returns_not_found_for_an_unknown_booking()
    {
        var result = await CreateService().CancelAsync(12345);

        Assert.Equal(ErrorType.NotFound, result.Error?.Type);
    }

    [Fact]
    public async Task CancelAsync_rejects_a_booking_that_has_already_ended()
    {
        var booking = await CreateService().CreateAsync(Request(9, 0, 10, 0));
        _time.SetUtcNow(new DateTimeOffset(Today.AddHours(10), TimeSpan.Zero));

        var result = await CreateService().CancelAsync(booking.Value.Id);

        Assert.Equal(ErrorType.Validation, result.Error?.Type);
    }

    [Fact]
    public async Task CancelAsync_returns_not_found_when_someone_else_cancels_first()
    {
        var booking = await CreateService().CreateAsync(Request(9, 0, 10, 0));
        await using var db = _database.CreateContext();
        await db.Bookings.FindAsync(booking.Value.Id);
        await CreateService().CancelAsync(booking.Value.Id);

        var result = await new BookingService(db, _clock).CancelAsync(booking.Value.Id);

        Assert.Equal(ErrorType.NotFound, result.Error?.Type);
    }
}
