using System.ComponentModel.DataAnnotations;

namespace RoomBooking.Api.Contracts;

public sealed class AvailableRoomsQuery
{
    [Required(ErrorMessage = "Enter a start time.")]
    public DateTime? Start { get; init; }

    [Required(ErrorMessage = "Enter an end time.")]
    public DateTime? End { get; init; }

    [Range(1, 1000, ErrorMessage = "Minimum capacity must be between 1 and 1000.")]
    public int MinCapacity { get; init; } = 1;
}
