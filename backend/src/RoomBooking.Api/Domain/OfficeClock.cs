namespace RoomBooking.Api.Domain;

public sealed class OfficeClock(TimeProvider timeProvider)
{
    public DateTime Now => ToUnspecified(timeProvider.GetLocalNow().DateTime);

    public DateTime UtcNow => timeProvider.GetUtcNow().UtcDateTime;

    public DateTime ToOfficeTime(DateTime value) => value.Kind == DateTimeKind.Utc
        ? ToUnspecified(TimeZoneInfo.ConvertTimeFromUtc(value, timeProvider.LocalTimeZone))
        : ToUnspecified(value);

    private static DateTime ToUnspecified(DateTime value) =>
        DateTime.SpecifyKind(value, DateTimeKind.Unspecified);
}
