using Aplication.Contracts;
using Aplication.Services;
using Dominio.Entities;
using Infraestructura.Options;
using Microsoft.Extensions.Options;

namespace Infraestructura.Services;

public sealed class LocalQrPaymentGateway(
    IOptions<LocalQrPaymentOptions> options,
    IQrGenerationService qrGenerationService) : ILocalPaymentGateway
{
    private readonly LocalQrPaymentOptions _options = options.Value;

    public Task<PaymentConfirmation> CreatePaymentAsync(PaymentOrder order, CancellationToken cancellationToken)
    {
        var reference = $"QR-LOCAL-{DateTime.UtcNow:yyyyMMddHHmmss}-{Guid.NewGuid():N}"[..38];
        var expiresAt = DateTimeOffset.UtcNow.AddMinutes(_options.ExpirationMinutes);
        var totalAmount = Math.Round(order.TotalAmount, 2);
        var qrUrl = qrGenerationService.GenerateQrDataUrl(reference, totalAmount, _options.ProviderName);
        var paymentUrl = $"{_options.ReceiptBaseUrl}?referencia={Uri.EscapeDataString(reference)}";

        return Task.FromResult(new PaymentConfirmation
        {
            PaymentReference = reference,
            ProviderName = _options.ProviderName,
            PaymentUrl = paymentUrl,
            QrUrl = qrUrl,
            TotalAmount = totalAmount,
            Currency = _options.Currency,
            ExpiresAt = expiresAt
        });
    }
}
