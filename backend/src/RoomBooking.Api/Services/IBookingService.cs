using RoomBooking.Api.Common;
using RoomBooking.Api.Contracts;

namespace RoomBooking.Api.Services;

public interface IBookingService
{
    Task<Result<IReadOnlyList<BookingResponse>>> GetForRoomAsync(
        int roomId, DateOnly date, CancellationToken cancellationToken = default);

    Task<Result<PagedResponse<BookingResponse>>> SearchAsync(
        BookingsQuery query, CancellationToken cancellationToken = default);

    Task<Result<BookingResponse>> CreateAsync(
        CreateBookingRequest request, CancellationToken cancellationToken = default);

    Task<Result> CancelAsync(int bookingId, CancellationToken cancellationToken = default);
}
