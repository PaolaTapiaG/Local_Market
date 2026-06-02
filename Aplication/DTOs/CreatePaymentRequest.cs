namespace Aplication.DTOs;

public sealed class CreatePaymentRequest
{
    public required Guid ProductId { get; init; }
    public required string CustomerName { get; init; }
    public string? CustomerEmail { get; init; }
    public required string CustomerAddress { get; init; }
    public string? CustomerPhone { get; init; }
    public string? DeliveryMode { get; init; }
    public double? Latitude { get; init; }
    public double? Longitude { get; init; }
}
