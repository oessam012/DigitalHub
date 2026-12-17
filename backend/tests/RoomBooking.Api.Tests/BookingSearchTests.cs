using Microsoft.Extensions.Time.Testing;
using RoomBooking.Api.Common;
using RoomBooking.Api.Contracts;
using RoomBooking.Api.Domain;
using RoomBooking.Api.Entities;
using RoomBooking.Api.Services;

namespace RoomBooking.Api.Tests;

public sealed class BookingSearchTests : IDisposable
{
    private static readonly DateOnly Monday = new(2030, 1, 14);

    private readonly TestDatabase _database = new();

    public void Dispose() => _database.Dispose();

    private BookingService CreateService() => new(_database.CreateContext(), new OfficeClock(new FakeTimeProvider()));

    private void AddBooking(DateOnly date, int startHour, int roomId, string title)
    {
        using var db = _database.CreateContext();
        var start = date.ToDateTime(new TimeOnly(startHour, 0));
        db.Bookings.Add(new Booking
        {
            RoomId = roomId, Title = title, BookedBy = "omar@example.com",
            StartTime = start, EndTime = start.AddHours(1), CreatedAt = start,
        });
        db.SaveChanges();
    }

    private static string[] Titles(Result<PagedResponse<BookingResponse>> result) =>
        result.Value.Items.Select(b => b.Title).ToArray();

    [Fact]
    public async Task SearchAsync_returns_one_day_for_all_rooms_ordered_by_start_then_room()
    {
        AddBooking(Monday, 10, roomId: 2, "B");
        AddBooking(Monday, 10, roomId: 1, "A");
        AddBooking(Monday, 8, roomId: 3, "First");
        AddBooking(Monday.AddDays(1), 8, roomId: 1, "Tomorrow");

        var result = await CreateService().SearchAsync(new BookingsQuery { From = Monday, To = Monday });

        Assert.Equal(["First", "A", "B"], Titles(result));
        Assert.Equal(3, result.Value.TotalCount);
    }

    [Fact]
    public async Task SearchAsync_includes_both_ends_of_the_range()
    {
        AddBooking(Monday.AddDays(-1), 19, roomId: 1, "Before");
        AddBooking(Monday, 8, roomId: 1, "First day");
        AddBooking(Monday.AddDays(2), 19, roomId: 1, "Last day");
        AddBooking(Monday.AddDays(3), 8, roomId: 1, "After");

        var result = await CreateService().SearchAsync(new BookingsQuery { From = Monday, To = Monday.AddDays(2) });

        Assert.Equal(["First day", "Last day"], Titles(result));
    }

    [Fact]
    public async Task SearchAsync_can_be_limited_to_one_room()
    {
        AddBooking(Monday, 9, roomId: 1, "Nile");
        AddBooking(Monday, 9, roomId: 2, "Pyramids");

        var result = await CreateService().SearchAsync(new BookingsQuery { From = Monday, To = Monday, RoomId = 2 });

        Assert.Equal(["Pyramids"], Titles(result));
        Assert.Equal(1, result.Value.TotalCount);
    }

    [Fact]
    public async Task SearchAsync_splits_the_results_into_pages()
    {
        for (var hour = 8; hour < 13; hour++)
            AddBooking(Monday, hour, roomId: 1, $"{hour}");

        var second = await CreateService().SearchAsync(
            new BookingsQuery { From = Monday, To = Monday, Page = 2, PageSize = 2 });
        var beyond = await CreateService().SearchAsync(
            new BookingsQuery { From = Monday, To = Monday, Page = 9, PageSize = 2 });

        Assert.Equal(["10", "11"], Titles(second));
        Assert.Equal(5, second.Value.TotalCount);
        Assert.Empty(beyond.Value.Items);
        Assert.Equal(5, beyond.Value.TotalCount);
    }

    [Fact]
    public async Task SearchAsync_rejects_a_range_that_ends_before_it_starts()
    {
        var result = await CreateService().SearchAsync(new BookingsQuery { From = Monday, To = Monday.AddDays(-1) });

        Assert.Equal(ErrorType.Validation, result.Error?.Type);
    }

    [Fact]
    public async Task SearchAsync_rejects_an_unknown_room()
    {
        var result = await CreateService().SearchAsync(new BookingsQuery { From = Monday, To = Monday, RoomId = 99 });

        Assert.Equal(ErrorType.Validation, result.Error?.Type);
    }
}
