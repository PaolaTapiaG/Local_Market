using static Aplication.DomainConstants;

namespace Aplication.Services;

public sealed class PaymentReferenceBuilder : IPaymentReferenceBuilder
{
    public string BuildReference(string paymentMethod, long orderId)
    {
        var prefix = IsCashPayment(paymentMethod)
            ? PaymentReferencePrefixes.Cash
            : PaymentReferencePrefixes.QrLocal;

        return $"{prefix}-{DateTime.UtcNow:yyyyMMddHHmmss}-{orderId}";
    }

    public bool IsCashPayment(string paymentMethod)
    {
        return paymentMethod.Contains(PaymentMethods.Cash, StringComparison.OrdinalIgnoreCase);
    }

    public bool IsQrPayment(string paymentMethod)
    {
        return paymentMethod.Contains("QR", StringComparison.OrdinalIgnoreCase);
    }
}
