using Dominio.Entities;

namespace Dominio.Utils;

public static class GeoCalculator
{
    private const double EarthRadiusKm = 6371d;

    public static double CalculateDistanceKm(GeoPoint origin, GeoPoint destination)
    {
        var latitudeDelta = DegreesToRadians(destination.Latitude - origin.Latitude);
        var longitudeDelta = DegreesToRadians(destination.Longitude - origin.Longitude);
        var originLatitude = DegreesToRadians(origin.Latitude);
        var destinationLatitude = DegreesToRadians(destination.Latitude);

        var a =
            Math.Pow(Math.Sin(latitudeDelta / 2d), 2d) +
            (Math.Cos(originLatitude) * Math.Cos(destinationLatitude) * Math.Pow(Math.Sin(longitudeDelta / 2d), 2d));

        var c = 2d * Math.Atan2(Math.Sqrt(a), Math.Sqrt(1d - a));
        return EarthRadiusKm * c;
    }

    private static double DegreesToRadians(double degrees) => degrees * (Math.PI / 180d);
}
