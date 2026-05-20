namespace Aplication.DTOs;

public sealed class MarketplaceSearchRequest
{
    public string? Address { get; init; }
    public string? Category { get; init; }
    public double? Latitude { get; init; }
    public double? Longitude { get; init; }
}
