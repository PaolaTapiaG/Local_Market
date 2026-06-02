using System.Globalization;
using System.Net.Http.Json;
using Aplication;
using Aplication.Contracts;
using Dominio.Entities;
using Infraestructura.Options;
using Microsoft.Extensions.Options;
using static Aplication.DomainConstants;

namespace Infraestructura.Services;

public sealed class NominatimGeolocationService(
    HttpClient httpClient,
    IOptions<OpenStreetMapOptions> options) : IGeolocationService
{
    private readonly OpenStreetMapOptions _options = options.Value;

    public async Task<GeoPoint?> ResolveAsync(string address, CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(address))
        {
            return null;
        }

        var endpoint =
            $"{_options.SearchEndpoint}?format=json&limit=1&q={Uri.EscapeDataString(address)}";

        NominatimPlace[]? response;
        try
        {
            response = await httpClient.GetFromJsonAsync<NominatimPlace[]>(endpoint, cancellationToken);
        }
        catch (HttpRequestException)
        {
            return ResolveFallback(address);
        }

        var place = response?.FirstOrDefault();

        if (place is null)
        {
            return ResolveFallback(address);
        }

        var latitude = double.Parse(place.Lat, CultureInfo.InvariantCulture);
        var longitude = double.Parse(place.Lon, CultureInfo.InvariantCulture);

        return new GeoPoint(latitude, longitude);
    }

    private static GeoPoint ResolveFallback(string address)
    {
        return new GeoPoint(
            (double)DefaultCoordinates.TarijaLatitude,
            (double)DefaultCoordinates.TarijaLongitude);
    }

    private sealed class NominatimPlace
    {
        public required string Lat { get; init; }
        public required string Lon { get; init; }
    }
}
