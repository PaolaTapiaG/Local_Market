namespace Aplication.DTOs;

public sealed class MarketplaceItemDto
{
    public required Guid ProductId { get; init; }
    public required string ProductName { get; init; }
    public required string Category { get; init; }
    public required string VendorName { get; init; }
    public required string Description { get; init; }
    public required decimal Price { get; init; }
    public required string Currency { get; init; }
    public required bool SupportsLocalDelivery { get; init; }
    public required double Latitude { get; init; }
    public required double Longitude { get; init; }
    public required double DistanceKm { get; init; }
    public required decimal EstimatedDeliveryFee { get; init; }
    public required string DeliveryWindow { get; init; }
    public required string ImageUrl { get; init; }
    public required IReadOnlyCollection<string> Tags { get; init; }
}
