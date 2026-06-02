namespace Infraestructura.Options;

public sealed class LocalQrPaymentOptions
{
    public const string SectionName = "LocalQrPayment";

    public string ProviderName { get; init; } = "QR local Tarija";
    public string MerchantName { get; init; } = "Marketplace Artesanal Tarija";
    public string ReturnUrl { get; init; } = "http://localhost:5173";
    public string ReceiptBaseUrl { get; init; } = "http://localhost:5169/api/pagos/qr-local/comprobante";
    public string Currency { get; init; } = "BOB";
    public int ExpirationMinutes { get; init; } = 30;
}
