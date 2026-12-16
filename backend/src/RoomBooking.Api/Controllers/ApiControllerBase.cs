using Microsoft.AspNetCore.Mvc;
using RoomBooking.Api.Common;

namespace RoomBooking.Api.Controllers;

[ApiController]
[Produces("application/json")]
public abstract class ApiControllerBase : ControllerBase
{
    protected ObjectResult ErrorResult(Error error)
    {
        var (status, title) = error.Type switch
        {
            ErrorType.Validation => (StatusCodes.Status400BadRequest, "Invalid request"),
            ErrorType.NotFound => (StatusCodes.Status404NotFound, "Not found"),
            ErrorType.Conflict => (StatusCodes.Status409Conflict, "Booking conflict"),
            _ => (StatusCodes.Status500InternalServerError, "Unexpected error"),
        };

        return Problem(detail: error.Message, statusCode: status, title: title);
    }
}
