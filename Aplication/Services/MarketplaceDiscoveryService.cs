using Aplication.Contracts;
using Aplication.DTOs;
using Dominio.Entities;

namespace Aplication.Services;

public sealed class MarketplaceDiscoveryService(
    IMarketplaceRepository marketplaceRepository,
    IGeolocationService geolocationService,
    DeliveryEstimatorService deliveryEstimatorService) : IMarketplaceDiscoveryService, IGeolocationFacade
{
    public async Task<MarketplaceSearchResponse> SearchNearbyAsync(
        MarketplaceSearchRequest request,
        CancellationToken cancellationToken)
    {
        var origin = await BuildSearchOriginAsync(request, cancellationToken);
        var products = await marketplaceRepository.GetProductsAsync(cancellationToken);

        var items = products
            .Where(product => CategoryMatches(product, request.Category))
            .Select(product => BuildMarketplaceItem(product, origin))
            .OrderBy(item => CalculateRelevanceScore(item))
            .ThenBy(item => item.Price)
            .ToArray();

        return new MarketplaceSearchResponse
        {
            SearchOrigin = origin.Label,
            Items = items
        };
    }

    public Task<IReadOnlyCollection<string>> GetCategoriesAsync(CancellationToken cancellationToken)
    {
        return marketplaceRepository.GetCategoriesAsync(cancellationToken);
    }

    public async Task<GeocodingResultDto> ResolveAddressAsync(string address, CancellationToken cancellationToken)
    {
        var point = await geolocationService.ResolveAsync(address, cancellationToken);
        if (point is null)
        {
            throw new InvalidOperationException("No se pudo resolver la direccion con OpenStreetMap/Nominatim.");
        }

        return new GeocodingResultDto
        {
            Address = address,
            Latitude = point.Latitude,
            Longitude = point.Longitude,
            Provider = "OpenStreetMap Nominatim"
        };
    }

    private async Task<SearchOrigin> BuildSearchOriginAsync(
        MarketplaceSearchRequest request,
        CancellationToken cancellationToken)
    {
        if (request.Latitude.HasValue && request.Longitude.HasValue)
        {
            return new SearchOrigin(
                new GeoPoint(request.Latitude.Value, request.Longitude.Value),
                request.Address ?? "Ubicacion actual del cliente");
        }

        if (!string.IsNullOrWhiteSpace(request.Address))
        {
            var point = await geolocationService.ResolveAsync(request.Address, cancellationToken);
            if (point is not null)
            {
                return new SearchOrigin(point, request.Address);
            }
        }

        return new SearchOrigin(
            new GeoPoint(-21.5355, -64.7296),
            "Centro de Tarija (ubicacion de demostracion)");
    }

    private MarketplaceItemDto BuildMarketplaceItem(Product product, SearchOrigin origin)
    {
        var distanceKm = CalculateDistanceKm(origin.Point, product.Location);
        var delivery = deliveryEstimatorService.Estimate(distanceKm, product.SupportsLocalDelivery);

        return new MarketplaceItemDto
        {
            ProductId = product.Id,
            ProductName = product.Name,
            Category = product.Category,
            VendorName = product.VendorName,
            Description = product.Description,
            Price = product.Price,
            Currency = product.Currency,
            SupportsLocalDelivery = product.SupportsLocalDelivery,
            Latitude = product.Location.Latitude,
            Longitude = product.Location.Longitude,
            DistanceKm = delivery.DistanceKm,
            EstimatedDeliveryFee = delivery.DeliveryFee,
            DeliveryWindow = delivery.DeliveryWindow,
            ImageUrl = product.ImageUrl,
            Tags = product.Tags
        };
    }

    private static bool CategoryMatches(Product product, string? category)
    {
        return string.IsNullOrWhiteSpace(category)
            || string.Equals(product.Category, category, StringComparison.OrdinalIgnoreCase);
    }

    private static decimal CalculateRelevanceScore(MarketplaceItemDto item)
    {
        var deliveryBonus = item.SupportsLocalDelivery ? -1m : 1m;
        return (decimal)item.DistanceKm + deliveryBonus;
    }

    private static double CalculateDistanceKm(GeoPoint origin, GeoPoint destination)
    {
        const double EarthRadiusKm = 6371d;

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

    private sealed record SearchOrigin(GeoPoint Point, string Label);
}
