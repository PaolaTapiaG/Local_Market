namespace Dominio.Entities;

public sealed class PaymentConfirmation
{
    public required string PaymentReference { get; init; }
    public required string ProviderName { get; init; }
    public required string PaymentUrl { get; init; }
    public required string QrUrl { get; init; }
    public required decimal TotalAmount { get; init; }
    public required string Currency { get; init; }
    public required DateTimeOffset ExpiresAt { get; init; }
    
    public bool HasValidQrCode()
    {
        return !string.IsNullOrWhiteSpace(QrUrl) && QrUrl.StartsWith("data:image");
    }
    
    public bool IsExpired => DateTimeOffset.UtcNow > ExpiresAt;
}
