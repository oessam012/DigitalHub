using RoomBooking.Api.Common;
using RoomBooking.Api.Contracts;

namespace RoomBooking.Api.Services;

public interface IRoomService
{
    Task<IReadOnlyList<RoomResponse>> GetAllAsync(CancellationToken cancellationToken = default);

    Task<Result<IReadOnlyList<RoomResponse>>> FindAvailableAsync(
        DateTime start, DateTime end, int minCapacity, CancellationToken cancellationToken = default);
}
