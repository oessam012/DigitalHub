using Microsoft.EntityFrameworkCore;
using RoomBooking.Api.Entities;

namespace RoomBooking.Api.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<Room> Rooms => Set<Room>();
    public DbSet<Booking> Bookings => Set<Booking>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Room>(room =>
        {
            room.Property(r => r.Name).HasMaxLength(100).IsRequired();
            room.HasData(SeedData.Rooms);
        });

        modelBuilder.Entity<Booking>(booking =>
        {
            booking.Property(b => b.Title).HasMaxLength(BookingLimits.TitleMaxLength).IsRequired();
            booking.Property(b => b.BookedBy).HasMaxLength(BookingLimits.BookedByMaxLength).IsRequired();
            booking.HasOne(b => b.Room)
                .WithMany(r => r.Bookings)
                .HasForeignKey(b => b.RoomId)
                .OnDelete(DeleteBehavior.Restrict);

            booking.HasIndex(b => new { b.RoomId, b.StartTime });
        });
    }
}
