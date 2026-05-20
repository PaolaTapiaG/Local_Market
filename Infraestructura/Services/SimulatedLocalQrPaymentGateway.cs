using System.Globalization;
using Aplication.Contracts;
using Dominio.Entities;
using Infraestructura.Options;
using Microsoft.Extensions.Options;
using QRCoder;

namespace Infraestructura.Services;

public sealed class SimulatedLocalQrPaymentGateway(IOptions<LocalQrPaymentOptions> options) : ILocalPaymentGateway
{
    private readonly LocalQrPaymentOptions _options = options.Value;

    public Task<PaymentConfirmation> CreatePaymentAsync(PaymentOrder order, CancellationToken cancellationToken)
    {
        var reference = $"QRBCB-{DateTime.UtcNow:yyyyMMddHHmmss}-{Guid.NewGuid():N}"[..35];
        var expiresAt = DateTimeOffset.UtcNow.AddMinutes(_options.ExpirationMinutes);
        var totalAmount = Math.Round(order.TotalAmount, 2);
        var qrPayload = BuildQrPayload(order, reference, totalAmount, expiresAt);
        var qrUrl = BuildQrDataUrl(qrPayload);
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

    private string BuildQrPayload(PaymentOrder order, string reference, decimal totalAmount, DateTimeOffset expiresAt)
    {
        return string.Join(
            "|",
            "QR-BCB-SIMULADO",
            $"COMERCIO={_options.MerchantName}",
            $"CLIENTE={order.CustomerName}",
            $"REFERENCIA={reference}",
            $"MONTO={totalAmount.ToString("0.00", CultureInfo.InvariantCulture)}",
            $"MONEDA={_options.Currency}",
            $"MODALIDAD={order.DeliveryMode}",
            $"DETALLE={order.ProductName}",
            $"VENCE={expiresAt:yyyy-MM-ddTHH:mm:ssZ}");
    }

    private static string BuildQrDataUrl(string payload)
    {
        using var generator = new QRCodeGenerator();
        using var data = generator.CreateQrCode(payload, QRCodeGenerator.ECCLevel.Q);
        var qrCode = new PngByteQRCode(data);
        var bytes = qrCode.GetGraphic(12);

        return $"data:image/png;base64,{Convert.ToBase64String(bytes)}";
    }
}
