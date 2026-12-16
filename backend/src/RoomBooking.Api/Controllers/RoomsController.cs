using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Mvc;
using RoomBooking.Api.Contracts;
using RoomBooking.Api.Services;

namespace RoomBooking.Api.Controllers;

[Route("api/rooms")]
public sealed class RoomsController(IRoomService roomService, IBookingService bookingService) : ApiControllerBase
{
    [HttpGet]
    [ProducesResponseType<IReadOnlyList<RoomResponse>>(StatusCodes.Status200OK)]
    public async Task<ActionResult<IReadOnlyList<RoomResponse>>> GetAll(CancellationToken cancellationToken) =>
        Ok(await roomService.GetAllAsync(cancellationToken));

    [HttpGet("{id:int}/bookings")]
    [ProducesResponseType<IReadOnlyList<BookingResponse>>(StatusCodes.Status200OK)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status400BadRequest)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<IReadOnlyList<BookingResponse>>> GetBookings(
        int id, [FromQuery, Required(ErrorMessage = "Enter a date.")] DateOnly? date, CancellationToken cancellationToken)
    {
        var result = await bookingService.GetForRoomAsync(id, date!.Value, cancellationToken);
        return result.IsSuccess ? Ok(result.Value) : ErrorResult(result.Error!);
    }

    [HttpGet("available")]
    [ProducesResponseType<IReadOnlyList<RoomResponse>>(StatusCodes.Status200OK)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<IReadOnlyList<RoomResponse>>> GetAvailable(
        [FromQuery] AvailableRoomsQuery query, CancellationToken cancellationToken)
    {
        var result = await roomService.FindAvailableAsync(
            query.Start!.Value, query.End!.Value, query.MinCapacity, cancellationToken);
        return result.IsSuccess ? Ok(result.Value) : ErrorResult(result.Error!);
    }
}
