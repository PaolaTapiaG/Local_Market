namespace Aplication.DTOs;

public sealed class NearbyProductsByLocationRequest
{
    public string? Address { get; init; }
    public string? Category { get; init; }
    public required double Latitude { get; init; }
    public required double Longitude { get; init; }
}
