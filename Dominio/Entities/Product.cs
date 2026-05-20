namespace Dominio.Entities;

public sealed class Product
{
    public required Guid Id { get; init; }
    public required Guid VendorId { get; init; }
    public required string VendorName { get; init; }
    public required string Name { get; init; }
    public required string Category { get; init; }
    public required string Description { get; init; }
    public required decimal Price { get; init; }
    public required string Currency { get; init; }
    public required bool SupportsLocalDelivery { get; init; }
    public required GeoPoint Location { get; init; }
    public required string ImageUrl { get; init; }
    public required IReadOnlyCollection<string> Tags { get; init; }
}
