namespace Dominio.Entities;

public sealed class PaymentOrder
{
    public required string CustomerName { get; init; }
    public required string CustomerEmail { get; init; }
    public required string CustomerAddress { get; init; }
    public required string CustomerPhone { get; init; }
    public required string ProductName { get; init; }
    public required string VendorName { get; init; }
    public required string DeliveryMode { get; init; }
    public required decimal ProductAmount { get; init; }
    public required decimal DeliveryAmount { get; init; }
    public required decimal TotalAmount { get; init; }
    public required string Currency { get; init; }
}
