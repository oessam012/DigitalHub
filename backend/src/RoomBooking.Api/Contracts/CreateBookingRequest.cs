using System.ComponentModel.DataAnnotations;
using RoomBooking.Api.Data;

namespace RoomBooking.Api.Contracts;

public sealed class CreateBookingRequest
{
    [Required]
    [Range(1, int.MaxValue, ErrorMessage = "Choose a room.")]
    public int? RoomId { get; init; }

    [Required(AllowEmptyStrings = false, ErrorMessage = "Enter a title.")]
    [StringLength(BookingLimits.TitleMaxLength)]
    public string? Title { get; init; }

    [Required(AllowEmptyStrings = false, ErrorMessage = "Enter who the booking is for.")]
    [StringLength(BookingLimits.BookedByMaxLength)]
    public string? BookedBy { get; init; }

    [Required(ErrorMessage = "Enter a start time.")]
    public DateTime? StartTime { get; init; }

    [Required(ErrorMessage = "Enter an end time.")]
    public DateTime? EndTime { get; init; }
}
