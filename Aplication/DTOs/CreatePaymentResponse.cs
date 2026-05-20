namespace Aplication.DTOs;

public sealed class CreatePaymentResponse
{
    public required string ProductName { get; init; }
    public required string VendorName { get; init; }
    public required decimal ProductAmount { get; init; }
    public required decimal DeliveryAmount { get; init; }
    public required decimal TotalAmount { get; init; }
    public required string Currency { get; init; }
    public required double DistanceKm { get; init; }
    public required string DeliveryWindow { get; init; }
    public required string DeliveryMode { get; init; }
    public required string PaymentReference { get; init; }
    public required string ProviderName { get; init; }
    public required string PaymentUrl { get; init; }
    public required string QrUrl { get; init; }
    public required DateTimeOffset ExpiresAt { get; init; }
}
