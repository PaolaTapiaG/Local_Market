namespace Dominio.Entities;

public sealed class PaymentTransaction
{
    public required Guid Id { get; init; }
    public required Guid ProductId { get; init; }
    public required string CustomerName { get; init; }
    public required string CustomerEmail { get; init; }
    public required string CustomerAddress { get; init; }
    public required string ProductName { get; init; }
    public required string VendorName { get; init; }
    public required decimal ProductAmount { get; init; }
    public required decimal DeliveryAmount { get; init; }
    public required decimal TotalAmount { get; init; }
    public required string Currency { get; init; }
    public required string PaymentReference { get; init; }
    public required string ProviderName { get; init; }
    public required string PaymentUrl { get; init; }
    public required string QrUrl { get; init; }
    public string Status { get; private set; } = "Pendiente";
    public required DateTimeOffset CreatedAt { get; init; }
    public required DateTimeOffset ExpiresAt { get; init; }
    public DateTimeOffset? CompletedAt { get; private set; }
    public string? FailureReason { get; private set; }

    public static PaymentTransaction FromPayment(Guid productId, PaymentOrder order, PaymentConfirmation confirmation)
    {
        return new PaymentTransaction
        {
            Id = Guid.NewGuid(),
            ProductId = productId,
            CustomerName = order.CustomerName,
            CustomerEmail = order.CustomerEmail,
            CustomerAddress = order.CustomerAddress,
            ProductName = order.ProductName,
            VendorName = order.VendorName,
            ProductAmount = order.ProductAmount,
            DeliveryAmount = order.DeliveryAmount,
            TotalAmount = confirmation.TotalAmount,
            Currency = confirmation.Currency,
            PaymentReference = confirmation.PaymentReference,
            ProviderName = confirmation.ProviderName,
            PaymentUrl = confirmation.PaymentUrl,
            QrUrl = confirmation.QrUrl,
            Status = "Pendiente",
            CreatedAt = DateTimeOffset.UtcNow,
            ExpiresAt = confirmation.ExpiresAt
        };
    }

    public static PaymentTransaction FromPersistence(
        Guid id,
        Guid productId,
        string customerName,
        string customerEmail,
        string customerAddress,
        string productName,
        string vendorName,
        decimal productAmount,
        decimal deliveryAmount,
        decimal totalAmount,
        string currency,
        string paymentReference,
        string providerName,
        string paymentUrl,
        string qrUrl,
        string status,
        DateTimeOffset createdAt,
        DateTimeOffset expiresAt)
    {
        return new PaymentTransaction
        {
            Id = id,
            ProductId = productId,
            CustomerName = customerName,
            CustomerEmail = customerEmail,
            CustomerAddress = customerAddress,
            ProductName = productName,
            VendorName = vendorName,
            ProductAmount = productAmount,
            DeliveryAmount = deliveryAmount,
            TotalAmount = totalAmount,
            Currency = currency,
            PaymentReference = paymentReference,
            ProviderName = providerName,
            PaymentUrl = paymentUrl,
            QrUrl = qrUrl,
            Status = status,
            CreatedAt = createdAt,
            ExpiresAt = expiresAt
        };
    }
    
    public void MarkAsCompleted()
    {
        if (!CanBeCompleted)
            throw new InvalidOperationException("La transacción no puede ser completada");
            
        Status = "Completado";
        CompletedAt = DateTimeOffset.UtcNow;
    }
    
    public void MarkAsFailed(string reason)
    {
        Status = "Fallido";
        FailureReason = reason;
    }
    
    public bool CanBeCompleted => Status == "Pendiente" && DateTimeOffset.UtcNow <= ExpiresAt;
}
