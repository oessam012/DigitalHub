using Microsoft.AspNetCore.Mvc;
using RoomBooking.Api.Contracts;
using RoomBooking.Api.Services;

namespace RoomBooking.Api.Controllers;

[Route("api/bookings")]
public sealed class BookingsController(IBookingService bookingService) : ApiControllerBase
{
    [HttpGet]
    [ProducesResponseType<PagedResponse<BookingResponse>>(StatusCodes.Status200OK)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<PagedResponse<BookingResponse>>> Search(
        [FromQuery] BookingsQuery query, CancellationToken cancellationToken)
    {
        var result = await bookingService.SearchAsync(query, cancellationToken);
        return result.IsSuccess ? Ok(result.Value) : ErrorResult(result.Error!);
    }

    [HttpPost]
    [ProducesResponseType<BookingResponse>(StatusCodes.Status201Created)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status400BadRequest)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status409Conflict)]
    public async Task<ActionResult<BookingResponse>> Create(
        CreateBookingRequest request, CancellationToken cancellationToken)
    {
        var result = await bookingService.CreateAsync(request, cancellationToken);
        if (!result.IsSuccess)
            return ErrorResult(result.Error!);

        var booking = result.Value;
        var date = DateOnly.FromDateTime(booking.StartTime).ToString("yyyy-MM-dd");
        return CreatedAtAction(
            nameof(RoomsController.GetBookings), "Rooms", new { id = booking.RoomId, date }, booking);
    }

    [HttpDelete("{id:int}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status400BadRequest)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Cancel(int id, CancellationToken cancellationToken)
    {
        var result = await bookingService.CancelAsync(id, cancellationToken);
        return result.IsSuccess ? NoContent() : ErrorResult(result.Error!);
    }
}
