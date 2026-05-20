namespace Dominio.Entities;

public sealed class Vendor
{
    public required Guid Id { get; init; }
    public required string Name { get; init; }
    public required string City { get; init; }
    public required string Region { get; init; }
    public required string Description { get; init; }
    public required string PaymentAlias { get; init; }
    public required GeoPoint Location { get; init; }
}
