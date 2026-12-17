FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY src/RoomBooking.Api/RoomBooking.Api.csproj src/RoomBooking.Api/
RUN dotnet restore src/RoomBooking.Api/RoomBooking.Api.csproj
COPY src/ src/
RUN dotnet publish src/RoomBooking.Api/RoomBooking.Api.csproj -c Release -o /app --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
RUN mkdir /data && chown $APP_UID /data
COPY --from=build /app .
USER $APP_UID
ENV ConnectionStrings__RoomBooking="Data Source=/data/roombooking.db"
EXPOSE 8080
ENTRYPOINT ["dotnet", "RoomBooking.Api.dll"]
