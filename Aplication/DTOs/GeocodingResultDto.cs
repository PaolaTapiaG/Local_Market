namespace Aplication.DTOs;

public sealed class GeocodingResultDto
{
    public required string Address { get; init; }
    public required double Latitude { get; init; }
    public required double Longitude { get; init; }
    public required string Provider { get; init; }
}
