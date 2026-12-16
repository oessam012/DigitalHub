using RoomBooking.Api.Entities;

namespace RoomBooking.Api.Data;

public static class SeedData
{
    public static readonly Room[] Rooms =
    [
        new() { Id = 1, Name = "Nile", Capacity = 4, Floor = 1 },
        new() { Id = 2, Name = "Pyramids", Capacity = 8, Floor = 1 },
        new() { Id = 3, Name = "Luxor", Capacity = 12, Floor = 2 },
        new() { Id = 4, Name = "Aswan", Capacity = 6, Floor = 2 },
        new() { Id = 5, Name = "Siwa", Capacity = 20, Floor = 3 },
    ];
}
