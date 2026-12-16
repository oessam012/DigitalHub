using System.ComponentModel.DataAnnotations;

namespace RoomBooking.Api.Contracts;

public sealed class BookingsQuery
{
    [Required(ErrorMessage = "Enter a from date.")]
    public DateOnly? From { get; init; }

    [Required(ErrorMessage = "Enter a to date.")]
    public DateOnly? To { get; init; }

    public int? RoomId { get; init; }

    [Range(1, 100_000, ErrorMessage = "Page must be between 1 and 100000.")]
    public int Page { get; init; } = 1;

    [Range(1, 100, ErrorMessage = "Page size must be between 1 and 100.")]
    public int PageSize { get; init; } = 20;
}
