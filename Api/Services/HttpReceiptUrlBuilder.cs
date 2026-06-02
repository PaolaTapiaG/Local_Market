namespace Api.Services;

public sealed class HttpReceiptUrlBuilder(IHttpContextAccessor contextAccessor) : IReceiptUrlBuilder
{
    public string Build(string paymentReference)
    {
        var request = contextAccessor.HttpContext?.Request
            ?? throw new InvalidOperationException("No se encontro el contexto HTTP.");
        var encodedReference = Uri.EscapeDataString(paymentReference);

        return $"{request.Scheme}://{request.Host}/api/pagos/qr-local/comprobante?referencia={encodedReference}";
    }
}
