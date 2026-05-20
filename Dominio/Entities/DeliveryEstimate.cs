namespace Dominio.Entities;

public sealed class DeliveryEstimate
{
    public required double DistanceKm { get; init; }
    public required decimal DeliveryFee { get; init; }
    public required string DeliveryWindow { get; init; }
}
